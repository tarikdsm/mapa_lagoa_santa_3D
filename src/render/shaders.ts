import { BackSide, DoubleSide, ShaderMaterial } from 'three'
import { interiors } from './interiors.ts'
import { Mat } from './batch.ts'
import { families, familyKeys, type Family, type FamilyKey } from './families.ts'
import { finishesFor } from './finishes.ts'
import { localLights } from './local-lights.ts'
import { atmosphere, heavens, shadowRead, type Lighting } from './light.ts'

const vertex=`
#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec4 surface;
varying vec3 vPos, vNorm;
varying vec2 vUv;
varying vec3 vColour;
flat varying float vMaterial;
void main(){
  vColour=surface.rgb/255.;
  vMaterial=surface.a;
  vPos=(modelMatrix*vec4(position,1.)).xyz;
  vNorm=mat3(modelMatrix)*normal;
  vUv=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
  #include <logdepthbuf_vertex>
}
`

const fragment=({materials,lights}:Family)=>`
#include <logdepthbuf_pars_fragment>
varying vec3 vPos,vNorm;
varying vec2 vUv;
varying vec3 vColour;
flat varying float vMaterial;
uniform highp sampler2DArray uTiles;
uniform sampler2D uSoil, uPhoto, uOuter, uSign, uLights, uMural, uGallery, uExhibit, uBranches;
uniform sampler2D uCover;
uniform float uHasCover,uStreet;
uniform vec4 uParked[8];
uniform int uCarCount;
uniform vec2 uSize;
uniform float uPhotoMix, uContours, uDatum;
${atmosphere}
${shadowRead}
${heavens}
${interiors}

vec3 tile(vec2 uv, float layer){return texture(uTiles,vec3(uv,layer)).rgb;}
float lum(vec3 c){return dot(c,vec3(.28,.58,.14));}
float lines(float uv,float w){
  float d=fwidth(uv);
  return (1.-smoothstep(w,w+max(.002,d),abs(fract(uv+.5)-.5)))*(1.-smoothstep(.22,.56,d));
}
float box2(vec2 st,vec2 center,vec2 radius){
  vec2 d=abs(st-center)-radius;
  vec2 f=max(fwidth(st)*.67,vec2(.002));
  vec2 m=1.-smoothstep(-f,f,d);
  return m.x*m.y;
}
vec3 panes(vec3 eye,vec3 n,vec2 p, float chance, out float lit) {
  vec3 r=reflect(eye,n);
  float horizon=smoothstep(-.30,.39,r.y);
  vec3 glass=mix(vec3(.082,.106,.103),vec3(.36,.489,.553),horizon)*(.76+.38*chance);
  float curtains=smoothstep(.55,.7,chance)*smoothstep(.18,.37,abs(p.x-.5)+.18*(1.-p.y));
  glass+=vec3(.30,.27,.21)*curtains;
  glass+=pow(max(dot(r,uSun),0.),90.)*.42;
  lit=(1.-uDay)*step(.65,chance);
  return glass;
}
vec3 windows(vec3 base, float kind,vec3 eye,vec3 n,out vec3 glow) {
  bool tower=kind==4.;
  bool business=kind==5. && vUv.y<.995;
  vec2 f=fract(vUv);
  float chance=hash(floor(vUv)+floor(base.rg*212.));
  float plaster=lum(tile(vUv*1.7,8.));
  vec3 c=base*(.54+.866*plaster);
  float edge=smoothstep(-.07,.14,vUv.y);
  c*=.68+.32*edge;
  vec2 center=vec2(.5,business?.39:.514);
  vec2 size=business?vec2(.465,.385):tower?vec2(.35,.294):vec2(.235,.213);
  float lintel=box2(f,center+vec2(.0,-.017),size+vec2(.038,.051));
  float frame=box2(f,center,size+vec2(.019,.021));
  float pane=box2(f,center,size);
  if(vUv.y<-.015 || (!business && !tower && chance<.16)) {glow=vec3(0.);return c;}
  float lit;
  vec3 glass=panes(eye,n,f,chance,lit);
  float bar=lines(f.x*(business?4.:2.),.012);
  bar=max(bar,lines((f.y-.657)*1.3,.008));
  if(tower) bar=max(bar,lines(f.x*4.,.011));
  vec3 iron=chance<.57?vec3(.76,.746,.673):vec3(.191,.212,.199);
  c*=1.-.235*lintel;
  c=mix(c,iron*.95,frame);
  c=mix(c,mix(glass,iron,bar),pane);
  if(tower)c*=1.-.16*lines(vUv.y,.037);
  c+=.055*box2(f,center-vec2(0.,size.y+.024),vec2(size.x+.034,.009));
  if(business) lit=max(lit,.53*(1.-uDay));
  glow=vec3(1.,.748,.414)*lit*pane*(1.-bar)*(.6+.2*chance);
  float fade=smoothstep(520.,1610.,distance(vPos,cameraPosition));
  glow*=1.-.61*fade;
  return mix(c,base*.824,fade);
}

void main(){
  #include <logdepthbuf_fragment>
  if(uMirror>.5 && vPos.y<uPlane-.014) discard;
  vec3 dir=vPos-cameraPosition;
  float dist=length(dir);
  vec3 eye=dir/max(.0001,dist);
  vec3 n=normalize(vNorm);
  if(dot(n,eye)>0.)n=-n;
  float m=vMaterial;
  vec3 c=vColour;
  vec3 glow=vec3(0.);
  float gloss=0.;
  vec2 p=vPos.xz;
${finishesFor(materials)}
  float shade=m==2.?1.:visibility(vPos,n);
  vec3 lit=light(n,shade);
  float spec=pow(max(dot(reflect(eye,n),uSun),0.),24.);
  vec3 outRgb=c*lit+glow+uKey*shade*spec*gloss;
${materials.has(Mat.Asphalt)?`
  if(m==9.&&dist<33.&&uCarCount>0){
    // Ambient occlusion under parked cars is evaluated on the road itself.
    // This also follows grading across diagonal triangle boundaries.
    float dark=0.;
    for(int i=0;i<8;i++){
      if(i>=uCarCount)break;
      vec4 car=uParked[i];
      vec2 d=p-car.xy;
      if(dot(d,d)>9.)continue;
      float len=length(car.zw);
      vec2 q=abs(vec2(dot(d,car.zw),dot(d,vec2(-car.w,car.z))))/len;
      float box=(1.-smoothstep(len-.51,len+.19,q.x))*(1.-smoothstep(.47,1.127,q.y));
      float tire=(1.-smoothstep(.07,.284,length(q-vec2(.614*len,.712))));
      dark=max(dark,min(.91,.763*box+.62*tire));
    }
    outRgb*=1.-dark*(1.-smoothstep(19.,33.,dist));
  }
`:''}
  if(m!=2. && m!=45. && uDay<.997 && uStreet>.5){
    vec2 uv=vec2(p.x,-p.y)/uSize+.5;
    vec4 field=texture2D(uLights,uv);
    vec2 incoming=(field.gb*255.-128.)/max(12.,125.*field.r);
    float facing=clamp(n.y+dot(incoming,n.xz)*.94,0.,1.);
    float low=1.-smoothstep(5.4,10.9,vPos.y-(field.a*255.-32.));
    float lamps=field.r*low*(.32+.68*facing);
    outRgb+=c*vec3(1.03,.755,.484)*(1.-uDay)*lamps;
  }
${materials.has(Mat.MirrorGlass)?`
  if(m==53.){
    vec3 r=reflect(eye,n);
    vec2 q=vUv;
    vec2 pane=floor(q);
    float seed=hash(pane+41.);
    vec2 cell=fract(q)-.5;
    r.xz+=(cell*.021+.0035*seed)*dot(cell,cell);
    r.y+=.009*(seed-.5+cell.y);
    r=normalize(r);
    float az=atan(r.x,-r.z);
    float silhouette=(noise(vec2(az*17.,.72))*.199-.093)-.0071*max(0.,vPos.y-17.);
    vec3 town=vec3(.143,.17,.177)*(.58+.423*noise(vec2(az*23.,r.y*64.)))*(.19+.81*uDay);
    vec3 view=mix(town,sky(r),smoothstep(-.023,.018,r.y-silhouette));
    float fres=pow(1.-abs(dot(n,eye)),3.);
    float drape=.76+.56*seed+.14*sin(cell.x*26.)*step(.235,abs(cell.x));
    vec3 inside=c*drape*.163;
    if(seed>.804)inside+=vec3(.681,.427,.193)*(1.-uDay);
    outRgb=(.672+.24*fres)*view*(c*.481+.625)+inside;
  }
`:''}
${lights.map(id=>localLights[id]).join('')}
  gl_FragColor=vec4(finishColor(haze(outRgb,eye,dist)),1.);
}
`

export function surfaces(){
  const programs={} as Record<FamilyKey,ShaderMaterial>
  for(const key of familyKeys){
    programs[key]=new ShaderMaterial({vertexShader:vertex,fragmentShader:fragment(families[key]),side:DoubleSide})
    programs[key].name='Lagoa Santa · '+key
  }
  return programs
}
export type Surfaces=ReturnType<typeof surfaces>

/** Thin clear glass. Fresnel edges and a travelling highlight from the track lights. */
export function glassMaterial(){
  const material=new ShaderMaterial({side:DoubleSide,transparent:true,depthWrite:false,vertexShader:vertex,
    fragmentShader:`
    #include <logdepthbuf_pars_fragment>
    varying vec3 vPos, vNorm;
    varying vec2 vUv;
    varying vec3 vColour;
    void main(){
      #include <logdepthbuf_fragment>
      vec3 n=normalize(vNorm);
      vec3 eye=normalize(vPos-cameraPosition);
      vec3 r=reflect(eye,n);
      float edge=pow(1.-abs(dot(eye,n)),3.);
      float glint=pow(max(0.,dot(r,normalize(vec3(.34,.91,.478)))),74.);
      float band=1.-smoothstep(.005,.041,abs(r.x-.29*r.y-.2*r.z-.122));
      float rim=1.-smoothstep(.0,.022,min(min(vUv.x,vUv.y),min(1.-vUv.x,1.-vUv.y)));
      vec3 color=mix(vec3(.55,.727,.735),vec3(.966,.965,.896),glint+.28*band);
      // The darker panes on the coach reflect the street more strongly
      // from outside. From the aisle, retain the view of the platform.
      float tint=1.-smoothstep(.21,.34,vColour.r);
      vec2 cam=abs(mat2(.98928459,-.146,-.146,-.98928459)*
        (cameraPosition.xz+vec2(1047.43,1480.57))-vec2(11.676,-9.493));
      float outer=smoothstep(1.05,1.58,cam.x)+smoothstep(5.55,6.09,cam.y);
      vec3 blue=mix(vColour*.542,vec3(.618,.761,.833),smoothstep(-.31,.335,r.y));
      color=mix(color,blue,tint*.84*(1.-glint));
      float alpha=tint*(.086+.231*min(1.,outer));
      gl_FragColor=vec4(color,min(.773,.051+alpha+.208*edge+.219*glint+band*.037+.276*rim));
    }
    `})
  material.forceSinglePass=true
  return material
}

const skyVS=`
varying vec3 vDir;
void main(){
  vDir=position;
  gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*vDir,1.)).xyww;
}
`
export function skyMaterial(u:Lighting) {
  return new ShaderMaterial({uniforms:u,side:BackSide,depthWrite:false,vertexShader:skyVS,
    fragmentShader:`
    varying vec3 vDir;
    ${atmosphere}
    ${heavens}
    void main(){gl_FragColor=vec4(sky(normalize(vDir)),1.);}
    `})
}

export function stillWater(u:Lighting,pool=false) {
  return new ShaderMaterial({uniforms:u,side:DoubleSide,transparent:pool,depthWrite:!pool,
    defines:pool?{POOL:1}:{},vertexShader:vertex,fragmentShader:`
  #include <logdepthbuf_pars_fragment>
  ${atmosphere}
  ${heavens}
  uniform sampler2D uReflection;
  uniform mat4 uProjection;
  uniform float uReflect;
  varying vec3 vPos;
  float chop(vec2 p,float t){
    float a=noise(p*vec2(.74,1.73)+vec2(-t*.19,t*.366));
    a+=.53*noise(p.yx*vec2(2.,.925)+vec2(t*.4,t*.66));
    a+=.24*noise(p*vec2(2.3,6.62)-vec2(t*.46,t*.9));
    return a;
  }
  void main(){
    #include <logdepthbuf_fragment>
    vec3 v=vPos-cameraPosition;
    float dist=length(v);
    vec3 eye=v/dist;
    vec2 p=mat2(.91,-.424,.424,.91)*vPos.xz;
    float far=smoothstep(28.,405.,dist);
    float a=chop(p,uClock);
    vec2 wave=a-vec2(chop(p+vec2(.077,0.),uClock),chop(p+vec2(0.,.077),uClock));
    vec2 b=p/12.;
    float c2=chop(b,uClock*.63);
    vec2 v2=c2-vec2(chop(b+vec2(.077,0.),uClock*.63),chop(b+vec2(0.,.077),uClock*.63));
    // The narrow west arm of Olhos d'Água is sheltered by the tree belt.
    float shelter=abs(vPos.y-4.62)<.03 ? .48+.47*(1.-smoothstep(-2350.,-2220.,vPos.x)) : 0.;
    wave=mix(wave,v2*.51,far)*(.38*(1.-shelter)+uStorm*.47);
    a=mix(a,c2,far);
    #ifdef POOL
      wave*=.64;
    #endif
    vec3 n=normalize(vec3(wave.x,1.,wave.y));
    float f=.068+.932*pow(1.-sat(dot(-eye,n)),3.17);
    vec3 r=reflect(eye,n);
    vec3 refl=sky(r);
    if(uReflect>.0&&abs(vPos.y-uPlane)<.015){
      vec4 uv=uProjection*vec4(vPos,1.);
      vec2 s=uv.xy/uv.w*.5+.5+wave*vec2(.207,.205);
      float w=smoothstep(.0,.036,min(min(s.x,s.y),min(1.-s.x,1.-s.y)));
      refl=mix(refl,texture2D(uReflection,s).rgb,w*uReflect);
    }
    #ifdef POOL
      vec3 c=mix(vec3(.062,.598,.724)*(.47+.52*uDay),refl,.236+.731*f);
      c+=vec3(1.,.918,.794)*pow(sat(dot(r,uSun)),687.)*uDay;
      gl_FragColor=vec4(finishColor(haze(c,eye,dist)),.226+.72*f);
    #else
    float broad=noise(vPos.xz/119.);
    vec3 deep=mix(vec3(.098,.303,.302),vec3(.185,.424,.397),broad);
    deep=mix(deep,vec3(.099,.208,.166),.83*shelter);
    deep*=.926+.099*a;
    deep*=uFill+uKey*.78;
    vec3 c=mix(deep,refl,.165+.77*f);
    c+=vec3(1.,.806,.576)*pow(sat(dot(r,uSun)),494.)*uDay;
    gl_FragColor=vec4(finishColor(haze(c,eye,dist)),1.);
    #endif
  }
  `})
}

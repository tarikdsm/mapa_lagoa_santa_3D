import { BackSide, DoubleSide, ShaderMaterial } from 'three'
import { interiors } from './interiors.ts'
import { signRows, signStart } from './lettering.ts'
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

const fragment=`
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
  if(m==1.){
    vec3 ground=texture2D(uSoil,vUv).rgb;
    if(uPhotoMix>.001){
      vec3 photo=texture2D(uPhoto,vUv).rgb;
      if(uPhotoMix>.99 && uContours<.01){
        gl_FragColor=vec4(photo,1.);
        return;
      }
      ground=mix(ground,photo,uPhotoMix);
    }
    float near=(1.-smoothstep(49.,263.,dist))*(1.-uPhotoMix);
    c=ground;
    if(near>.0){
      // Satellite colour is independent of the surface blend. The north
      // row of the coverage buffer is the first row of the DataTexture.
      vec2 weights=uHasCover>.5?texture2D(uCover,vec2(vUv.x,1.-vUv.y)).rg:
        vec2(smoothstep(.003,.061,ground.g-ground.r),0.);
      vec2 q=mat2(.842,.539,-.539,.842)*p;
      float mottle=.64*noise(q*.253)+.36*noise(p*1.67);
      float tufts=lum(tile(q/1.31,3.));
      float grass=lum(tile(p/3.85,2.));
      float clay=lum(tile(q/5.23,10.));
      float grit=lum(tile(p.yx/1.67,10.));
      float floorTile=lum(tile(p/5.,5.));
      float green=sat(weights.r+weights.r*(1.-weights.r)*(1.43*(mottle-.5)+2.4*(tufts-.234)));
      float soil=(1.-green)*sat(weights.g/max(.001,1.-weights.r));
      float hard=1.-green-soil;
      float g=clamp(1.+1.83*(grass-.372)+2.61*(tufts-.235),.58,1.48);
      float e=clamp(1.+3.71*(clay-.306)+3.86*(grit-.307),.57,1.48);
      vec3 palette=green*mix(vec3(.567,.528,.288),vec3(.338,.458,.202),sat(.18+mottle*.74+.37*weights.r))+
        soil*vec3(.663,.425,.258)+hard*vec3(.671,.646,.598);
      vec3 mixed=mix(ground,palette,.482);
      float detail=green*g+soil*e+hard*(.298+1.43*floorTile);
      mixed*=detail*(1.+.26*(mottle-.5)*(1.-hard));
      c=mix(c,mixed,near);
    }
    c*=1.+.04*(1.-uPhotoMix);
    if(uContours>0.){
      float h=vPos.y+uDatum;
      c=mix(c,vec3(.77,.55,.20),lines(h*.2,.021)*.45*uContours);
      c=mix(c,vec3(.97,.845,.39),lines(h*.05,.009)*.87*uContours);
    }
  }else if(m==2.){
    c=texture2D(uOuter,vUv).rgb;
    // Reintroduce small-scale variation on the hills outside the playable
    // cut. At the seam, sample the last strip of the city soil texture.
    vec2 outer=max(abs(p)-uSize*.5,vec2(0.));
    float blend=smoothstep(.0,48.,length(outer));
    vec2 landUv=clamp(vec2(p.x,-p.y)/uSize+.5,vec2(0.),vec2(1.));
    c=mix(texture2D(uSoil,landUv).rgb*1.04,c,blend);
    if(dist<3200.){
      float mottled=.33*noise(p*.82)+.44*noise(p*.25)+.23*noise(p*.042)-.5;
      float green=smoothstep(-.045,.073,c.g-c.r);
      c*=1.+(.25+.27*green)*mottled*(1.-smoothstep(860.,3200.,dist));
    }
    n.y=abs(n.y);
  }else if(m>=3.&&m<=5.){
    c=windows(c,m,eye,n,glow);
  }else if(m==6.){
    vec3 t=tile(vUv/2.86,6.);
    c*=.28+1.99*lum(t);
    gloss=.096;
  }else if(m==7.||m==16.||m==27.){
    c*=.395+1.15*lum(tile(vUv/2.45,8.));
    if(m==7.)c*=.94+.13*noise(vUv*.29);
    if(m==7.&&distance(p,vec2(534.065,-2097.006))<37.8){
      // Large concrete pours, fine saw cuts and a burnished riding surface.
      vec2 q=mat2(.781575977,-.623810061,-.623810061,-.781575977)*(p-vec2(534.065,-2097.006));
      q+=vec2(.02,.013)*noise(q*1.8);
      float joint=max(lines(q.x/3.14,.0019),lines((q.y-.131)/3.,.0019));
      float spots=lum(tile((q+vPos.y*.27)/4.721,8.));
      float riding=(1.-smoothstep(-5.,-3.4,q.y))*smoothstep(1.,3.,q.x);
      c*=.915+spots*.181-mix(.143,.065,riding)*joint;
      gloss=.103;
    }
  }else if(m==8.||m==35.){
    float ribs=lines(vUv[m==8.?1:0]*4.85,.076);
    c*=(.766+.49*lum(tile(vUv/3.,8.)))*(.98-.39*ribs);
    gloss=.162;
  }else if(m==9.||m==32.||m==33.){
    vec3 a=tile(p/5.4,0.);
    float wear=lum(tile(p.yx/17.,1.));
    float grit=lum(tile(p*.52,0.));
    float t=.075+1.70*lum(a)+.63*wear+.455*grit;
    float mottled=dist<160.?noise(p*.237):.5;
    c*=t*mix(.925,1.13,mottled);
    c=mix(c,c*vec3(.845,.875,.918),uStorm);
    gloss=.082+.49*uStorm;
  }else if(m==10.){
    float t=lum(tile(p/2.95,4.));
    c*=.357+t*1.76;
    c*=.966+.081*noise(p*.295);
  }else if(m==56.){
    if(!gl_FrontFacing)discard;
    c=texture2D(uSign,vUv).rgb;
    glow=c*(.115+.47*(1.-uDay)+.21*uDay*max(0.,-dot(n,uSun)));
  }else if(m==11.){
    c*=.28+2.47*lum(tile(p/5.22,10.));
  }else if(m==54.){
    // A narrow single track is worn down the middle. The wider country
    // roads have paired wheel paths, coarse shoulders and exposed gravel.
    vec2 q=mat2(.912,.410,-.410,.912)*p;
    float grit=lum(tile(q*1.78,10.))-.307;
    float clay=lum(tile(p*.231,10.))-.306;
    float stone=lum(tile(p.yx*1.655,1.));
    float fleck=noise(p*.329)*.43+noise(q*.08)*.57-.5;
    float d=abs(vUv.x+.42*fleck+.36*clay);
    float paired=smoothstep(1.15,1.61,vUv.y);
    float lane=mix(.0,.79+.18*fleck,paired);
    float verge=smoothstep(.58,1.03,d/max(.78,vUv.y)-.19*fleck-1.1*grit);
    float wear=1.-smoothstep(.09,.56+abs(fleck)*.52,abs(d-lane)-.46*grit);
    vec3 sand=mix(vec3(.565,.354,.203),vec3(.778,.57,.382),sat(.41+fleck*1.27+wear*.44));
    vec3 weed=mix(vec3(.472,.411,.195),vec3(.38,.42,.172),noise(q*.62));
    c=mix(sand,weed,verge*.68);
    float speck=(stone-.34)*(1.-.71*wear);
    c*=clamp(.952+3.46*clay+4.3*grit+1.47*speck+.157*fleck,.49,1.55);
    c*=1.-.158*uStorm;
    gloss=.017+.18*wear*uStorm;
  }else if(m==12.||m==13.){
    c*=.608+1.08*lum(tile(p/2.59,0.));
  }else if(m==14.||m==30.){
    float lit;
    vec2 q=fract(vUv/vec2(1.19,2.84));
    vec3 glass=panes(eye,n,q,.612,lit);
    float joint=max(lines(vUv.x/1.19,.013),lines(vUv.y/2.84,.009));
    c=mix(glass*.686+c*.235,vec3(.18,.198,.195),joint);
    gloss=.58;
    if(m==30.)glow+=(1.-uDay)*vec3(.44,.322,.18)*(1.-joint);
  }else if(m==58.){
    // Recessed displays. Boxes, rails and the backing use a common pane
    // reflection; the metal frames and projecting handles stay outside it.
    vec3 r=reflect(eye,n);
    float az=atan(r.x,-r.z);
    float skyline=.092+.093*noise(vec2(floor(az*6.),4.5));
    vec3 reflection=mix(vec3(.186,.202,.201)*(.23+.77*uDay),sky(r),smoothstep(skyline-.022,skyline+.026,r.y));
    float fres=pow(1.-min(1.,abs(dot(n,eye))),3.);
    glow=reflection*(.143+.31*fres)+c*(.174+.49*(1.-uDay))*vec3(1.,.903,.745);
    c*=.71;
    gloss=.14;
  }else if(m==15.){
    glow=mix(vec3(1.,.742,.526),vec3(.14),uDay);
  }else if(m==17.){
    c=mix(c,tile(vUv*1.5,9.),.904);
  }else if(m==18.||m==31.){
    float id=floor(vUv.x+.00001);
    vec2 at=vec2((mod(id,4.)+fract(vUv.x))*.25,1.-(floor(id/4.)+1.-vUv.y)/${signRows}.);
    float letters=texture2D(uSign,at).a;
    c=mix(c,vec3(.998,.985,.934),letters);
    glow=c*(1.-uDay)*(m==31.?.94:.45)*(id>=${signStart}.?letters:1.);
  }else if(m==19.){
    c*=.64+.561*lum(tile(vUv/vec2(.77,3.),11.))-.41*lines(vUv.x*6.,.019);
  }else if(m==20.) {
    c*=.18+1.42*lum(tile(vUv/vec2(1.,1.76),11.));
  }else if(m==21.){
    float side=abs(vUv.x-.5)*2.;
    float len=vUv.y;
    float cut=fract(len*38.-side*1.24);
    float width=sqrt(sat(1.-(len-.42)*(len-.42)*3.1));
    if(side>width|| (side>.078&&cut<.135+.26*side))discard;
    c*=.72+.47*cut;
  }else if(m==22.) {
    if(max(lines(vUv.x*7.,.095),lines(vUv.y*1.48,.022))<.33)discard;
  }else if(m==28.){
    // Keep the wire fine even when several links fall within one pixel.
    vec2 q=vec2(vUv.x-vUv.y,vUv.x+vUv.y)*11.;
    vec2 footprint=max(fwidth(q),vec2(.001));
    vec2 delta=abs(fract(q+.5)-.5);
    // Pixel coverage across the two wire directions. Widening the strands
    // at a distance darkens the view through successive fences.
    vec2 aa=min(footprint*.5,vec2(.5));
    vec2 wire=(min(delta+aa,vec2(.024))-max(delta-aa,vec2(-.024)))/(2.*aa);
    wire=mix(max(vec2(0.),wire),vec2(.048),smoothstep(.36,.92,footprint));
    float cover=(wire.x+wire.y-wire.x*wire.y)*(1.-smoothstep(6.,32.,dist));
    float threshold=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
    if(cover<=threshold)discard;
  }else if(m==23.||m==24.){
    float ribs=lines((m==23.?vUv.x:vUv.y)*9.,.061);
    c*=.934+.125*cos(vUv.x*56.55)-.33*ribs;
    gloss=.087;
  }else if(m==25.){
    vec2 rotated=mat2(.8,-.6,.6,.8)*p;
    float detail=1.36*lum(tile(p/2.77,2.))+.76*lum(tile(rotated/4.21,2.));
    if(abs(p.x-115.)<98.&&abs(p.y+573.)<123.){
      float wear=noise(p*.173)+.381*noise(rotated*.747);
      c=mix(vec3(.362,.458,.204),vec3(.719,.569,.359),smoothstep(.395,.98,wear));
    }
    c*=(.18+detail)*(.888+.224*noise(p*.776));
  }else if(m==29.){
    vec3 p0=vPos/1.642;
    vec3 w=pow(abs(n),vec3(5.));
    w/=max(.001,dot(w,vec3(1.)));
    vec3 leaves=tile(p0.zy,12.)*w.x+tile(p0.xz,12.)*w.y+tile(p0.xy,12.)*w.z;
    c=mix(leaves,vec3(lum(leaves)),.16)*(.375+c*1.267)*(.854+.257*noise(vPos.xz*2.713));
  }else if(m==36.||m==37.){
    vec2 q=vUv*23.;
    float grout=max(lines(q.x,.032),lines(q.y,.033));
    float shimmer=noise(vUv*vec2(1.6,16.)+vec2(0.,uClock*1.51));
    c=c*(.72+.44*noise(floor(q)))+grout*vec3(.18,.187,.183);
    if(m==37.){
      c=mix(c,vec3(.159,.329,.54),.261+shimmer*.21);
      c+=.166*pow(shimmer,4.);
      glow+=(1.-uDay)*vec3(.031,.109,.265)*(.62+shimmer);
    }
    gloss=.68;
  }else if(m==38.){
    float band=lines(vUv.x,.021);
    c*=.933+.105*lum(tile(vUv*.14,8.))-.096*band;
    glow+=vec3(.204,.202,.181)*(1.-uDay);
  }else if(m==39.){
    float seam=max(lines(vUv.x*2.,.0094),lines(vUv.y*2.,.0094));
    c*=(.444+1.16*lum(tile(vUv/3.8,5.)))*(.945+.11*noise(floor(vUv*2.)))*(1.-seam*.152);
    gloss=.12;
  }else if(m==40.){
    c*=.68+noise(vUv*5.)*.5;
    gloss=.86;
  }else if(m==41.){
    c=texture2D(uMural,vUv).rgb;
    c=mix(c,vec3(.853,.772,.679),.049);
    glow+=(1.-uDay)*c*.524;
  }else if(m==42.){
    c*=.887+noise(vUv*4.13)*.132;
    glow+=c*(.218+.357*(1.-uDay));
    gloss=.647;
  }else if(m==43.){
    float vein=noise(vPos.xz*.817+vPos.y*1.61);
    c*=.838+vein*.13+noise(vUv*3.495)*.081;
    c*=1.-.15*max(lines(vUv.x/.75,.004),lines(vUv.y/.75,.004));
    gloss=.247;
  }else if(m==34.){
    c=mix(c,vec3(.68,.736,.78),max(lines(vUv.x*1.76,.013),lines(vUv.y*2.2,.017)));
    gloss=.54;
  }
  if(m==47.)c=texture2D(uGallery,vUv).rgb;
  if(m==49.)c=texture2D(uExhibit,vUv).rgb;
  if(m==50.){
    vec4 shoot=texture2D(uBranches,vec2(vUv.x,1.-vUv.y),-.572);
    if(shoot.a<.36)discard;
    c*=shoot.rgb;
    n=normalize(n+vec3(.0,.54,.0));
    glow+=c*(.106+.166*pow(sat(dot(eye,uSun)),3.))*uDay;
  }
  if(m==52.){
    vec2 p=vUv*.84;
    // Refracted caustics across the lining, separate from the moving surface.
    vec2 q=p*7.9+vec2(.41*sin(p.y*3.6+uClock*.47),.49*cos(p.x*3.3-uClock*.51));
    float a=sin(q.x+.95*sin(q.y+uClock*.11))*.5+sin(q.y+cos(q.x-uClock*.44))*.5;
    float b=sin(dot(q,vec2(.7,.77))+a*2.51-uClock*.51);
    float play=pow(max(0.,1.-abs(a+b*.4)),6.)+.57*pow(max(0.,1.-abs(b+.36*a)),4.);
    float grout=max(lines(vUv.x*10.,.026),lines(vUv.y*10.,.026));
    c=c*(.87+.20*noise(floor(vUv*10.)))+.056*grout;
    glow+=(.17*c+play*vec3(.058,.149,.166))*uDay+vec3(.0,.098,.241)*(1.-uDay);
    gloss=.16;
  }
  if(m==59.){
    vec3 r=reflect(eye,n);
    float a=dot(p,vec2(.74214,.67025));
    float grain=noise(vec2(a*17.5,vPos.y*28.1));
    float stain=noise(vec2(a*4.12,vPos.y*.77));
    c*=.921+.072*grain+.052*stain;
    glow=c*(.071+.104*smoothstep(-.4,.83,r.y))*uDay;
    gloss=.386;
  }
  if(m==60.||m==61.){
    vec3 reflected=reflect(eye,n);
    float f=pow(1.-abs(dot(eye,n)),3.);
    float horizon=smoothstep(-.027,.25,reflected.y);
    vec3 lightBand=mix(vec3(.106,.112,.099)*(.19+.81*uDay),sky(reflected),horizon);
    float clearcoat=m==60.?.053+.17*f:.246+.462*f;
    glow+=lightBand*clearcoat;
    c*=1.-clearcoat;
    gloss=m==60.?.342:.435;
  }
  if(m==63.){
    glow=c*mix(1.27,.193,uDay);
    gloss=.162;
  }
  if(m==64.){
    vec2 q=vUv*13.;
    vec2 band=mix(.5+.5*tanh(4.*sin(6.283185*q)),vec2(.5),smoothstep(.18,.62,fwidth(q)));
    float check=.29*(band.x+band.y)+.24*band.x*band.y;
    c=mix(c,vec3(.952,.875,.756),check)*(.932+.144*noise(vUv*248.));
    gloss=.035;
  }
  if(m==65.){
    // Small labels share each solid bundle. Fade toward the colour of the
    // whole pack beyond the aisle, where single labels are smaller than a pixel.
    vec2 q=vUv*vec2(6.98,3.421);
    vec2 uv=fract(q);
    float variation=noise(floor(q)*7.31);
    float design=hash(c.rg+c.b);
    float wrap=1.-smoothstep(.217,.273,abs(uv.y-.561+(design-.5)*.32*(uv.x-.5)));
    float logo=1.-smoothstep(.159,.241,length((uv-vec2(.53,.585))*vec2(.775,1.35)));
    if(design<.335){
      wrap=.87*(1.-smoothstep(.33,.39,abs(uv.x-.5)));
      logo=1.-smoothstep(.104,.128,abs(uv.y-.613+.079*cos(uv.x*5.)));
    }else if(design<.634){
      wrap=1.-smoothstep(.16,.21,abs(uv.y-.672));
      logo=1.-smoothstep(.06,.1,abs(uv.y-.651));
    }
    float near=(1.-smoothstep(.087,.51,length(fwidth(q))))*(1.-step(.83,abs(n.y)));
    vec3 label=mix(vec3(.913,.855,.693),vec3(.611,.391,.071),step(.754,variation));
    float tag=(1.-smoothstep(.278,.321,abs(uv.x-.5)))*(1.-smoothstep(.032,.046,abs(uv.y-.357)));
    vec3 pack=mix(c,label,(.341+design*.579)*wrap*(1.-logo))*(1.-tag*.631);
    pack*=.53+.52*pow(max(0.,sin(uv.x*3.14159)),.39);
    pack*=.71+.302*smoothstep(.0,.147,uv.y)*(1.-smoothstep(.793,1.,uv.y));
    pack*=1.-.57*max(lines(q.x,.019),lines(q.y,.036));
    c=mix(c,pack,near);
    gloss=.16;
  }
  if(m==66.){
    float u=vUv.x*6.7;
    float fade=1.-smoothstep(.17,.87,fwidth(u));
    c*=1.-(.075+.05*sin(6.28318*u))*fade-.263*lines(u,.12)*fade;
    c*=.97+.052*noise(vUv*vec2(6.7,.27));
    gloss=.135;
  }
  if(m==67.){
    vec2 q=vUv/.60;
    c*=.974+.06*noise(floor(q)*2.141)-.138*max(lines(q.x,.006),lines(q.y,.006));
    gloss=.21;
  }
  if(m==69.){
    float stripe=67.*(vUv.x+.0026*sin(47.*vUv.y));
    float fine=1.-smoothstep(.21,.63,fwidth(stripe));
    c*=1.+.186*cos(6.283185*stripe)*fine+.022*noise(vUv*132.);
    gloss=.069;
  }
  if(m==68.){
    float band=vUv.y+.017*noise(vUv*vec2(2.,5.))+.003*sin(6.6*vUv.x);
    float cut=noise(vec2(vUv.x*1.93,band*132.));
    c*=.949+.057*noise(vec2(vUv.x*.664,band*15.))+.047*cut;
    gloss=.237;
  }
  if(m==62.){
    float tread=1.-smoothstep(.067,.078,abs(vUv.x));
    float cut=lines(vUv.x*31.,.078);
    float block=lines(vUv.y*64.+.407*abs(sin(vUv.x*63.)),.094);
    c*=1.-tread*max(.61*cut,.29*block);
    gloss=.019;
  }
  if(m==46.){
    vec2 q=vec2(dot(vPos.xz,vec2(.870936,-.491397)),vPos.y);
    float aged=noise(q*1.94)*.55+noise(q*vec2(12.,5.))*.28+noise(q*57.)*.17;
    float streak=noise(q*vec2(20.24,.45)+vec2(0.,aged));
    c=mix(c,vec3(.241,.218,.158),smoothstep(.485,.779,aged+.128*streak)*.44);
    c*=.893+.212*noise(q*vec2(46.,3.21));
    gloss=.19;
  }
  if(m==45.){
    glow+=c*mix(.755,.146,uDay);
    gloss=.394;
  }
  float shade=m==2.?1.:visibility(vPos,n);
  vec3 lit=light(n,shade);
  float spec=pow(max(dot(reflect(eye,n),uSun),0.),24.);
  vec3 outRgb=c*lit+glow+uKey*shade*spec*gloss;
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
  if(m!=2. && m!=45. && uDay<.997 && uStreet>.5){
    vec2 uv=vec2(p.x,-p.y)/uSize+.5;
    vec4 field=texture2D(uLights,uv);
    vec2 incoming=(field.gb*255.-128.)/max(12.,125.*field.r);
    float facing=clamp(n.y+dot(incoming,n.xz)*.94,0.,1.);
    float low=1.-smoothstep(5.4,10.9,vPos.y-(field.a*255.-32.));
    float lamps=field.r*low*(.32+.68*facing);
    outRgb+=c*vec3(1.03,.755,.484)*(1.-uDay)*lamps;
  }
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
  if(abs(vPos.x+1573.)<30.&&abs(vPos.z+104.)<33.)outRgb=atlanticaLight(vPos,n,m,c,outRgb);
  if(abs(vPos.x+1574.)<15.&&abs(vPos.z-184.)<15.)outRgb=receptionLight(vPos,n,m,c,outRgb);
  if(abs(vPos.x+1370.)<53.&&abs(vPos.z+193.)<45.)outRgb=hotelLight(vPos,n,m,c,outRgb);
  if(abs(vPos.x+593.)<8.&&abs(vPos.z+1628.)<8.)outRgb=museumLight(vPos,n,m,c,outRgb);
  if(abs(vPos.x+2580.)<43.&&abs(vPos.z-1422.)<41.)outRgb=marketLight(vPos,n,m,c,outRgb);
  if(abs(vPos.x+2490.)<17.&&abs(vPos.z-1419.)<11.)outRgb=aircraftLight(vPos,n,m,c,outRgb);
  if(abs(vPos.x+479.)<13.&&abs(vPos.z+1459.)<12.)outRgb=chapelLight(vPos,n,m,c,outRgb);
  if(abs(vPos.x+1069.)<11.&&abs(vPos.z+1011.)<11.)outRgb=socorroLight(vPos,n,m,c,outRgb);
  if(abs(p.x+16.)<14.&&abs(p.y+1518.)<14.){
    vec2 st=mat2(-.83016198,.55752227,.55752227,.83016198)*(p+vec2(12.601,1512.898));
    float width=1.-smoothstep(6.91,7.679,abs(st.x-.249));
    float tent=width*(1.-smoothstep(6.37,7.51,abs(st.y+6.652)));
    float warm=.434+.091*cos(st.x*2.6395)*cos(st.y*2.359);
    float lip=width*(1.-smoothstep(.074,1.126,abs(st.y)))*(1.-smoothstep(1.18,1.895,vPos.y));
    float spot=.14+.86*pow(.5+.5*cos((st.x-.553)*5.388),2.);
    float blue=max(0.,1.-length(vec3(.532*st.x,st.y,vPos.y-5.147)));
    outRgb+=c*(tent*warm*(1.-smoothstep(4.867,6.242,vPos.y))+lip*spot*1.99)*mix(vec3(1.199,.895,.619),vec3(.247,.221,.201),uDay);
    outRgb+=vec3(.054,.261,.572)*blue*mix(1.,.11,uDay);
  }
  if(abs(p.x+36.)<26.&&abs(p.y+1504.)<26.){
    vec2 st=mat2(-.75154313,.65968396,.65968396,.75154313)*(p+vec2(24.323,1502.056));
    float room=(1.-smoothstep(7.81,8.88,abs(st.x-.41)))*(1.-smoothstep(4.,6.12,abs(st.y+8.4)));
    float tent=(1.-smoothstep(6.771,8.47,abs(st.x-16.48)))*(1.-smoothstep(4.995,7.,abs(st.y+5.97)));
    float door=max(0.,1.-.177*distance(st,vec2(.17,-1.87)));
    float yard=max(0.,1.-.159*distance(st,vec2(13.26,-14.56)));
    float light=(room*.569+tent*.483+door*.637+yard*.519)*(.856+.152*cos(st.x*1.779)*cos(st.y*1.526));
    outRgb+=c*light*mix(vec3(1.28,.923,.611),vec3(.271,.231,.186),uDay)*(1.-smoothstep(4.78,7.42,vPos.y));
  }
  if(abs(p.x+1137.)<55.&&abs(p.y+1519.)<48.){
    vec2 st=mat2(.79473253,-.606959802,-.606959802,-.79473253)*(p+vec2(1126.45,1447.16));
    // Red concession apron in the branch photo. Preserve the service
    // lane's original walkable triangles and all neighbouring roads.
    if(m==9.&&abs(st.y-69.7)<3.9&&st.x>17.&&st.x<51.1){
      float paint=smoothstep(17.,20.2,st.x)*(1.-smoothstep(47.5,51.1,st.x));
      outRgb*=mix(vec3(1.),vec3(1.777,.771,.741),paint*(.701+.193*noise(st*.69)));
    }
    vec2 pump=mat2(.99985,-.017278,.017278,.99985)*(st-vec2(39.906,46.674));
    float roof=(1.-smoothstep(6.978,9.431,abs(pump.x)))*(1.-smoothstep(11.873,14.98,abs(pump.y)));
    vec2 a=vec2(min(abs(abs(pump.x)-5.983),abs(abs(pump.x)-1.616)),mod(pump.y+2.404,4.808)-2.404);
    float light=roof*(.511+.237*exp(-.363*dot(a,a)))*(1.-smoothstep(50.211,50.539,vPos.y));
    outRgb+=c*light*mix(vec3(1.136,1.047,.934),vec3(.224,.203,.187),uDay);
    float laundry=(1.-smoothstep(1.966,2.173,abs(st.x-9.769)))*(1.-smoothstep(3.776,4.233,abs(st.y-38.774)));
    float room=(1.-smoothstep(5.087,5.713,abs(st.y-47.717)))*(1.-smoothstep(5.713,6.068,abs(st.x-14.008)));
    float shop=laundry*(1.-smoothstep(49.347,49.498,vPos.y))+room*(1.-smoothstep(49.217,49.751,vPos.y));
    outRgb+=c*shop*(.651+.099*cos(st.x*2.527)*cos(st.y*2.339))*mix(vec3(.963,1.014,1.084),vec3(.276,.302,.315),uDay);
    float lip=exp(-.952*abs(st.y-34.913)-.327*abs(st.x-9.76));
    outRgb+=c*lip*(1.-uDay)*.612*vec3(.871,1.157,1.194)*(1.-smoothstep(50.1,50.5,vPos.y));
    float parts=(1.-smoothstep(13.899,14.38,abs(st.x-29.778)))*(1.-smoothstep(5.771,8.44,abs(st.y-83.76)));
    float lamps=.51+.161*cos((st.y-77.946)*2.567)*cos((st.x-29.778)*2.507);
    outRgb+=c*lamps*parts*(1.-smoothstep(48.63,48.99,vPos.y))*mix(vec3(1.036,1.069,1.121),vec3(.367,.352,.352),uDay);
    if(m==67.&&abs(st.y-83.3)<6.6&&abs(st.x-29.778)<14.42){
      vec2 a=abs(st-vec2(27.536,81.776));
      float d=length(max(vec2(abs(a.x-1.999)-.50,a.y-1.16),vec2(0.)));
      d=min(d,length(max(abs(st-vec2(27.923,86.66))-vec2(3.384,.51),vec2(0.))));
      d=min(d,length(max(abs(st-vec2(41.208,82.952))-vec2(.47,3.286),vec2(0.))));
      d=min(d,length(max(abs(st-vec2(36.881,81.927))-vec2(1.55,.25),vec2(0.))));
      outRgb*=1.-.42*exp(-2.53*d);
    }
    if(st.y>76.981&&st.y<77.713&&abs(st.x-29.778)<14.6)
      outRgb+=vec3(.024,.074,.311)*c*(1.-uDay)*smoothstep(48.678,49.096,vPos.y);
  }
  if(abs(p.x+1099.1)<19.&&abs(p.y+1474.55)<19.){
    vec2 st=mat2(.783444049,-.621462325,-.621462325,-.783444049)*(p+vec2(1099.106,1474.552));
    float room=(1.-smoothstep(11.94,12.23,abs(st.x)))*smoothstep(-12.35,-12.01,st.y)*(1.-smoothstep(.045,1.129,st.y));
    room*=smoothstep(45.79,45.974,vPos.y)*(1.-smoothstep(48.794,49.085,vPos.y));
    vec2 lit=mod(st+vec2(1.6595,2.8005),vec2(3.319,3.083))-vec2(1.6595,1.5415);
    float entrance=exp(-.71*abs(st.y-.533))*(1.-smoothstep(11.968,12.922,abs(st.x)))*(1.-smoothstep(48.95,49.6,vPos.y));
    outRgb+=c*(room*(.656+.202*exp(-.784*dot(lit,lit)))+.428*entrance)*mix(vec3(.967,.904,.817),vec3(.381,.364,.367),uDay);
    if(m==67.&&room>.5){
      float d=length(max(abs(st-vec2(3.876,-7.287))-vec2(.894,.193),vec2(0.)));
      d=min(d,length(max(abs(st-vec2(3.867,-9.027))-vec2(.80,.828),vec2(0.))));
      d=min(d,min(11.551-abs(st.x),11.743+st.y));
      d=min(d,length(max(abs(st-vec2(.922,-8.42))-vec2(.398,2.876),vec2(0.))));
      vec2 seat=vec2(min(abs(8.838-st.x),abs(8.746-st.x)),abs(abs(st.y+6.83)-1.21));
      d=min(d,length(max(seat-vec2(1.141,.489),vec2(0.))));
      for(int k=0;k<4;k++){
        float s=k==0?-8.84:(k==1?-5.694:(k==2?4.091:8.669));
        d=min(d,length(max(abs(st-vec2(s,-2.626))-vec2(.86,.824),vec2(0.))));
      }
      outRgb*=1.-.439*exp(-2.976*max(d,0.));
    }
  }
  if(abs(p.x+1115.)<63.&&abs(p.y+1424.)<65.){
    vec2 st=mat2(.79473253,-.606959802,-.606959802,-.79473253)*(p+vec2(1126.45,1447.16));
    float side=st.y> -8.?-30.:-41.54-.534*st.y;
    float width=smoothstep(side-.47,side+.09,st.x)*(1.-smoothstep(24.23,24.7,st.x));
    float hall=width*smoothstep(-69.4,-68.91,st.y)*(1.-smoothstep(-.52,2.63,st.y));
    float ceiling=st.y> -10.76?51.39:58.20-abs(st.y+32.24)*.062;
    hall*=smoothstep(47.16,47.55,vPos.y)*(1.-smoothstep(ceiling-.12,ceiling+.19,vPos.y));
    vec2 lamps=mod(st-vec2(21.24,-11.548)+vec2(2.608,3.4485),vec2(5.216,6.897))-vec2(2.608,3.4485);
    float flux=.576+.196*exp(-.194*dot(lamps,lamps));
    float porch=exp(-.22*distance(st,vec2(-22.95,1.16)))*(1.-smoothstep(50.44,51.97,vPos.y));
    outRgb+=c*(hall*flux+.408*porch)*mix(vec3(.946,.944,.889),vec3(.308,.327,.332),uDay);
    // Contact shadows on the continuous tile floor, even in the shaded hall.
    if(m==67.){
      float i=clamp(floor((st.x+20.46)/5.223+.5),0.,7.);
      float row=abs(st.x+20.46-5.223*i);
      float front=i<2.?28.32:16.213;
      float end=i<1.?35.16:(i<2.?44.06:(i<3.?52.734:(i<4.?60.525:62.936)));
      float edge=max(st.y+front,-st.y-end);
      if(i>=2.)edge=max(edge,2.184-abs(st.y+34.4455));
      float gap=length(max(vec2(row-.76,edge),vec2(0.)));
      vec2 till=vec2(12.492-3.374*clamp(floor((12.492-st.x)/3.374+.5),0.,7.),-7.493);
      gap=min(gap,length(max(abs(st-till)-vec2(.482,1.825),vec2(0.))));
      vec2 bin=vec2(-20.412+5.24*clamp(floor((st.x+20.412)/5.24+.5),-1.,1.),-17.473);
      if(st.y< -20.04&&bin.x> -24.)bin.y=-22.605;
      gap=min(gap,length(max(abs(st-bin)-vec2(.869,1.87),vec2(0.))));
      outRgb*=.441+.559*(1.-exp(-gap*2.17));
    }
    float face=st.x< -25.?2.24:-.33;
    float wash=exp(-.22*abs(57.-vPos.y)-1.56*abs(st.y-face))*smoothstep(51.91,53.,vPos.y);
    outRgb+=c*wash*(1.-uDay)*(.262+.095*cos(st.x*1.54));
  }
  if(abs(p.x+1616.95)<16.&&abs(p.y-440.75)<18.){
    vec2 st=mat2(-.2465813611,-.969122094,-.969122094,.2465813611)*(p+vec2(1616.95,-440.75));
    float inside=smoothstep(-9.347,-9.101,st.y)*(1.-smoothstep(-.134,.116,st.y));
    float flight=(1.-smoothstep(.782,.858,abs(st.x-2.497)))*smoothstep(-7.475,-7.246,st.y);
    float floor2=smoothstep(21.749,21.929,vPos.y);
    float room=(1.-smoothstep(8.473,8.653,abs(st.x)))*(1.-smoothstep(24.819,24.954,vPos.y));
    room*=inside*max(flight,floor2);
    vec2 lamp=mod(st+vec2(.26,3.512),vec2(3.94,3.196))-vec2(1.97,1.598);
    float sunlit=exp(-.59*abs(st.y))*(1.-flight)*uDay;
    float light=room*(.69+.191*exp(-.568*dot(lamp,lamp))+.497*sunlit);
    outRgb+=c*light*mix(vec3(.944,.866,.77),vec3(.436,.421,.409),uDay);
    if(m==67.&&room>.4&&vPos.y<22.022){
      vec2 offset=abs(st-vec2(-4.626,-1.115-1.878*clamp(floor((-st.y-.18)/1.878),0.,2.)));
      float gap=length(max(offset-vec2(.939,.426),vec2(0.)));
      gap=min(gap,length(max(abs(st-vec2(-.56,-2.998))-vec2(1.567,.269),vec2(0.))));
      gap=min(gap,length(max(abs(st-vec2(-1.842,-1.995))-vec2(.288,.751),vec2(0.))));
      gap=min(gap,length(max(abs(st-vec2(4.016,-3.663))-vec2(.461,.931),vec2(0.))));
      gap=min(gap,length(max(abs(st-vec2(7.873,-3.422))-vec2(.461,.931),vec2(0.))));
      gap=min(gap,min(8.359-abs(st.x),9.001+st.y));
      outRgb*=1.-.527*exp(-3.3*max(gap,0.));
    }
    float aisle=inside*(1.-smoothstep(5.201,5.441,abs(st.x+3.796)))*(1.-smoothstep(21.035,21.24,vPos.y));
    vec2 bulb=mod(st+vec2(.632,1.815),vec2(2.589,2.861))-vec2(1.2945,1.4305);
    float wash=(1.-smoothstep(12.28,13.003,abs(st.x+3.468)))*exp(-.756*abs(st.y-1.21))*(1.-smoothstep(22.749,23.12,vPos.y));
    outRgb+=c*(aisle*(.647+.186*exp(-.591*dot(bulb,bulb)))+wash*(.36+.171*cos(st.x*2.448-.692)))*mix(vec3(.883,.863,.831),vec3(.301,.301,.318),uDay);
    if(m==67.&&aisle>.47&&vPos.y<18.071){
      vec2 row=vec2(abs(abs(st.x+4.4645)-1.2895),abs(st.y+3.296));
      float gap=length(max(row-vec2(.354,1.714),vec2(0.)));
      gap=min(gap,length(max(abs(st-vec2(-3.489,-6.774))-vec2(3.177,.335),vec2(0.))));
      outRgb*=1.-.47*exp(-3.968*gap);
    }
  }
  if(abs(p.x+1631.33)<15.&&abs(p.y-460.53)<15.){
    vec2 st=mat2(.425653682,-.904886149,-.904886149,-.425653682)*(p+vec2(1631.33,-460.53));
    float cap=(1.-smoothstep(5.79,9.81,abs(st.x)))*(1.-smoothstep(6.88,10.27,abs(st.y)));
    vec2 bulb=vec2(mod(st.x,3.459)-1.7295,mod(st.y+2.649,5.02)-2.51);
    float aura=(.446+.293*exp(-.634*dot(bulb,bulb)))*cap*(1.-smoothstep(22.49,22.957,vPos.y));
    outRgb+=c*aura*mix(vec3(.956,.939,.862),vec3(.231,.232,.239),uDay);
    if(m==7.){
      float row=abs(abs(st.y+.402)-3.189);
      float ledge=length(max(vec2(abs(st.x)-5.202,row),vec2(0.)));
      outRgb*=1.-.496*exp(-3.*max(ledge-.625,0.));
    }
  }
  if(abs(p.x+1623.6)<24.&&abs(p.y+482.17)<48.){
    vec2 st=mat2(.98891243,-.14849984,-.14849984,-.98891243)*(p+vec2(1623.6,482.17));
    float ceiling=1.-smoothstep(32.58,32.79,vPos.y);
    float coverage=(1.-smoothstep(4.18,7.48,abs(st.x)))*(1.-smoothstep(13.61,17.88,abs(st.y)));
    vec2 bulbs=vec2(abs(st.x)-2.374,mod(st.y,4.72)-2.36);
    float spill=(.454+.285*exp(-.283*dot(bulbs,bulbs)))*coverage*ceiling;
    float shop=(1.-smoothstep(5.79,6.39,abs(st.x)))*(1.-smoothstep(3.78,6.93,abs(st.y+32.6)));
    float lime=exp(-.767*abs(abs(st.y)-14.72)-.64*abs(vPos.y-32.62))*(1.-smoothstep(4.48,6.37,abs(st.x)));
    outRgb+=c*(spill+shop*.674*(1.-smoothstep(30.54,30.85,vPos.y)))*mix(vec3(1.134,1.13,.953),vec3(.241,.257,.211),uDay);
    outRgb+=vec3(.054,.239,.024)*lime*(1.-uDay);
  }
  if(abs(p.x+71.)<25.&&abs(p.y+1461.)<26.){
    vec2 st=mat2(-.70710678,.70710678,.70710678,.70710678)*(p+vec2(64.324,1454.687));
    float room=(1.-smoothstep(9.66,10.37,abs(st.x)))*(1.-smoothstep(5.42,7.18,abs(st.y+13.94)));
    float patio=(1.-smoothstep(14.48,16.21,abs(st.x+2.84)))*(1.-smoothstep(3.716,6.37,abs(st.y+4.116)));
    float beam=room*(.63+.112*cos(st.x*1.345)*cos((st.y+11.825)*1.468));
    beam+=patio*(.404+.099*cos(st.x*1.47)*cos(st.y*1.453))*(1.-smoothstep(3.76,5.3,vPos.y));
    outRgb+=c*beam*mix(vec3(1.158,.957,.735),vec3(.281,.264,.244),uDay)*(.834+.166*max(n.y,0.))*(1.-smoothstep(5.48,6.57,vPos.y));
  }
  if(abs(p.x+78.)<23.&&abs(p.y+1487.)<23.){
    vec2 st=mat2(.60868185,.7934144,.7934144,-.60868185)*(p+vec2(70.525,1492.284));
    float hall=(1.-smoothstep(8.5,9.34,abs(st.x-1.18)))*(1.-smoothstep(8.,9.16,abs(st.y+8.24)));
    float pool=.493+.119*cos(1.75*st.x+.92)*cos(1.77*st.y+2.72);
    float fascia=(1.-smoothstep(.18,1.23,abs(st.y)))*(1.-smoothstep(3.41,4.166,abs(st.x+3.91)));
    float spots=.76+.24*cos(5.1628*(st.x+.853));
    float light=hall*pool*(1.-smoothstep(6.01,8.31,vPos.y));
    outRgb+=c*light*mix(vec3(1.17,.716,.398),vec3(.294,.249,.216),uDay)*(.77+.23*max(n.y,0.));
    outRgb+=c*fascia*spots*mix(.815,.138,uDay)*smoothstep(2.69,4.92,vPos.y)*(1.-smoothstep(5.23,5.53,vPos.y))*vec3(.787,.867,1.);
    float backWall=(1.-smoothstep(.33,1.7,abs(st.y+16.68)))*(1.-smoothstep(5.95,6.46,vPos.y));
    outRgb+=c*backWall*(.342+.061*cos(3.927*(st.x-7.059)))*vec3(1.21,1.,.82);
    // Diffuse contact under the rows of chairs and tables.
    if(m==39.&&n.y>.8&&vPos.y<3.237&&st.y<0.){
      vec2 low=vec2(min(abs(st.x+.412),abs(st.x-4.527-2.04*clamp(round((st.x-4.527)/2.04),0.,2.))),
                    min(abs(st.y+1.394),abs(st.y+3.719)));
      vec2 high=vec2(min(min(abs(st.x+5.235)-1.009,abs(st.x+.52)),abs(st.x-4.712-2.035*clamp(round((st.x-4.712)/2.035),0.,2.))),
                     min(abs(st.y+8.369),abs(st.y+11.244)));
      vec2 u=(st.y< -6.?high:low)*vec2(1.478,.984);
      outRgb*=1.-.53*exp(-dot(u,u)*2.5);
    }
  }
  if(abs(p.x+1047.43)<42.&&abs(p.y+1480.57)<42.){
    vec2 st=mat2(.98928459,-.146,-.146,-.98928459)*(p+vec2(1047.43,1480.57));
    vec2 hall=abs(st-vec2(2.5,-3.));
    vec2 wing=abs(mat2(.866,-.5,.5,.866)*(st-vec2(11.6,21.3)));
    vec2 bus=abs(st-vec2(11.676,-9.493));
    float bay=(1.-smoothstep(7.,13.,hall.x))*(1.-smoothstep(16.,25.,hall.y));
    float wait=(1.-smoothstep(11.,19.,wing.x))*(1.-smoothstep(6.,12.,wing.y));
    float cabin=(1.-smoothstep(1.,1.9,bus.x))*(1.-smoothstep(5.7,6.9,bus.y));
    float roof=1.-smoothstep(45.84,47.49,vPos.y);
    float rows=.55+.125*cos(.979*hall.x)*cos(.693*st.y+1.845);
    float wash=max(bay,wait)*rows*mix(1.,.18,uDay);
    float led=cabin*(.461+.117*cos(2.938*bus.y))*mix(1.,.182,uDay);
    outRgb+=roof*c*(wash*vec3(.991,.986,.966)+led*vec3(.903,.982,1.))*(.634+.366*max(n.y,0.));
    if(m==9.)outRgb*=1.-.66*(1.-smoothstep(.73,1.73,bus.x))*(1.-smoothstep(4.9,6.37,bus.y));
  }
  if(uDay<.995&&abs(p.x-534.)<45.&&abs(p.y+2097.)<45.){
    vec2 q=mat2(.781575977,-.623810061,-.623810061,-.781575977)*(p-vec2(534.065,-2097.006));
    float fall=(1.-smoothstep(31.,42.,length(q)))*(1.-smoothstep(39.,45.,vPos.y));
    float flood=.55+.11*cos(.429*q.x)*cos(.26*q.y)+.113*cos(.266*q.x+.429*q.y);
    vec2 entry=abs(mat2(.718126,.695913,-.695913,.718126)*(q+vec2(16.92,16.69)));
    float warm=(1.-smoothstep(2.85,6.,entry.x))*(1.-smoothstep(5.,12.7,entry.y));
    outRgb+=fall*c*(1.-uDay)*(.61+.39*max(n.y,0.))*
      mix(flood*vec3(.933,.985,1.),vec3(.812,.657,.498),warm);
  }
  if(uDay<.995&&abs(p.x-115.)<98.&&abs(p.y+573.)<123.){
    vec2 st=mat2(2.,1.,1.,-2.)*(p-vec2(122.06,-591.2))*.4472135955;
    vec2 soccer=abs(st-vec2(.125,.155)),volley=abs(st-vec2(4.07,-51.485));
    vec2 small=abs(st-vec2(9.91,-89.73));
    float wash=(1.-smoothstep(10.,22.,soccer.x))*(1.-smoothstep(17.,27.,soccer.y));
    wash+=(1.-smoothstep(7.,17.,volley.x))*(1.-smoothstep(10.,21.,volley.y));
    wash+=(1.-smoothstep(4.,13.,small.x))*(1.-smoothstep(19.,28.,small.y));
    float drop=1.-smoothstep(5.4,9.,vPos.y);
    float lamps=.582+.157*sin(st.y*.482)*sin(st.x*.3);
    vec2 gate=abs(st-vec2(6.25,-29.287));
    float amber=(1.-smoothstep(10.,17.,gate.x))*(1.-smoothstep(2.,6.8,gate.y))*.59;
    amber+=1.-smoothstep(3.,12.,length(st-vec2(-7.206,44.172)));
    outRgb+=c*drop*(1.-uDay)*(vec3(.912,.961,1.)*wash*lamps*(.524+.476*max(n.y,0.))+
      vec3(1.,.772,.451)*amber);
  }
  if(uDay<.995&&abs(p.x-740.146)<87.&&abs(p.y+186.495)<81.){
    vec2 st=mat2(.93440593,-.35621,-.35621,-.93440593)*(p-vec2(740.146,-186.495));
    vec2 q=abs(st);
    float turf=(1.-smoothstep(46.,54.,q.x))*(1.-smoothstep(33.,43.,q.y));
    float wash=.59+.18*cos((st.x+.8)*.168)+.171*smoothstep(3.,29.,q.y);
    vec2 court=abs(st-vec2(61.,-31.));
    float sand=(1.-smoothstep(9.,13.,court.x))*(1.-smoothstep(7.,11.,court.y));
    vec2 lounge=abs(st-vec2(-12.,43.));
    vec2 hall=abs(st-vec2(57.78,-7.));
    float indoor=(1.-smoothstep(9.6,12.8,lounge.x))*(1.-smoothstep(3.,5.1,lounge.y));
    indoor+=.93*(1.-smoothstep(5.5,8.1,hall.x))*(1.-smoothstep(8.,11.,hall.y));
    float gate=1.-smoothstep(2.,10.,length(st-vec2(59.,9.5)));
    float drop=1.-smoothstep(22.,28.,vPos.y);
    outRgb+=c*(1.-uDay)*drop*(.531+.469*max(n.y,0.))*(
      vec3(.921,.982,1.)*(turf*wash+.53*sand)+vec3(.993,.819,.631)*(.644*indoor+.65*gate));
  }
  if(uDay<.995&&abs(vPos.x+767.16)<86.&&abs(vPos.z+1664.38)<88.){
    vec2 st=mat2(.7889,-.61452159,-.61452159,-.7889)*(vPos.xz+vec2(767.16,1664.38));
    vec2 pitch=abs(st+vec2(1.35,1.8));
    float outer=(1.-smoothstep(30.,39.,pitch.x))*(1.-smoothstep(46.,58.,pitch.y));
    float wash=.54+.29*smoothstep(2.,28.,pitch.x)+.09*cos(pitch.y*.172);
    vec2 court=abs(st-vec2(52.04,-31.815));
    float side=(1.-smoothstep(8.,12.4,court.x))*(1.-smoothstep(17.,24.,court.y));
    float drop=1.-smoothstep(38.,48.,vPos.y);
    outRgb+=c*vec3(.933,.976,1.)*(1.-uDay)*drop*(outer*wash+.63*side)*(.48+.52*max(n.y,0.));
  }
  // One submerged RGB light. The central plume rises from the upper bowl,
  // overflows accelerate downwards and the landing ring spreads outwards.
  if(abs(vPos.x+516.66)<3.58&&abs(vPos.z+1640.77)<3.58){
    vec2 delta=p-vec2(-516.66,-1640.77);
    float r=length(delta),h=vPos.y-33.4471;
    vec3 led=.531+.397*cos(.35*uClock+vec3(2.8,1.,-.26));
    float night=1.-uDay;
    if(m==37.){
      float ring=abs(r-1.66),foam=smoothstep(.48,.81,vColour.r);
      float a=sin(26.*ring-5.74*uClock+1.67*noise(delta*8.));
      float fall=6.3*sqrt(max(0.,2.13-h))-uClock*9.1;
      float pour=noise(delta*27.+vec2(h>2.13?h*10.-uClock*11.:fall,0.));
      vec3 spray=mix(vColour,vec3(.95,.994,1.),pow(pour,3.))*(.724+.55*pour);
      vec3 ripple=vColour*(.96+.13*a)+vec3(.27,.326,.335)*exp(-4.7*ring);
      outRgb=mix(ripple,spray,foam)*(lit*.854+.139)+.18*pow(pour,5.);
      outRgb+=led*night*(.2+.451*foam+.42*exp(-r))*(.72+.523*pour);
    }else if(h<2.2){
      outRgb+=led*c*night*(.08+.324*exp(-.67*r))*(1.-smoothstep(3.1,3.54,r));
    }
  }
  if(abs(vPos.x+246.)<13.&&abs(vPos.z+1658.)<17.)outRgb=sanctuaryLight(vPos,n,m,c,outRgb);
  if(length(vPos.xz-vec2(-250.41,-1698.54))<2.4){
    vec3 spot=vec3(-251.16,25.88,-1699.97)-vPos;
    float hit=.313+.754*max(0.,dot(normalize(spot),n));
    float fade=1.-smoothstep(1.93,2.38,length(vPos.xz-vec2(-250.41,-1698.54)));
    float weight=(1.-uDay)*fade;
    vec3 flood=c*vec3(1.,.837,.711)*hit*.846;
    outRgb=mix(outRgb,outRgb*.577+flood,weight);
  }
  gl_FragColor=vec4(finishColor(haze(outRgb,eye,dist)),1.);
}
`

export function solid(u?:Lighting){
  return new ShaderMaterial({uniforms:u??{},vertexShader:vertex,fragmentShader:fragment,side:DoubleSide})
}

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

import { Color, Matrix4, Texture, Vector2, Vector3 } from 'three'
import type { Assets } from './assets.ts'
import { clamp, rad } from '../world/geo.ts'

export function lighting(a:Assets){
  return {
    uSun:{value:new Vector3()},uDay:{value:1},uGold:{value:0},uStorm:{value:0},uClock:{value:0},
    uKey:{value:new Color()},uFill:{value:new Color()},uHaze:{value:new Color()},
    uSky:{value:a.day},uDusk:{value:a.evening},uAtlas:{value:a.trees},uSign:{value:a.sign},
    uSoil:{value:a.land},uPhoto:{value:a.sat},uOuter:{value:a.far},uTiles:{value:a.tiles},uMural:{value:a.mural},
    uCover:{value:null as Texture|null},uHasCover:{value:0},
    uTreeRadius:{value:0},uBranches:{value:a.branches},
    uGallery:{value:a.gallery},uExhibit:{value:a.exhibit},
    uDepthA:{value:null as Texture|null},uDepthB:{value:null as Texture|null},
    uClipA:{value:new Matrix4()},uClipB:{value:new Matrix4()},uPixel:{value:new Vector2()},
    uShadows:{value:0},uPhotoMix:{value:0},uMirror:{value:0},uReflect:{value:0},uPlane:{value:0},
    uReflection:{value:null as Texture|null},uProjection:{value:new Matrix4()},
    uViewOrigin:{value:new Vector3()},uContours:{value:0},uDatum:{value:738},
    uParked:{value:new Float32Array(32)},uCarCount:{value:0},
    uSize:{value:new Vector2()},uStreet:{value:1},uLights:{value:null as Texture|null}
  }
}
export type Lighting = ReturnType<typeof lighting>

function smooth(x:number,a:number,b:number){
  const f=clamp((x-a)/(b-a),0,1)
  return f*f*(3-2*f)
}

/** Sun direction near July 23 (date of the INPE scene), São Paulo standard time. */
export function sunlight(u:Lighting,hour:number,storm=0){
  const lat=-19.642*rad,decl=20.1*rad,h=(hour-12-.031)*15*rad
  const east=-Math.cos(decl)*Math.sin(h)
  const up=Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(h)
  const north=Math.cos(lat)*Math.sin(decl)-Math.sin(lat)*Math.cos(decl)*Math.cos(h)
  const light=smooth(up,-.18,.12), gold=1-smooth(up,.03,.45), dim=1-storm*.76
  u.uSun.value.set(east,Math.max(.095,up),-north).normalize()
  u.uDay.value=light
  u.uGold.value=gold
  u.uStorm.value=storm
  const d=light*dim
  u.uKey.value.setRGB(.65,.614-.286*gold,.531-.374*gold).multiplyScalar(d*(1+.12*gold))
  u.uFill.value.setRGB(.15+.425*light-.15*gold*light,.205+.411*light-.19*gold*light,.335+.359*light-.18*gold*light)
  u.uHaze.value.setRGB(.051+.75*light+.108*gold*light,.091+.776*light-.253*gold*light,.157+.769*light-.448*gold*light)
}

export const atmosphere=`
uniform vec3 uSun, uKey, uFill, uHaze, uViewOrigin;
uniform float uDay, uGold, uStorm, uClock, uMirror, uPlane;
const float PI=3.14159265359;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
  vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
vec3 haze(vec3 color,vec3 eye,float dist){
  float rho=.000092+uStorm*.00028+.000042*(1.-uDay);
  float f=1.-exp(-rho*max(0.,dist-34.)*(1.+smoothstep(3450.,12800.,dist)*2.65));
  vec3 tint=uHaze+uDay*vec3(1,.72,.56)*pow(max(dot(eye,uSun),0.),7.)*.12;
  return mix(color,tint,sat(f));
}
vec3 light(vec3 n,float shade){
  float face=max(0.,dot(n,uSun));
  float sky=clamp(.84+.18*n.y,.58,1.);
  float soft=face*.89+.11*smoothstep(-.3,.15,dot(n,uSun));
  return uFill*sky+shade*soft*uKey;
}
vec3 finishColor(vec3 c){
  c=max(c,vec3(.0));
  vec3 s=vec3(dot(c,vec3(.26,.61,.13)));
  return mix(s,c,1.035)*(1.-.067*uStorm);
}
`

export const heavens=`
uniform sampler2D uSky, uDusk;
vec3 sky(vec3 ray){
  float disc=sat(dot(ray,uSun));
  float az=(atan(ray.x,-ray.z)-atan(uSun.x,-uSun.z))/(2.*PI);
  float el=asin(clamp(ray.y,-1.,1.))/PI+.5;
  float lift=asin(uSun.y)/PI;
  // A direct offset at the zenith would pinch a full ring of clouds into a
  // single point. Fade the solar correction above the arc of the sun.
  float offset=1.-smoothstep(.784,1.,el);
  vec2 uv=vec2(az+.596,el+(.213-lift)*smoothstep(.48,.64,el)*offset);
  // Explicit LOD avoids a dark meridian where atan wraps at 180°.
  vec3 blue=textureLod(uSky,uv,.15).rgb;
  vec3 peach=textureLod(uDusk,vec2(az+.547,el+(.052-lift)*smoothstep(.5,.60,el)*offset),.15).rgb;
  peach*=mix(vec3(1.12,.70,.38),vec3(.31,.49,.78),smoothstep(-.015,.38,ray.y));
  float bright=pow(disc,27.);
  peach+=vec3(.32,.14,.065)*bright;
  vec3 day=mix(blue*vec3(1.02,1.07,1.13),peach,uGold);
  day=mix(uHaze,day,smoothstep(-.036,.117,ray.y));
  day+=vec3(.45,.4,.31)*(pow(disc,2600.)+.17*pow(disc,11.));
  vec3 night=mix(vec3(.085,.133,.221),vec3(.012,.025,.074),smoothstep(-.16,.58,ray.y));
  vec2 star=ray.xz*633./max(1.,1.+ray.y);
  night+=smoothstep(.994,.9997,hash(floor(star)))*smoothstep(.13,.50,ray.y)*.63*
    (1.-smoothstep(.125,.43,length(fract(star)-.5)));
  vec3 c=mix(night,day,uDay);
  return mix(c,vec3(dot(c,vec3(.25,.5,.25))*.65+.055),uStorm*.89);
}
`

export const shadowRead=`
uniform sampler2D uDepthA, uDepthB;
uniform mat4 uClipA, uClipB;
uniform vec2 uPixel;
uniform float uShadows;
float pcf(sampler2D d,vec3 p,float texel,float bias,mat3 clip,vec3 n){
  float v=0.;
  vec2 q=p.xy/texel-.5;
  vec2 k=fract(q);
  vec2 f=(floor(q)+.5)*texel;
  vec4 a=vec4(texture2D(d,f).x,texture2D(d,f+vec2(texel,0)).x,
    texture2D(d,f+vec2(0,texel)).x,texture2D(d,f+vec2(texel)).x);
  // Project the receiving plane into the sun's orthographic depth map.
  // Compare each tap at its own location to avoid diagonal bands on inclines.
  vec3 pn=clip*n;
  vec3 rx=vec3(clip[0].x,clip[1].x,clip[2].x);
  vec3 rz=vec3(clip[0].z,clip[1].z,clip[2].z);
  vec2 slope=-pn.xy*dot(rz,rz)/(min(pn.z,-.000003)*dot(rx,rx));
  vec2 g=slope*texel;
  vec4 z=vec4(p.z-bias-dot(k,g))+vec4(0.,g.x,g.y,g.x+g.y);
  a=step(z,a);
  v=mix(mix(a.x,a.y,k.x),mix(a.z,a.w,k.x),k.y);
  return .052+.948*v;
}
float visibility(vec3 x,vec3 n){
  if(uShadows<.5 || uDay<.005) return 1.;
  float s=1.-sat(dot(n,uSun));
  float light=1.;
  if(uShadows>1.5) {
    vec3 q=(uClipA*vec4(x+n*(.021+.041*s),1.)).xyz*.5+.5;
    float r=max(abs(q.x-.5),abs(q.y-.5));
    if(r<.497 && abs(q.z-.5)<.5)
      return pcf(uDepthA,q,uPixel.x,.000012+.000025*s,mat3(uClipA),n);
  }
  vec3 q=(uClipB*vec4(x+n*(.2+.52*s),1.)).xyz*.5+.5;
  float r=max(abs(q.x-.5),abs(q.y-.5));
  if(r<.498 && abs(q.z-.5)<.5)
    light=mix(pcf(uDepthB,q,uPixel.y,.000038+.000056*s,mat3(uClipB),n),1.,smoothstep(.46,.5,r));
  return light;
}
`

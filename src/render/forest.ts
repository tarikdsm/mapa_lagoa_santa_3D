import { Box3, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Float32BufferAttribute, ShaderMaterial, Sphere, Vector3 } from 'three'
import { atmosphere, type Lighting } from './light.ts'
import type { World } from '../world/data.ts'
import { root, fadeVertex, fadeFragment } from './crowns.ts'

/** Four separately baked views of each CC0 tree, positioned at a local canopy maximum. */
export function grove(w:World, indices:number[]){
  const geo=new InstancedBufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute([-.5,-.5,0, .5,-.5,0, .5,.5,0, -.5,.5,0],3))
  geo.setIndex([0,1,2,0,2,3])
  const pos=new Float32Array(indices.length*4)
  const variant=new Float32Array(indices.length)
  const bbox=new Box3()
  const v=new Vector3()
  for(const [j,i] of indices.entries()){
    const {x,y,z,height,seed}=root(w,i)
    pos.set([x,y,z,height],j*4)
    variant[j]=seed
    bbox.expandByPoint(v.set(x,y+height*.5,z))
  }
  geo.instanceCount=indices.length
  geo.setAttribute('home',new InstancedBufferAttribute(pos,4))
  geo.setAttribute('seed',new InstancedBufferAttribute(variant,1))
  geo.boundingBox=bbox.expandByScalar(28)
  geo.boundingSphere=bbox.getBoundingSphere(new Sphere())
  return geo
}

const vs=`
#include <common>
#include <logdepthbuf_pars_vertex>
${fadeVertex}
attribute vec4 home;
attribute float seed;
varying vec2 vUv;
varying vec3 vPos;
varying float vTint;
uniform vec3 uSun;
void main(){
  vNear=fade(home);
  if(vNear>=1.){gl_Position=vec4(-2.,0.,0.,1.);return;}
  vec3 origin=home.xyz+vec3(0.,home.w*.48-.055,0.);
  #ifdef CAST
    vec3 eye=uSun;
  #else
    vec3 eye=normalize(cameraPosition-origin);
  #endif
  vec3 right=normalize(cross(vec3(0.,1.,0.),eye)+vec3(.0001,.0,.0));
  vec3 up=normalize(mix(vec3(.0,1.,.0),cross(eye,right),smoothstep(.09,.66,eye.y)));
  float species=mod(seed,3.);
  float col=mod(floor(seed/3.),2.);
  if(eye.y>.38)col=2.;
  if(eye.y>.77)col=3.;
  float size=mix(1.255,1.034,step(.9,species)*(1.-step(1.9,species)));
  vec2 st=position.xy+vec2(.5);
  if(mod(seed,7.)>3.)st.x=1.-st.x;
  vUv=(vec2(col,2.-species)+st*.989+.0055)/vec2(4.,3.);
  vec2 local=position.xy*home.w*size;
  local.x*=.75+mod(seed,383.)/1070.;
  vPos=origin+right*local.x+up*local.y;
  vTint=mod(seed,53.)/53.;
  gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
  #include <logdepthbuf_vertex>
}
`
const fs=`
#include <logdepthbuf_pars_fragment>
${fadeFragment}
varying vec2 vUv;
varying vec3 vPos;
varying float vTint;
uniform sampler2D uAtlas;
${atmosphere}
void main(){
  #include <logdepthbuf_fragment>
  vec4 c=texture2D(uAtlas,vUv,-.465);
  if(c.a<.34||vNear>grain()||(uMirror>.5&&vPos.y<uPlane-.014)) discard;
  #ifdef CAST
    gl_FragColor=vec4(1.);
  #else
    vec3 eye=vPos-cameraPosition;
    vec3 color=c.rgb*mix(vec3(1.16,1.31,1.1),vec3(.874,1.103,1.065),vTint);
    color*=uFill+uKey*.62;
    color+=vec3(.027,.013,.0)*uDay*pow(max(dot(normalize(eye),uSun),0.),3.);
    gl_FragColor=vec4(haze(color,normalize(eye),length(eye)),1.);
  #endif
}
`
export function foliage(u:Lighting,cast=false){
  return new ShaderMaterial({uniforms:u,side:DoubleSide,defines:cast?{CAST:1}:{},vertexShader:vs,fragmentShader:fs})
}

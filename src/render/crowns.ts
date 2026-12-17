import {
  BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute,
  InstancedBufferGeometry, InterleavedBuffer, InterleavedBufferAttribute,
  ShaderMaterial, type Vector3
} from 'three'
import type { World } from '../world/data.ts'
import { atmosphere, shadowRead, type Lighting } from './light.ts'
import { sites } from './sites/index.ts'

/** Source: tools/arvores.mjs. Keep the packed, interleaved mesh on the GPU.
 * The three models are shared by every garden, avenue and wooded hillside. */
export function parseCrowns(raw:ArrayBuffer){
  if(raw.byteLength<28||new DataView(raw).getUint32(0,false)!==0x4c534331)throw Error('Formato de vegetação inválido.')
  const parts=[]
  let pos=4
  for(let j=0;j<3;j++){
    const head=new DataView(raw,pos,8)
    const n=head.getUint32(0,true),m=head.getUint32(4,true)
    if(!n||!m||m%3||n>65535||pos+8+20*n+2*m>raw.byteLength)throw Error('Malha de árvore incompleta.')
    pos+=8
    const geo=new InstancedBufferGeometry()
    const packed=new InterleavedBuffer(new Int16Array(raw,pos,n*10),10)
    pos+=n*20
    geo.setIndex(new BufferAttribute(new Uint16Array(raw,pos,m),1))
    geo.setAttribute('position',new InterleavedBufferAttribute(packed,3,0,true))
    geo.setAttribute('normal',new InterleavedBufferAttribute(packed,3,3,true))
    geo.setAttribute('profile',new InterleavedBufferAttribute(packed,4,6,true))
    geo.instanceCount=0
    parts.push(geo)
    pos+=m*2
  }
  if(pos!==raw.byteLength)throw Error('Dados excedentes na malha de árvores.')
  return parts
}

export async function crownParts(raw:ArrayBuffer){
  const bytes=new Uint8Array(raw)
  if(bytes[0]===31&&bytes[1]===139){
    const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
    return parseCrowns(await new Response(stream).arrayBuffer())
  }
  return parseCrowns(raw)
}

type Plant={x:number;y:number;z:number;height:number;seed:number}

/** Reuse the exact same origins and species indices in the near and far levels. */
export function root(w:World,i:number):Plant{
  const a=w.tree(i)
  const y=i<0?Math.max(w.terrain.y(a.x,a.z),sites(w).access.height(a.x,a.z)):w.terrain.y(a.x,a.z)
  return {...a,y}
}

export class Crowns {
  constructor(readonly parts:InstancedBufferGeometry[]) {
    for(const g of parts){
      g.setAttribute('home',new InstancedBufferAttribute(new Float32Array(4*192),4).setUsage(DynamicDrawUsage))
      g.setAttribute('seed',new InstancedBufferAttribute(new Float32Array(192),1).setUsage(DynamicDrawUsage))
    }
  }
  refresh(w:World,eye:Vector3,radius:number){
    for(const g of this.parts)g.instanceCount=0
    if(!radius)return
    // The host updates every seven metres. Pad the query so plants cannot
    // disappear between refreshes while walking or sweeping the camera.
    for(const id of w.forest.near(eye.x,eye.z,radius*1.17+8)){
      const p=root(w,id)
      const bound=radius*Math.min(1.17,.78+p.height/37)+7.24
      const y=p.y+.48*p.height
      if((p.x-eye.x)**2+(y-eye.y)**2+(p.z-eye.z)**2>bound*bound)continue
      const g=this.parts[p.seed%3],i=g.instanceCount
      const home=g.getAttribute('home'),seed=g.getAttribute('seed')
      if(i>=home.count)throw Error('Muitas árvores próximas para a malha de instâncias.')
      home.setXYZW(i,p.x,p.y,p.z,p.height);seed.setX(i,p.seed)
      g.instanceCount=i+1
    }
    for(const g of this.parts)if(g.instanceCount){
      g.getAttribute('home').needsUpdate=true
      g.getAttribute('seed').needsUpdate=true
    }
  }
  dispose(){
    for(const g of this.parts)g.dispose()
  }
}

export const fadeVertex=`
uniform float uTreeRadius;
uniform vec3 uViewOrigin;
varying float vNear;
float fade(vec4 origin){
  if(uTreeRadius<.01)return 0.;
  float radius=uTreeRadius*min(1.17,.78+origin.w/37.);
  float d=distance(uViewOrigin,origin.xyz+vec3(0.,origin.w*.48,0.));
  return 1.-smoothstep(.79*radius,max(radius,.001),d);
}
`

export const fadeFragment=`
varying float vNear;
float grain(){
  return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
}
`

const vs=`
#include <common>
#include <logdepthbuf_pars_vertex>
${fadeVertex}
attribute vec4 home,profile;
attribute float seed;
varying vec3 vPos,vNormal;
varying vec2 vUv;
varying float vTint,vValue;
flat varying float vType;
void main(){
  vNear=fade(home);
  if(vNear<=.0001){gl_Position=vec4(-2.,0.,0.,1.);return;}
  float angle=mod(seed*2.399963,6.283185);
  mat2 turn=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
  vec3 p=position*(32767./28512.);
  float trunk=mod(seed,3.)<.5 ? mix(.58,1.,smoothstep(.061,.395,p.y)) : 1.;
  p.xz=turn*p.xz*(.75+mod(seed,383.)/1070.)*trunk;
  vNormal=normal;
  vNormal.xz=turn*vNormal.xz;
  vPos=home.xyz+p*home.w;
  vType=floor(profile.z*32767.+.5);
  vValue=profile.w;
  vUv=(clamp(profile.xy,.003,.997)+vec2(mod(seed,3.),step(1.5,vType)))/vec2(3.,2.);
  vTint=mod(seed,53.)/53.;
  gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
  #include <logdepthbuf_vertex>
}
`
const fs=`
#include <logdepthbuf_pars_fragment>
${fadeFragment}
${atmosphere}
#ifndef CAST
${shadowRead}
#endif
varying vec3 vPos,vNormal;
varying vec2 vUv;
varying float vTint,vValue;
flat varying float vType;
uniform sampler2D uBranches;
void main(){
  #include <logdepthbuf_fragment>
  if(uMirror>.5&&vPos.y<uPlane-.014)discard;
  if(vNear<1.&&grain()>=vNear)discard;
  vec4 pixel=texture2D(uBranches,vUv,-.57);
  #ifdef CAST
    if(vType>1.5&&pixel.a<.698)discard;
    gl_FragColor=vec4(1.);
  #else
    if(vType>1.5&&pixel.a<.436)discard;
    vec3 ray=vPos-cameraPosition;
    vec3 eye=normalize(ray);
    vec3 n=normalize(vNormal);
    vec3 c;
    if(vType>1.5){
      float shade=visibility(vPos,uSun);
      float trans=pow(max(0.,dot(eye,uSun)),3.);
      float face=.52+.48*dot(n,uSun);
      c=pixel.rgb*mix(vec3(1.091,1.138,.99),vec3(.76,.952,.878),vTint);
      c*=vValue*(uFill*1.033+uKey*(.24+.385*face+.52*shade+.428*trans));
      c+=vec3(.074,.06,.012)*trans*uDay*shade;
    }else{
      float shade=visibility(vPos,dot(n,uSun)>.06?n:uSun);
      c=vType>.5 ? vec3(.294,.248,.189) : pixel.rgb;
      c*=vValue*light(n,shade)*1.125;
    }
    gl_FragColor=vec4(haze(c,eye,length(ray)),1.);
  #endif
}
`

export function branches(u:Lighting,cast=false) {
  return new ShaderMaterial({uniforms:u,side:DoubleSide,defines:cast?{CAST:1}:{},vertexShader:vs,fragmentShader:fs})
}

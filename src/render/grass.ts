import {
  DoubleSide, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3
} from 'three'
import { clamp, contains, extent, inside, random, Spatial, type Ring } from '../world/geo.ts'
import { plannedGarden } from '../world/landmark-ids.ts'
import { Survey } from '../world/survey.ts'
import type { World } from '../world/data.ts'
import { atmosphere, shadowRead, type Lighting } from './light.ts'

const vs=`
#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec4 home,shape;
uniform float uClock,uStorm,uGrassRadius;
uniform vec3 uViewOrigin;
varying vec3 vPos;
varying vec3 vColour;
void main(){
  float dist=distance(home.xyz,uViewOrigin);
  float fade=1.-smoothstep(uGrassRadius*.53,uGrassRadius,dist);
  if(fade<.008){gl_Position=vec4(-2.,0.,0.,1.);return;}
  float a=shape.x;
  mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
  vec2 q=turn*position.xz;
  // Keep the blade roots on the same local slope as the terrain.
  float rise=position.y*home.w*fade*(1.+.22*sin(uv.y*31.23+a*2.));
  vec2 wind=vec2(.91,-.41);
  float sway=sin(dot(home.xz,wind)*.86+uClock*1.96)+.27*sin(home.z*2.56+uClock*4.03+a);
  q+=wind*rise*(.09+.124*uStorm)*sway*uv.x;
  vPos=home.xyz+vec3(q.x,dot(q,shape.zw)+rise-.012,q.y);
  float dry=clamp(shape.y+.21*(uv.y-.5),0.,1.);
  vec3 tip=mix(vec3(.458,.562,.207),vec3(.792,.66,.339),dry);
  vColour=tip*(.65+.57*uv.y)*(.48+.59*uv.x);
  gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
  #include <logdepthbuf_vertex>
}`

const fs=`
#include <logdepthbuf_pars_fragment>
${atmosphere}
${shadowRead}
varying vec3 vPos;
varying vec3 vColour;
uniform sampler2D uLights;
uniform float uStreet;
uniform vec2 uSize;
void main(){
  #include <logdepthbuf_fragment>
  vec3 up=vec3(0.,1.,0.);
  float shade=visibility(vPos,up);
  vec3 eye=normalize(vPos-cameraPosition);
  float through=pow(max(0.,dot(eye,uSun)),4.);
  vec3 c=vColour*(light(up,shade)+shade*uKey*.38*through);
  if(uDay<.997&&uStreet>.5)c+=vColour*vec3(1.03,.735,.411)*(1.-uDay)*texture2D(uLights,vec2(vPos.x,-vPos.z)/uSize+.5).r;
  gl_FragColor=vec4(finishColor(c),1.);
}`

const capacity=16384
/** A tuft of bent, tapered blades in metres. No camera-facing cards. */
function tuft(){
  const g=new InstancedBufferGeometry(),rng=random(136369)
  const position:number[]=[],uv:number[]=[],index:number[]=[]
  for(let k=0;k<24;k++){
    const phi=k*2.39996,r=.224*Math.sqrt(rng()),x=Math.cos(phi)*r,z=Math.sin(phi)*r
    const a=rng()*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a)
    const height=.086+.152*rng(),bend=.035+.079*rng(),width=.004+.009*rng(),tone=rng()
    const at=(v:number,side:number)=>{
      const b=bend*v*(.31+v*.69)
      position.push(x+dx*b-side*width*dz,height*v,z+dz*b+side*width*dx)
      uv.push(v,tone)
    }
    const i=position.length/3
    at(0,-1);at(0,1);at(.57,-.69);at(.57,.69);at(1,0)
    index.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4)
  }
  g.setAttribute('position',new Float32BufferAttribute(position,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(index)
  for(const key of ['home','shape'])g.setAttribute(key,
    new InstancedBufferAttribute(new Float32Array(4*capacity),4).setUsage(DynamicDrawUsage))
  g.instanceCount=0
  return g
}

/** Reuse 8 m patches between steps. Morph the blades out before dropping
 * a patch. A move of up to seven metres cannot uncover the cache edge. */
export class Grass {
  readonly geometry=tuft()
  readonly mesh:Mesh<InstancedBufferGeometry,ShaderMaterial>
  private readonly survey:Survey
  private readonly grounds=new Spatial<Ring>(16)
  private readonly patches=new Map<number,Float32Array>()
  private readonly previous=new Vector3(Infinity,Infinity,Infinity)
  private readonly range={value:0}
  constructor(readonly world:World,u:Lighting){
    this.survey=new Survey(world)
    for(const z of world.zones)if(z.kind==='pitch'||z.kind==='swimming_pool')this.grounds.add(z.xy,extent(z.xy))
    this.mesh=new Mesh(this.geometry,new ShaderMaterial({
      uniforms:{...u,uGrassRadius:this.range},side:DoubleSide,vertexShader:vs,fragmentShader:fs
    }))
    this.mesh.name='Vegetação rasteira'
    this.mesh.visible=false;this.mesh.frustumCulled=false;this.mesh.renderOrder=2
  }
  private patch(i:number,j:number,key:number){
    const found=this.patches.get(key)
    if(found)return found
    const w=this.world,s=this.survey,rng=random(key^0xa128ed5)
    const u=i*8+4,v=j*8+4
    const plots=[...w.structures.near(u,v,4.4),...w.waters.near(u,v,4.4)]
      .filter(p=>p.minX<=u+4.4&&p.maxX>=u-4.4&&p.minZ<=v+4.4&&p.maxZ>=v-4.4)
    const grounds=this.grounds.near(u,v,4.4)
    const blocked=(x:number,z:number)=>{
      if(s.pavingAt(x,z)>=0||s.access.height(x,z)>-Infinity)return true
      for(const p of plots)if(x>=p.minX&&x<=p.maxX&&z>=p.minZ&&z<=p.maxZ&&inside(x,z,p))return true
      for(const ring of grounds)if(contains(x,z,ring))return true
      return false
    }
    const stems:number[]=[]
    for(let k=0;k<256;k++){
      const x=i*8+((k%16)+rng())*.5,z=j*8+((k>>4)+rng())*.5
      const type=w.cover!.at(x,z)
      if(!type||type.paving>.4||plannedGarden(x,z))continue
      // Unmown, pale grass along the high ridge east of the urban area.
      // Fade with elevation and ground cover so the transition is gradual.
      const ridge=x>2350?clamp((w.terrain.y(x,z)-99)/48,0,1)*clamp((x-2350)/451,0,1):0
      const pasture=ridge*clamp((type.vegetation-.115)*4.6,0,1)
      if(type.vegetation+.28*pasture<.31)continue
      const patch=.5+.26*Math.sin(x*1.37+z*.72)+.24*Math.cos(z*2.31-x*.91)
      if(rng()>(type.vegetation-.28+.64*pasture)*(.6+patch*1.24))continue
      // Clear the span of the clump as well as its centre at kerbs and paths.
      if(blocked(x,z)||blocked(x-.34,z-.34)||blocked(x+.34,z-.34)||
         blocked(x-.34,z+.34)||blocked(x+.34,z+.34))continue
      const y=w.terrain.y(x,z)
      const dx=(w.terrain.y(x+.15,z)-w.terrain.y(x-.15,z))/.3
      const dz=(w.terrain.y(x,z+.15)-w.terrain.y(x,z-.15))/.3
      const dry=clamp(.072+1.12*type.earth+.36*rng()-.27*patch+.46*pasture,0,1)
      const height=(.39+.57*rng()+.47*patch)*(1.+1.18*pasture)
      stems.push(x,y,z,height,rng()*6.283,dry,dx,dz)
    }
    const result=Float32Array.from(stems)
    this.patches.set(key,result)
    return result
  }
  update(eye:Vector3,quality:number,active:boolean){
    const w=this.world
    const radius=active&&w.cover?[0,10,17,25][quality]:0
    if(radius===this.range.value&&eye.distanceToSquared(this.previous)<49)return
    this.range.value=radius;this.previous.copy(eye)
    const g=this.geometry,home=g.getAttribute('home'),shape=g.getAttribute('shape')
    let n=0
    if(radius&&eye.y-w.terrain.y(eye.x,eye.z)<radius+14){
      const r=radius+7.5,keep=new Set<number>()
      for(let j=Math.floor((eye.z-r)/8);j<=Math.floor((eye.z+r)/8);j++){
        for(let i=Math.floor((eye.x-r)/8);i<=Math.floor((eye.x+r)/8);i++){
          const key=i+j*2048
          if((eye.x-i*8-4)**2+(eye.z-j*8-4)**2>(r+5.66)**2)continue
          keep.add(key)
          const p=this.patch(i,j,key)
          for(let k=0;k<p.length;k+=8){
            if((p[k]-eye.x)**2+(p[k+1]-eye.y)**2+(p[k+2]-eye.z)**2>r*r)continue
            home.setXYZW(n,p[k],p[k+1],p[k+2],p[k+3])
            shape.setXYZW(n,p[k+4],p[k+5],p[k+6],p[k+7])
            n++
          }
        }
      }
      for(const key of this.patches.keys())if(!keep.has(key))this.patches.delete(key)
    }else this.patches.clear()
    if(n>capacity)throw Error('Densidade de vegetação acima da capacidade.')
    g.instanceCount=n
    this.mesh.visible=n>0
    if(n)home.needsUpdate=shape.needsUpdate=true
  }
  dispose(){
    this.patches.clear()
    this.geometry.dispose();this.mesh.material.dispose()
  }
}

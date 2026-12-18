import {
  DepthTexture, DoubleSide, MeshDepthMaterial, NearestFilter, OrthographicCamera, PerspectiveCamera,
  Scene, ShaderMaterial, UnsignedIntType, Vector3, WebGLRenderTarget, type WebGLRenderer, type Mesh, type Material
} from 'three'
import type { Lighting } from './light.ts'
import type { Quality,World } from '../world/data.ts'
import { closest, inside } from '../world/geo.ts'

/** A single render target follows the nearest shore. Do not project a reflection
 * from one water elevation into a different lake seen in the same frame. */
export function mirrorLevel(w:World,eye:{x:number;y:number;z:number}){
  const {x,y,z}=eye
  let best=Infinity,level:number|undefined
  for(const l of w.lakes){
    if(y<=l.level+.081||y>=l.level+620)continue
    const reach=Math.min(580,99+Math.sqrt(l.area)*.48)
    const lower=Math.hypot(Math.max(0,l.minX-x,x-l.maxX),Math.max(0,l.minZ-z,z-l.maxZ))
    if(lower>=best||lower>=reach)continue
    if(!lower&&inside(x,z,l))return l.level
    const d=closest(x,z,l.xy,true).distance
    if(d<best&&d<reach){best=d;level=l.level}
  }
  return level
}

function shadowTarget(res:number){
  const depthTexture=new DepthTexture(res,res,UnsignedIntType)
  depthTexture.minFilter=depthTexture.magFilter=NearestFilter
  return new WebGLRenderTarget(res,res,{depthTexture,magFilter:NearestFilter,minFilter:NearestFilter})
}

class SunCamera {
  camera=new OrthographicCamera(-1,1,1,-1,1,2000)
  target=shadowTarget(1)
  last=new Vector3(Infinity,Infinity,Infinity)
  lastSun=new Vector3()
  lastSpan=0
  redraw=true
  configure(u:Lighting,center:Vector3,span:number,res:number,far:boolean){
    if(this.target.width!==res){
      this.target.dispose()
      this.target=shadowTarget(res)
      this.redraw=true
    }
    if(!this.redraw && this.last.distanceToSquared(center)<(span*.155)**2 && this.lastSpan===span &&
      this.lastSun.distanceToSquared(u.uSun.value)<.000018)return false
    this.last.copy(center)
    this.lastSun.copy(u.uSun.value)
    this.lastSpan=span
    const k=this.camera
    k.left=k.bottom=-span*.5
    k.right=k.top=span*.5
    k.far=far?9400:1080
    k.position.copy(center).addScaledVector(u.uSun.value,k.far*.5)
    k.lookAt(center)
    k.updateProjectionMatrix()
    k.updateMatrixWorld()
    this.redraw=false
    return true
  }
}

export interface PassObjects {
  opaque:ReadonlySet<Material>
  foliage:Material
  foliageDepth:Material
  branches:Material
  branchesDepth:Material
  nearby:Mesh[]
  trees:Mesh[]
  water:Mesh
  pools:Mesh[]
  sky:Mesh
  horizon:Mesh
  blocks:Mesh[]
}

/** Scene-private render passes. They never include a game's player or unrelated HUD. */
export class Passes {
  private a=new SunCamera()
  private b=new SunCamera()
  private reflected=new PerspectiveCamera()
  private mirror=new WebGLRenderTarget(1,1)
  private depth=new MeshDepthMaterial({side:DoubleSide})
  private mask=new ShaderMaterial({side:DoubleSide,uniforms:{uBranches:{value:null}},
    vertexShader:`
      attribute vec4 surface;
      varying vec2 vUv;
      flat varying float vMat;
      void main(){
        vUv=vec2(uv.x,1.-uv.y);
        vMat=surface.w;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D uBranches;
      varying vec2 vUv;
      flat varying float vMat;
      void main(){
        if(vMat==50.&&texture2D(uBranches,vUv).a<.36)discard;
        // A binary depth texel cannot represent an unresolved wire. Only
        // keep diamonds large enough to sample. The posts still cast shadows.
        if(vMat==28.){
          vec2 q=vec2(vUv.x-vUv.y,vUv.x+vUv.y)*11.;
          vec2 size=fwidth(q);
          vec2 gap=abs(fract(q+.5)-.5);
          if((size.x>.175||gap.x>.024)&&(size.y>.175||gap.y>.024))discard;
        }
        gl_FragColor=vec4(1.);
      }`})
  private shadowed=new Map<Mesh,Material>()
  private dirty=true
  private reflectionTime=-1
  private lastEye=new Vector3(Infinity,0,0)
  private lastDirection=new Vector3()
  private frame=new Scene()
  private lastRevision=0
  constructor(readonly w:World,readonly u:Lighting){}

  invalidate(){
    this.a.redraw=this.b.redraw=this.dirty=true
  }

  render(renderer:WebGLRenderer,items:PassObjects,camera:PerspectiveCamera,quality:Quality,revision:number,time:number) {
    const {u,w,frame}=this
    const target=renderer.getRenderTarget(),xr=renderer.xr.enabled,auto=renderer.autoClear
    const eye=camera.position,grade=w.terrain.y(eye.x,eye.z),alt=eye.y-grade
    const dir=camera.getWorldDirection(new Vector3())
    const center=eye.clone().addScaledVector(dir,Math.min(alt*.62+31,108))
    center.y=w.terrain.y(center.x,center.z)+4
    const farCenter=eye.clone().addScaledVector(dir,Math.min(alt*.84+410,1820))
    farCenter.y=w.terrain.y(farCenter.x,farCenter.z)+5
    const ultra=quality==='ultra',high=quality==='high'||ultra
    const near=alt<212 && quality!=='low'
    const sun=u.uDay.value>.05&&u.uPhotoMix.value<.99
    u.uShadows.value=sun?(near?2:1):0
    if(this.lastRevision!==revision){
      this.a.redraw=true
      this.lastRevision=revision
    }
    const limit=renderer.capabilities.maxTextureSize
    const doA=sun&&near&&this.a.configure(u,center,alt<58?196:416,Math.min(limit,ultra?3072:high?2048:1024),false)
    const doB=sun&&this.b.configure(u,farCenter,alt>510?4340:alt>210?2820:1500,Math.min(limit,ultra?4096:high?3072:quality==='medium'?2048:1024),true)
    const surfaces=items.pools.filter(m=>m.visible)
    let plane=items.water.visible&&quality!=='low'?mirrorLevel(w,eye):undefined
    // Give a courtyard priority only inside it. From the shore the larger
    // body of water continues to own the single reflection texture.
    if(quality!=='low')for(const pool of surfaces){
      const ball=pool.geometry.boundingSphere!
      if(eye.y>ball.center.y+.067&&eye.distanceTo(ball.center)<ball.radius+15.14)plane=ball.center.y
    }
    const reflection=plane!==undefined
    if(plane===undefined)this.reflectionTime=-1
    else if(u.uPlane.value!==plane){
      u.uPlane.value=plane
      this.dirty=true
    }
    u.uReflect.value=reflection?1:0
    const moved=eye.distanceToSquared(this.lastEye)>.012||this.lastDirection.distanceToSquared(dir)>.000007
    const doR=reflection && (this.dirty||this.reflectionTime<0||(moved&&time-this.reflectionTime>(high?.029:.086)))
    if(!(doA||doB||doR))return
    renderer.xr.enabled=false
    renderer.autoClear=true
    const sky=items.sky.visible,mtn=items.horizon.visible,water=items.water.visible
    // The root belongs to the host scene. Reuse the child list, keeping parent links intact.
    frame.children=items.blocks
    frame.matrixWorldAutoUpdate=false
    const cast=(v:SunCamera)=>{
      renderer.setRenderTarget(v.target)
      renderer.render(frame,v.camera)
    }
    try{
      items.water.visible=false
      for(const p of surfaces)p.visible=false
      if(doA||doB) {
        items.horizon.visible=false;items.sky.visible=false
        this.mask.uniforms.uBranches.value=u.uBranches.value
        for(const m of items.blocks){
          const original=m.material
          if(Array.isArray(original)||!items.opaque.has(original))continue
          this.shadowed.set(m,original)
          m.material=m.userData.cutoutShadow?this.mask:this.depth
        }
        for(const m of items.nearby)m.material=items.branchesDepth
        for(const m of items.trees)m.material=items.foliageDepth
        try{
          if(doA){
            cast(this.a)
            u.uDepthA.value=this.a.target.depthTexture
            u.uClipA.value.multiplyMatrices(this.a.camera.projectionMatrix,this.a.camera.matrixWorldInverse)
            u.uPixel.value.x=1/this.a.target.width
          }
          if(doB){
            cast(this.b)
            u.uDepthB.value=this.b.target.depthTexture
            u.uClipB.value.multiplyMatrices(this.b.camera.projectionMatrix,this.b.camera.matrixWorldInverse)
            u.uPixel.value.y=1/this.b.target.width
          }
        }finally{
          for(const [mesh,material] of this.shadowed)mesh.material=material
          this.shadowed.clear()
          for(const m of items.trees)m.material=items.foliage
          for(const m of items.nearby)m.material=items.branches
          items.horizon.visible=mtn;items.sky.visible=sky
        }
      }
      if(doR){
        const cam=this.reflected
        cam.copy(camera)
        // A little overscan keeps the edge of the reflected tree line in frame
        // as the normal perturbation displaces samples near the screen boundary.
        cam.zoom=camera.zoom*.899
        cam.updateProjectionMatrix()
        cam.position.y=2*u.uPlane.value-eye.y
        const t=eye.clone().add(dir)
        t.y=2*u.uPlane.value-t.y
        cam.up.set(0,1,0).applyQuaternion(camera.quaternion)
        cam.up.y*=-1
        cam.lookAt(t)
        cam.updateMatrixWorld()
        u.uProjection.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
        const width=ultra?1184:high?800:490
        this.mirror.setSize(width,Math.min(limit,Math.max(256,Math.round(width/camera.aspect))))
        renderer.setRenderTarget(this.mirror)
        u.uMirror.value=1
        renderer.render(frame,cam)
        u.uReflection.value=this.mirror.texture
        this.reflectionTime=time
        this.lastEye.copy(eye);this.lastDirection.copy(dir)
        this.dirty=false
      }else if(!reflection)this.reflectionTime=-1
    }finally{
      items.horizon.visible=mtn;items.sky.visible=sky;items.water.visible=water
      for(const p of surfaces)p.visible=true
      u.uMirror.value=0
      renderer.setRenderTarget(target)
      renderer.xr.enabled=xr
      renderer.autoClear=auto
    }
  }
  dispose(){
    this.a.target.dispose();this.b.target.dispose()
    this.mirror.dispose()
    this.depth.dispose()
    this.mask.dispose()
    this.frame.children=[]
  }
}

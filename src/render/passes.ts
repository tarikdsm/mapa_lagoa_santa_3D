import {
  DepthTexture, DoubleSide, MeshDepthMaterial, NearestFilter, OrthographicCamera, PerspectiveCamera,
  Scene, UnsignedIntType, Vector3, WebGLRenderTarget, type WebGLRenderer, type Mesh, type Material
} from 'three'
import type { Lighting } from './light.ts'
import type { Quality,World } from '../world/data.ts'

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
  solids:Material
  foliage:Material
  foliageDepth:Material
  trees:Mesh[]
  water:Mesh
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
    const doA=sun&&near&&this.a.configure(u,center,alt<58?196:416,ultra?3072:high?2048:1024,false)
    const doB=sun&&this.b.configure(u,farCenter,alt>510?4340:alt>210?2820:1500,ultra?4096:high?3072:quality==='medium'?2048:1024,true)
    const l=w.lakes[0]
    const visible=items.water.visible&&eye.y>.125&&eye.y<620&&eye.x>l.minX-580&&eye.x<l.maxX+580&&eye.z>l.minZ-580&&eye.z<l.maxZ+580
    const reflection=visible&&quality!=='low'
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
      if(doA||doB) {
        items.horizon.visible=false;items.sky.visible=false
        for(const m of items.blocks) if(m.material===items.solids)m.material=this.depth
        for(const m of items.trees)m.material=items.foliageDepth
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
        for(const m of items.blocks) if(m.material===this.depth)m.material=items.solids
        for(const m of items.trees)m.material=items.foliage
        items.horizon.visible=mtn;items.sky.visible=sky
      }
      if(doR){
        const cam=this.reflected
        cam.copy(camera)
        cam.position.y=-eye.y
        const t=eye.clone().add(dir)
        t.y=-t.y
        cam.up.set(0,1,0).applyQuaternion(camera.quaternion)
        cam.up.y*=-1
        cam.lookAt(t)
        cam.updateMatrixWorld()
        u.uProjection.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
        const width=ultra?1184:high?800:490
        this.mirror.setSize(width,Math.max(256,Math.round(width/camera.aspect)))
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
    this.frame.children=[]
  }
}

import { PerspectiveCamera, Vector3 } from 'three'
import { along, clamp, closest, lerpAngle, mix, rad, type XZ } from '../world/geo.ts'
import { advance, walkPose } from './walk.ts'
import { circuits, type Ride } from './rides.ts'
import type { World } from '../world/data.ts'
import { Survey } from '../world/survey.ts'
import { home, type Mode, type View } from './places.ts'

type Controls={side:number;forward:number;up:number;yaw:number;pitch:number;boost:boolean}
type Trip={from:Vector3;to:Vector3;rotation:number[];fov:number;time:number;elapsed:number;arc:number}
export const neutral:Controls={side:0,forward:0,up:0,yaw:0,pitch:0,boost:false}
function wrap(x:number,total:number){return (x%total+total)%total}
function normalize(v:number){return v/Math.max(1,Math.abs(v))}

export class Observer {
  readonly survey:Survey
  readonly focus=new Vector3()
  readonly camera=new PerspectiveCamera(58,1,.06,21000)
  readonly rides:Ride[]
  ride:Ride
  get track(){return this.ride.distance}
  get length(){return this.ride.length}
  get maxSpeed(){return this.ride.onFoot&&this.length>=1000?16:4}
  private rideYaw=0
  private ridePitch=0
  private jumpSpeed=0
  private jumpHeight=0
  private trip?:Trip
  private previous?:View
  private framing?:{vertical:number;horizontal:number}
  private viewport=false
  private eyeLevel=1.72
  mode:Mode='orbit'
  level=''
  get lift(){
    return this.mode==='walk'&&!this.transition?this.survey.access.lift(this.eye.x,this.eye.z,this.level):undefined
  }
  changeFloor(){
    const p=this.lift
    if(!p||!this.survey.canStand(p.at[0],p.at[2],.285,p.level))return
    this.go({mode:'walk',level:p.level,x:p.at[0],z:p.at[2],yaw:p.yaw,pitch:-4,distance:this.eyeLevel,fov:66},false)
    return p.name
  }
  radius=2000
  yaw=0
  pitch=0
  moving=false
  photoIndex=0
  comparing=false
  tourPosition=0
  paused=false
  speed=1
  cruise=1
  constructor(readonly world:World){
    this.survey=new Survey(world)
    this.rides=circuits(world)
    this.ride=this.rides[0]
    this.camera.rotation.order='YXZ'
    this.go(home,false)
  }
  get eye(){return this.camera.position}
  get transition(){return !!this.trip}
  get looking(){return this.mode==='orbit'&&!this.trip?this.focus:this.eye}
  get location(){return this.world.coords.gps(this.looking.x,this.looking.z)}
  get altitude(){
    const {x,y,z}=this.eye
    return y-(this.mode==='walk'||(this.mode==='tour'&&this.ride.onFoot)?this.survey.floor(x,z,this.level):this.world.floor(x,z))
  }
  get bearing(){return wrap(this.yaw/rad,360)}
  resize(w:number,h:number){
    this.viewport=true
    this.camera.aspect=w/h
    if(this.framing){
      if(this.trip)this.trip.fov=this.framed()
      else this.fov(this.framed())
    }
    this.camera.updateProjectionMatrix()
  }
  private framed(){
    const {horizontal,vertical}=this.framing!
    // Unmounted observers export the nominal vertical angle to glTF.
    if(!this.viewport)return vertical
    return Math.min(99,Math.max(vertical,2*Math.atan(Math.tan(horizontal*rad*.5)/this.camera.aspect)/rad))
  }
  private bounds(p:Vector3,r=.45){
    const {width,depth}=this.world.meta
    p.x=clamp(p.x,-width/2+r,width/2-r)
    p.z=clamp(p.z,-depth/2+r,depth/2-r)
  }
  private apply(){
    this.pitch=clamp(this.pitch,-89.97*rad,88.4*rad)
    this.camera.rotation.set(this.pitch,-this.yaw,0,'YXZ')
    this.camera.updateMatrixWorld()
  }
  private fov(value:number){
    this.camera.fov=clamp(value,18,99)
    this.camera.updateProjectionMatrix()
  }
  private orbit(){
    this.bounds(this.focus)
    this.focus.y=this.survey.surface(this.focus.x,this.focus.z)
    this.pitch=clamp(this.pitch,-89.97*rad,-6.1*rad)
    const d=this.radius*Math.cos(this.pitch)
    this.eye.set(this.focus.x-Math.sin(this.yaw)*d,this.focus.y-this.radius*Math.sin(this.pitch),this.focus.z+Math.cos(this.yaw)*d)
    const ground=this.survey.surface(this.eye.x,this.eye.z)+1.2
    if(this.eye.y<ground){
      this.eye.y=ground
      this.pitch=-Math.atan2(ground-this.focus.y,d)
      this.radius=this.eye.distanceTo(this.focus)
    }
  }
  view():View{
    const {x,z}=this.looking
    return {mode:this.mode==='orbit'?'orbit':this.mode==='walk'?'walk':'fly',x,z,yaw:this.yaw/rad,
      pitch:this.pitch/rad,level:this.mode==='walk'?this.level:undefined,distance:this.mode==='orbit'?this.radius:this.altitude,fov:this.camera.fov}
  }
  go(view:View,smooth=true){
    // A flight arc through the roof has no valid approach into a closed room.
    if(view.mode==='walk'||this.mode==='walk')smooth=false
    const from=this.eye.clone(),rotation=[this.yaw,this.pitch]
    const fov=this.camera.fov,w=this.world
    this.trip=undefined
    this.jumpHeight=this.jumpSpeed=0
    this.mode=view.mode
    this.level=view.mode==='walk'&&view.level&&this.survey.canStand(view.x,view.z,.285,view.level)?view.level:''
    this.yaw=view.yaw*rad
    this.pitch=view.pitch*rad
    const vertical=view.fov??(view.mode==='walk'?68:58)
    this.framing=view.minHFov?{vertical,horizontal:view.minHFov}:undefined
    this.fov(this.framing?this.framed():vertical)
    this.focus.set(view.x,0,view.z)
    this.bounds(this.focus)
    this.radius=clamp(view.distance,4.75,7200)
    if(view.mode==='orbit'){
      this.orbit()
    }else if(view.mode==='walk'){
      const p=this.level?view:this.survey.standAt(view.x,view.z)
      this.eye.set(p.x,this.survey.floor(p.x,p.z,this.level)+this.eyeLevel,p.z)
    }else{
      const {x,z}=this.focus
      this.eye.set(x,Math.max(w.floor(x,z)+view.distance,this.survey.surface(x,z)+.74),z)
    }
    const length=from.distanceTo(this.eye)
    if(smooth && length>=3 && this.camera.aspect>0){
      this.trip={from,to:this.eye.clone(),rotation:[...rotation,this.yaw,this.pitch,fov],fov:this.camera.fov,
        elapsed:0,time:.5+Math.min(1.43,Math.sqrt(length)*.021),
        arc:Math.min(length*.232,470)}
      this.eye.copy(from)
      this.yaw=rotation[0];this.pitch=rotation[1]
      this.fov(fov)
    }
    this.apply()
  }
  private animate(dt:number){
    const t=this.trip!
    t.elapsed+=dt
    const q=clamp(t.elapsed/t.time,0,1),s=q*q*q*(q*(q*6-15)+10)
    this.eye.lerpVectors(t.from,t.to,s)
    const arc=4*s*(1-s)
    this.eye.y+=t.arc*arc
    if(q<.97)this.eye.y=Math.max(this.eye.y,this.survey.surface(this.eye.x,this.eye.z)+.8)
    this.yaw=lerpAngle(t.rotation[0],t.rotation[2],s)
    this.pitch=mix(t.rotation[1],t.rotation[3],s)-Math.min(.337,t.arc*.0024)*arc
    this.fov(mix(t.rotation[4],t.fov,s))
    if(q>=1)this.trip=undefined
    this.apply()
  }
  complete() {
    if(this.trip)this.animate(this.trip.time)
  }
  setMode(mode:Mode,at?:XZ & {y?:number}){
    this.complete()
    const {x,z}=at??this.looking
    if(mode==='walk'){
      // Keep the guided camera, including a filtered eye height on stairs.
      // The walking integrator eases it onto the tread on the next frame.
      if(!at&&this.mode==='tour'&&this.ride.onFoot&&this.survey.canStand(x,z,.285,this.level)){
        this.jumpHeight=this.jumpSpeed=0
        this.mode='walk'
        return
      }
      const level=at?.y!==undefined?this.survey.levelAt(x,at.y,z):at?'':this.level
      const target=level?{x,z}:this.survey.standAt(x,z)
      this.go({mode,level,x:target.x,z:target.z,yaw:this.yaw/rad,pitch:clamp(this.pitch/rad,-7,7),distance:1.72})
    }else if(mode==='fly'){
      const p=at??this.eye
      this.go({mode,x:p.x,z:p.z,yaw:this.yaw/rad,pitch:this.pitch/rad,distance:at?Math.max(36,this.altitude):Math.max(1.72,this.altitude),
        fov:Math.max(53,this.camera.fov)},!!at)
    }else if(mode==='orbit'){
      let pivot=at
      if(!pivot && this.mode!=='orbit'){
        const d=clamp(this.altitude/Math.max(.17,-Math.tan(this.pitch)),33,1600)
        pivot={x:this.eye.x+d*Math.sin(this.yaw),z:this.eye.z-d*Math.cos(this.yaw)}
      }
      this.go({mode,x:pivot?.x??x,z:pivot?.z??z,yaw:this.yaw/rad,pitch:clamp(this.pitch/rad,-82,-24),
        distance:clamp(this.mode==='orbit'?this.radius:this.altitude*1.83,64,5600)})
    }else if(mode==='tour'){
      this.startRide('central',{x,z})
    }
    this.apply()
  }
  leaveRide(vertical=false){
    if(this.mode==='tour')this.setMode(this.ride.onFoot&&!vertical?'walk':'fly')
  }
  startRide(id?:string,at?:XZ){
    this.complete()
    const {x,z}=at??this.looking
    this.ride=this.rides.find(q=>q.id===id)??this.rides[0]
    this.speed=Math.min(this.speed,this.maxSpeed)
    const k=closest(x,z,this.ride.path)
    this.tourPosition=this.ride.walk?0:k.distance<(this.ride.onFoot?48:265)?k.at:this.ride.start
    this.rideYaw=0;this.ridePitch=0
    this.paused=false
    this.level=this.ride.walk?.level??''
    this.mode='tour'
    this.framing=undefined
    this.fov(this.ride.onFoot?66:60)
    this.tour(0,true)
  }
  get finished(){return !!this.ride.walk&&this.tourPosition>=this.length-.00051}
  togglePause(){
    if(this.finished){
      this.tourPosition=0
      this.rideYaw=this.ridePitch=0
      this.paused=false
      this.tour(0,true)
    }else this.paused=!this.paused
  }
  seek(metres:number){
    this.tourPosition=this.ride.walk?clamp(metres,0,this.length):wrap(metres,this.length)
    if(this.finished){this.tourPosition=this.length;this.paused=true}
    this.tour(0,true)
  }
  seekStage(i:number){
    const mark=this.ride.stages?.[i]
    if(!mark)return
    this.rideYaw=this.ridePitch=0
    this.seek(mark.at)
  }
  tour(dt:number,snap=false){
    const {walk,onFoot:foot}=this.ride
    if(walk){
      if(!this.paused)this.tourPosition=advance(walk,this.tourPosition,dt*this.speed,this.length)
      if(this.finished)this.paused=true
      const p=walkPose(this.ride,this.survey,this.tourPosition)
      this.level=p.level
      this.eye.set(p.x,p.y,p.z)
      this.yaw=p.yaw+this.rideYaw
      this.pitch=p.pitch+this.ridePitch
      this.apply()
      return
    }
    if(!this.paused)this.tourPosition=wrap(this.tourPosition+dt*(foot?2.1:15.6)*this.speed,this.length)
    const at=(s:number)=>along(this.ride.path,this.track,wrap(this.tourPosition+s,this.length))
    const here=at(0)
    if(foot){
      // Smooth line of sight and eye height. Feet follow the corridor exactly at corners.
      const prev=at(-2.45),ahead=at(6.85)
      const dir=Math.atan2(ahead.x-prev.x,prev.z-ahead.z)+.21*this.ride.side+this.rideYaw
      this.yaw=lerpAngle(this.yaw,dir,snap?1:1-Math.exp(-dt*4.61))
      const floor=this.survey.floor(here.x,here.z)
      const slope=clamp((this.survey.floor(ahead.x,ahead.z)-floor)/6.85,-.112,.112)
      const pitch=-.084+slope*.56+this.ridePitch
      this.pitch=snap?pitch:mix(this.pitch,pitch,1-Math.exp(-dt*3.6))
      const height=floor+1.72
      const y=snap?height:clamp(mix(this.eye.y,height,1-Math.exp(-dt*11)),height-.091,height+.091)
      this.eye.set(here.x,y,here.z)
      this.apply()
      return
    }
    const prev=at(-6),next=at(6),ahead=at(44)
    const x=(prev.x+here.x*2+next.x)/4,z=(prev.z+here.z*2+next.z)/4
    const dir=Math.atan2(ahead.x-x,z-ahead.z)+.495*this.ride.side+this.rideYaw
    this.yaw=lerpAngle(this.yaw,dir,snap?1:1-Math.exp(-dt*1.88))
    this.pitch=-.263+this.ridePitch
    let y=this.world.floor(x,z)+18.6
    if(!snap)y=mix(this.eye.y,y,1-Math.exp(-dt*2.53))
    this.eye.set(x,Math.max(y,this.survey.surface(x,z)+1.3),z)
    this.apply()
  }
  photo(i:number){
    this.complete()
    if(this.mode!=='photo')this.previous=this.view()
    const seq=this.world.panoramas,prev=seq[this.photoIndex]
    this.photoIndex=wrap(i,seq.length)
    const p=seq[this.photoIndex]
    if(this.mode!=='photo'){
      this.yaw=p.yaw*rad
      this.pitch=-2*rad
      this.framing=undefined
      this.fov(72)
      this.comparing=false
    }else this.yaw+=(p.yaw-prev.yaw)*rad
    this.level=''
    this.mode='photo'
    this.eye.set(p.x,this.survey.floor(p.x,p.z)+2.5,p.z)
    this.apply()
  }
  leavePhoto(){this.go(this.previous??home,false)}
  spin(horizontal:number,vertical:number){
    this.complete()
    if(this.mode==='tour'){
      this.rideYaw+=horizontal
      this.ridePitch=clamp(this.ridePitch+vertical,-1.25,1.46)
      this.tour(0,true)
    }else{
      this.yaw+=horizontal
      this.pitch+=vertical
    }
    if(this.mode==='orbit')this.orbit()
    this.apply()
  }
  north(){
    if(this.mode==='tour'){this.rideYaw-=this.yaw;this.tour(0,true)}
    this.spin(-this.yaw,0)
  }
  zoom(delta:number){
    this.complete()
    if(this.mode==='orbit'){
      this.radius=clamp(this.radius*Math.exp(delta*.137),4.75,7200)
      this.orbit()
    }else if(this.mode==='fly'){
      const d=clamp(this.altitude*.153,.9,285)
      this.eye.addScaledVector(this.camera.getWorldDirection(new Vector3()),-delta*d)
      this.clampFlight()
    }else{
      this.framing=undefined
      this.fov(this.camera.fov+delta*3.65)
    }
    this.apply()
  }
  pan(side:number,forward:number) {
    this.complete()
    if(this.mode!=='orbit'&&this.mode!=='fly')return
    const p=this.mode==='orbit'?this.focus:this.eye
    p.x+=Math.cos(this.yaw)*side+Math.sin(this.yaw)*forward
    p.z+=Math.sin(this.yaw)*side-Math.cos(this.yaw)*forward
    if(this.mode==='orbit')this.orbit()
    else this.clampFlight()
    this.apply()
  }
  private clampFlight(){
    this.bounds(this.eye)
    const y=this.survey.surface(this.eye.x,this.eye.z)
    this.eye.y=clamp(this.eye.y,y+.69,6300)
  }
  jump(){
    if(this.mode==='walk'&&this.jumpHeight<.002)this.jumpSpeed=4.42
    else if(this.mode==='tour')this.togglePause()
  }
  private step(dx:number,dz:number,dt:number){
    const {eye:p,survey:s}=this
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18))
    const a=dx/steps,b=dz/steps
    for(let i=0;i<steps;i++){
      const y=s.floor(p.x,p.z,this.level)
      const move=(x:number,z:number)=>{
        const level=s.access.cross(p.x,p.z,x,z,this.level)
        if(!s.canStand(x,z,.285,level)||Math.abs(s.floor(x,z,level)-y)>=.46)return false
        p.x=x;p.z=z;this.level=level
        return true
      }
      if(!move(p.x+a,p.z+b)&&!move(p.x+a,p.z))move(p.x,p.z+b)
    }
    const floor=s.floor(p.x,p.z,this.level)+this.eyeLevel
    const before=p.y-this.jumpHeight
    this.jumpSpeed-=9.81*dt
    this.jumpHeight=Math.max(0,this.jumpHeight+this.jumpSpeed*dt)
    if(this.jumpHeight===0)this.jumpSpeed=0
    p.y=Math.max(floor-.12,mix(before,floor,1-Math.exp(-dt*22)))+this.jumpHeight
  }
  update(dt:number,input:Controls) {
    const {side,forward,up,yaw,pitch,boost}=input
    const active=!!(side||forward||up||yaw||pitch)
    this.moving=active || this.jumpHeight>0 || this.jumpSpeed>0 || !!this.trip || this.mode==='tour'&&!this.paused
    if(this.trip){
      if(active)this.complete()
      else {this.animate(dt);return}
    }
    if(yaw||pitch)this.spin(yaw*dt*1.175,pitch*dt*.779)
    if(this.mode==='tour'){
      if(forward||side||up)this.leaveRide(!!up)
      else{this.tour(dt);return}
    }
    if(this.mode==='photo')return
    const dist=clamp(this.altitude,0,990)
    const rate=this.mode==='walk'?(boost?6.83:2.92):this.mode==='orbit'?this.radius*.414*(boost?2.37:1):
      this.cruise*clamp(6.71+.584*dist,7.4,525)*(boost?3.74:1)
    const amount=dt*rate/Math.max(1,Math.hypot(side,forward))
    const a=normalize(side)*amount,b=normalize(forward)*amount
    if(this.mode==='orbit'){
      if(side||forward)this.pan(a,b)
      if(up)this.zoom(-up*dt*8)
    }else{
      const tilt=this.mode==='fly'?this.pitch:0
      const dx=a*Math.cos(this.yaw)+b*Math.sin(this.yaw)*Math.cos(tilt)
      const dz=a*Math.sin(this.yaw)-b*Math.cos(this.yaw)*Math.cos(tilt)
      if(this.mode==='walk') {
        this.step(dx,dz,dt)
      }else{
        this.eye.x+=dx;this.eye.z+=dz
        this.eye.y+=b*Math.sin(tilt)+up*dt*rate*.883
        this.clampFlight()
      }
    }
    this.apply()
  }
}

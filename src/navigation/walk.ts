import { along, clamp, lengths, lerpAngle, rad, type Ring } from '../world/geo.ts'
import type { Survey } from '../world/survey.ts'
import type { Ride } from './rides.ts'

export type Locator=(s:number,t:number)=>[number,number,number]
// Local s,t in metres. Heading zero looks along +t, 90 along +s.
// Subsequent angles are unwrapped so a view can turn across true north.
// Set the optional fifth value at the threshold of a new storey.
export type Station=[number,number,number?,number?,string?]
export type Walk={site:string;level:string;pace:number;gaze:Gaze[];floors?:{at:number;level:string}[]}
type Gaze={at:number;yaw:number;pitch:number;dy:number;dp:number}
type Aim={at:number;heading:number;tilt:number}

const norm=(x:number,z:number)=>Math.max(1.e-7,Math.hypot(x,z))
const turn=(from:number,to:number)=>lerpAngle(from,to,1)

/** Keep the view between the intended angles at the stops. A monotone
 * cubic gives a smooth turn and a stationary gaze at a reversal. */
function gaze(aims:Aim[]):Gaze[]{
  const list:Gaze[]=[]
  for(const {at,heading,tilt} of aims){
    const prev=list.at(-1)
    list.push({at,yaw:prev?turn(prev.yaw,heading):heading,pitch:tilt,dy:0,dp:0})
  }
  for(let i=1;i<list.length-1;i++){
    const a=list[i-1],b=list[i],c=list[i+1]
    const d=(key:'yaw'|'pitch')=>{
      const incoming=(b[key]-a[key])/(b.at-a.at),outgoing=(c[key]-b[key])/(c.at-b.at)
      return incoming*outgoing<=0?0:2*incoming*outgoing/(incoming+outgoing)
    }
    b.dy=d('yaw');b.dp=d('pitch')
  }
  return list
}

/** Corners are cut with small tangent arcs. The rounded line, not the
 * original control points, is sampled in the collision tests. */
export function trail(id:string,name:string,locate:Locator,stops:Station[],
                      {site=id,level='',pace=1.42,radius=.53}={}):Ride{
  const path:Ring=[],anchors:number[]=[]
  const [x0,,z0]=locate(0,0),[x1,,z1]=locate(0,1)
  const bearing=Math.atan2(x1-x0,z0-z1)
  const points=stops.map(([s,t])=>locate(s,t))
  for(let i=0;i<points.length;i++){
    const [x,,z]=points[i]
    if(i===0||i===points.length-1){
      anchors.push(path.length/2);path.push(x,z);continue
    }
    const [a,,b]=points[i-1],[c,,d]=points[i+1]
    const u=norm(a-x,b-z),v=norm(c-x,d-z)
    const r=Math.min(radius,.364*Math.min(u,v))
    if(r<.002)throw Error('Estações repetidas em '+id)
    for(let k=0;k<=8;k++){
      const t=k/8,q=(1-t)**2*r/u,p=t*t*r/v
      if(k===4)anchors.push(path.length/2)
      path.push(x+(a-x)*q+(c-x)*p,z+(b-z)*q+(d-z)*p)
    }
  }
  const distance=lengths(path),length=distance.at(-1)!
  const angles:Aim[]=[]
  for(const [i,[,,angle,pitch]] of stops.entries())if(angle!==undefined){
    angles.push({at:distance[anchors[i]],heading:bearing+angle*rad,tilt:(pitch??-4)*rad})
  }
  if(angles[0]?.at!==0||angles.at(-1)?.at!==length)throw Error('Falta a vista inicial ou final em '+id)
  const floors=stops.flatMap((p,i)=>p[4]===undefined?[]:[{at:distance[anchors[i]],level:p[4]}])
  return {id,name,path,distance,length,onFoot:true,start:0,side:0,
    walk:{site,level,pace,gaze:gaze(angles),floors:floors.length?floors:undefined}}
}

/** Distances, rather than the previous frame, determine the current storey.
 * This works when resuming a shared link and when scrubbing in reverse. */
export function walkLevel(walk:Walk,s:number){
  let result=walk.level
  if(walk.floors)for(const step of walk.floors){
    if(step.at>s)break
    result=step.level
  }
  return result
}

function viewAt({gaze}:Walk,s:number){
  let i=1
  for(let hi=gaze.length-1;i<hi;){
    const m=(i+hi)>>1
    if(gaze[m].at<s)i=m+1
    else hi=m
  }
  const a=gaze[i-1],b=gaze[i],d=b.at-a.at,t=clamp((s-a.at)/d,0,1)
  const h=t*t*(3-2*t),u=t*(t-1)*(t-1)*d,v=t*t*(t-1)*d
  const yaw=a.yaw+(b.yaw-a.yaw)*h+u*a.dy+v*b.dy
  const pitch=a.pitch+(b.pitch-a.pitch)*h+u*a.dp+v*b.dp
  const dh=6*t*(1-t)/d,du=(t-1)*(3*t-1),dv=t*(3*t-2)
  const angular=Math.hypot((b.yaw-a.yaw)*dh+du*a.dy+dv*b.dy,(b.pitch-a.pitch)*dh+du*a.dp+dv*b.dp)
  return {yaw,pitch,angular}
}

export function advance(walk:Walk,s:number,remaining:number,length:number){
  // Slow down when turning to an exhibit. Substeps keep 4× and low FPS
  // close to the same pace. Do not teleport back to the entrance at the end.
  while(remaining>1e-9&&s<length){
    const dt=Math.min(.035,remaining)
    const yawRate=viewAt(walk,s).angular
    const end=Math.min(1,Math.sqrt((length-s)*1.81)+.094)
    const speed=end/Math.hypot(1/walk.pace,yawRate/.614)
    s=Math.min(length,s+dt*speed)
    remaining-=dt
  }
  return s
}

/** Height is spatially filtered on stair treads. This is stable while paused,
 * when jumping to a station by URL and when scrubbing the progress slider. */
export function walkPose(ride:Ride,survey:Survey,s:number){
  const walk=ride.walk!
  const point=(v:number)=>along(ride.path,ride.distance,clamp(v,0,ride.length))
  const {x,z}=point(s)
  const {yaw,pitch}=viewAt(walk,s)
  const level=walkLevel(walk,s),floor=survey.floor(x,z,level)
  let h=0
  for(let i=-8;i<=8;i++)if(i){
    const p=point(s+i*.031)
    h+=(survey.floor(p.x,p.z,walkLevel(walk,s+i*.031))-floor)*(9-Math.abs(i))/81
  }
  const y=floor+1.72+clamp(h,-.119,.119)
  return {x,y,z,yaw,pitch,level}
}

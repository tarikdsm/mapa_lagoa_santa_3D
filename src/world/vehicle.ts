import type { World } from './data.ts'
import type { V } from '../render/batch.ts'

export type VehicleType='hatch'|'sedan'|'wagon'
/** Generic silhouettes in metres. Use the same envelope as the landmark car parks.
 * X is forward, Y up and Z to the right. The tyre patches are below the hubs. */
export const vehicleTypes={
  hatch:{length:3.77,width:1.646,height:1.505,rear:-1.215,front:1.188,track:1.412,radius:.298},
  sedan:{length:4.39,width:1.68,height:1.447,rear:-1.245,front:1.366,track:1.448,radius:.309},
  wagon:{length:4.39,width:1.68,height:1.584,rear:-1.308,front:1.356,track:1.456,radius:.315}
} as const
export type CarMount={
  type:VehicleType;x:number;z:number;dx:number;dz:number
  origin:V;forward:V;up:V;right:V
  wheels:{contact:V;hub:V;bank:number;travel:number}[]
}
export function carPoint(c:CarMount,s:number,y:number,t:number):V{
  const {origin:p,forward:a,up:b,right:d}=c
  return [p[0]+a[0]*s+b[0]*y+d[0]*t,p[1]+a[1]*s+b[1]*y+d[1]*t,p[2]+a[2]*s+b[2]*y+d[2]*t]
}

/** Fit a rigid body to both axles to keep the sill straight at every DTM edge.
 * The fourth support need not be coplanar. Independent wheel travel closes
 * the residual at each tyre without tilting the body on a diagonal. */
export function mountCar(w:World,x:number,z:number,dx:number,dz:number,seed:number,lift=.043,surface?:number|((x:number,z:number)=>number)){
  const type:VehicleType=seed%3===0?'hatch':seed%3===1?'sedan':'wagon'
  const {rear,front,track,radius}=vehicleTypes[type]
  const scale=Math.hypot(dx,dz)
  if(!(scale>0))throw Error('Veículo sem direção')
  dx/=scale;dz/=scale
  const c:CarMount={type,x,z,dx,dz,origin:[x,0,z],forward:[dx,0,dz],up:[0,1,0],right:[-dz,0,dx],wheels:[]}
  const patches=[[rear,-track/2],[rear,track/2],[front,-track/2],[front,track/2]]
  const floor=(p:V)=>(typeof surface==='function'?surface(p[0],p[2]):(surface??w.terrain.y(p[0],p[2])))+lift
  // Re-evaluate contact coordinates after projecting the rigid wheelbase
  // onto the hillside. Three refinements are enough even on steep roads.
  if(typeof surface!=='number')for(let i=0;i<3;i++){
    const [a,b,d,e]=patches.map(([s,t])=>floor(carPoint(c,s,0,t)))
    const rise=(d+e-a-b)/((front-rear)*2)
    const roll=(b+e-a-d)/(track*2)
    const sy=Math.max(-.65,Math.min(.65,rise)),horizontal=Math.sqrt(1-sy*sy)
    const angle=Math.max(-.65,Math.min(.65,roll/horizontal)),flat=Math.sqrt(1-angle*angle)
    c.forward=[dx*horizontal,sy,dz*horizontal]
    c.right=[-dz*flat-dx*sy*angle,angle*horizontal,dx*flat-dz*sy*angle]
    c.up=[dz*angle-dx*sy*flat,horizontal*flat,-dx*angle-dz*sy*flat]
  }
  const residuals=patches.map(([s,t])=>{
    const p=carPoint(c,s,0,t)
    return floor(p)-p[1]
  })
  c.origin[1]=residuals.reduce((a,d)=>a+d)*.25
  c.wheels=patches.map(([s,t],i)=>{
    const contact=carPoint(c,s,0,t),hub=carPoint(c,s,radius,t)
    const travel=residuals[i]-c.origin[1]
    contact[1]+=travel;hub[1]+=travel
    return {contact,hub,bank:Math.sign(t),travel}
  })
  return c
}

/** Distance to the footprint of the car in plan, including pitch and roll.
 * Project the test point into the horizontal 2x2 basis of the body. */
export function carClearance(c:CarMount,x:number,z:number){
  const {forward:a,right:b,up:n}=c,u=x-c.x-n[0]*.69,v=z-c.z-n[2]*.69
  const {length,width}=vehicleTypes[c.type]
  const s=Math.abs((u*b[2]-v*b[0])/n[1])-length*.5
  const t=Math.abs((v*a[0]-u*a[2])/n[1])-width*.5
  return Math.hypot(Math.max(0,s),Math.max(0,t))+Math.min(0,Math.max(s,t))
}

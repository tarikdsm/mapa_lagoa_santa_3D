import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { ground, painted } from './daher.ts'
import { bayNumber, bollard, dispenser, extinguisher } from './fuel.ts'
import { drawCar } from '../vehicles.ts'
import { mountCar, vehicleTypes } from '../../world/vehicle.ts'
import type { Site } from './site.ts'

const grey=0xa7aaa7,silver=0xc4c5c3,dark=0x363a42,ink=0x25292d,white=0xf6f3ea
const lift=.074
export function surface(b:Site,f:Frame,s:number,t:number){return ground(b,f,s,t,lift)}

/** Cars in the reference photos sit on the forecourt, off the road network.
 * Mount each wheel on the same triangles as the walking surface. */
export function atPump(b:Site,f:Frame,s:number,t:number,turn:number,type:number,paint:number){
  const car=relative(f,s,0,t,turn)
  const get=(x:number,z:number)=>b.access.height(x,z)
  const body=mountCar(b.w,car.x,car.z,car.dx,car.dz,type,0,get)
  drawCar(b,body,paint)
  const {length,width}=vehicleTypes[body.type]
  b.solid(car,0,0,length,width)
  const shadow=(u:number,v:number)=>{
    const a=car.at(u,0,v)
    a[1]=get(a[0],a[2])+.014
    return a
  }
  for(let j=-4;j<4;j++){
    const a=length*.113*j,z=a+length*.113,v=width*.454
    b.quad(shadow(a,-v),shadow(z,-v),shadow(z,v),shadow(a,v),0x5e5b56,Mat.Slab)
  }
}

export function apron(b:Site,f:Frame,x0:number,x1:number,t0:number,t1:number){
  b.paving(f,(x1+x0)/2,(t1+t0)/2,x1-x0,t1-t0,lift,0xa5a195,Mat.Slab,.865)
  for(let s=x0+3.57;s<x1;s+=3.57)painted(b,f,s,(t1+t0)/2,.018,t1-t0,0x69675e,lift+.009)
  for(let t=t0+3.88;t<t1;t+=3.88)painted(b,f,(x1+x0)/2,t,x1-x0,.016,0x69675e,lift+.011)
}

export function drain(b:Site,f:Frame,s:number,t:number,len:number){
  painted(b,f,s,t,len,.33,grey,lift+.014)
  painted(b,f,s,t,len-.05,.255,ink,lift+.018)
  for(const u of [-.082,0,.082])painted(b,f,s,t+u,len,.031,0x73757a,lift+.023)
  for(let j=-len/2;j<len/2;j+=.521)painted(b,f,s+j,t,.041,.272,silver,lift+.026)
}

/** A shallow ridge, two drip edges and a lower ceiling with recessed lights.
 * Longitudinal axis along S even where pumps are perpendicular to the street. */
export function roof(f:Frame,l:number,w:number,underside:number,rise:number,rows:number){
  const y=underside
  f.box(0,y+rise*.5,0,l,rise-.029,w,0xa9aaa4,Mat.Metal)
  f.box(0,y,0,l,.113,w,white,Mat.Cladding)
  for(const t of [-1,1]){
    f.box(0,y+rise+.022,t*w*.247,l-.127,.048,w*.488,0xc8c7bf,Mat.Metal)
    f.box(0,y+rise+.142,t*(w*.5-.109),l,.251,.15,grey,Mat.Aluminium)
    f.box(0,y+rise+.068,t*(w*.5-.262),l-.217,.022,.163,0x636467)
  }
  f.box(0,y+rise+.078,0,l,.113,.309,silver)
  for(let a=1;a<rows;a++)f.box(l*(a/rows-.5),y-.067,0,.053,.053,w,silver)
  for(let i=0;i<rows;i++)for(const j of [-1,1]){
    const s=l*((i+.5)/rows-.5),t=j*w*.292
    f.box(s,y-.089,t,.642,.094,.636,grey,Mat.Aluminium)
    f.box(s,y-.153,t,.573,.043,.561,white,Mat.Lamp)
    for(const a of [-.134,.134])f.box(s+a,y-.182,t,.014,.017,.551,silver)
  }
}

type Paint={caseColor:number;band:number;plate:number;ink:number}
/** Rounded concrete refuge with a gravity-vertical support and an independent
 * plinth for each dispenser. Do not tip the columns with the sloping drive. */
export function pumpIsland(b:Site,f:Frame,n:number,color:number,coat:Paint,top:number,side=1){
  const y=(s:number,t:number)=>surface(b,f,s,t)
  const p=(s:number,t:number,o:number)=>f.at(s,y(s,t)+o,t)
  const edge=(s:number,t:number,u:number,v:number,c:number)=>{
    b.quad(p(s,t,-.035),p(u,v,-.035),p(u,v,.152),p(s,t,.152),c,Mat.Plaster)
    b.access.fence(p(s,t,0),p(u,v,0),.021)
  }
  for(let j=-4;j<4;j++){
    const s=.476*j,d=s+.476
    b.quad(p(s,-.695,.152),p(d,-.695,.152),p(d,.695,.152),p(s,.695,.152),0x969088,Mat.Slab,.476,1.39,s,0)
    for(const i of [-1,1])edge(s,i*.695,d,i*.695,j%3?silver:grey)
  }
  for(const i of [-1,1]){
    const end=(j:number)=>[i*(1.904+.695*Math.sin(Math.PI*j/10)),.695*Math.cos(Math.PI*j/10)]
    for(let j=0;j<10;j++){
      const [s,t]=end(j),[u,v]=end(j+1)
      b.triangle(p(i*1.904,0,.152),p(s,t,.152),p(u,v,.152),grey)
      edge(s,t,u,v,j%4===0?dark:0xf0bd37)
    }
    bollard(b,f,2.132*i,0,y(2.132*i,0)+.149,0xe4af38,.735)
  }
  b.solid(f,0,0,3.808,1.39)
  const a=side*1.07,base=y(a,0)
  f.box(a,(base+top)/2,0,.506,top-base,.51,color,Mat.Aluminium)
  f.box(a,base+.362,0,.565,.432,.55,dark)
  for(const i of [.619,.752])f.box(a,base+i,0,.533,.063,.531,coat.band)
  const s=-side*.604,h=y(s,0)+.217
  f.box(s,h-.045,0,1.931,.141,.765,dark)
  dispenser(relative(f,s,h,0),coat)
  for(const k of [0,2])bayNumber(relative(f,a,base+.153,k?-.273:.273,k),n,coat.ink)
  extinguisher(relative(f,a+side*.522,base+.152,0),0,0)
}

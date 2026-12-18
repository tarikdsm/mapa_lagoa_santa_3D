import { Frame, Mat, type V } from '../batch.ts'
import { car, strip } from '../furniture.ts'
import { gardens } from './floriano-garden.ts'
import { fountain } from './floriano-water.ts'
import { atGround, type Site } from './site.ts'

const x=-516.66,z=-1640.77,dx=.848,dz=-Math.sqrt(1-dx*dx)
export function plazaPoint(s:number,t:number):V{
  return [x+dx*s+dz*t,0,z+dz*s-dx*t]
}

/** The raised platforms and side faces belong to the city pavement mesh
 * (tools/pavimento.py). Paint only, so the steps never stack. */
function crossing(b:Site,f:Frame,l:number,n:number){
  const mark=(s:number,w:number,d:number,c:number,y:number)=>{
    const [x,,z]=f.at(s,0)
    strip(b,b.w,x,z,f.dx,f.dz,w,d,c,y,Mat.Stripe,.44)
  }
  mark(0,l,3.365,0xb26351,.167)
  for(let j=0;j<n;j++)mark(l*((j+.5)/n-.5),.409,2.967,0xe7e0d4,.175)
}

export function floriano(b:Site){
  const f=new Frame(b,x,0,z,dx,dz)
  crossing(b,new Frame(b,...f.at(-7.3,0,10.019),dz,-dx),9.98,11)
  crossing(b,new Frame(b,-490.924,0,-1650.824,.999499,-.031654),9.421,11)
  fountain(b,atGround(f,b.w,0,0,.16))
  gardens(b,f)
  // Kerbside parking visible opposite the garden. Maintain the crossing
  // gap and follow the small divergence between shopfronts and the island.
  for(const [s,c,seed] of [[-1.92,0xe3e5df,68],[3.8,0x394650,33],[9.26,0xbdbab4,41],[14.98,0x732e27,84]]){
    const t=13.876+.028*s
    const p=atGround(f,b.w,s,t)
    const u=.83282,v=-Math.sqrt(1-u*u)
    car(b,b.w,p.x,p.z,-u,-v,c,seed)
    b.solid(new Frame(b,p.x,p.y,p.z,u,v),0,0,seed%3?4.39:3.77,1.68)
  }
}

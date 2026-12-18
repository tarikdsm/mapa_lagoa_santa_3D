import { Frame, Mat, type V } from '../batch.ts'
import type { Site } from './site.ts'

/** Shared local coordinates for both sides of the 700 block of João Daher.
 * +T runs from the Mart Minas facade across the avenue to the auto parts store. */
const E=-1126.45,S=-1447.16,dx=.79473253287,dz=-.60695980196
export function daherPoint(s:number,t:number):V{
  return [E+dx*s+dz*t,0,S+dz*s-dx*t]
}

export function daher(b:Site,y=0){return new Frame(b,E,y,S,dx,dz)}

export function ground(b:Site,f:Frame,s:number,t:number,offset=0){
  const [x,,z]=f.at(s,0,t)
  return b.w.terrain.y(x,z)-f.y+offset
}

/** Thin marks, drains and curbs follow the changing crossfall of the ramp. */
export function painted(b:Site,f:Frame,s:number,t:number,w:number,d:number,color:number,lift:number,m:number=Mat.Stripe){
  const p=(s:number,t:number)=>f.at(s,ground(b,f,s,t,lift),t)
  const count=Math.ceil(Math.max(w,d)/.647)
  for(let j=0;j<count;j++){
    const a=w>d?s+w*(j/count-.5):s-w/2,z=d>=w?t+d*(j/count-.5):t-d/2
    const x=a+(w>d?w/count:w),v=z+(d>=w?d/count:d)
    b.quad(p(a,z),p(x,z),p(x,v),p(a,v),color,m,x-a,v-z,a,z)
  }
}

/** Storefront glass on +T, with optional opaque base panel and no invented text. */
export function pane(b:Site,f:Frame,x:number,y:number,t:number,w:number,h:number,trim:number,base=0,tint=0x9fb2b4){
  const a=x-w*.5,z=x+w*.5
  b.glass.quad(f.at(z,y,t),f.at(a,y,t),f.at(a,y+h,t),f.at(z,y+h,t),tint,Mat.Crystal)
  for(const s of [a,z])f.box(s,y+.5*h,t,.046,h,.066,trim,Mat.Aluminium)
  for(const k of [y+.023,y+h-.023])f.box(x,k,t,w,.046,.072,trim,Mat.Aluminium)
  if(base)f.box(x,y+h*.36,t-.024,w-.045,h*.707,.038,base)
  b.wall(f,x,t,w,.074)
}

export function handrail(b:Site,f:Frame,x1:number,x2:number,t:number,h1:number,h2:number,trim:number,height=.965){
  const n=Math.ceil(Math.abs(x2-x1)/.164)
  for(let j=0;j<=n;j++){
    const s=x1+(x2-x1)*j/n,y=h1+(h2-h1)*j/n
    const r=j%9===0||j===n?.04:.019
    f.box(s,y+height*.5,t,r,height,r,trim)
  }
  for(const y of [.101,height])b.rod(f.at(x1,h1+y,t),f.at(x2,h2+y,t),.029,trim,6)
  b.access.fence(f.at(x1,0,t),f.at(x2,0,t),.043)
}

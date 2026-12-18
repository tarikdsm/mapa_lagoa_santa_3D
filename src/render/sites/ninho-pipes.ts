import { clamp } from '../../world/geo.ts'
import { Frame, Mat, type V } from '../batch.ts'
import { transition } from './ninho-bowl.ts'
import type { Site } from './site.ts'

const red=0xba4246,iron=0x242529

/** Round transitions with a flat runout. Use the same tangent for the
 * concrete, the collision triangles and the edge of the steel tube. */
function quarter(b:Site,f:Frame,s:number,direction:number,a:number,d:number,h:number,r:number){
  const length=Math.sqrt(h*(2*r-h))
  const at=(i:number,t:number,y?:number):V=>{
    const x=length*(i/22)**1.42
    return f.at(s-direction*x,y??transition(x,h,r),t)
  }
  for(let i=0;i<22;i++){
    b.deck(at(i,a),at(i+1,a),at(i+1,d),at(i,d),red,Mat.Plaster)
    for(const t of [a,d])b.quad(at(i,t),at(i+1,t),at(i+1,t,-.009),at(i,t,-.009),red,Mat.Plaster)
  }
  b.rod(at(0,a,h+.01),at(0,d,h+.01),.034,iron,9)
}

function arch(b:Site,f:Frame){
  const crest=(t:number)=>{
    const v=clamp(1-Math.abs(t-13.594)/2.56,0,1)
    return 1.7+1.115*v*v*(3-2*v)
  }
  const hole=(t:number)=>Math.sqrt(Math.max(0,.464**2-(t-13.594)**2))
  const line=(s:number,t:number,top:boolean)=>{
    const y=top?crest(t):1.698+hole(t)
    return f.at(s,y,t)
  }
  for(let j=0;j<70;j++){
    const a=10.948+j*.076,d=a+.076
    for(const x of [28.977,29.297])b.quad(line(x,a,false),line(x,d,false),line(x,d,true),line(x,a,true),red)
    for(const top of [false,true])b.quad(line(28.977,a,top),line(28.977,d,top),
      line(29.297,d,top),line(29.297,a,top),top?red:iron)
    b.rod(line(28.973,a,true),line(28.973,d,true),.033,iron,5)
  }
}

function corner(b:Site,f:Frame){
  const row:V[]=[]
  for(let j=0;j<=27;j++){
    let prev:V|undefined
    for(let i=0;i<=29;i++){
      const s=-30.95+i*.18,t=4.148+j*.185
      const x=Math.max(0,s+28.85),z=Math.max(0,t-6.336)
      const h=transition(Math.max(0,Math.hypot(x,z)-.711),1.2,2.28)
      const p=f.at(s,h,t)
      if(i&&j)b.deck(prev!,row[i],p,row[i-1],red,Mat.Plaster,.184,.18)
      prev=row[i];row[i]=p
      if(i===0||j===0){
        const at=(x:number,t:number)=>{
          const r=Math.max(0,Math.hypot(Math.max(0,x+28.85),Math.max(0,t-6.336))-.711)
          return f.at(x,transition(r,1.2,2.28),t)
        }
        const x=i?s-.18:s,z=j?t-.185:t
        if(i||j)b.quad(at(x,z),p,f.at(s,-.015,t),f.at(x,-.015,z),red)
      }
    }
  }
  const rim=(angle:number)=>f.at(-28.85+.711*Math.cos(angle),1.214,6.336+.711*Math.sin(angle))
  for(let i=1;i<=11;i++)b.rod(rim((i-1)*Math.PI/22),rim(i*Math.PI/22),.034,iron,6)
  b.rod(f.at(-30.95,1.214,7.047),rim(Math.PI/2),.034,iron,6)
  b.rod(rim(0),f.at(-28.139,1.214,4.148),.034,iron,6)
}

export function pipes(b:Site,f:Frame){
  quarter(b,f,-32.95,-1,9.126,13.125,1,2.5)
  f.box(-33.035,-1.406,11.131,.17,4.81,4.012,red)
  b.access.fence(f.at(-32.997,0,9.126),f.at(-32.997,0,13.125),.067)
  corner(b,f)
  quarter(b,f,28.906,1,4.148,9.134,.5,2.3)
  quarter(b,f,28.964,1,9.134,12.084,1.2,2.52)
  quarter(b,f,28.964,1,12.084,19.13,1.7,2.46)
  // Rising edge across the change of sections, with a small arched opening.
  f.box(29.124,.247,6.641,.334,.497,4.986,red)
  f.box(29.124,.59,10.609,.334,1.221,2.95,red)
  f.box(29.124,.844,15.607,.334,1.712,7.046,red)
  f.box(29.124,1.447,11.526,.334,.505,1.116,red)
  arch(b,f)
  b.access.fence(f.at(29.183,0,4.148),f.at(29.183,0,19.13),.163)
}

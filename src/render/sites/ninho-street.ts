import { Frame, Mat } from '../batch.ts'
import { type Pair } from './masonry.ts'
import { pipes } from './ninho-pipes.ts'
import { platform } from './plaza.ts'
import type { Site } from './site.ts'

const red=0xbc3e43,brick=0x96303a,iron=0x25262b,concrete=0x989595
/** A wedge running along local s. Vertical returns stop at the base slab. */
function wedge(b:Site,f:Frame,a:number,d:number,t:number,depth:number,y:number,h:number,col=red,base=0){
  const u=t-depth*.5,v=t+depth*.5
  const A=f.at(a,y,u),B=f.at(d,h,u),C=f.at(d,h,v),D=f.at(a,y,v)
  b.deck(A,B,C,D,col,Mat.Slab)
  const p=f.at(a,base,u),q=f.at(d,base,u),r=f.at(d,base,v),s=f.at(a,base,v)
  if(y>base)b.quad(p,s,D,A,brick,Mat.Plaster,depth,y-base)
  if(h>base)b.quad(q,r,C,B,brick,Mat.Plaster,depth,h-base)
  b.quad(p,q,B,A,col,Mat.Plaster,d-a,Math.max(y,h))
  b.quad(s,r,C,D,col,Mat.Plaster,d-a,Math.max(y,h))
}

function ledge(b:Site,f:Frame,a:number,d:number,t:number,w:number,y:number,h=y){
  wedge(b,f,a,d,t,w,y,h,red)
  for(const k of [-1,1]){
    const start=f.at(a,y,t+w*.473*k),end=f.at(d,h,t+w*.473*k)
    b.rod(start,end,.035,iron,5,.035,Mat.Plain,true)
    b.quad(start,end,f.at(d,h-.094,t+w*.501*k),f.at(a,y-.094,t+w*.501*k),iron)
  }
  b.wall(f,(a+d)/2,t,d-a,w)
}

function bar(b:Site,f:Frame,a:number,d:number,t:number,ya:number,yd=ya,base=0){
  const p=(q:number,y:number)=>f.at(a+(d-a)*q,y,t)
  for(const q of [.053,.5,.947]){
    const h=ya+(yd-ya)*q
    b.rod(p(q,base),p(q,h),.038,iron,7)
    b.rod(p(q,base),p(q,base+.021),.098,iron,7,.098,0,true)
  }
  for(const h of [0,-.117])b.rod(p(0,ya+h),p(1,yd+h),h?.023:.042,iron,8,h?.023:.042,0,true)
  b.access.fence(p(0,0),p(1,0),.045)
}

function lower(b:Site,f:Frame){
  // Raised corner and the two banks that roll out onto the long straight.
  const a:Pair[]=[[-30.95,15.48],[-26.931,16.509],[-26.931,19.13],[-30.95,19.13]]
  platform(b,f,a,.8,.811,red,Mat.Slab,brick)
  const corner=f.at(-26.931,.8,16.509),toe=f.at(-24.431,.006,14.21)
  b.deck(f.at(-30.95,.8,15.48),corner,toe,f.at(-30.95,.006,12.92),red,Mat.Slab)
  b.deck(corner,f.at(-26.931,.8,19.13),f.at(-24.431,.006,19.13),toe,red,Mat.Slab)
  b.quad(f.at(-30.95,.006,12.92),f.at(-30.95,.8,15.48),f.at(-30.95,0,15.48),f.at(-30.95,0,12.92),brick)
  // A metal edge runs across the shallow V-shaped bank by the stands.
  const x=-13.216
  for(const k of [-1,1]){
    wedge(b,f,x,x+k*3.164,17.631,2.998,.4,.007,red)
    ledge(b,f,x,x+k*3.164,18.987,.24,.804,.558)
    wedge(b,f,x+.602*k,x+2.604*k,12.67,1.748,.35,.007)
    wedge(b,f,x+3*k,x+8.308*k,5.49,2.684,1,.011)
  }
  b.slab(f,x,.254,14.642,4.63,1.658,.264,red,Mat.Slab)
  ledge(b,f,x-3,x+3,14.358,.374,.638)
  bar(b,f,x-2,x+2,10.74,.398)
  b.slab(f,x,.301,7.679,6,2.139,.312,red,Mat.Slab)
  b.slab(f,x,1,4.79,6,1.285,1.016,red,Mat.Slab)
  b.deck(f.at(x-3,1,5.427),f.at(x+3,1,5.427),f.at(x+3,.301,6.664),f.at(x-3,.301,6.664),red,Mat.Slab)
  for(const mid of [x-4,x+4])ledge(b,f,mid-1,mid+1,5.871,.445,1.078)
  for(const s of [-12.373,13.529])ledge(b,f,s-1.465,s+1.465,21.369,.447,.434)
}

function raised(b:Site,f:Frame){
  const a=1.072,d=18.905,u=9.381,v=19.122
  b.slab(f,(a+9.323)/2,.4,(v+u)/2,9.323-a,v-u,.417,concrete,Mat.Slab)
  b.slab(f,(d+10.331)/2,.6,(v+u)/2,d-10.331,v-u,.618,concrete,Mat.Slab)
  wedge(b,f,9.323,10.331,(v+u)/2,v-u,.4,.6,concrete)
  // Stair flights straddle the two-sided jump ramp.
  for(const t of [12.043,16.589]){
    for(let i=0;i<2;i++){
      const y=.4/3*(i+1)
      b.slab(f,-.138+i*.808,y,t,.809,2.114,y+.006,red,Mat.Slab)
    }
  }
  wedge(b,f,-1.745,a,14.295,1.524,.007,.645)
  wedge(b,f,1.965,4.155,14.295,1.524,.648,.407,red,.399)
  for(const [t0,t1] of [[9.381,11.017],[17.54,19.122]]){
    const t=(t0+t1)/2
    wedge(b,f,-.942,a,t,t1-t0,.01,.4,red)
    ledge(b,f,-.923,a,t0<12?9.582:18.889,.42,.439,.81)
    ledge(b,f,a,3.083,t0<12?9.582:18.889,.42,.81)
    bar(b,f,-.865,3.233,t0<12?10.386:17.992,.463,.832)
  }
  for(const t of [11.345,17.17]){
    wedge(b,f,d,21.433,t,3.727,.6,.01)
    bar(b,f,16.993,21.434,t,.994,.387)
  }
  for(const t of [9.582,18.889]){
    ledge(b,f,16.694,d,t,.43,1.046)
    ledge(b,f,d,21.445,t,.43,1.046,.56)
  }
  ledge(b,f,18.098,21.414,14.344,.753,1.033)
  for(const t of [10.961,15.997,18.954]){
    ledge(b,f,7.934,10.283,t,.464,.708,.917)
    if(t>14)ledge(b,f,10.283,12.281,t,.464,.917)
  }
  bar(b,f,7.958,12.127,17.194,.78,.978,.392)
  wedge(b,f,9.897,11.315,14.104,1.965,.623,.813,red,.60)
  // Two low manual pads flank the gap in the front ledge.
  for(const mid of [5.108,15.121]){
    b.slab(f,mid,.221,8.654,6.02,1.46,.238,red,Mat.Slab)
    bar(b,f,mid-1,mid+2.71,6.019,.423,.309)
  }
  ledge(b,f,7.226,13.238,4.356,.491,.385)
}

export function street(b:Site,f:Frame){
  const path:Pair[]=[[-30.95,4.148],[29.302,4.148],[29.302,19.13],[25.796,22.678],
    [-24.16,22.678],[-27.438,22.603],[-30.95,19.13]]
  platform(b,f,path,0,4.171,concrete,Mat.Slab,0x887f78)
  // Only the quarter pipe extends beyond the left retaining wall.
  f.box(-31.953,-1.919,11.127,2.01,3.827,3.998,0x94867b,Mat.Plaster)
  pipes(b,f)
  lower(b,f)
  raised(b,f)
}

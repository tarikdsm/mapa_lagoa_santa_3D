import { Batch, Frame, Mat, tint, type V } from './batch.ts'
import type { World } from '../world/data.ts'
import type { StreetLight } from '../world/lighting.ts'
import { random } from '../world/geo.ts'

export const iron=0x475355
export const concrete=0xb8b3a2
export const ochre=0xf3c051
export const paint=0xf1edda
const dark=0x2b3739,wood=0x905e3b

/** Paint or paving follows both longitudinal grade and crossfall. */
export function strip(b:Batch,w:World,x:number,z:number,dx:number,dz:number,l:number,d:number,
  color:number,y=.062,mat:number=Mat.Stripe,step=1.12){
  const u=Math.max(1,Math.ceil(l/step)),v=Math.max(1,Math.ceil(d/step))
  for(let i=0;i<=u;i++) for(let j=0;j<=v;j++){
    const a=(i/u-.5)*l,t=(j/v-.5)*d,px=x+a*dx-dz*t,pz=z+a*dz+dx*t
    const id=b.point(px,w.terrain.y(px,pz)+y,pz,color,mat,a,t)
    if(i&&j) b.indices.push(id-v-2,id-v-1,id,id-v-2,id,id-1)
  }
}

export function palm(b:Batch,x:number,y:number,z:number,h:number,seed:number,full=true){
  const rng=random(seed)
  const dx=(rng()-.5)*.6,dz=(rng()-.5)*.6
  const root:V=[x,y-.14,z], neck:V=[x+dx*.75,y+h*.81,z+dz*.75],top:V=[x+dx,y+h,z+dz]
  const r=.13+.012*h
  b.rod(root,neck,r,0x796c52,full?9:6,r*.61,Mat.Bark)
  b.rod(neck,top,r*.61,0x6a7042,full?8:5,r*.9,Mat.Bark,true)
  const n=full?19:13
  for(let i=0;i<n;i++) {
    const t=i/n,angle=i*2.39996+rng()*.38
    const span=(.78+.38*rng())*Math.min(4,h*.44)
    const s=Math.cos(angle),c=Math.sin(angle)
    const reach=span*(.74+.3*Math.sin(Math.PI*t)-.35*t*t)
    const high=span*(.3+.76*t)
    const width=span*(.136+.044*rng())
    const finish=span*(1.05+.41*rng()-.51*t)
    const color=tint(t<.11?0x81763d:t>.83?0x80933c:0x527032,.8+rng()*.35)
    const slices=full?7:4
    for(let j=0;j<=slices;j++) {
      const f=j/slices,u=f*reach,p=top[0]+s*u,q=top[2]+c*u
      const py=top[1]-.26+.4*t+high*(1.89*f-.89*f*f)-finish*f*f
      const tilt=width*(i%3-1)*.43
      const k=b.point(p-width*c,py-tilt,q+width*s,color,Mat.Palm,0,f)
      b.point(p+width*c,py+tilt,q-width*s,color,Mat.Palm,1,f)
      if(j)b.indices.push(k-2,k-1,k,k,k-1,k+1)
    }
    if(full && i<8) {
      b.rod([top[0],top[1]-.36,top[2]],[top[0]+s*.24,top[1]-.16,top[2]+c*.24],.079,0x8f7439,5,.135,0,true)
    }
  }
}

export function bench(f:Frame){
  for(const s of [-.79,.79]){
    f.box(s,.18,0,.119,.52,.49,iron)
    f.box(s,.68,-.23,.074,.54,.075,iron)
  }
  for(let i=0;i<4;i++)f.box(0,.459,-.208+i*.137,2.07,.083,.115,wood,Mat.Wood)
  for(let i=0;i<3;i++)f.box(0,.594+i*.142,-.178,2.07,.117,.065,wood,Mat.Wood)
}

export function lampShape(height:number,dual=false,power=false){
  return {height,dual,power,radius:.159,armHeight:height-(power?2.77:.12),reach:power?1.72:height>8?2.23:.89}
}

export function lightPole(f:Frame,h:number,dual=false){
  streetPole(f,lampShape(h,dual))
}

export function streetPole(f:Frame,p:Pick<StreetLight,'height'|'dual'|'power'|'armHeight'|'reach'|'radius'>,simple=false){
  const {height:h,dual,power,armHeight:k}=p
  const c=power?0xa4a393:0x747c7b
  if(simple){
    f.upright(0,-.17,0,h+.17,p.radius,c,5,power?.098:.064)
    for(const s of dual?[1,-1]:[1]){
      f.b.rod(f.at(0,k-.57,0),f.at(0,k,p.reach*s),.052,c,4,.04)
      f.box(0,k-.04,p.reach*s,.302,.129,.694,0xffefcb,Mat.Lamp)
    }
    return
  }
  f.upright(0,-.17,0,h+.17,power?.157:.106,c,7,power?.098:.064,power?Mat.Plaster:0)
  f.upright(0,.09,0,.4,.159,0x73766d,7,.136)
  if(power){
    f.box(0,h-.47,0,.139,.13,1.87,0x6c6856)
    for(const s of [-.8,0,.8]) {
      f.upright(0,h-.42,s,.208,.059,0x434840,5)
      f.upright(0,h-.266,s,.06,.085,0x39403e,6)
    }
    for(let i=0;i<3;i++)f.box(0,h-2.45+.21*i,0,.267,.083,.403,iron)
  }
  for(let i=0;i<(dual?2:1);i++){
    const s=i?-1:1,reach=p.reach*s
    const a=f.at(0,k-.57,0),q=f.at(0,k-.029,reach*.65)
    f.b.rod(a,q,.044,c,5,.035)
    f.b.rod(q,f.at(0,k,reach),.035,c,5,.035)
    f.box(0,k,reach,.311,.117,.74,iron)
    f.box(0,k-.074,reach,.273,.055,.556,0xfff4db,Mat.Lamp)
  }
}

export function wire(b:Batch,a:V,d:V,sag:number,thick=.014){
  let p=a
  const count=Math.min(16,Math.max(4,Math.ceil(Math.hypot(a[0]-d[0],a[2]-d[2])/4.9)))
  for(let i=1;i<=count;i++){
    const t=i/count
    const q:V=[a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t-4*sag*t*(1-t),a[2]+(d[2]-a[2])*t]
    b.rod(p,q,thick,0x28282a,3)
    p=q
  }
}

export function cables(f:Frame,g:Frame,h:number){
  for(const i of [-1,0,1]){
    wire(f.b,f.at(0,h-.18,.8*i),g.at(0,h-.18,.8*i),.62,.014)
    wire(f.b,f.at(0,h-2.23+.18*i,.165),g.at(0,h-2.23+.18*i,.165),.55-.059*i,i===-1?.039:.022)
  }
}

export function sign(f:Frame,id:number,color:number,width=1.66,height=.446,y=2.55){
  f.upright(0,.04,0,y+.24,.053,iron)
  f.box(0,y,.054,width,height,.057,0xc5c6b9)
  f.panel(0,y,.091,width-.032,height-.032,color,Mat.Sign,1,1,id)
}

export function stopSign(f:Frame){
  f.upright(0,.04,0,2.25,.045,0x646e6d)
  f.b.rod(f.at(0,2.22,0),f.at(0,2.22,.067),.392,paint,8,.391,0,true)
  f.b.rod(f.at(0,2.22,.069),f.at(0,2.22,.083),.365,0xb22e24,8,.367,0,true)
  f.panel(0,2.22,.092,.594,.238,0xb22e24,Mat.Sign,1,1,32)
}

export function bus(f:Frame){
  for(const s of [-1.62,1.62]){
    f.box(s,1.17,-.38,.116,2.63,.137,iron)
    f.box(s,2.37,.145,.114,.16,1.7,iron)
  }
  f.box(0,2.51,.11,3.74,.131,1.8,0x336462)
  f.box(0,2.38,.967,3.72,.22,.063,0x124c4f)
  f.panel(0,2.39,1.005,1.87,.193,0x124c4f,Mat.Sign,1,1,47)
  f.panel(0,1.355,-.4,3.23,1.68,0x437071,Mat.Glass)
  bench(f)
}

export function bin(f:Frame){
  f.upright(0,0,0,.33,.064,iron)
  f.upright(0,.29,0,.69,.207,0x2c675f,9,.247,Mat.WaterTank)
  f.upright(0,.98,0,.075,.258,dark,9,.256)
}

/** Low-poly parked vehicle with sloped windshield, wheel wells and local street grade. */
export function car(b:Batch,w:World,x:number,z:number,dx:number,dz:number,c:number,seed:number,y=.049,flatFloor?:number){
  const hatch=seed%3===0
  const len=hatch?3.77:4.39,wid=1.672
  const pos=(s:number,r:number,t:number):V=>{
    const px=x+s*dx-t*dz,pz=z+s*dz+t*dx
    return [px,(flatFloor??w.terrain.y(x+s*dx,z+s*dz))+y+r,pz]
  }
  const n=len*.5,v=wid*.5
  const cabin=[[-n,.64,.805],[-n+.26,.902,.841],[hatch?-1.46:-1.53,.963,.819],
      [hatch?-1.13:-.987,1.434,.704],[.32,1.439,.692],[1.163,.888,.795],[n-.19,.81,.781],[n,.646,.762]]
  for(let j=1;j<cabin.length;j++){
    const [p,q,r]=cabin[j-1],[a,d,e]=cabin[j]
    b.quad(pos(p,q,-r),pos(p,q,r),pos(a,d,e),pos(a,d,-e),j===3||j===5?0x384747:c,j===3||j===5?Mat.Glass:0)
  }
  for(const sign of [-1,1]){
    const t=v*sign
    for(let j=1;j<cabin.length;j++){
      const [p,q,r]=cabin[j-1],[a,d,e]=cabin[j]
      b.quad(pos(p,.227,t),pos(p,q,r*sign),pos(a,d,e*sign),pos(a,.227,t),c)
    }
    b.quad(pos(-1.32,1.006,.837*sign),pos(-.958,1.361,.741*sign),pos(.282,1.361,.731*sign),pos(1.015,.972,.818*sign),0x243439,Mat.Glass)
    b.rod(pos(-.468,.966,.845*sign),pos(-.468,1.39,.726*sign),.044,dark,4)
    for(const s of [-len*.318,len*.318]){
      b.rod(pos(s,.307,t*.84),pos(s,.307,t*1.069),.315,0x1f2224,11,.308,0,true)
      b.rod(pos(s,.307,t*1.074),pos(s,.307,t*1.079),.197,0x989c9f,8,.19,0,true)
    }
    b.quad(pos(n*sign,.23,-v),pos(n*sign,.23,v),pos(n*sign,.646,v*.96),pos(n*sign,.646,-v*.96),c)
    b.box(...pos(n*sign,.398,0),.034,.237,.935,dark,0,dx,dz)
    b.box(...pos(n*sign*1.014,.42,0),.03,.129,.433,paint,0,dx,dz)
    for(const r of [-1,1])b.box(...pos(n*sign,.612,r*.565),.075,.163,.354,sign===1?0xf8e6c0:0xa42c25,sign===1?Mat.Lamp:0,dx,dz)
  }
}

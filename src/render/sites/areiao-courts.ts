import { Frame, Mat, type V } from '../batch.ts'
import { goal, screen } from './football.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

type Grade=(s:number,t:number)=>number
type Court={left:number;right:number;back:number;front:number;height:Grade}
const iron=0x364147,ivory=0xefece1
// Measured outside the fence in the local 2:1 reference frame.
// Mild falls follow the promenade and keep four separate beds above the shore.
export const courts:Court[]=[
  {left:-12.65,right:12.9,back:-19.95,front:20.26,height:(s,t)=>1.205-.00925*s+.00115*t},
  {left:-4.94,right:13.08,back:-64.98,front:-37.99,height:(s,t)=>1.223-.009*s-.0025*(t+49)},
  {left:4.55,right:14.47,back:-88.67,front:-68.69,height:(s,t)=>1.234-.003*s+.0012*(t+79)},
  {left:5.25,right:15.38,back:-110.82,front:-90.72,height:()=>1.265}
]

/** Simplified text of the 46 × 90 cm wayfinding panels, with the raised
 * yellow strip to the viewer's left as specified by the city. */
export function marker(b:Site,f:Frame,label:string,sub:string){
  f.box(0,.395,0,.46,1.01,.071,iron)
  f.box(.14,.365,.004,.18,.73,.092,0xeeb729)
  f.box(-.09,.882,.036,.244,.009,.013,ivory)
  letters(f,'AREIÃO',.139,.366,.055,.546,.079,.011,iron,0,.04,-Math.PI/2)
  letters(f,label,-.089,.756,.039,.233,.051,.008,ivory,0,.06)
  letters(f,sub,-.089,.664,.039,.232,.033,.006,ivory,0,.045)
  for(const [i,h] of [.031,.048,.066,.05,.031].entries())f.box(-.05-i*.021,.123+h/2,.039,.016,h,.009,ivory)
  f.box(-.091,.101,.04,.144,.011,.012,ivory)
  b.wall(f,0,0,.46,.087)
}

function overhead(b:Site,f:Frame,s:number,t:number,y:number,side:number){
  const g=relative(f,s,y,t,side)
  g.upright(0,-.245,0,7.041,.11,0x6c706e,8,.071,Mat.Metal)
  g.box(0,6.512,.067,1.018,.056,.094,iron)
  for(const q of [-.304,.304]){
    g.box(q,6.618,.11,.343,.272,.142,iron)
    b.quad(g.at(q-.147,6.454,.13),g.at(q+.147,6.454,.13),
      g.at(q+.147,6.662,.306),g.at(q-.147,6.662,.306),0xffedd0,Mat.Lamp)
  }
  b.post(g.at(0,0),.12)
}

function sandCourt(b:Site,f:Frame,court:Court,index:number){
  const {left:a,right:d,back:u,front:v,height:h}=court
  const s=(a+d)*.5,t=(u+v)*.5,half=(d-a)*.5
  const p=(x:number,z:number,y=0)=>f.at(x,h(x,z)+y,z)
  b.deck(p(a,u),p(d,u),p(d,v),p(a,v),0xefd8ae,Mat.Earth)
  const shade=0xa09b8a
  const line=(x:number,z:number,l:number,n:number)=>{
    const from=p(x,z),to=p(l,n)
    b.quad(from,to,p(l,n,-.73),p(x,z,-.73),shade,Mat.Plaster,Math.hypot(x-l,z-n),.73)
  }
  line(a,u,d,u);line(d,u,d,v);line(d,v,a,v);line(a,v,a,u)
  // Low curb, black chain link and higher ball stops. The rear entrances
  // line up with the path around the changing direction of the shore.
  const high=index?4.16:5.19
  const panel=(x:number,z:number,l:number,n:number)=>screen(b,p(x,z),p(l,n),high,.212,3.34)
  const edge=(x:number,z:number,l:number,n:number,gate?:number)=>{
    if(gate===undefined){panel(x,z,l,n);return}
    const ex=x===l?x:gate,ez=z===n?z:gate,r=.966
    const i=x===l?0:r,j=z===n?0:r
    panel(x,z,ex-i,ez-j);panel(ex+i,ez+j,l,n)
    for(const k of [-1,1]){
      const a=p(ex+k*i,ez+k*j)
      b.rod(a,p(ex+k*i,ez+k*j,2.54),.069,iron)
    }
    b.rod(p(ex-i,ez-j,2.5),p(ex+i,ez+j,2.5),.052,iron)
    b.quad(p(ex-i,ez-j,2.5),p(ex+i,ez+j,2.5),p(ex+i,ez+j,high),p(ex-i,ez-j,high),iron,Mat.Net,2*r,high-2.5)
    b.rod(p(ex-i,ez-j,high),p(ex+i,ez+j,high),.031,iron)
  }
  edge(a,u,d,u,index===0?-7.77:index===1?2.327:undefined)
  edge(a,v,d,v,index===1?-1.138:undefined)
  edge(a,u,a,v,[-10.764,-44.21,-72.36,-94.1][index])
  edge(d,u,d,v)
  for(const k of [-1,1])for(const j of [-1,1]){
    const x=s+(half+.174)*k,z=t+j*(v-u)*[.335,.361,.207,.209][index]
    overhead(b,f,x,z,h(x,z),-k)
  }
  if(index===0){
    for(const k of [-1,1])goal(b,(x,z,y)=>p(x+s,z+t,y),18.18*k,5.5,2.2,1.37)
    return
  }
  const reach=index===1?5.16:3.35,top=index===1?2.31:2.407
  const w=index===1?4:2.74,depth=index===1?8:6.69
  for(const k of [-1,1]){
    b.rod(p(s+k*reach,t),p(s+k*reach,t,top+.293),.054,ivory,8)
    b.rod(p(s+k*reach,t,.019),p(s+k*reach,t,1.343),.093,0x34526a,9)
    b.post(p(s+k*reach,t),.098)
    // Narrow fabric tapes lie directly on the graded sand.
    const line=(x:number,z:number,l:number,n:number)=>{
      b.quad(p(x-l,z-n,.014),p(x+l,z-n,.014),p(x+l,z+n,.014),p(x-l,z+n,.014),
        0x527093,Mat.Canvas,2*l,2*n)
    }
    line(s+w*k,t,.027,depth);line(s,t+depth*k,w,.027)
  }
  const net=(x:number,y:number)=>p(s+x,t,top+y-.092*(1-(x/reach)**2))
  for(let j=0;j<12;j++){
    const x=(j-6)*reach/6,d=x+reach/6
    b.quad(net(x,-.906),net(d,-.906),net(d,0),net(x,0),iron,Mat.Net,(d-x)*.733,.66)
    for(const k of [-.906,0]){
      b.quad(net(x,k-.026),net(d,k-.026),net(d,k+.026),net(x,k+.026),ivory,Mat.Canvas,d-x,.052)
    }
  }
  b.access.fence(net(-reach,0),net(reach,0),.019)
}

export function sport(b:Site,f:Frame){
  courts.forEach((court,i)=>sandCourt(b,f,court,i))
  for(const [i,s,t,r,label,sub] of [
    [0,-9.319,-20.207,2,'FUTEBOL','DE AREIA'],[0,-12.897,-12.29,-1,'FUTEBOL','DE AREIA'],
    [1,-2.714,-37.63,0,'VÔLEI','FUTEVÔLEI'],[2,4.272,-73.99,-1,'PETECA','QUADRA 3'],
    [3,4.962,-95.65,-1,'PETECA','QUADRA 4']
  ] as const){
    marker(b,relative(f,s,courts[i].height(s,t)-.029,t,r),label,sub)
  }
}

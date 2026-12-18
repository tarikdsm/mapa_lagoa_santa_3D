import { Frame, Mat, tint, type V } from '../batch.ts'
import { relative } from './details.ts'
import { floodlight } from './estadio.ts'
import { chalk, goal, screen } from './football.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'
import { clubhouse, pavilion } from './tricolor-clube.ts'

// Centre spot and goal line direction in the Campo_fluminense orthophoto.
// Local s goes along the pitch towards Nossa Senhora Aparecida, t towards the club.
const x=740.146,z=-186.495,dx=.9344059287,dz=-Math.sqrt(1-dx*dx)
const mint=0x195344,wine=0x7a2b3d,ivory=0xeae7d9,concrete=0xbcb8ac,iron=0x353b3a
export const arenaGrade=(s:number,t:number)=>19.52+.003*s-.014*t
export function arenaPoint(s:number,t:number):V{
  return [x+dx*s+dz*t,0,z+dz*s-dx*t]
}

function pitch(b:Site,f:Frame){
  const p=(s:number,t:number,h=0)=>f.at(s,arenaGrade(s,t)+h,t)
  // The synthetic turf has abrupt changes of colour where adjacent rolls meet.
  for(let i=0;i<26;i++){
    const s=-50+i*100/26,u=s+100/26
    const c=tint(i%2===0?0x437239:0x76a342,.973+.04*Math.sin(i*2.46))
    b.deck(p(s,-33.6),p(u,-33.6),p(u,35.2),p(s,35.2),c,Mat.Grass,u-s,68.8,s,-33.6)
  }
  for(const [s,t,u,v] of [[-50,-33.6,50,-33.6],[-50,-33.6,-50,35.2],[50,-33.6,50,35.2],[-50,35.2,50,35.2]]){
    b.quad(p(s,t),p(u,v),p(u,v,-1.32),p(s,t,-1.32),concrete,Mat.Plaster,Math.hypot(u-s,t-v),1.32)
  }
  chalk(b,(q,r,h)=>p(r,-q-.22,h),31.45,46.66)
  // Three cross-fields share the surface. The portable frames are stored
  // along the touchline in the full-pitch arrangement.
  for(const mid of [-30,0,30]){
    const line=(s:number,t:number,u:number,v:number)=>{
      const length=Math.hypot(u-s,v-t),a=(v-t)*.05/length,d=(s-u)*.05/length
      const q=(s:number,t:number)=>p(mid+s,t,.0105)
      b.quad(q(s+a,t+d),q(u+a,v+d),q(u-a,v-d),q(s-a,t-d),0xf3ba2c,Mat.Stripe,length,.1)
    }
    for(const k of [-1,1]){
      const t=k*25.9
      line(-13.56,t,13.56,t)
      line(k*13.56,-25.9,k*13.56,25.9)
      line(-8.12,t-k*6.88,8.12,t-k*6.88)
      for(const j of [-1,1])line(j*8.12,t,j*8.12,t-k*6.88)
      line(-.17,t-8.16*k,.17,t-8.16*k)
      line(k*13.56,0,k*12.7,0)
    }
  }
  for(const s of [-39.8,-27,14.2,28.5]){
    goal(b,(q,r,h=0)=>p(q+s,r,h+.053),35.61,4.11,2,1.15)
  }
}

function enclosure(b:Site,f:Frame){
  const p=(s:number,t:number)=>f.at(s,arenaGrade(s,t),t)
  const fence=(s:number,t:number,u:number,v:number,h:number,w:number)=>screen(b,p(s,t),p(u,v),h,w)
  fence(-50,-33.6,-50,35.2,8.65,2.72)
  for(const t of [-33.6,35.2]){
    const gap=t<0?-2.7:6.9
    for(const [a,d] of [[-50,gap-1.42],[gap+1.42,50]])fence(a,t,d,t,5.55,.114)
  }
  for(const [a,d] of [[-33.6,-7.71],[-5.38,7.4],[11.6,35.2]])fence(50,a,50,d,8.65,.114)
  // Cables over the nets and the six independent projector masts.
  for(const t of [-33.65,35.25]){
    for(const s of [-38.1,-.8,36.68]){
      const g=relative(f,s,arenaGrade(s,t),t+Math.sign(t)*.4,t>0?2:0)
      floodlight(b,g,13.85)
      g.box(0,1.01,0,.44,2.02,.44,mint)
    }
    for(const [s,u] of [[-50,-38.1],[-38.1,-.8],[-.8,36.68],[36.68,50]]){
      for(let j=0;j<7;j++){
        const wire=(i:number)=>{const v=i/7,r=s+v*(u-s);return f.at(r,arenaGrade(r,t)+8.72-1.64*v*(1-v),t)}
        b.rod(wire(j),wire(j+1),.019,iron,4)
      }
    }
  }
  for(let i=0;i<12;i++){
    const t=-27.7+i*5.12,c=[mint,wine,ivory][i%3]
    f.box(-49.908,arenaGrade(-50,t)+3.316,t,.06,1.076,3.94,c,Mat.Canvas)
    for(const k of [-1,1])f.box(-49.864,arenaGrade(-50,t)+3.316+.395*k,t,.023,.081,3.61,i%3===2?wine:ivory)
  }
}

function spectators(b:Site,f:Frame){
  // Long, shallow open terraces on the Santa Luzia side. Each tread keeps
  // the slight longitudinal slope of the field. The central gangways take
  // two steps per bench and lead directly to the pitch gate.
  const step=(s:number,u:number,t:number,v:number,h:number,c:number)=>{
    const at=(s:number,t:number,k=0)=>f.at(s,arenaGrade(s,-33.6)+h-k,t)
    const a=at(s,t),d=at(u,t),e=at(u,v),g=at(s,v)
    b.deck(a,d,e,g,c,Mat.Slab)
    for(const [i,j,r,q] of [[s,t,u,t],[u,t,u,v],[u,v,s,v],[s,v,s,t]]){
      b.quad(at(i,j),at(r,q),at(r,q,2.93),at(i,j,2.93),tint(c,.88),Mat.Plaster,Math.hypot(i-r,j-q),2.93)
    }
  }
  step(-50,50,-33.6,-35.48,.143,0xc4bfb0)
  for(const [s,u,aisle] of [[-50,-23,0],[-23,-21.3,1],[-21.3,-3.62,0],[-3.62,-1.78,1],
    [-1.78,19,0],[19,20.7,1],[20.7,39,0],[39,40.7,1],[40.7,50,0]]){
    const n=aisle?8:4,dt=3.26/n
    for(let j=0;j<n;j++){
      step(s,u,-35.48-j*dt,-35.48-(j+1)*dt,.143+(j+1)*1.416/n,aisle?0xcec9bc:0xb1aea6)
    }
    if(aisle)continue
    for(let i=0;i<Math.ceil((u-s)/4);i++){
      const v=s+(u-s)*(i+.5)/Math.ceil((u-s)/4)
      f.upright(v,arenaGrade(v,-33.6)+1.32,-38.986,1.28,.034,mint)
    }
  }
  step(-50,50,-38.74,-39.08,1.559,concrete)
  const end=(s:number,t:number)=>f.at(s,arenaGrade(s,-33.6)+1.558,t)
  screen(b,end(-50,-39.027),end(50,-39.027),1.13,.25)
  for(const s of [-50,50]){
    screen(b,f.at(s,arenaGrade(s,-33.6),-33.6),end(s,-39.027),1.56,.51)
  }
  for(const k of [-1,1])f.box(k*25,arenaGrade(k*25,-33.6)+2.61,-38.986,50.2,.062,.064,mint)
}

function north(b:Site,f:Frame){
  const p=(s:number,t:number)=>f.at(s,arenaGrade(s,t)+.053,t)
  const wall=(s:number,t:number,u:number,v:number)=>{
    const a=p(s,t),d=p(u,v)
    screen(b,a,d,2.53,2.53)
    b.quad(a,d,f.at(u,d[1]-2.81,v),f.at(s,a[1]-2.81,t),concrete,Mat.Plaster,Math.hypot(s-u,t-v),2.81)
  }
  for(const [s,u,t,v] of [[-50,-28,41.1,46.3],[-28,45.8,46.3,46.3],[45.8,50,46.3,35.2]]){
    if(v===35.2)b.tread(p(s,35.2),p(u,35.2),p(s,t),0xcbc8bb,Mat.Paver)
    else b.deck(p(s,35.2),p(u,35.2),p(u,v),p(s,t),0xcbc8bb,Mat.Paver)
    wall(s,t,u,v)
  }
  wall(-50,41.1,-50,35.2)
  // Low outbuilding and awning to the right of the two-storey room.
  const h=19.21
  f.box(15.1,h+1.12,43.65,15.22,4.19,4.86,ivory,Mat.Plaster)
  b.solid(f,15.1,43.65,15.22,4.86)
  f.box(15.1,h+3.27,43.22,15.48,.137,5.74,0xd1d3ca,Mat.Metal)
  for(const s of [9.41,17.02,20.67]){
    f.box(s,h+1.46,41.19,3.033,1.116,.104,iron)
    for(let j=0;j<3;j++)f.box(s+(j-1)*1.002,h+1.46,41.124,.964,1.015,.042,0x3c504c,Mat.Glass)
  }
  f.box(13.05,h+1.059,41.195,1.19,2.29,.15,mint)
  clubhouse(b,f)
}

const eastEdge=(t:number)=>63.376-.38*t
const forecourt=(s:number,t:number)=>{
  const ramp=Math.max(0,Math.min(1,(s-52.5)/(eastEdge(t)-52.5)))
  return arenaGrade(s,t)+.048-.45*ramp*Math.min(1,Math.max(0,(t-2)/4),Math.max(0,(19-t)/5))
}

function entry(b:Site,f:Frame){
  const p=(s:number,t:number)=>f.at(s,forecourt(s,t),t)
  // A trapezoidal ramp gradually descends to the pavement. Keep this
  // surface split at the turning point next to the gate.
  for(const [t,v] of [[2,6],[6,7.4],[7.4,11.6],[11.6,14],[14,19],[19,26],[26,35.2]]){
    const a=eastEdge(t),d=eastEdge(v)
    const l=t>19?Math.min(52.5,a):52.5,r=v>19?Math.min(52.5,d):52.5
    b.deck(p(50,t),p(l,t),p(r,v),p(50,v),0xd2cbbb,Mat.Paver)
    if(a>l&&d>r)b.deck(p(l,t),p(a,t),p(d,v),p(r,v),0xd2cbbb,Mat.Paver)
    else if(a>l)b.tread(p(l,t),p(a,t),p(d,v),0xd2cbbb,Mat.Paver)
    if(t!==7.4)screen(b,p(a,t),p(d,v),2.52,2.52)
  }
  const at=(t:number)=>f.at(eastEdge(t)+2.03,forecourt(eastEdge(t),t)+.034,t)
  const foot=(v:V):V=>[v[0],v[1]-.326,v[2]]
  const left=p(eastEdge(7.4),7.4),right=p(eastEdge(11.6),11.6)
  b.deck(left,at(7.4),at(11.6),right,concrete,Mat.Paver)
  for(const [a,d] of [[left,at(7.4)],[at(7.4),at(11.6)],[at(11.6),right]]){
    b.quad(a,d,foot(d),foot(a),concrete,Mat.Slab)
  }
  const g=relative(f,eastEdge(9.5),19.17,9.5,Math.atan2(1,.38)*2/Math.PI)
  for(const k of [-1,1]){
    g.box(k*2.294,1.478,0,.434,3.843,.55,ivory,Mat.Plaster)
    b.solid(g,k*2.294,0,.434,.55)
    g.box(k*2.294,.541,.29,.44,1.155,.069,mint)
    const gate=relative(g,2.01*k,0,-1.153,1)
    for(let i=0;i<13;i++)gate.box(2.18*(i/12-.5),1.31,0,.03,2.54,.03,iron)
    for(const y of [.071,1.31,2.526])gate.box(0,y,0,2.21,.074,.066,iron)
    b.wall(gate,0,0,2.21,.066)
  }
  g.box(0,3.142,0,5.374,1.046,.58,mint)
  g.box(0,2.668,.31,5.38,.058,.091,ivory)
  g.box(0,3.713,0,5.5,.115,.664,wine)
  letters(g,'ARENA LG',0,3.27,.306,3.88,.421,.016,ivory)
  letters(g,'TRICOLOR',0,2.896,.306,2.31,.166,.016,0xf4cb82)
}

function courts(b:Site,f:Frame){
  // The pair of sand courts occupies the rectangular enclosure by the
  // pavilion. Net heights and the exact inner layout are illustrative.
  const h=20.91,t=-30.475
  b.slab(f,61.11,h-.024,t,21.38,16.93,2.1,concrete,Mat.Slab)
  for(const s of [55.818,66.412]){
    const g=relative(f,s,h,t)
    b.slab(g,0,0,0,10.446,16.79,.12,0xead3a4,Mat.Earth)
    for(const k of [-1,1]){
      g.box(k*4,.008,0,.046,.009,16,0xd5542b)
      g.box(0,.008,k*8,8.04,.009,.046,0xd5542b)
      g.upright(k*4.58,0,0,2.506,.092,0x9b7440,9,.083,Mat.Wood)
      g.upright(k*4.58,0,0,1.737,.137,0xe36125)
      b.post(g.at(k*4.58,0),.137)
      g.box(k*4.41,1.847,0,.085,1.01,.05,0xd35221)
    }
    g.panel(0,1.85,0,8.79,.978,0x423733,Mat.Net,3.61,.412)
    for(const y of [1.35,2.358])g.box(0,y,0,9.19,.058,.048,0xff7625,Mat.Canvas)
    b.wall(g,0,0,9.14,.072)
  }
  for(const [s,t,u,v,high] of [[50.42,-22.01,54.15,-22.01,0],[57.485,-22.01,71.8,-22.01,0],
    [50.42,-22.01,50.42,-38.94,0],[71.8,-22.01,71.8,-38.94,1],
    [50.42,-38.94,71.8,-38.94,1],[61.115,-23.71,61.115,-38.94,0]]){
    screen(b,f.at(s,h,t),f.at(u,h,v),5.556,high?2.31:.12)
  }
  for(const s of [50.71,71.39]){
    const g=relative(f,s,h,-31.72,s<61?1:-1)
    floodlight(b,g,7.687)
  }
  // Narrow elevated water tank visible above the pavilion in match photos.
  const g=relative(f,73.54,20.5,-33.34)
  g.upright(0,-1.34,0,10.515,.737,ivory,18,.628,Mat.Plaster)
  g.upright(0,9.17,0,1.28,.624,ivory,20,1.664)
  for(const [i,c] of [wine,ivory,mint,ivory].entries())g.upright(0,10.45+i*.525,0,.526,1.659,c,20)
  g.upright(0,12.55,0,.161,1.721,concrete,20,1.723)
  g.upright(0,12.709,0,.33,1.724,ivory,20,.225)
  b.post(g.at(0,0),.735)
}

export function fluminense(b:Site){
  const f=new Frame(b,x,0,z,dx,dz)
  pitch(b,f)
  enclosure(b,f)
  spectators(b,f)
  north(b,f)
  entry(b,f)
  pavilion(b,f)
  courts(b,f)
}

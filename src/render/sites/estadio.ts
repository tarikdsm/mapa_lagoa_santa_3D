import { Frame, Mat, type V } from '../batch.ts'
import { mix } from '../../world/geo.ts'
import { car } from '../furniture.ts'
import { pitches, sand, synthetic, turf } from './football.ts'
import { club, stands } from './estadio-club.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { atGround, type Site } from './site.ts'

const x=-767.16,z=-1664.38,dx=.7889,dz=-Math.sqrt(1-dx*dx)
const lime=0xe1ded0,steel=0x504e49,dark=0x292c2c,brass=0xd9ae53
export function stadiumPoint(s:number,t:number):V{
  return [x+dx*s+dz*t,0,z+dz*s-dx*t]
}

/** White retaining walls and tensioned wire follow the actual grade of each
 * terrace. The upper cord, uprights and rebars survive the mesh cutout at range. */
function screen(b:Site,a:V,d:V,high:number,wall:number,spacing=3.1){
  const length=Math.hypot(a[0]-d[0],a[2]-d[2])
  const n=Math.ceil(length/spacing)
  const at=(u:number,y:number):V=>[mix(a[0],d[0],u),mix(a[1],d[1],u)+y,mix(a[2],d[2],u)]
  b.access.fence(a,d,.072)
  const nx=.072*(d[2]-a[2])/length,nz=.072*(a[0]-d[0])/length
  const edge=(u:number,y:number,k:number):V=>{
    const [x,h,z]=at(u,y)
    return [x+nx*k,h,z+nz*k]
  }
  for(const k of [-1,1]){
    b.quad(edge(0,-1.49,k),edge(1,-1.49,k),edge(1,wall,k),edge(0,wall,k),
      lime,Mat.Plaster,length,wall+1.49)
    b.quad(edge((k+1)/2,-1.49,1),edge((k+1)/2,-1.49,-1),edge((k+1)/2,wall,-1),
      edge((k+1)/2,wall,1),lime,Mat.Plaster,.144,wall+1.49)
  }
  b.quad(edge(0,wall,-1),edge(1,wall,-1),edge(1,wall,1),edge(0,wall,1),0xb6b2a7,Mat.Slab,length,.144)
  if(high<=wall)return
  for(let i=0;i<=n;i++)b.rod(at(i/n,wall),at(i/n,high+.05),.038,steel,5)
  b.quad(at(0,wall),at(1,wall),at(1,high),at(0,high),steel,Mat.Net,length,high-wall)
  b.rod(at(0,high),at(1,high),.026,steel,5)
  if(high-wall>3)b.rod(at(0,(wall+high)*.5),at(1,(wall+high)*.5),.013,steel,4)
}

/** Open 90 × 210 cm door. The other 6 cm are taken up by the steel jambs. */
function doorway(b:Site,f:Frame){
  f.box(0,2.132,0,1.015,.064,.064,steel)
  f.panel(0,3.55,0,.96,2.77,steel,Mat.Net)
  f.box(0,4.943,0,1.04,.052,.052,steel)
  const g=relative(f,-.472,0,.031,-1)
  for(const s of [.03,.87])g.box(s,1.061,0,.05,2.08,.05,steel)
  for(const h of [.045,1.08,2.076])g.box(.45,h,0,.887,.05,.05,steel)
  g.panel(.45,1.06,0,.84,2.024,steel,Mat.Net)
  b.wall(g,.45,0,.88,.05)
}

function floodlight(b:Site,f:Frame,h:number){
  f.upright(0,-.46,0,h+.94,.16,0xaeaba0,8,.09,Mat.Plaster)
  f.upright(0,-.22,0,1.1,.188,lime,8,.182)
  f.box(0,h-.275,.071,2.613,.091,.079,steel)
  f.box(0,h-.92,.035,1.828,.082,.09,steel)
  for(const s of [-.964,-.343,.343,.964]){
    f.box(s,h-.681,.064,.17,.378,.159,steel)
    f.box(s,h-.08,.124,.076,.371,.185,steel)
    f.box(s,h,.162,.527,.402,.176,dark)
    b.quad(f.at(s-.225,h-.21,.196),f.at(s+.225,h-.21,.196),
      f.at(s+.225,h+.149,.423),f.at(s-.225,h+.149,.423),0xfff4cc,Mat.Lamp)
  }
  b.post(f.at(0,0),.186)
}

function sideFields(b:Site,f:Frame){
  const east=63.2,west=40.88,back=-53.5,front=-10.13
  const p=(s:number,t:number)=>f.at(s,synthetic(s),t)
  // One long edge coincides with the existing wall on Rua João Pinheiro.
  for(const [s,t,u,v] of [[west,back,46.02,back],[46.98,back,east,back],[east,front,west,front],
    [west,front,west,-31.52],[west,-32.48,west,back]])screen(b,p(s,t),p(u,v),4.94,.6)
  screen(b,p(east,back),p(east,front),4.94,2.5)
  doorway(b,relative(f,46.5,synthetic(46.5),back))
  doorway(b,relative(f,west,synthetic(west),-32,1))
  for(let i=0;i<2;i++)b.slab(f,west-.45+i*.3,35.251+.163*i,-32,.3,.954,.39,lime,Mat.Slab)
  b.slab(f,46.5,35.463,back-.251,.953,.502,.28,lime,Mat.Slab)
  for(const s of [west+.15,east-.155])for(const t of [-43.15,-20.38]){
    floodlight(b,relative(f,s,synthetic(s),t,s<50?1:-1),7.27)
  }
  const a=(s:number,t:number)=>f.at(s,sand(s),t)
  for(const [s,t,u,v] of [[35.92,15,52.62,15],[55.38,15,62.92,15],[62.92,15,62.92,50.5],
    [62.92,50.5,35.92,50.5],[35.92,50.5,35.92,15]]){
    screen(b,a(s,t),a(u,v),4.3,s===62.92&&s===u?2.44:.43)
  }
  b.paving(f,52.28,2.436,20.8,25.12,.089,0xb6b3a6,Mat.Slab,1)
  b.paving(f,53.58,-56.04,18.95,5.052,.069,0xc0b5a1,Mat.Slab,1)
  b.paving(f,22.35,-58.735,25.91,11.76,.068,0xa59479,Mat.Earth,1)
  for(const [s,t,c,seed] of [[18.396,-57.33,0xe7e6dd,192],[28.66,-57.75,0x893836,193]]){
    const [x,,z]=f.at(s,0,t)
    car(b,b.w,x,z,dx,dz,c,seed,.076)
    b.solid(f,s,t,seed%3?4.39:3.77,1.68)
  }
  for(let i=1;i<=3;i++)b.slab(f,54,sand(54)-.111*(4-i),13.6+(i-.5)*.35,2.76,.35,.61,lime)
  b.slab(f,54,sand(54)-.021,14.825,2.76,.35,.57,lime)
  const court=(t:number)=>atGround(f,b.w,63.042,t).at(0,0)
  screen(b,court(-10.15),court(15),2.48,2.48)
}

function perimeter(b:Site,f:Frame){
  const p=(s:number,t:number)=>f.at(s,turf(s,t),t)
  screen(b,p(-35.4,-52.9),p(-35.4,54),2.92,2.33)
  // The two ball stops project beyond the low walls behind the goals.
  for(const k of [-1,1]){
    const t=k===1?54:-52.9,off=k===1?-1.66:-.37
    for(const [s,u] of [[-35.4,off-10.8],[off+10.8,32.4]])screen(b,p(s,t),p(u,t),2.73,.52)
    for(const j of [-1,1])screen(b,p(off+j*10.8,t),p(off+j*8,t+2.51*k),5.42,.43)
    screen(b,p(off-8,t+2.51*k),p(off+8,t+2.51*k),6.07,.44,4.2)
  }
  for(const [a,d] of [[-52.9,-33.36],[-30.64,-19.4],[-19.4,-8.3],[-5.7,26.7],[29.3,54]]){
    screen(b,p(32.4,a),p(32.4,d),2.34,.49)
  }
  for(const k of [-1,1])for(const t of [-38,-1.8,34.9]){
    const s=k===1?32.084:-34.68
    floodlight(b,relative(f,s,turf(s,t),t,-k),13.52)
  }
  // Six ascending treads from the service drive to the eastern touchline.
  for(let i=0;i<6;i++){
    b.slab(f,35.34-(i+.5)*.49,35.3+.165*i,-32,.49,2.72,1.29,0xd1cfc5,Mat.Slab)
  }
  for(const t of [-33.3,-30.7]){
    const a=f.at(32.4,37.127,t),d=f.at(35.34,36.111,t)
    b.rod(a,d,.039,steel)
    b.access.fence(a,d,.041)
    for(const u of [0,.5,1]){
      f.upright(32.4+u*2.94,36.209-u*1.016,t,.92,.032,steel)
    }
  }
  const wall=(s:number,t:number)=>atGround(f,b.w,s,t).at(0,0)
  screen(b,wall(-35.4,54),wall(-35.4,60.72),2.31,2.31)
  screen(b,wall(-35.4,60.72),wall(33.21,60.72),2.31,2.31)
  screen(b,wall(63.18,-59.16),wall(63.18,-53.52),2.45,2.45)
  screen(b,wall(63.18,-69.95),wall(63.18,-64.64),2.45,2.45)
}

function entrance(b:Site,f:Frame){
  for(const s of [-2.73,2.73]){
    f.box(s,1.833,0,.38,4.53,.48,lime,Mat.Plaster)
    f.box(s,.39,0,.399,.92,.51,0x626261)
    f.box(s,4.154,0,.51,.11,.58,lime)
    b.solid(f,s,0,.38,.48)
    const g=relative(f,s-Math.sign(s)*.223,0,-1.37,1)
    for(const y of [.21,1.08,2.42])g.box(0,y,0,2.494,.082,.08,dark)
    for(let i=0;i<=14;i++)g.box(2.453*(i/14-.5),1.324,0,.035,2.44,.035,dark)
    b.wall(g,0,0,2.49,.092)
  }
  f.box(0,3.51,0,5.514,1.075,.433,dark)
  f.box(0,4.08,0,5.78,.094,.527,brass)
  for(const k of [-1,1]){
    const g=relative(f,0,0,0,k<0?2:0)
    letters(g,'LAGOA SANTA E.C.',0,3.61,.227,4.615,.446,.019,lime)
    letters(g,'1918',0,3.215,.227,.92,.19,.018,brass)
  }
}

export function estadio(b:Site){
  const f=new Frame(b,x,0,z,dx,dz)
  pitches(b,f)
  perimeter(b,f)
  sideFields(b,f)
  entrance(b,relative(atGround(f,b.w,63.18,-61.9),0,0,0,1))
  stands(b,f)
  club(b,f)
}

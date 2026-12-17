import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { oval } from './garden.ts'
import { letters } from './letters.ts'
import { type Site } from './site.ts'
import { balustrade, chair, elevator } from './terrace.ts'
import { pot } from './tower.ts'

const oak=0x704937,cream=0xefe7d6,warm=0xe1bf86,white=0xf8f4e5,dark=0x322b27
const south=-13.572,north=-4.103,west=-11.102,east=-20.992

/** A single curved upholstered frame, with a flared back and two cushions. */
export function armchair(b:Site,f:Frame,c:number){
  f.upright(0,.012,0,.154,.267,dark,19,.339)
  f.upright(0,.092,0,.322,.371,c,20,.391,Mat.Canvas)
  oval(b,f.at(0,.406,.016),.392,.062,.398,tint(c,1.06),Mat.Canvas,19)
  const v=(j:number,k:number)=>{
    const a=(j/24-.5)*4.03,r=[.389,.454,.397,.349][k]
    return f.at(Math.sin(a)*r,[.127,.641+.206*Math.cos(a),.669+.21*Math.cos(a),.326][k],-Math.cos(a)*r-.007)
  }
  for(let i=0;i<24;i++)for(let k=0;k<3;k++){
    b.quad(v(i,k),v(i+1,k),v(i+1,k+1),v(i,k+1),tint(c,k===1?1.031:.95),Mat.Canvas,.08,.54)
  }
  for(const j of [0,24])b.quad(v(j,0),v(j,1),v(j,2),v(j,3),c,Mat.Canvas)
  b.post(f.at(0,0),.401)
}

function pillow(b:Site,g:Frame,color:number){
  const p=(u:number,v:number,h:number)=>{
    const x=u*.0641,y=v*.0581
    const fullness=Math.sqrt(Math.max(.0,(1-(u/7)**4)*(1-(v/4)**4)))
    const t=.084*fullness*(1+.055*Math.sin(u*6.16+v*7))+ .006
    return g.at(x*(1-.057*(v/4)**2),y,h*t+y*.321+.045*(u/7)**2)
  }
  for(const sign of [-1,1])for(let u=-7;u<7;u++)for(let v=-4;v<4;v++)
    b.quad(p(u,v,sign),p(u+1,v,sign),p(u+1,v+1,sign),p(u,v+1,sign),color,Mat.Canvas,.064,.058)
  for(const sign of [-1,1])for(let i=-4;i<4;i++)b.rod(p(7*sign,i,0),p(7*sign,i+1,0),.008,color,5)
  for(const sign of [-1,1])for(let i=-7;i<7;i++)b.rod(p(i,4*sign,0),p(i+1,4*sign,0),.008,color,5)
}

function headboard(b:Site,g:Frame){
  g.box(0,.159,1.108,1.938,.311,2.186,dark)
  g.box(0,.788,1.88,2.216,.036,.597,0x756866,Mat.Canvas)
  g.box(0,.614,.043,4.586,1.228,.103,oak,Mat.Wood)
  g.box(0,.351,1.123,2.056,.599,2.241,0xcfc8b6,Mat.Canvas)
  g.box(0,.631,1.126,2.11,.243,2.269,white,Mat.Canvas)
  g.box(0,.663,1.501,2.17,.217,1.52,0xf5f3e7,Mat.Canvas)
  g.box(0,.537,2.252,2.164,.451,.099,0xeee9db,Mat.Canvas)
  b.solid(g,0,1.166,2.152,2.268)
  for(const sign of [-1,1]){
    const x=sign*1.586
    const q=relative(g,x,0,.381)
    q.box(0,.362,0,.807,.556,.569,0xb5865f,Mat.Wood)
    q.box(0,.508,.276,.761,.206,.084,0xba9471)
    q.box(0,.508,.332,.186,.036,.045,0xc3b9a6)
    q.box(0,.689,0,.843,.106,.612,0xa57d4e)
    b.post(q.at(0,0),.376)
    q.box(0,1.348,-.264,.076,.433,.106,dark)
    q.box(0,1.414,-.131,.461,.266,.253,0xffdb93,Mat.Lamp)
    q.box(0,.982,-.272,.256,.14,.051,0xe6ddd1)
    pillow(b,relative(g,.48*sign,.948,.304),white)
    pillow(b,relative(g,.446*sign,.834,.546),0x998984)
    g.box(1.099*sign,.592,1.88,.031,.417,.598,0x756866,Mat.Canvas)
    g.box(1.069*sign,.564,1.501,.084,.407,1.527,0xf3f0e3,Mat.Canvas)
  }
  g.box(0,1.955,.051,2.281,.834,.106,0x583f29)
  g.panel(0,1.955,.108,2.199,.765,0xcd5e34,Mat.Canvas)
  for(let j=-7;j<=7;j++){
    g.box(j*.138,1.951+.081*Math.cos(j*7),.118,.086,.254+.226*Math.cos(3.86*j),.013,
      [0xe5bd75,0xa23117,0x703522,0xc78d53][(j+8)%4])
  }
}

/** Whirlpool and surround. There is a real recess underneath the enamel lip. */
function whirlpool(b:Site,f:Frame){
  const g=relative(f,-6.226,0,-17.747)
  g.box(0,.361,0,3.261,.71,2.379,0x433832,Mat.Marble)
  g.box(0,.742,0,3.361,.047,2.473,0x281f18,Mat.Marble)
  const n=38
  const p=(i:number,y:number,s:number,d:number)=>{
    const t=i*2*Math.PI/n
    return g.at(s*Math.cos(t),y,d*Math.sin(t))
  }
  for(let j=0;j<n;j++){
    b.quad(p(j,.816,1.292,.855),p(j+1,.816,1.292,.855),p(j+1,.811,1.171,.747),p(j,.811,1.171,.747),white)
    b.quad(p(j,.761,1.344,.922),p(j+1,.761,1.344,.922),p(j+1,.816,1.292,.855),p(j,.816,1.292,.855),cream)
    b.quad(p(j,.811,1.171,.747),p(j+1,.811,1.171,.747),p(j+1,.764,1.148,.694),p(j,.764,1.148,.694),white)
    b.triangle(g.at(0,.772),p(j,.772,1.157,.701),p(j+1,.772,1.157,.701),0x95b4ab,Mat.Fountain)
  }
  for(const x of [-.216,.216]){
    g.upright(x,.767,.961,.095,.044,0xc0bcb7,8)
    g.box(x,.871,.962,.093,.037,.098,0xa09992)
  }
  g.upright(0,.767,.948,.239,.038,0xbfbdb6,9)
  g.box(0,.992,.831,.082,.06,.294,0xbebcb5)
  g.box(0,.349,1.311,3.238,.701,.47,0x675244,Mat.Marble)
  g.box(0,.191,1.64,3.392,.38,.489,0x93775d,Mat.Marble)
  g.box(0,.297,1.899,3.289,.038,.01,0xffc88a,Mat.Lamp)
  const wall=relative(g,1.943,0,0,-1)
  wall.box(0,1.796,0,2.863,2.173,.055,0x39492e,Mat.Canvas)
  wall.panel(0,1.714,.057,2.494,1.43,0x939586,Mat.MirrorGlass)
  for(const horiz of [-1,1]){
    wall.box(horiz*1.26,1.713,.067,.037,1.443,.046,warm)
    wall.box(0,1.714+horiz*.73,.071,2.52,.043,.06,warm)
    g.box(horiz*.947,.824,0,.249,.069,.433,dark,Mat.Canvas)
  }
  for(const x of [-.648,.648])for(const t of [-.523,.523])
    g.upright(x,.773,t,.013,.057,0xe2e5de,9)
  // Small café table to the side of the sliding doors.
  const cafe=relative(f,-10.917,0,-17.65,.26)
  cafe.upright(0,.012,0,.063,.264,dark,15)
  cafe.upright(0,.053,0,.695,.054,0x6f6559,9)
  cafe.upright(0,.729,0,.069,.539,0xece5d7,29,.543,Mat.Marble)
  chair(b,relative(cafe,0,0,-.724),0xba8035)
  b.post(cafe.at(0,0),.481)
  b.solid(g,0,.353,3.312,3.06)
}

function windows(b:Site,f:Frame){
  const width=north-south,t=-19.332
  const g=relative(f,(south+north)/2,0,t,2)
  // Sliding panes are parked to each side of the open view.
  for(const [x0,x1,n] of [[south,-10.284,3],[-8.173,north,4]]){
    for(let i=0;i<n;i++){
      const x=x0+(x1-x0)*i/n,v=x0+(x1-x0)*(i+1)/n
      b.glass.quad(f.at(x,.128,t),f.at(v,.128,t),f.at(v,2.794,t),f.at(x,2.794,t),0x9bc4c7,Mat.Crystal)
      f.box(x,1.436,t,.043,2.872,.077,0x51473d)
    }
    f.box(x1,1.427,t,.063,2.855,.092,0x51473d)
    b.wall(f,(x0+x1)*.5,t,x1-x0,.064)
  }
  for(const y of [.048,2.801])g.box(0,y,0,width,.084,.105,0x5f5245)
  for(const d of [-1,1])for(let j=0;j<14;j++){
    const x=d*((north-south)*.5-.24-j*.059)
    g.box(x,1.479,-.184-.039*(j%2),.093,2.744,.086,tint(0xd7c3aa,.778+.24*(j%2)),Mat.Canvas)
  }
  const bal=relative(f,(north+south)*.5,0,east,2)
  balustrade(b,bal,width,1.067)
  for(const side of [-1,1])b.wall(relative(bal,side*width*.5,0,-.824,1),0,0,1.729,.103)
}

export function suite(b:Site,f:Frame){
  const center=(north+south)/2,wide=north-south,mid=(west+east)/2,long=west-east
  b.slab(f,center,0,mid,wide,long,.213,0xb78b64,Mat.Wood)
  f.box(center,2.943,mid,wide,.159,long,cream)
  for(const [s,side] of [[north,1],[south,-1]]){
    const p=relative(f,s,0,mid,side)
    p.box(0,1.438,0,long,2.889,.16,cream,Mat.Plaster)
    p.box(0,.062,-.083,long,.127,.061,oak)
    b.wall(p,0,0,long,.167)
  }
  f.box(center,1.447,west,wide,2.916,.138,0xceae8a,Mat.Wood)
  b.wall(f,center,west,wide,.131)
  elevator(b,relative(f,-6.464,0,west-.069,2),'2','RECEPÇÃO')
  for(let j=0;j<3;j++){
    const x=-9.321-1.586*j
    f.box(x,1.351,-11.489,1.569,2.707,.671,0xba956d,Mat.Wood)
    f.box(x,1.328,-11.841,.042,2.651,.022,oak)
    for(const side of [-1,1])f.box(x+side*.085,1.14,-11.888,.027,.502,.062,0xb1ac96)
  }
  b.solid(f,-10.954,-11.528,4.895,.699)
  for(const t of [-13.13,-17.73])for(const x of [-6.234,-10.988])
    f.upright(x,2.822,t,.047,.156,0xffd6a1,12,.156,Mat.Lamp)
  headboard(b,relative(f,south+.09,0,-14.45,1))
  const tv=relative(f,north-.129,0,-13.529,-1)
  tv.box(0,1.548,0,2.828,2.511,.082,oak,Mat.Wood)
  tv.box(0,1.583,.073,1.807,1.028,.117,dark)
  tv.panel(0,1.583,.144,1.76,.982,0x364653,Mat.Glass)
  tv.box(0,.771,.24,2.718,.15,.448,oak)
  b.solid(tv,0,.239,2.801,.399)
  armchair(b,relative(f,-12.309,0,-17.59,1.339),0x654637)
  // Recessed central ceiling with a narrow perimeter light.
  for(const side of [-1,1]){
    const s=center+(wide/2-.415)*side
    f.box(s,2.773,mid,.844,.213,long,0xd0c7b8)
    f.box(s-.423*side,2.843,mid,.02,.053,long,0xffdda6,Mat.Lamp)
  }
  f.box(-8.837,2.777,-11.889,7.832,.197,1.602,cream)
  f.box(-8.837,2.834,-12.702,7.834,.04,.035,0xffdda6,Mat.Lamp)
  f.box(-8.837,2.722,-19.148,7.817,.308,.218,oak,Mat.Wood)
  pot(b,relative(f,-5.167,0,-12.081),.207,.784,728)
  letters(tv,'LAGOA SANTA',0,2.361,.063,1.375,.115,.014,warm)
  whirlpool(b,f)
  windows(b,f)
}

import { Frame, Mat, tint } from '../batch.ts'
import type { Site } from './site.ts'
import { tau } from './site.ts'

export const floor=.904,door=4.624,halfGap=.642
const rail=0xe6b133,lining=0xd7d5cc,iron=0x444846,graphite=0x2f3334
const yellow=0xf4c236

function deck(b:Site,f:Frame){
  const h=floor
  // Continuous central aisle. Both side stairwells are holes in the floor,
  // so the player descends the actual steps on leaving by either door.
  const slab=(a:number,d:number,p:number,q:number,top=h,depth=.155,c=0x646767)=>{
    b.slab(f,(a+d)/2,top,(p+q)/2,d-a,q-p,depth,c,Mat.Plain)
  }
  slab(-1.229,.347,-5.784,5.777)
  slab(.347,1.231,-door+halfGap,door-halfGap)
  for(const i of [-1,1]){
    const z=door*i
    const a=z-halfGap,d=z+halfGap
    if(i===1)slab(.347,1.231,d,5.777)
    else slab(.347,1.231,-5.784,a)
    for(const q of [a,d]){
      f.box(.783,.641,q, .928,.534,.064,iron)
      f.box(.827,.919,q,.857,.029,.052,yellow)
    }
    const grade=[.347,.656,.983,1.403]
    for(let k=0;k<3;k++){
      const top=.729-k*.177,end=grade[k+1]
      slab(grade[k],end,a,d,top,top-.241,0x484b49)
      f.box(end-.026,top+.001,z,.056,.009,halfGap*2-.068,yellow)
    }
    for(const side of [-1,1]){
      const p=z+side*(halfGap-.067)
      f.upright(.463,.921,p,2.094,.027,rail,8)
      const at=(s:number,y:number)=>f.at(s,y,p)
      b.rod(at(.463,1.814),at(1.157,1.463),.026,rail,8)
      b.rod(at(1.157,1.46),at(1.157,.847),.025,rail,8)
      b.access.fence(at(.462,0),at(1.171,0),.032)
      // Folded door leaves, with narrow viewing panes and rubber seals.
      f.box(.977,.574,z+side*.593,.541,.173,.103,graphite)
      f.box(.977,2.604,z+side*.593,.54,.126,.112,graphite)
      for(const s of [.734,.988,1.212])f.box(s,1.591,z+side*.593,.052,1.936,.094,graphite)
      const pane=(s:number,y:number)=>f.at(s,y,z+side*.593)
      b.glass.quad(pane(.721,.646),pane(1.211,.646),pane(1.211,2.548),pane(.721,2.548),0x497785,Mat.Crystal)
    }
  }
  for(const x of [-.328,.328])f.box(x,h+.004,0,.024,.01,7.85,0xa9a99a)
  f.box(0,.584,0,.471,.366,11.137,graphite)
  for(const s of [-1.21,1.21]){
    const fence=(a:number,d:number)=>b.access.fence(f.at(s,0,a),f.at(s,0,d),.055)
    if(s<0)fence(-5.821,5.821)
    else {
      fence(-5.821,-door-halfGap);fence(-door+halfGap,door-halfGap);fence(door+halfGap,5.821)
    }
  }
  for(const t of [-5.775,5.748])b.wall(f,0,t,2.453,.111)
}

function passengerSeat(b:Site,f:Frame,s:number,z:number,c:number){
  f.box(s,1.318,z,.369,.091,.402,c,Mat.Canvas)
  f.box(s,1.257,z,.359,.046,.385,graphite)
  f.box(s,1.579,z-.188,.381,.533,.062,graphite)
  f.box(s,1.59,z-.144,.363,.469,.059,c,Mat.Canvas)
  f.box(s,1.842,z-.203,.354,.107,.073,tint(c,1.125))
  for(const i of [-1,1])f.upright(s+i*.124,1.852,z-.219,.138,.015,graphite,5)
  b.rod(f.at(s-.131,1.984,z-.219),f.at(s+.131,1.984,z-.219),.022,graphite,6)
}

function passengers(b:Site,f:Frame){
  for(const i of [-1,1]){
    const x=i*.805
    for(let j=0;j<10;j++){
      if(i>0&&j===6)continue
      const t=-3.48+j*.752
      const color=j>=8||i===1&&j===5?0xb0773a:0x315c88
      for(const d of [-1,1])passengerSeat(b,f,x+.197*d,t,color)
      f.box(x,1.085,t-.068,.11,.331,.207,iron)
      b.solid(f,x,t-.012,.777,.472)
      if(j%2===1)f.upright(i*.423,1.227,t-.232,1.822,.022,rail,7)
    }
    b.rod(f.at(i*.422,2.87,-5.32),f.at(i*.422,2.87,5.309),.025,rail,8)
    for(let j=0;j<7;j++){
      const t=j*1.248-3.76
      f.upright(i*.422,2.861,t,.182,.022,rail,6)
      const x=i*.418
      const h=f.at(x,2.868,t+.098)
      for(const d of [-1,1])b.rod(h,f.at(x,2.669,t+.098+d*.082),.013,graphite,4)
      b.rod(f.at(x,2.669,t+.016),f.at(x,2.669,t+.18),.018,iron,6)
    }
    f.box(i*.827,2.989,0,.671,.092,11.312,lining)
    for(let j=-2;j<=2;j++)f.box(i*.69,2.919,j*2.139,.167,.047,1.616,0xe8edf1,Mat.Lamp)
  }
  f.box(0,3.031,0,2.439,.115,11.607,lining)
  for(const t of [-3.822,.611,3.681]){
    f.box(0,2.941,t,.688,.083,.609,0xb4b5b0)
    for(let j=-4;j<=4;j++)f.box(0,2.891,t+j*.054,.517,.013,.021,iron)
  }
  for(let i=-2;i<=2;i++)passengerSeat(b,f,i*.404,-5.482,0x315c88)
  f.box(0,1.089,-5.482,2.241,.377,.523,iron)
  b.solid(f,0,-5.482,2.214,.532)
}

function driver(b:Site,f:Frame){
  passengerSeat(b,f,-.718,4.532,graphite)
  f.box(-.718,1.072,4.512,.456,.342,.443,iron)
  f.box(-.718,1.952,4.313,.322,.238,.112,graphite)
  f.box(0,1.198,5.576,2.286,.586,.409,iron)
  f.box(-.689,1.494,5.379,.852,.291,.448,graphite)
  f.box(-.712,1.672,5.274,.711,.088,.164,0x262728)
  b.solid(f,-.728,4.604,.872,1.48)
  b.solid(f,0,5.586,2.339,.421)
  const hub=f.at(-.711,1.723,4.975)
  b.rod(f.at(-.713,1.161,5.283),hub,.068,graphite,7)
  const wheel=(i:number)=>f.at(-.711+Math.sin(i*tau/20)*.205,1.721+.112*Math.cos(i*tau/20),4.975+.169*Math.cos(i*tau/20))
  for(let i=0;i<20;i++){
    b.rod(wheel(i),wheel(i+1),.017,0x222425,6)
    if(i%5===0)b.rod(hub,wheel(i),.022,graphite,5)
  }
  for(let j=0;j<6;j++)f.box(-.938+j*.082,1.514,5.144,.042,.028,.033,j%3?0x73a09b:0xcf4841)
  f.upright(.318,1.496,5.53,1.21,.021,rail,6)
  f.box(.322,1.778,5.477,.198,.28,.131,0xe6bc53)
  f.panel(.322,1.788,5.547,.138,.128,0x327d8b)
}

export function cabin(b:Site,f:Frame){
  deck(b,f)
  passengers(b,f)
  driver(b,f)
}

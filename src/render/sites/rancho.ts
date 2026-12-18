import { Frame, Mat, type V } from '../batch.ts'
import { ground, painted } from './daher.ts'
import { relative } from './details.ts'
import { bollard, dispenser, extinguisher } from './fuel.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const yellow=0xffbc00,red=0xcc231a,bright=0xed3921,white=0xf4f3e9,black=0x1e2125
const shadow=0x393d43,grey=0x9da3a0,smoke=0x6e6e6a,aluminium=0xbdbebb
const coat={caseColor:white,band:red,plate:yellow,ink:bright}
const x=-1631.33,z=460.53,dx=.425653682017,dz=-.904886149184,apron=.078
export function ranchoPoint(s:number,t:number):V{return [x+dx*s+dz*t,0,z+dz*s-dx*t]}

/** A scalloped outline and the seven yellow ribs on the projecting sign. */
function shell(b:Site,g:Frame,r:number){
  const p=(s:number,y:number,d:number)=>g.at(r*s,r*y,r*d)
  const point=(a:number,k:number,d:number)=>p(-Math.cos(a)*k,.074+Math.sin(a)*k,d)
  const center=p(0,-.61,.038)
  const first=-.121,last=Math.PI+.121
  const foot=[[1.008,-.027],[.551,-.689],[.497,-.869],[.128,-.869],[0,-.934],
    [-.136,-.869],[-.492,-.869],[-.544,-.689],[-1.008,-.027]]
  for(let j=0;j<8;j++)b.triangle(center,p(foot[j][0],foot[j][1],.038),p(foot[j+1][0],foot[j+1][1],.038),red)
  for(let i=0;i<24;i++){
    const a=first+(last-first)*i/24,d=first+(last-first)*(i+1)/24
    b.triangle(center,point(a,1,.038),point(d,1,.038),red)
  }
  for(let j=-3;j<=3;j++){
    const a=Math.PI*.5+j*.48
    const left=p((j-.352)*.141,-.714,.06),right=p((j+.352)*.141,-.714,.06)
    for(let i=0;i<5;i++){
      const q=(v:number)=>point(a+(v/5-.5)*.409,.855-.047*Math.cos(2*Math.PI*v/5),.06)
      b.triangle(left,q(i),q(i+1),yellow,Mat.Neon)
    }
    b.triangle(left,right,point(a+.2045,.808,.06),yellow,Mat.Neon)
  }
  b.quad(p(-.441,-.686,.067),p(.441,-.686,.067),p(.364,-.802,.067),p(-.364,-.802,.067),yellow)
}

function fascia(b:Site,f:Frame,side:number,d:number,l:number){
  const g=relative(f,0,0,0,side)
  g.box(0,5.823,d,l,.917,.148,white,Mat.Aluminium)
  g.box(0,5.719,d+.088,l-.413,.565,.067,yellow,Mat.Neon)
  g.box(0,5.486,d+.131,l-.412,.126,.053,red,Mat.Neon)
  g.box(0,5.367,d-.016,l,.044,.241,aluminium)
  g.box(0,6.293,d-.013,l,.068,.179,white)
  if(side===1||side===-1){
    const s=(l*.5-1.532)*(side===1?-1:1)
    g.box(s,5.942,d+.211,1.881,1.721,.24,white,Mat.Aluminium)
    shell(b,relative(g,s,5.946,d+.354),.739)
  }
}

/** The long side follows the service drive. A narrower fascia faces the
 * divided avenue. The plan is registered to the four OSM roof corners. */
function canopy(b:Site,f:Frame){
  f.box(.04,5.824,0,13.587,.884,15.443,0xccc9ba,Mat.Metal)
  f.box(0,5.341,0,13.57,.098,15.541,white,Mat.Cladding)
  for(const i of [-1,1]){
    f.box(i*6.573,6.314,0,.133,.193,15.414,aluminium,Mat.Aluminium)
    f.box(i*3.258,6.281,0,6.28,.059,15.429,0xcac6b9,Mat.Metal)
  }
  for(const t of [-6.148,-3.07,-.022,3.071,6.141])f.box(0,5.282,t,13.492,.056,.071,aluminium)
  f.box(0,6.355,0,.269,.183,15.467,grey)
  for(const [side,d,l] of [[0,7.75,13.839],[2,7.75,13.839],[1,6.844,15.633],[-1,6.844,15.633]])fascia(b,f,side,d,l)
  for(const s of [-5.19,-1.727,1.727,5.19])for(const t of [-5.16,-.14,4.878]){
    f.box(s,5.244,t,.634,.121,.677,grey)
    f.box(s,5.165,t,.541,.041,.578,white,Mat.Lamp)
    for(let i=-1;i<=1;i++)f.box(s+i*.154,5.137,t,.011,.027,.569,grey)
  }
}

function banner(g:Frame,ethanol:boolean){
  for(const a of [-.627,.627])g.box(a,.74,0,.019,1.516,.022,grey)
  g.box(0,0,0,1.861,.956,.071,red)
  g.box(0,.432,.04,1.859,.077,.035,bright)
  for(const side of [0,2]){
    const u=relative(g,0,0,0,side)
    u.panel(0,-.359,.04,1.84,.068,yellow)
    if(!ethanol){
      letters(u,'V-Power',0,.023,.049,1.381,.331,.021,white,0,.041,0,Mat.Neon,.111)
    }else{
      letters(u,'Shell',0,.124,.049,1.019,.266,.021,white,0,.034)
      letters(u,'ETANOL',0,-.181,.049,1.24,.181,.017,white,0,.077)
    }
  }
}

function island(b:Site,f:Frame,idx:number){
  const y=(s:number,t:number)=>ground(b,f,s,t,apron)
  const p=(s:number,t:number,o:number)=>f.at(s,y(s,t)+o,t)
  const edge=(s:number,t:number,u:number,v:number,c:number)=>{
    b.quad(p(s,t,-.021),p(u,v,-.021),p(u,v,.142),p(s,t,.142),c,Mat.Plaster)
    b.access.fence(p(s,t,0),p(u,v,0),.047)
  }
  for(let j=0;j<12;j++){
    const a=(j-6)*.867,d=a+.867
    b.quad(p(a,-.719,.142),p(d,-.719,.142),p(d,.719,.142),p(a,.719,.142),0x978c7e,Mat.Slab,.867,1.438)
    for(const v of [-.719,.719])edge(a,v,d,v,j%3?grey:yellow)
  }
  for(const i of [-1,1]){
    const cap=(j:number)=>[i*(5.202+.719*Math.sin(Math.PI*j/10)),.719*Math.cos(Math.PI*j/10)]
    for(let j=0;j<10;j++){
      const [s,t]=cap(j),[u,v]=cap(j+1)
      b.triangle(p(i*5.202,0,.142),p(s,t,.142),p(u,v,.142),grey)
      edge(s,t,u,v,j%4===0?black:yellow)
    }
    bollard(b,f,i*5.462,0,y(i*5.462,0)+.139,white,.79)
    const pillar=i*2.532,base=y(pillar,0)
    f.box(pillar,(base+5.39)/2,0,.549,5.39-base,.512,white,Mat.Aluminium)
    f.box(pillar,base+.625,0,.577,1.136,.566,shadow)
    for(const [z,c] of [[1.213,red],[1.381,yellow]])f.box(pillar,base+z,0,.599,.148,.579,c)
    const s=i*3.982,h=y(s,0)+.187
    f.box(s,h-.024,0,1.992,.112,.867,shadow)
    dispenser(relative(f,s,h,0),coat)
    for(const k of [-1,1]){
      const turn=relative(f,pillar,base+.154,0,k>0?0:2)
      shell(b,relative(turn,0,1.629,.262),.207)
      turn.box(0,2.104,.262,.344,.323,.038,red)
      letters(turn,String(idx+(i===1?1:0)),0,2.106,.286,.143,.239,.012,white)
    }
    for(const j of [-1,1])painted(b,f,s,j*1.003,2.781,.076,yellow,apron+.017)
    banner(relative(f,s,3.822,0,0),idx===3&&i===1)
    extinguisher(relative(f,pillar-.641*i,base+.143,0),0,.042)
  }
  const h=y(0,0)
  f.box(0,h+.627,.01,1.881,1.006,.94,shadow)
  f.box(0,h+1.184,0,1.981,.122,1.094,grey,Mat.Aluminium)
  f.box(.36,h+1.395,0,.457,.298,.326,black)
  for(const side of [0,2]){
    const g=relative(f,0,h,0,side)
    g.panel(0,.666,.494,1.813,.664,white)
    g.panel(0,.456,.495,1.827,.088,yellow)
    g.panel(0,.397,.497,1.827,.038,red)
    g.panel(side?-.36:.36,1.418,.168,.374,.241,0x68949e,Mat.Neon)
  }
  b.solid(f,0,0,10.447,1.505)
}

function forecourt(b:Site,f:Frame){
  // Keep both sides of the slanting service road open all the way to the hotel.
  const verge=[[-10.78,-6.451,5.438],[-8.71,-11.715,6.476],[-5.57,-11.732,8.184],
    [-2.8,-11.698,10.097],[-.29,-11.665,11.923],[2.22,-11.621,14.087],
    [4.56,-11.612,16.727],[6.157,-11.559,18.724]]
  const point=(s:number,t:number,edge:boolean)=>f.at(s,ground(b,f,s,t,edge?.009:apron),t)
  const n=52
  let row:V[]=[]
  for(let j=1;j<verge.length;j++){
    const [t0,l0,r0]=verge[j-1],[t1,l1,r1]=verge[j]
    const steps=Math.ceil((t1-t0)*2.8)
    for(let k=j===1?0:1;k<=steps;k++){
      const u=k/steps,t=t0+(t1-t0)*u,l=l0+(l1-l0)*u,r=r0+(r1-r0)*u
      const next=Array.from({length:n+1},(_,i)=>point(l+i*(r-l)/n,t,
        !i||i===n||!k||j===verge.length-1&&k===steps))
      if(row.length)for(let i=0;i<n;i++){
        b.deck(row[i],row[i+1],next[i+1],next[i],0xa5a197,Mat.Slab,(r-l)/n,(t1-t0)/steps,l+i*(r-l)/n,t)
      }
      row=next
    }
  }
  for(const s of [-9.918,9.147]){
    painted(b,f,s,1.86,.361,8.24,smoke,apron+.01)
    for(let i=-1;i<=1;i++)painted(b,f,s+i*.106,1.86,.043,8.198,black,apron+.016)
  }
  for(let i=-2;i<=2;i++){
    painted(b,f,i*3.297,-1.531,.019,15.32,smoke,apron+.019)
    painted(b,f,.086,i*3.292-1.179,15.307,.023,smoke,apron+.019)
  }
  for(const s of [-8.432,8.694])for(const t of [-1.539,2.796,5.288]){
    const y=ground(b,f,s,t,apron)
    f.upright(s,y,t,.058,.279,smoke,16,.28)
    f.upright(s,y+.053,t,.02,.216,black,16,.217)
    f.upright(s,y+.072,t,.014,.185,grey,16,.184)
    f.box(s,y+.091,t,.137,.015,.032,black)
  }
  for(const s of [-10.79,11.225]){
    for(const k of [-1,0,1])bollard(b,f,s+k*.81,5.756,ground(b,f,s+k*.81,5.756,apron),red,.712)
  }
}

export function rancho(b:Site){
  const f=new Frame(b,x,17.431,z,dx,dz)
  forecourt(b,f)
  canopy(b,f)
  for(const [k,t] of [-3.591,2.787].entries()){
    const g=relative(f,0,0,t)
    island(b,g,1+2*k)
    for(const j of [-1,1]){
      painted(b,g,0,1.218*j,11.882,.076,yellow,apron+.014)
      painted(b,g,6.157*j,0,.087,2.532,yellow,apron+.019)
      for(let i=0;i<5;i++)painted(b,g,(6.41+i*.205)*j,0,.093,1.879,yellow,apron+.014)
    }
  }
}

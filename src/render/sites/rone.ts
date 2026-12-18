import { Frame, Mat, type V } from '../batch.ts'
import { relative } from './details.ts'
import { painted, pane } from './daher.ts'
import { apron, atPump, drain, pumpIsland, roof, surface } from './forecourt.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const x=-594.923,z=-2060.621,dx=.796042677495,dz=.605240494024
const navy=0x1b3060,blue=0x253b71,white=0xf3f3ed,aluminium=0xa9acad,grey=0x626567
const light=0xc4c2bb,glass=0x4b6065,ink=0x242d34,yellow=0xe9b426
const coat={caseColor:light,band:white,plate:blue,ink:navy}
export function ronePoint(s:number,t:number):V{return [x+dx*s+dz*t,0,z+dz*s-dx*t]}

function nameplate(f:Frame,s:number,y:number,t:number,k:number){
  letters(f,'Grupo',s+.936*k,y+.033*k,t,k*1.421,k*.282,.022,white,0,.062,0,Mat.Neon)
  letters(f,'one',s-.984*k,y-.042*k,t,k*1.121,k*.33,.022,white,0,.021,0,Mat.Neon)
  const p=(a:number,h:number)=>f.at(s+k*a,y+k*h,t+.025)
  const d=[[.114,.207],[-.212,.207],[-.298,.173],[-.343,.114],[-.343,.04],[-.31,-.009],
    [-.247,-.047],[-.373,-.203],[-.248,-.203],[-.109,-.009],[-.22,.006],[-.242,.037],
    [-.245,.077],[-.206,.109],[.114,.109]]
  for(const [i,j,u,v] of [[0,1,13,14],[1,2,12,13],[2,3,11,12],[3,4,10,11],[4,5,9,10],[5,6,8,9],[6,7,8,8]]){
    const point=(a:number)=>p(d[a][0],d[a][1])
    if(u===v)f.b.triangle(point(i),point(j),point(u),white,Mat.Neon)
    else f.b.quad(point(i),point(j),point(u),point(v),white,Mat.Neon)
  }
  f.box(s+.057*k,y-.115*k,t+.011,k*.101,k*.179,.026,white,Mat.Neon)
}

function band(f:Frame,side:number,out:number,l:number){
  const g=relative(f,0,0,0,side),long=l>10
  g.box(0,5.912,out,l,1.036,.128,white,Mat.Aluminium)
  g.box(0,5.903,out+.073,l-.922,.577,.048,blue)
  g.box(0,5.389,out,l,.046,.162,aluminium,Mat.Aluminium)
  g.box(0,6.431,out,l,.062,.164,white)
  for(const s of long?[-5.473,0,5.473]:[-2.836,2.836]){
    g.box(s,5.918,out+.099,.018,1.004,.011,grey)
  }
  nameplate(g,long?7.59:0,5.905,out+.105,long?.978:1.215)
}

function canopy(b:Site,f:Frame){
  const g=relative(f,0,0,0,1)
  roof(g,20.864,8.247,5.464,.689,5)
  for(const side of [0,2])band(f,side,10.464,8.436)
  for(const side of [-1,1])band(f,side,4.164,20.995)
  for(let j=0;j<3;j++){
    const s=(j-1)*6.736
    pumpIsland(b,relative(g,s,0,0),j+1,blue,coat,5.526,-1)
    for(const k of [-1,1]){
      painted(b,g,s,k*1.153,5.747,.058,yellow,.097)
      painted(b,g,s+k*2.854,0,.058,2.274,yellow,.096)
      const a=relative(g,s-1.07,surface(b,g,s-1.07,0),0,k===1?0:2)
      a.panel(.136,1.945,.258,.109,.74,0xb63122)
      for(let i=0;i<3;i++)a.panel(.136,1.714+i*.218,.262,.078,.111,yellow)
      a.box(.3,3.16,.274,.65,.372,.045,white)
      a.panel(.3,3.16,.307,.598,.334,k===1?0x3b7977:0xa54e37)
      a.panel(.3,3.274,.312,.511,.041,white)
    }
  }
}

/** The rear roof meets the pump canopy at right angles. Keep the two open
 * vehicle bays, a recessed pay window and a narrow row of cabinets. */
function office(b:Site,f:Frame){
  const g=relative(f,0,.931,-11.655)
  g.box(.018,4.003,-3.427,24.278,.304,6.946,light,Mat.Metal)
  g.box(.018,3.805,-3.427,24.261,.129,6.979,white,Mat.Cladding)
  g.box(.018,3.973,.023,24.285,.621,.19,white,Mat.Aluminium)
  g.box(.018,4.306,.021,24.287,.075,.194,aluminium)
  g.box(.018,1.499,-6.812,24.214,4.703,.152,light,Mat.Plaster)
  b.wall(g,.018,-6.812,24.214,.157)
  for(const s of [-12.022,-7.168,-2.316,2.515,7.386,12.031]){
    g.box(s,1.511,-.503,.234,4.681,.323,white,Mat.Plaster)
    b.solid(g,s,-.503,.249,.329)
  }
  for(const s of [-9.631,-4.757,.115,4.934,9.735]){
    g.box(s,3.71,-1.801,1.267,.067,.158,white,Mat.Lamp)
    g.box(s,3.71,-4.72,1.267,.067,.158,white,Mat.Lamp)
  }
  for(const s of [-12.036,-2.37,12.025]){
    g.box(s,1.373,-3.493,.127,4.769,6.713,white,Mat.Plaster)
    b.solid(g,s,-3.493,.129,6.713)
  }
  g.box(4.83,3.14,-1.307,14.415,1.269,.113,0xd4d1c8,Mat.Plaster)
  g.box(4.819,-.006,-4.034,14.331,1.085,5.492,grey,Mat.FloorTile)
  b.solid(g,4.819,-4.034,14.331,5.492)
  for(let j=0;j<12;j++){
    const s=-1.771+j*1.182
    pane(b,g,s,.414,-1.311,1.179,2.113,aluminium,j>=7?light:0,glass)
    g.box(s,1.981,-3.443,1.13,2.09,.433,grey)
    for(let k=0;k<5;k++)g.box(s,1.181+.334*k,-3.192,1.114,.069,.162,white)
  }
  g.box(.491,1.013,-1.527,5.329,1.21,.564,light)
  g.box(.491,1.665,-1.52,5.481,.099,.693,navy)
  for(const s of [-9.512,-4.818]){
    g.box(s,1.831,-6.68,4.417,3.093,.102,grey,Mat.Garage)
    g.box(s,3.359,-6.529,4.516,.178,.138,aluminium)
  }
}

export function rone(b:Site){
  const f=new Frame(b,x,9.226,z,dx,dz)
  apron(b,f,-12.128,12.452,-18.294,13.389)
  drain(b,f,0,11.845,22.38)
  canopy(b,f)
  office(b,f)
  for(const k of [-1,1]){
    const s=k===1?12.264:-11.638
    for(let j=-3;j<3;j++){
      const t=j*3.785+.793,h=surface(b,f,s,t)
      f.box(s,h+1.228,t,.184,3.047,3.787,0xdbdad1,Mat.Plaster)
      f.box(s,h+2.771,t,.238,.103,3.789,grey)
      f.box(s,h+1.206,t,.192,.062,3.789,light)
    }
    b.solid(f,s,-1.101,.21,22.702)
  }
  for(const [s,t,a,i,c] of [[-3.123,-6.228,1.003,2,0xe6e4de],[-3.289,.218,1.018,0,0x253038],
    [2.93,.295,.979,4,0x41474d],[3.245,6.081,1.056,5,0x153f42],[-8.762,-5.766,1.005,0,0x222730],
    [-8.438,-.64,1.002,3,0xdcdedd],[8.469,-6.861,.99,0,0xe1ded4]]){
    atPump(b,f,s,t,a,i,c)
  }
}

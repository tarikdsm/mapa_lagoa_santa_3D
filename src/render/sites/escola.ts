import { Frame, Mat, type V } from '../batch.ts'
import { arch, relative, roofPlane } from './details.ts'
import { letters } from './letters.ts'
import { hip } from './colonial.ts'
import { crossing } from './mamaca.ts'
import { type Site } from './site.ts'
import { prism, type Pair } from './masonry.ts'

const ivory=0xf8eed7,marine=0x16387d,indigo=0x122851,deep=0x0d1e34,ginger=0xc16b4a
const ultramarine=0x224c97,ivory2=0xe3dac1,apron=0xcab9a1
const dx=.82252228527,dz=-.56873288126

/** Upper shutters and curved lintels above the basement vents. */
function windows(f:Frame,s:number,width:number,y:number,h:number,shutter:boolean){
  const n=18,t=.109,r=width*.5,sag=width*.079
  const p=(i:number,y=0,z=t)=>f.at(s+(i/n-.5)*width,y,z)
  const q=(i:number,d=0,z=t)=>p(i,y+h-(2*i/n-1)**2*sag+d,z)
  for(let i=0;i<n;i++){
    f.b.quad(p(i,y),p(i+1,y),q(i+1),q(i),deep)
    f.b.quad(q(i,0,t+.032),q(i+1,0,t+.032),q(i+1,.061,t+.032),q(i,.061,t+.032),marine)
  }
  const top=h-sag
  for(const k of [-1,0,1]){
    const x=s+.645*r*k
    if(shutter){
      f.box(x,y+.492*top,.151,.617*r,top*.987,.063,marine)
      for(let j=0;j<3;j++)f.box(x,y+top*(j+.5)/3,.186,r*.461,top*.254,.033,ultramarine)
    }else{
      f.panel(x,y+.5*top,.124,.604*r,top*.933,0x243547,Mat.Glass)
      for(let i=0;i<3;i++)f.box(x+(i-1)*.249*r,y+.5*top,.145,.016,top,.029,marine)
      f.box(x,y+.5*top,.142,.614*r,.019,.03,marine)
    }
  }
  for(const side of [-1,1]){
    f.box(s+side*r,y+.5*top,.099,.076,top+.045,.171,marine)
    f.box(s+side*r*.353,y+.5*h,.18,.043,h-.071,.052,indigo)
  }
  f.box(s,y-.047,.07,width+.151,.083,.241,ivory2)
}

function front(b:Site,f:Frame){
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const s=side*(3.88+2.883*i)
      windows(f,s,2.357,2.481,2.026,i!==1||side<0)
      windows(f,s,1.346,.409,.661,false)
    }
    for(let i=0;i<3;i++){
      const s=side*(11.774+i*1.472)
      f.box(s,3.358,.057,i===1?1.105:.794,i===1?1.936:1.409,.184,ivory2)
      f.box(s,3.358,.148,i===1?.944:.641,i===1?1.79:1.252,.067,marine)
      f.box(s,3.358,.191,.037,i===1?1.719:1.19,.032,indigo)
      windows(f,s,.612,.455,.587,false)
    }
    for(const i of [10.93,16.047]){
      f.box(side*i,2.721,.029,.188,5.473,.18,0xeee5cc)
      f.upright(side*(i-.116),-.557,.174,6.061,.055,0x594d42,8)
    }
    f.box(side*9.29,1.343,.019,13.776,.097,.181,0xeadfc9)
    f.box(side*9.29,5.307,.058,13.776,.126,.176,0x645241)
  }
  const g=relative(f,0,0,1.58)
  g.box(0,2.694,-.768,5.021,5.42,1.541,ivory,Mat.Plaster)
  g.box(0,.5,-.788,5.016,1.737,1.54,ivory,Mat.Plaster)
  for(const t of [.0,-5.96]){
    b.triangle(g.at(0,8.267,t),g.at(2.51,5.389,t),g.at(-2.51,5.389,t),ivory,Mat.Plaster,
      [2.51,2.918,5.02,0,0,0])
  }
  for(const side of [-1,1]){
    roofPlane(g,0,8.413,2.924*side,5.238,.663,-6.444,0xb1694c,marine,0xae7143)
    b.rod(g.at(0,8.306,.685),g.at(2.924*side,5.109,.685),.132,marine,4)
    for(let i=0;i<9;i++){
      const a=(i+.5)*.296
      g.box(a*side,7.891-1.098*a,.209,.17,.284,.414,ginger)
    }
  }
  b.rod(g.at(0,8.386,.714),g.at(0,8.386,-6.51),.093,ginger,9)
  const p=relative(g,0,0,.097)
  p.box(0,2.55,.027,2.041,2.691,.157,deep)
  arch(p,0,3.793,.198,1.011,.95,4.999,.141,ivory,ginger,.263)
  for(let i=0;i<20;i++){
    const at=(j:number,r:number)=>p.at(1.011*r*Math.cos(j*Math.PI/20),3.793+.95*r*Math.sin(j*Math.PI/20),.158)
    b.triangle(p.at(0,3.791,.157),at(i,1),at(i+1,1),indigo)
    if(i%2===0)b.rod(at(i,0),at(i,1),.018,0x233d6e,5)
  }
  for(const side of [-1,1]){
    p.box(side*1.161,2.578,.115,.317,2.606,.238,ginger,Mat.Plaster)
    p.box(side*1.161,3.785,.125,.461,.127,.312,0xcb7953)
    p.box(side*1.161,1.451,.125,.441,.289,.309,0xa4523e)
    const s=side*.491
    p.box(s,2.543,.133,.943,2.417,.144,marine)
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      p.box(s-.208+i*.416,1.746+j*.786,.216,.377,.727,.071,ultramarine)
      p.box(s-.208+i*.416,1.746+j*.786,.251,.291,.628,.038,0x234482)
    }
    p.upright(side*.108,2.38,.277,.227,.024,0xd6a45f,6)
    p.box(side*1.962,2.634,.049,.491,.647,.079,0x3e392f)
    for(let j=0;j<4;j++)p.box(side*1.962,2.502+j*.079,.096,.394,.02,.017,0xd8bd8a)
  }
  letters(g,'E.M. DR. LUND',0,5.342,.128,3.386,.382,.074,marine,1.008,.021)
  for(let j=0;j<7;j++){
    const h=1.265-j*.18
    g.box(0,h-.534,.429+j*.341,2.833+j*.327,1.058,.397,ginger,Mat.Plaster)
    g.box(0,h,.448+j*.341,2.891+j*.327,.052,.417,0xd17d5b,Mat.Stone)
  }
}

function gate(b:Site,f:Frame){
  // Fold the wall along the arc of the street, respecting the raised sidewalk.
  const y=(s:number)=>.153+.036*s
  const level=(s:number)=>11.675-.136*s-.0098*s*s
  const pos=(s:number,h=0)=>f.at(s,y(s)+h,level(s))
  const section=(a:number,c:number,grate:boolean)=>{
    const p=pos(a),q=pos(c)
    const d=Math.hypot(q[0]-p[0],q[2]-p[2])
    const g=new Frame(b,p[0],(p[1]+q[1])/2,p[2],(q[0]-p[0])/d,(q[2]-p[2])/d)
    const low=grate?.308:2.037
    g.box(d/2,(low-1.544)/2,0,d+.047,1.544+low,.177,ivory,Mat.Plaster)
    g.box(d/2,2.038,0,d+.089,.155,.227,ultramarine)
    if(grate){
      g.panel(d*.5,1.146,.024,d,1.712,0xbac4c2,Mat.Grate)
      g.box(d*.5,.303,0,d,.112,.224,ivory2)
    }
    g.box(0,.542,0,.223,3.097,.242,ivory)
    g.box(0,2.055,0,.267,.159,.278,marine)
    b.access.fence(p,q,.112)
  }
  for(const side of [-1,1]){
    const list=side>0?[1.43,4.58,7.621,10.725,13.68,16.27]:[1.43,4.28,7.515,10.771,13.816,16.412,19.288]
    for(let i=0;i<list.length-1;i++)section(list[i]*side,list[i+1]*side,i===1||i===2)
    f.box(side*1.512,y(side*1.512)+.764,level(side*1.512),.347,3.169,.371,ivory,Mat.Plaster)
    f.box(side*1.512,y(side*1.512)+2.295,level(side*1.512),.408,.091,.456,ultramarine)
  }
  const a=pos(-1.56),q=pos(1.56),w=Math.hypot(a[0]-q[0],a[2]-q[2])
  const v=new Frame(b,...a,(q[0]-a[0])/w,(q[2]-a[2])/w)
  for(let i=0;i<=23;i++)v.upright(w*i/23,-.211,0,2.214,.023,0xa8b4b6,5)
  for(const y of [.213,1.888])v.box(w/2,y,0,w,.059,.061,0x87989e)
  b.access.fence(a,q,.087)
  const left=f.at(16.46,0,2.539),right=f.at(-19.288,0,-19.71),front=pos(-19.288)
  b.access.fence(left,pos(16.27),.162)
  b.access.fence(front,right,.167)
  f.box(-19.293,.099,-4.529,.246,4.148,30.412,ivory,Mat.Plaster)
  f.box(-19.293,1.974,-4.529,.292,.162,30.422,marine)
  f.box(-17.434,-.54,-19.698,3.951,4.961,.234,ivory)
  b.access.fence(right,f.at(-15.448,0,-19.628),.142)
  // Yard remains exterior scenery behind the closed gate.
  const at=(s:number,t:number)=>{
    const p=f.at(s,.007,t*level(s))
    p[1]=Math.max(p[1],b.w.terrain.y(p[0],p[2])+.061)
    return p
  }
  for(let i=0;i<46;i++)for(let j=0;j<14;j++){
    const s=-19.221+i*.771,u=s+.771,t=j/14,q=t+1/14
    b.quad(at(s,t),at(u,t),at(u,q),at(s,q),apron,Mat.Stone,.771,.76,i*.771,j*.76)
  }
  // A continuous strip of stone under the gate bridges the last few centimetres.
  v.box(w*.5,.055,0,w,.22,.737,0xb8ab94,Mat.Stone)
  for(const s of [-.61,0,.61]){
    f.upright(7.781+s,.226,6.483,5.423,.041,0xe6e6df,7,.026)
  }
  f.box(7.781,.371,6.483,1.943,.535,.752,ginger)
}

/** The former municipal library directly adjoining the left wing. Its bulk
 * is fitted to photos, the gap in the orbital footprint and the footpath. */
export function biblioteca(b:Site){
  const f=new Frame(b,-181.15,19.4,-1611,dx,dz)
  const p=relative(f,21.36,0,1.38)
  const color=0xefeadd,shutters=0x8a8579
  const ring:Pair[]=[[-4.892,0],[4.892,0],[4.892,-16.072],[-4.892,-16.072]]
  prism(p,ring,-2.741,8.866,color,Mat.Plaster,0x9b9588,Mat.Slab,true)
  p.box(3.641,6.584,-3.894,2.424,13.146,5.879,color,Mat.Plaster)
  p.box(0,5.832,.191,9.911,6.032,.372,color,Mat.Plaster)
  p.box(0,1.531,.027,9.93,2.998,.317,color,Mat.Plaster)
  for(const [x,w] of [[-3.477,2.944],[2.877,.827]]){
    p.box(x,5.527,.387,w,5.33,.064,0x3a3935)
    for(let i=0;i<24;i++){
      p.box(x,2.83+i*.226,.816,w,.071,.876,shutters,Mat.Plaster)
    }
  }
  for(let j=0;j<5;j++)p.box(-3.694,1.569+j*.21,.653,2.589,.065,.952,0x79746d)
  letters(p,'BIBLIOTECA',.398,2.317,.204,3.88,.265,.071,0x99593e,0,.344)
  p.upright(.673,3.111,.441,.56,.271,0xb28a46,6,.339)
  p.box(.68,3.417,.663,.336,.418,.138,marine)
  const r=3.517,z=-5.95
  p.upright(0,8.852,z,2.71,r,0xe6dfce,48,r,Mat.Plaster)
  p.upright(0,10.18,z,.79,r+.09,0x445965,48,r+.09,Mat.Glass)
  for(let j=0;j<28;j++){
    const a=j*Math.PI/14,u=Math.cos(a),v=Math.sin(a)
    const point=(k:number,h:number)=>p.at(u*k,h,z+v*k)
    b.quad(point(r,9),point(r+.558,9),point(r+1.367,11.927),point(r,11.471),color,Mat.Plaster,.9,2.9)
    b.rod(point(r+.558,9),point(r+1.367,11.927),.049,ivory,5)
    b.rod(point(r,11.464),point(r+1.367,11.927),.047,ivory,5)
  }
  for(const side of [-1,1]){
    const wall=relative(p,side*4.921,0,-10.753,side)
    for(let k=0;k<3;k++){
      wall.panel(0,1.243+k*2.813,.027,10.35,1.623,0x537185,Mat.Glass)
      for(let i=0;i<6;i++)wall.box(0,.42+k*2.813+i*.321,.191,10.548,.067,.322,shutters)
    }
  }
}

export function escola(b:Site){
  const f=new Frame(b,-181.15,19.065,-1611,dx,dz)
  const path:Pair[]=[[-16.351,0],[16.351,0],[16.351,-21.09],[7.09,-21.09],[7.09,-10.834],
    [-4.747,-10.834],[-4.747,-19.266],[-16.351,-19.266]]
  prism(f,path,-3.347,5.517,ivory,Mat.Plaster,0xb67649,Mat.Ceramic)
  hip(relative(f,0,0,-5.36),33.425,11.774,5.717,1.914,0x9c5d40)
  for(const [s,d,w] of [[-10.561,19.45,11.993],[11.714,21.373,9.582]]){
    hip(relative(f,s,0,-d*.5-2.267),w,d-4.11,5.683,w*.169,0xa66343)
    for(const t of [-3.416,-6.413,-9.412,-12.414,-15.412]){
      const wall=relative(f,Math.sign(s)*16.381,0,t,Math.sign(s))
      windows(wall,0,2.235,2.153,2.034,true)
      windows(wall,0,1.1,.102,.761,false)
    }
  }
  front(b,f);gate(b,f)
  crossing(b,-192.297,-1629.535,.897,-.442,12.79,3.708)
}

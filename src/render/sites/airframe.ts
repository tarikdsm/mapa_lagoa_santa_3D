import { Frame, Mat, tint, type V } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const ivory=0xd7d4bd,aging=0xb5b4a5,sea=0x246fa1,iron=0x666665
const seam=0x756f5e
// Shape stations are offsets from the nose, height of centre, vertical and
// lateral radii. Overall dimensions from Boeing 737 ACAP, figure 2.2.2.
const stations=[
  [0,2.75,.05,.067],[.063,2.742,.23,.234],[.266,2.721,.454,.442],[.647,2.718,.714,.688],
  [1.05,2.741,.898,.897],[1.58,2.766,1.087,1.166],[1.898,2.862,1.24,1.317],
  [2.173,2.956,1.424,1.414],[2.46,3.04,1.609,1.497],[2.71,3.073,1.734,1.548],
  [3.13,3.071,1.84,1.659],[3.67,3.042,1.932,1.742],[3.955,3.024,1.964,1.783],
  [4.613,3.003,2.001,1.864],[5.012,3,2.005,1.88],[5.555,3,2.005,1.88],
  [21.113,3,2.005,1.88],[22.31,3.049,1.936,1.845],[23.55,3.112,1.802,1.742],
  [24.589,3.189,1.658,1.584],[25.667,3.238,1.454,1.379],[27.05,3.435,1.124,.982],
  [28.117,3.621,.826,.591],[29.031,3.846,.486,.326],[29.54,4.028,.196,.186]
]
function hull(s:number,a:number,k:number,shift=0):V{
  let j=1
  while(stations[j][0]<s&&j+1<stations.length)j++
  const p=stations[j-1],q=stations[j],t=(s-p[0])/(q[0]-p[0])
  const interp=(i:number)=>p[i]+t*(q[i]-p[i])
  return [s,interp(1)+(interp(2)+shift)*Math.sin(a),k*(interp(3)+shift)*Math.cos(a)]
}

const stbdWindows=Array.from({length:33},(_,i)=>5.971+i*.5265)
const sill=2.661
function plating(b:Site,f:Frame,k:number){
  const angles=[-1.570796,-1.39,-1.213,-1.032,-.852,-.683,-.54,-.424,-.314,-.17,-.114,.011,
    .122,.233,.417,.523,.691,.811,.942,1.075,1.26,1.424,1.570796]
  const bays=[...stations.map(a=>a[0]),...stbdWindows.flatMap(s=>[s-.148,s+.148]),23.644,24.401].sort((a,d)=>a-d)
  const sheet=(s:number,a:number,shift=0)=>f.at(...hull(s,a,k,shift))
  const skin=(s:number,a:number)=>{
    if(a>=-.314&&a<-.114)return sea
    if(a<-.314)return s<1.899?0x367ea3:aging
    return ivory
  }
  // Reserve apertures in the mesh itself. Thin inner reveal follows the skin.
  const hatch=(s:number,a:number)=>k<0&&s>=3.955&&s<5.012&&a>=-.17&&a<.942
  for(let j=0;j<angles.length-1;j++){
    const a=angles[j],v=angles[j+1]
    let last=-1
    for(let i=0;i+1<bays.length;i++){
      const s=bays[i],d=bays[i+1]
      const cockpit=s>=1.58&&s<3.13&&a>=.417&&(a<.942||s<2.71)
      const port=a===.233&&stbdWindows.some(x=>Math.abs(x-.148-s)<1e-5)
      if(hatch(s,a)||port||cockpit){last=-1;continue}
      const c=skin(s,a)
      const add=(x:number)=>{
        const id=b.count
        for(const angle of [a,v])b.point(...sheet(x,angle),c,Mat.Airskin,x,angle*2)
        return id
      }
      if(last<0)last=add(s)
      const next=add(d)
      if(k>0)b.indices.push(last,last+1,next,last+1,next+1,next)
      else b.indices.push(last,next,last+1,last+1,next,next+1)
      last=next
    }
  }
  // Actual openings and rolled rim of each side window.
  for(const [j,x] of stbdWindows.entries()){
    const u=.148,a=.233,v=.417
    const pt=(s:number,p:number,n:number)=>sheet(x+u*s,a+p*(v-a),n)
    const corners=[[-1,0],[1,0],[1,1],[-1,1],[-1,0]]
    const path=[[-.66,0],[.66,0],[.989,.178],[.989,.826],[.66,1],[-.66,1],[-.989,.826],[-.989,.178]]
    for(let i=0;i<8;i++){
      const here=path[i],next=path[(i+1)%8]
      const point=(p:number[],n:number)=>pt(p[0],p[1],n)
      const p=point(here,.008),q=point(next,.008)
      b.quad(p,q,point(next,-.12),point(here,-.12),iron)
      b.rod(p,q,.015,0x696964,4)
      if(i%2===1)b.triangle(p,q,point(corners[(i+1)/2],.008),ivory)
    }
    // A few weathered, closed blinds break up the bank of openings.
    if([1,3,9,18,23,24,29].includes(j))
      b.quad(pt(-1.1,-.1,-.034),pt(1.1,-.1,-.034),pt(1.1,1.11,-.034),pt(-1.1,1.11,-.034),0x84837a)
  }
  for(const s of [1.58,2.173,2.71,3.13])b.rod(sheet(s,.417),sheet(s,.942),.049,aging,5)
  for(const s of [1.58,2.71])for(let j=18;j<22;j++)b.rod(sheet(s,angles[j]),sheet(s,angles[j+1]),.037,aging,5)
  b.rod(sheet(1.58,Math.PI/2),sheet(2.71,Math.PI/2),.051,aging,5)
  for(const a of [.417,.942])for(let i=5;i<10;i++)
    b.rod(sheet(stations[i][0],a),sheet(stations[i+1][0],a),.035,aging,4)
  // Rear and over-wing exits are closed. The port forward door is open.
  for(const [x,d,a,v] of [[3.955,5.012,-.17,.942],[13.385,14.108,.008,.843],[23.644,24.401,-.168,.922]]){
    const open=k<0&&x===3.955
    for(const s of [x,d]){
      const edge=(i:number)=>sheet(s,a+(v-a)*i/12,.013)
      for(let j=0;j<12;j++){
        b.rod(edge(j),edge(j+1),open?.045:.019,seam,5)
        if(open)b.quad(edge(j),edge(j+1),sheet(s,a+(v-a)*(j+1)/12,-.124),sheet(s,a+(v-a)*j/12,-.124),0x716956)
      }
    }
    for(const r of [a,v])b.rod(sheet(x,r,.018),sheet(d,r,.018),open?.038:.018,iron,5)
    if(!open){
      const g=relative(f,(x+d)/2,3.165,k*(x>22?1.762:1.885))
      g.box(0,0,0,.229,.039,.058,iron)
    }
  }
}

function tail(f:Frame){
  const b=f.b
  // Rounded triangular fillet leading into the swept fin.
  const fillet=[[21.83,4.954],[23.06,5.498],[23.85,5.974],[24.61,6.577],[25.22,7.209],
    [28.036,10.445],[28.58,10.773],[29.51,10.905],[30.362,10.797],[28.737,4.031]]
  for(const k of [-1,1]){
    const side=([s,h]:number[])=>f.at(s,h,k*(.192-.114*(h-4.031)/6.873))
    const hub=f.at(27.392,7.019,k*.223)
    for(let i=0;i<fillet.length;i++){
      const p=fillet[i],q=fillet[(i+1)%fillet.length]
      b.triangle(hub,side(p),side(q),ivory,Mat.Airskin,[27.392,7.019,...p,...q])
      if(k>0)b.quad(side(p),side(q),f.at(q[0],q[1],-sideOffset(q[1])),f.at(p[0],p[1],-sideOffset(p[1])),aging)
    }
    b.rod(f.at(29.497,10.818,k*.089),f.at(27.626,4.136,k*.214),.022,iron,5)
    b.rod(f.at(28.09,10.479,k*.098),f.at(30.352,10.662,k*.084),.022,seam)
  }
  f.upright(29.48,10.855,0,.083,.053,0xe77e55,7,.043,Mat.Lamp)
}
const sideOffset=(h:number)=>.192-.114*(h-4.031)/6.873

// Loft closed, swept airfoils. Keep a real dihedral, leading-edge radius,
// trailing edge and taper. The exposed PP-SMA no longer has its engines.
function wing(f:Frame,k:number,stab=false){
  const b=f.b
  const chord=stab?[[.466,24.445,28.998,3.667,.209],[3.148,26.366,29.706,4.165,.128],[5.485,28.96,30.53,4.525,.068]]:
    [[1.406,10.599,16.72,1.817,.397],[4.719,12.831,16.799,2.116,.316],[5.58,13.284,16.879,2.223,.293],
      [8.685,14.764,17.896,2.569,.202],[13.57,17.439,19.12,3.036,.088],[14.175,17.879,19.303,3.084,.061]]
  const p=(i:number,a:number)=>{
    const [t,start,end,h,r]=chord[i],u=(1-Math.cos(a))*.5
    return f.at(start+(end-start)*u,h+r*(1.31-u*.785)*Math.sin(a)+.08*u,k*t)
  }
  const step=Math.PI/11
  for(let i=1;i<chord.length;i++){
    for(let j=0;j<22;j++){
      const a=j*step
      const color=j===0||j===21?0xa4a29b:j>=7&&j<=10?0x888982:j<11?0xb6b2a4:0x8c8779
      b.quad(p(i-1,a),p(i,a),p(i,a+step),p(i-1,a+step),color,Mat.Airskin,3,1,chord[i][0],a)
      if(i===chord.length-1&&j!==0&&j!==21)b.triangle(p(i,0),p(i,a),p(i,a+step),iron)
    }
    for(const j of [2,7,9])b.rod(p(i-1,j*step),p(i,j*step),.014,seam,4)
  }
  if(!stab){
    for(const v of [5.381,8.12,11.573]){
      b.rod(f.at(15.1+(v-5)*.327,1.783+.12*(v-5),k*v),f.at(17.805+(v-5)*.285,1.951+.12*(v-5),k*v),
        .14,aging,7,.062,Mat.Plain,true)
    }
    b.rod(f.at(11.786,1.722,k*4.83),f.at(14.878,2.005,k*4.83),.117,iron,8,.342,Mat.Plain,true)
    f.box(18.058,3.073,k*14.177,.247,.093,.094,k>0?0x549979:0xd75745)
  }
}

function undercarriage(f:Frame,x:number,t:number,r:number) {
  const b=f.b
  f.upright(x,r,t,1.139,.078,0x77786d,8,.124)
  b.rod(f.at(x,r,t),f.at(x+.727,1.231,t),.067,iron,5)
  for(const k of [-1,1]){
    const a=(y:number)=>f.at(x,r,t+y*k)
    b.rod(a(.055),a(r*.783),r,0x292a29,14,r,Mat.Plain,true)
    b.rod(a(r*.761),a(r*.813),r*.594,0xb5b3a9,12,r*.594,Mat.Plain,true)
    b.rod(a(r*.754),a(r*.846),r*.359,iron,10,r*.352,Mat.Plain,true)
  }
}

export function airframe(b:Site,f:Frame){
  for(const k of [-1,1]){
    plating(b,f,k)
    wing(f,k);wing(f,k,true)
    undercarriage(f,15.34,k*2.616,.497)
  }
  b.rod(f.at(.009,2.75,0),f.at(-.01,2.75,0),.071,sea,10,.062,Mat.Plain,true)
  b.rod(f.at(29.53,4.028,0),f.at(29.596,4.028,0),.194,iron,12,.149,Mat.Plain,true)
  tail(f)
  undercarriage(f,3.96,0,.339)
  f.box(3.96,1.178,-.386,.719,.54,.02,aging)
  letters(relative(f,3.96,1.167,-.416,2),'MA',0,0,0,.488,.314,.009,0x34322e)
  for(const s of [1.659,3.609,5.158,8.044,12.917,15.472,18.552,22.158,24.745])
    for(const k of [-1,1])for(let j=-8;j<8;j++)
      b.rod(f.at(...hull(s,j*.196,k,.002)),f.at(...hull(s,(j+1)*.196,k,.002)),.009,tint(aging,.79),4)
}

export {sill}

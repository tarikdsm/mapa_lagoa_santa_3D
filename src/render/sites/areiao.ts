import { random } from '../../world/geo.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { palm } from '../furniture.ts'
import { sport } from './areiao-courts.ts'
import { marker } from './wayfinding.ts'
import { kiosk, leisure } from './areiao-park.ts'
import { relative } from './details.ts'
import { egret } from './egret.ts'
import { waste } from './fitness.ts'
import { oval, shrub } from './garden.ts'
import { cover } from './plaza.ts'
import { letters } from './letters.ts'
import { atGround, type Site } from './site.ts'

const x=122.06,z=-591.2,dx=2/Math.sqrt(5),dz=1/Math.sqrt(5)
const entrance=-29.287
const dark=0x422f28,beams=0x854729,white=0xfff6e8
export function beachPoint(s:number,t:number):V{
  return [x+dx*s+dz*t,0,z+dz*s-dx*t]
}

/** The wide wooden arch is independent of the narrower pergola behind it. */
function portal(b:Site,f:Frame){
  const gate=relative(atGround(f,b.w,16.39,entrance,.112),0,0,0,1)
  for(const k of [-1,1]){
    const u=k*3.298
    gate.box(u,2.074,0,.731,4.662,.674,0x241b18)
    for(let i=0;i<30;i++)gate.box(u,.086+.131*i,0,.737,.121,.699,tint(dark,1.13+i%3*.053))
    b.solid(gate,u,0,.74,.686)
  }
  gate.box(0,4.386,0,7.333,.92,.681,0x241b18)
  for(const k of [-1,1]){
    const g=relative(gate,0,0,0,k>0?0:2)
    for(let i=0;i<7;i++)g.box(0,4.0+i*.129,.348,7.345,.121,.027,tint(dark,1.072+i%3*.087))
    letters(g,'Areião',0,4.392,.362,2.534,.621,.093,white,0,.019)
  }
  const base=relative(f,0,1.082,entrance)
  for(const k of [-1,1]){
    for(let j=0;j<8;j++){
      const s=13.64-j*2.687,t=k*1.477
      const g=atGround(f,b.w,s,t+entrance)
      g.box(0,1.511,0,.298,3.306,.293,tint(beams,.79),Mat.Wood)
      g.box(0,.057,0,.363,.25,.353,0x52463b)
      g.box(0,.159,0,.359,.098,.351,0x685145)
      b.solid(g,0,0,.311,.321)
      for(const l of [-1,1]){
        b.rod(base.at(s,2.474,t),base.at(s+l*.69,2.916,t),.071,beams,6)
        b.rod(base.at(s,2.888,t+l*.147),base.at(s,2.888,t+l*.183),.029,0x3b3327,8,.029,0,true)
      }
    }
    base.box(4.377,2.969,k*1.477,21.18,.26,.225,beams,Mat.Wood)
  }
  for(let i=0;i<32;i++){
    const s=14.764-i*.673
    base.box(s,3.176,0,.139,.213,3.929,tint(beams,1.035+.123*Math.sin(i*2.7)))
    for(const k of [-1,1])base.box(s,3.176,1.971*k,.14,.212,.017,0xa26431)
  }
  for(const t of [-1.544,1.544]){
    const g=atGround(f,b.w,9.459,t+entrance,.11)
    waste(g);b.post(g.at(0,0),.22)
  }
}

function paths(b:Site,f:Frame){
  const paving=(s:number,t:number,w:number,d:number,lift=.097)=>
    b.paving(f,s,t,w,d,lift,0xbe9880,Mat.Paver,1.438)
  paving(6.624,entrance,26.188,3.01,.112)
  paving(-14.653,entrance,16.367,2.486,.115)
  paving(-14.364,-1.471,2.186,53.146)
  paving(-13.177,24.017,2.196,1.838,.104)
  paving(-.431,24.017,23.298,1.838,.102)
  paving(-7.77,-24.008,1.936,8.217,.094)
  paving(-7.18,-40.613,1.707,22.521,.103)
  paving(-1.138,-34.336,1.924,7.314,.097)
  paving(-14.312,-32.924,1.994,4.819,.107)
  paving(-20.419,-37.786,11.493,5.031,.104)
  paving(-14.114,-43.523,2.227,16.427,.107)
  paving(-11.704,-46.523,2.591,10.426,.111)
  paving(-7.039,-51.133,6.749,1.807,.089)
  paving(-6.952,-59.138,1.781,14.562,.097)
  paving(5.155,-66.965,22.418,1.79,.112)
  paving(2.95,-77.949,1.651,20.228)
  paving(4.162,-72.36,.777,1.843,.113)
  paving(1.745,-72.32,.778,1.572,.091)
  paving(9.916,-89.688,14.189,1.678,.102)
  paving(3.625,-100.806,1.726,20.719,.108)
  paving(4.869,-94.1,.765,1.843,.116)
  paving(9.222,-111.845,12.899,1.447,.112)
  // Accessible connection to the solarium from the bend in the promenade.
  paving(2.01,47.199,6.77,2.16,.118)
  paving(-6.226,30.03,1.75,10.23,.105)
}

/** Follow the surveyed water boundary. The stone course belongs to the dry
 * bank, leaving the lagoon and the terrain's original crossfall intact. */
function bank(b:Site,f:Frame){
  const [wx,,wz]=beachPoint(-50,0),lake=b.w.lake(wx,wz)
  if(!lake)return
  const limits:number[][]=[]
  for(let j=0;j<lake.xy.length;j+=2){
    const u=lake.xy[j]-x,v=lake.xy[j+1]-z,s=u*dx+v*dz,t=u*dz-v*dx
    if(s>-46&&s<16&&t>-138&&t<70)limits.push([s,t])
  }
  if(limits.length<2)return
  limits.sort((a,d)=>a[1]-d[1])
  const rng=random(614386)
  const inland:number[][]=[[19.96,-135],[19.42,-90],[19.08,-66],[19.56,-22],[19.5,0],
    [18.814,10],[17.2,20],[14.822,30],[11.379,40],[7.126,50],[1.95,60],[-2.77,67.65]]
  const ring=(pts:number[][])=>pts.flatMap(([s,t])=>{
    const [u,,v]=f.at(s,0,t)
    return [u,v]
  })
  const edge=limits.map(([s,t])=>[s+.937+.424*rng(),t])
  cover(b,ring([...edge,...inland.reverse()]),.021,0x929552,Mat.Grass,false)
  cover(b,ring([...limits.map(([s,t])=>[s+.393,t]),...edge.reverse()]),.021,0xb49773,Mat.Earth,false)
  for(let i=1;i<limits.length;i++){
    const [a,c]=limits[i-1],[u,v]=limits[i],span=Math.hypot(u-a,v-c)
    for(let q=.1;q<span;q+=.19+rng()*.197){
      const s=a+(u-a)*q/span,t=c+(v-c)*q/span
      const r=.116+rng()*.193,p=atGround(f,b.w,s+.426+rng()*.464,t)
      oval(b,p.at(0,.024),r,r*(.39+.223*rng()),r*.84,
        tint(rng()>.51?0xc4b9a7:0xa5998c,.84+.29*rng()),Mat.Plain,6,3,.44,i+Math.round(q*187))
      if(rng()<.29){
        const g=atGround(f,b.w,s+1.28+rng()*1.372,t)
        for(let j=0;j<11;j++){
          const x=rng()*.24,h=.087+.194*rng(),c=0x868938
          b.triangle(g.at(x,-.012),g.at(x+.043,-.013,.101),g.at(x+.24*rng()-.123,h,.32*rng()-.14),tint(c,.71+.61*rng()))
        }
      }
    }
  }
}

function garden(b:Site,f:Frame){
  const palms=[
    [-4.13,-24.11,2.91],[3.21,-24.3,3.408],[10.48,-24.78,3.158],[16.64,-25.04,3.14],
    [-4.264,-34.951,2.95],[2.96,-34.779,3.124],[9.91,-35.09,3.08],[16.83,-35.17,4.23],
    [-20.91,-44.849,7.649],[-19.245,-34.702,5.2],[-29.49,-15.31,6.989],[-28.151,-7.384,6.10],
    [-28.159,-21.335,5.59],[-24.864,6.293,4.7],[-17.355,8.228,5.2],[-16.75,16.27,4.83],
    [-6.1,21.802,4.67],[3.64,21.802,5.29],[11.713,22.392,4.681],
    [-22.78,-49.51,6.663],[-18.93,-58.11,6.817],[-15.91,-64.9,5.756],[-13.42,-73.14,7.144],
    [-3.107,-96.232,4.304],[.121,-105.352,3.792],[14.163,-115.865,4.445],
    [-2.597,64.93,4.676],[-11.58,64.654,4.524],[-16.741,32.552,5.11],[2.18,39.666,4.819]
  ]
  for(const [j,[s,t,h]] of palms.entries()){
    const at=atGround(f,b.w,s,t)
    palm(b,at.x,at.y,at.z,h,513+j*3,false)
    b.post(at.at(0,0),.126+.012*h)
  }
  for(const [s,t,r] of [[16.18,-13.93,1],[15.96,-6.35,1],[16.029,2.63,1],[15.46,10.27,1],
    [15.6,-46.66,1],[15.6,-53.531,1],[16.44,-75.7,1],[16.517,-83.97,1],[17.13,-98.74,1],
    [17.81,-105.917,1],[-31.36,-48.97,-1],[-29.68,-55.913,-1],[-27.11,-62.001,-1],
    [-24.81,-68.326,-1],[-17.21,40.931,-1],[-17.14,44.76,-1],[-17.011,48.903,-1],
    [-17.367,52.156,-1],[-33.1,-21.6,-1],[-32.14,-15.11,-1]]){
    const g=relative(atGround(f,b.w,s,t),0,0,0,r)
    for(const i of [-1,1])g.box(i*.615,.17,0,.134,.52,.426,0xbdb9ae,Mat.Plaster)
    g.box(0,.452,0,1.863,.101,.499,0xe7e3d9,Mat.Stone)
    b.wall(g,0,0,1.86,.49)
  }
  for(let j=0;j<17;j++){
    const p=atGround(f,b.w,-12.923,-41.95-.498*j)
    shrub(b,p.at(0,0),.373,.284,j*17+6,j%3?0x759842:0x628136)
  }
  for(const [s,t,q] of [[-38.381,-30.374,.686],[-38.715,-29.582,.534],[-37.471,-24.15,-.65]]){
    egret(relative(atGround(f,b.w,s,t),0,0,0,q),q<0?1:0)
  }
}

export function areiao(b:Site){
  const f=new Frame(b,x,0,z,dx,dz)
  bank(b,f)
  sport(b,f)
  paths(b,f)
  portal(b,f)
  garden(b,f)
  leisure(b,f)
  kiosk(b,f)
  marker(b,relative(atGround(f,b.w,15.938,-31.974,.038),0,0,0,1),'AREIÃO','ESPORTE')
}

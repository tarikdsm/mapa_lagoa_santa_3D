import { Frame, Mat, tint, type V } from '../batch.ts'
import { bench, palm } from '../furniture.ts'
import { relative } from './details.ts'
import { type Pair, arc } from './masonry.ts'
import { cover } from './plaza.ts'
import { atGround, type Site, tau } from './site.ts'
import { pergola, woodPlayground } from './timber.ts'
import { egret } from './egret.ts'
import { random } from '../../world/geo.ts'
import { oval } from './garden.ts'

const pergolaFrame=[-1201.02,-359.95,.641464367,-.767152831] as const
const playFrame=[-1172.146,-404.256,-.978147601,-.20791169] as const
export function picnicPoint(s:number,t:number,play=false):V{
  const [x,z,u,v]=play?playFrame:pergolaFrame
  return [x+s*u+t*v,0,z+s*v-t*u]
}
function paths(b:Site,points:Pair[],width:number,lift:number,c=0xcaae8e){
  // Corner-cutting with pinned end points follows the two branches visible
  // along Manoel de Paula without straightening the curve of the shore.
  for(let j=0;j<3;j++){
    const p=[points[0]]
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      for(const f of [.25,.75])p.push([x+f*(u-x),z+f*(v-z)])
    }
    p.push(points.at(-1)!)
    points=p
  }
  const xy=(sign:number)=>points.map(([x,z],i)=>{
    const a=points[Math.max(0,i-1)],q=points[Math.min(i+1,points.length-1)]
    const dx=q[0]-a[0],dz=q[1]-a[1],r=sign*.5*width/Math.hypot(dx,dz)
    return [x+dz*r,z-dx*r]
  })
  cover(b,[...xy(1),...xy(-1).reverse()].flat(),lift,c,Mat.Plaster)
}
function reading(b:Site,f:Frame){
  const ground=atGround(f,b.w,0,0,.034)
  // Temporary reading circle. Books, cushions and checked rug are stage props.
  const n=16
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const p=(s:number,t:number)=>{
      const a=f.at((i+s-n/2)*.17,0,(j+t-n/2)*.129)
      a[1]=b.w.terrain.y(a[0],a[2])+.036
      return a
    }
    b.deck(p(0,0),p(1,0),p(1,1),p(0,1),[0xf1dfb2,0xb95535,0x9b3c2b][(i%2)+(j%2)],Mat.Canvas)
  }
  for(const [i,[s,t,k]] of [[-.94,-.7,.2],[.943,-.57,-.16],[.81,.561,.27]].entries()){
    const a=relative(atGround(ground,b.w,s,t,.039),0,0,0,k)
    a.box(0,.056,0,.525,.097,.401,[0xdba72f,0x34726b,0x244568][i],Mat.Canvas)
  }
  for(const [j,[s,t,y,n]] of [[-.467,-.378,-.219,3],[.069,.46,.074,1],[-.756,.253,.113,2],[.298,-.126,.296,1]].entries()){
    for(let i=0;i<n;i++){
      const a=relative(atGround(f,b.w,s,t,.044),0,i*.049,0,y+i*.103)
      const c=[0x274e61,0x337663,0xd59237,0x803249,0xc55827][(j+i)%5]
      a.box(0,.019,0,.276,.032,.354,0xedd9b8)
      a.box(-.137,.019,0,.014,.044,.361,c)
      for(const h of [0,.04])a.box(0,h,0,.293,.007,.366,c)
      a.box(0,.046,.019,.153,.004,.113,0xfad7a1)
      for(let l=0;l<3;l++)a.box(0,.047,-.084-l*.019,.136-l*.018,.003,.008,0xd5ba83)
    }
  }
}

export function picnic(b:Site){
  const ground=(x:number,z:number,angle:number,lift=.021)=>new Frame(b,x,b.w.terrain.y(x,z)+lift,z,Math.cos(angle),Math.sin(angle))
  const [x,z,u,v]=pergolaFrame,[p,q,a,d]=playFrame
  const logs=new Frame(b,x,1.806,z,u,v),play=new Frame(b,p,1.936,q,a,d)
  const outline=(f:Frame,pts:Pair[],h:number,c:number)=>{
    cover(b,pts.flatMap(([s,t])=>{const [X,,Z]=f.at(s,0,t);return [X,Z]}),h,c,Mat.Earth)
  }
  outline(logs,[[-8.487,2.041],[6.88,1.92],[7.57,-3.378],[-8.442,-3.732]],.047,0xad7453)
  outline(play,[[-5.322,2.081],[-5.412,-3.273],[4.038,-5.171],[6.658,-4.002],
    [6.479,2.414],[5.161,4.627],[2.69,4.125],[-2.196,3.831]],.056,0x9d502e)
  paths(b,[[-1215.937,-345.503],[-1212.3,-344.261],[-1207.373,-347.802],[-1194.279,-363.215],
    [-1187.235,-372.48],[-1183.996,-378.704],[-1183.999,-390.128],[-1180.37,-398.691],
    [-1178.586,-405.009],[-1176.749,-417.184],[-1175.591,-422.146],[-1177.142,-426.789]],2.287,.069)
  paths(b,[[-1190.584,-380.584],[-1186.338,-375.143],[-1179.431,-371.172],[-1174.637,-369.918]],2.241,.082)
  paths(b,[[-1184.728,-399.574],[-1177.133,-398.228],[-1170.334,-398.145],[-1167.368,-400.243]],2.41,.083)
  paths(b,[[-1181.032,-416.384],[-1173.054,-415.238],[-1169.142,-413.302]],2.352,.081)
  outline(play,arc(5.014,4.21,1.408,.953,.061,tau-.01,29),.108,0x7c904b)
  pergola(b,logs)
  woodPlayground(b,play)
  reading(b,ground(-1180.473,-379.828,.639))
  for(const [x,z,angle] of [[-1197.217,-366.42,2.255],[-1195.415,-368.534,2.254],[-1172.946,-374.621,1.831],
    [-1173.33,-392.09,1.78],[-1172.621,-395.116,1.778],[-1171.044,-417.921,1.808]]){
    const f=ground(x,z,angle)
    bench(f);b.wall(f,0,0,1.81,.417)
  }
  for(const [x,z,h,i] of [[-1182.061,-385.184,7.43,551],[-1190.559,-371.91,6.36,485],
    [-1180.035,-412.09,7.97,941],[-1177.837,-420.36,6.11,287]]){
    const f=ground(x,z,0)
    palm(b,...f.at(0,0),h,i)
    b.post(f.at(0,0),.171)
  }
  for(const [x,z,angle,pose] of [[-1159.429,-377.177,.348,0],[-1158.32,-378.034,3.422,2],
    [-1157.13,-379.544,-.718,1],[-1157.12,-378.316,-1.282,2],[-1156.43,-381.042,.369,0],
    [-1180.623,-355.138,-.423,0],[-1181.57,-354.477,1.536,2]]){
    const f=ground(x,z,angle,.011)
    egret(f.y<-.094?relative(f,0,-.094-f.y,0):f,pose)
  }
  const rng=random(2512)
  for(let i=0;i<1690;i++){
    const z=-383.717+rng()*10.421,x=-1157.711-.289*(z+377.5)+3.721*(rng()-.5)
    const f=ground(x,z,tau*rng(),-.009)
    if(f.y<-.084||f.y>.179)continue
    if(rng()<.164){
      const h=.027+.039*rng()
      oval(b,f.at(0,0),h*1.5,h*.667,h*1.11,tint(0x91795d,.69+.454*rng()),Mat.Plain,6,3,.46,i+511)
    }else if(f.y>-.009){
      const h=.039+.119*rng()**3,c=tint(0x858348,.598+.716*rng())
      for(let j=0;j<4;j++){
        const x=.031*j-.064,d=j%2===1?.054:-.041
        b.triangle(f.at(x,0),f.at(x+.014,0),f.at(x+.54*d,h,d),c)
      }
    }
  }
  // Riverbank reeds at the shallow edge.
  for(const [x,z] of [[-1158.909,-380.663],[-1156.311,-383.69],[-1161.421,-373.956],[-1173.722,-359.889]]){
    for(let i=0;i<68;i++){
      const s=Math.sin(2.39*i),d=Math.cos(2.39*i),f=ground(x+s*i*.017,z+d*i*.019,3.194*i,-.044)
      const h=.191+.502*Math.pow(Math.cos(i*1.619),2)
      for(let j=0;j<3;j++){
        const a=relative(f,0,0,0,.911*j)
        const c=tint(0x778337,.855+j*.124)
        b.triangle(a.at(-.022,0),a.at(.023,0),a.at(.063,h*.631,.081),c)
        b.triangle(a.at(-.022,0),a.at(.063,h*.631,.081),a.at(.052,h*.649,.118),c)
        b.triangle(a.at(.052,h*.649,.118),a.at(.063,h*.631,.081),a.at(.168,h,.242),c)
      }
    }
  }
}

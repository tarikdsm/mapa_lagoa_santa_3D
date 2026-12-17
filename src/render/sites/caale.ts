import { Frame, Mat, tint, type V } from '../batch.ts'
import { palm } from '../furniture.ts'
import { panel, showcase } from './acervo.ts'
import { relative, roofPlane } from './details.ts'
import { florenca } from './florenca.ts'
import { letters } from './letters.ts'
import { platform } from './plaza.ts'
import { type Site } from './site.ts'

const axis=[-593.94,-1622.47,-.939692620786,.342020143326] as const
const white=0xf3efe7,plaster=0xe5e0d7,grey=0xa7a8a7,stone=0x595044,wood=0x77513b
export function archaeologyPoint(s:number,t:number):V{
  const [x,z,u,v]=axis
  return [x+s*u+t*v,0,z+s*v-t*u]
}

function bromelia(f:Frame,x:number,t:number,seed:number,height:number,c:number) {
  for(let j=0;j<14;j++){
    const a=j*2.399+seed,r=height*(.323+j/17),tilt=1.2-j/27
    const pt=(i:number,w:number)=>{
      const k=i/6,run=r*k**1.46,d=w*.069*Math.sin((.11+.89*k)*Math.PI)
      return f.at(x+Math.cos(a)*run+d*Math.sin(a),height*(Math.sin(1.785*k)*tilt+.027*w),t+Math.sin(a)*run-d*Math.cos(a))
    }
    for(let i=0;i<6;i++)for(const w of [-1,1]){
      const q=tint(c,(.56+i*.093)*(w===1?1.12:.951))
      if(i===5)f.b.triangle(pt(i,w),pt(i+1,0),pt(i,0),q)
      else f.b.quad(pt(i,w),pt(i+1,w),pt(i+1,0),pt(i,0),q)
    }
  }
}

function frontage(b:Site,f:Frame) {
  // Set back from Acadêmico Nilo Figueiredo. Photo in the municipal tourism
  // plan, p. 48. Triangular relief folds around the bars and the sliding leaf.
  for(const [a,d] of [[-7.948,-.771],[.771,1.652]]){
    const w=d-a
    f.box((a+d)*.5,1.48,-.109,w,3.537,.231,grey,Mat.Plaster)
    b.wall(f,(a+d)*.5,-.109,w,.237)
    f.panel((a+d)*.5,1.567,-.228,w,3.145,white,Mat.Plaster)
  }
  f.box(0,2.791,-.111,1.566,.881,.229,grey,Mat.Plaster)
  f.box(-3.148,3.348,-.104,9.604,.279,.292,0x898989,Mat.Plaster)
  for(const [x,w,d] of [[-6.58,.619,1.355],[-3.207,.64,1.641],[0,.77,1.503]]){
    for(const k of [-1,1]){
      const p=f.at(x+k*d,3.215,.013),q=f.at(x+k*w,2.346,.059)
      b.triangle(p,q,f.at(x,3.215,.014),white,Mat.Plaster)
      b.triangle(q,f.at(x,2.346,.067),f.at(x,3.215,.014),white,Mat.Plaster)
      const t=f.at(x+k*w,x===0?0:1.026,.029)
      if(x!==0){
        b.triangle(t,f.at(x+k*d,0,.069),f.at(x,0,.022),0xefece8,Mat.Plaster)
        b.triangle(t,f.at(x,1.026,.061),f.at(x,0,.022),0xefece8,Mat.Plaster)
      }
    }
    if(x===0)continue
    f.box(x,1.68,.033,w*2+.025,1.384,.147,white,Mat.Plaster)
    f.panel(x,1.682,.122,w*2,1.291,0x52534d,Mat.Glass)
    for(let j=-3;j<=3;j++)f.box(x+w*j/3,1.69,.198,.022,1.293,.034,white)
    for(const h of [1.056,1.266,1.942,2.211,2.334])f.box(x,h,.201,2*w,.026,.027,white)
    for(const k of [-1,1]){
      b.rod(f.at(x+w*k,1.053,.214),f.at(x+(w-.211)*k,1.263,.214),.013,white)
      b.rod(f.at(x+w*k,2.329,.214),f.at(x+(w-.211)*k,2.104,.214),.013,white)
    }
  }
  f.box(.509,1.181,-.096,.518,2.324,.081,white)
  f.panel(.509,1.91,-.038,.47,.742,0x47525a,Mat.Glass)
  f.box(.518,1.884,-.019,.024,.863,.029,white)
  for(let j=0;j<=4;j++)f.box(.511,1.511+.18*j,-.029,.537,.018,.026,white)
  f.box(.286,1.082,-.022,.024,.154,.046,0xc6c3b9)
  b.wall(f,.512,-.1,.508,.098)
  f.box(-1.189,1.77,.057,.522,.233,.048,0x483e34)
  letters(f,'CAALE',-1.189,1.776,.087,.414,.096,.009,0xddc099)
  f.box(1.206,1.776,.079,.628,.958,.055,0xbeced0)
  f.box(1.201,2.067,.113,.592,.217,.035,0x982c47)
  letters(f,'MUSEU',1.201,2.07,.143,.499,.089,.007,white)
  for(const s of [1.493,.923])for(const h of [1.353,2.19])f.upright(s,h,.134,.023,.012,stone)
  // Street plaque and portal use raised lettering visible without a network font.
  letters(f,'VISITA',1.202,1.827,.126,.466,.082,.008,0x843044)
  letters(f,'CAALE',1.204,1.631,.126,.424,.086,.008,0x593833)
  for(let j=0;j<7;j++)f.box(1.354-j*.048,1.443+j*.013,.119,.034,.084,.013,0xa46538)
  panel(f,0,-4.883,1.62,.071,.961)
  // Curved planter and a short ramp leave the threshold clear.
  const path:[number,number][]=[[-7.927,.066],[-1.147,.066]]
  for(let j=0;j<=25;j++){
    const a=j/25*Math.PI*.5
    path.push([-4.515+3.368*Math.cos(a),.482+1.543*Math.sin(a)])
  }
  path.push([-7.927,2.025])
  platform(b,f,path,-.062,.77,0x748544,Mat.Grass,white)
  for(let j=1;j<path.length-1;j++){
    const [s,t]=path[j],[u,v]=path[j+1]
    const p=f.at(s,-.081,t),q=f.at(u,-.081,v)
    b.rod(p,q,.091,white,4)
  }
  for(let i=0;i<7;i++)bromelia(f,-1.629-i*.899,.52+.427*(i%2),31+i,.286+.06*(i%3),[0xe1bc2b,0xa3742f,0x899329][i%3])
  palm(b,...f.at(-7.202,-.093,.67),1.771,24)
  const sign=relative(f,-2.944,-.061,1.295)
  sign.box(0,.683,0,.399,1.417,.059,0x733829)
  panel(sign,1,0,1.064,.051,.371)
  panel(sign,4,0,.407,.04,.371)
  b.post(sign.at(0,0,0),.212)
  b.deck(f.at(-.924,0,-.067),f.at(.959,0,-.067),f.at(.947,-.158,2.884),f.at(-.931,-.242,2.884),0xa99b84)
}

function shell(b:Site,f:Frame){
  b.slab(f,-3.148,0,-5.092,9.6,10.196,.853,0x665e54,Mat.Marble)
  const partition=(g:Frame,a:number,d:number,h=3.032)=>{
    g.box((a+d)/2,h*.5,0,d-a,h,.16,plaster,Mat.Plaster)
    g.box((a+d)/2,.044,0,d-a,.088,.177,stone)
    b.wall(g,(a+d)/2,0,d-a,.173)
  }
  for(const x of [1.585,-7.866])partition(relative(f,x,0,0,1),0,10.193,3.382)
  partition(relative(f,0,0,-10.118),-7.82,1.551)
  const g=relative(f,0,0,-3.487)
  for(const [x,u] of [[-7.866,-5.857],[-4.662,-.959],[.601,1.574]])partition(g,x,u)
  g.box(-3.129,2.662,0,9.421,.765,.159,plaster,Mat.Plaster)
  const right=relative(f,-3.211,0,0,1)
  for(const [x,u] of [[0,1.241],[2.584,7.287],[8.722,10.145]])partition(right,x,u)
  right.box(5.066,2.696,0,10.103,.682,.144,plaster,Mat.Plaster)
  // Front vestibule, a short screen and the door to the back galleries.
  f.box(.165,1.138,-3.48,.053,2.282,.178,0x847563)
  f.box(.827,1.107,-3.383,.476,2.2,.042,white)
  panel(f,0,-2.041,1.529,-3.35,.949)
  panel(relative(f,1.458,0,-1.951,-1),6,0,1.486,0,.772)
  panel(relative(f,0,0,-9.991),2,.503,1.679,0,1.031)
  panel(relative(f,0,0,-9.991),3,-1.421,1.679,0,.984)
  panel(relative(f,1.466,0,-5.806,-1),7,0,1.722,0,.803)
  panel(relative(f,-3.079,0,-5.657,1),5,0,1.736,0,.526)
  panel(relative(f,-5.304,0,-9.991),1,0,1.65,0,.921)
  panel(relative(f,-7.739,0,-6.166,1),4,0,1.606,0,.814)
  f.box(-3.152,3.092,-5.112,9.614,.244,10.196,white,Mat.Plaster)
  f.box(-3.155,3.218,-5.107,9.657,.052,10.194,0xd8d5cc,Mat.Slab)
  f.upright(-.762,3.234,-2.25,.677,.514,0x647a85,18,.591,Mat.WaterTank)
  f.upright(-.762,3.886,-2.25,.113,.618,0x525e63,18,.544)
  // Tile-covered return visible on the public orthophoto. No visitor entry.
  for(const [s,t,w,d] of [[-.208,-11.814,14.902,3.39],[2.646,-5.421,2.094,8.551]]){
    f.box(s,1.124,t,w,3.829,d,0xe4cdac,Mat.Plaster)
    const q=relative(f,s,0,t,d>w?0:1),h=Math.min(w,d)*.5+.198,u=Math.max(w,d)*.5+.138
    for(const k of [-1,1])roofPlane(q,0,3.678,k*h,3.094,-u,u,0xc37846)
    if(d>w)b.wall(relative(f,s,0,t,1),0,0,d-.52,w)
    else b.wall(f,s,t,w-.76,d)
  }
}

function ceiling(f:Frame){
  for(const [s,t,w,d] of [[-.788,-6.681,3.381,4.813],[-5.472,-6.679,3.366,4.808],
    [-.678,-1.768,3.409,2.079],[-5.423,-1.88,3.385,1.953]]){
    for(const sign of [-1,1]){
      f.box(s,2.936,t+sign*d/2,w,.056,.042,0xbab4a2)
      f.box(s+sign*w/2,2.936,t,.042,.048,d,0xbab4a2)
      for(let i=-1;i<=1;i++){
        const p=f.at(s+i*w*.386,2.927,t+sign*d*.5)
        const a=f.at(s+i*w*.392,2.719,t+sign*d*.462)
        f.b.rod(p,a,.046,0xdfdacf,8,.053)
        f.b.rod(a,[a[0],a[1]-.023,a[2]],.048,i===1?0xffd1a3:0xfff9ec,8,.05,Mat.Lamp,true)
      }
    }
  }
}

export function caale(b:Site){
  const [x,z,u,v]=axis,f=new Frame(b,x,34.754,z,u,v)
  shell(b,f)
  frontage(b,f)
  ceiling(f)
  showcase(b,relative(f,.978,0,-5.725,-1),0,1.76,.712)
  showcase(b,relative(f,-2.469,0,-5.239,1),1,2.046,.863)
  showcase(b,relative(f,-1.121,0,-8.448),2,1.469,.722)
  showcase(b,relative(f,-5.452,0,-8.637),3,.973,.734)
  showcase(b,relative(f,-6.998,0,-5.943,1),4,1.628,.701)
  showcase(b,relative(f,-3.973,0,-5.421,-1),5,1.714,.724)
  partitionScreen(b,f)
  florenca(b)
}
function partitionScreen(b:Site,f:Frame){
  f.box(-5.397,1.479,-5.507,.137,2.955,1.806,white,Mat.Plaster)
  b.wall(relative(f,-5.397,0,-5.507,1),0,0,1.811,.159)
  panel(relative(f,-5.304,0,-5.388,1),6,0,1.678,0,.717)
  const wall=relative(f,-5.48,0,-5.467,-1)
  panel(wall,7,0,1.576,0,.698)
  for(const s of [-6.858,-6.195,-4.87,-4.21]){
    for(const t of [-2.723,-1.888,-1.053]){
      f.box(s,.438,t,.546,.089,.481,0x3b3b39)
      f.box(s,.68,t-.241,.532,.477,.086,0x474342)
      f.box(s,.241,t,.346,.423,.213,0x6b6561)
      b.wall(f,s,t,.54,.407)
    }
  }
  f.box(-5.43,1.536,-.356,1.27,.843,.101,wood)
  relative(f,-5.43,1.536,-.419,2).panel(0,0,0,1.182,.77,0xffffff,Mat.Gallery,.239,.322,.005,.011)
}

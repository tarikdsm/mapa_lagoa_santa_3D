import { Frame, Mat, type V } from '../batch.ts'
import { bench, bin, lightPole, palm } from '../furniture.ts'
import { relative } from './details.ts'
import { flowering } from './flowering.ts'
import { oval } from './garden.ts'
import { letters } from './letters.ts'
import { crossing } from './mamaca.ts'
import { playground } from './playground.ts'
import { cover } from './plaza.ts'
import { atGround, type Site, tau } from './site.ts'

const yellow=0xffbf0f,blue=0x1655a8,navy=0x172e5f,orange=0xff7813
const dx=.6734658019193592,dz=-.7392183802132591
export const hortoPoint=(s:number,t:number):V=>[206.42+s*dx+t*dz,0,-1537.69+s*dz-t*dx]

function sunflower(b:Site,f:Frame) {
  const stem=0x1167ba
  for(const d of [-1,1]){
    b.rod(f.at(.084*d,0,.07),f.at(.233*d,-.447,.076),.052,stem,8)
    b.rod(f.at(.266*d,-.06,.05),f.at(.03,-.427,.058),.047,orange,8)
    b.rod(f.at(.23*d,-.435,.082),f.at(.377*d,-.397,.074),.083,stem,8,.109,0,true)
  }
  for(let i=0;i<11;i++){
    const a=i*tau/11
    const petal=(t:number,z:number,k:number)=>f.at(t*Math.cos(a)-k*Math.sin(a),t*Math.sin(a)+k*Math.cos(a),z)
    b.quad(petal(.044,.068,0),petal(.224,.069,.078),petal(.361,.068,0),petal(.213,.069,-.084),navy)
    b.quad(petal(.08,.079,0),petal(.22,.079,.063),petal(.32,.079,0),petal(.202,.079,-.061),yellow)
  }
  oval(b,f.at(0,0,.081),.167,.167,.036,navy)
  oval(b,f.at(0,0,.115),.139,.139,.039,0xe55c18)
}

function gate(b:Site,f:Frame) {
  for(const d of [-1,1]){
    f.box(d*2.622,1.387,0,.688,3.181,.628,blue)
    f.box(d*2.622,.406,0,1.046,.903,.922,orange)
    f.box(d*2.622,2.157,0,1.046,.903,.922,orange)
    b.post(f.at(d*2.622,0),.527)
    const p=relative(f,d*2.114,0,-.91,1)
    for(let i=-8;i<=8;i++)p.upright(i*.115,.027,d*.036,2.368,.022,navy,5)
    for(const h of [.227,2.163])p.box(0,h,d*.036,1.887,.046,.055,navy)
    b.wall(p,0,0,1.944,.086)
  }
  f.box(0,2.952,0,6.284,.828,.755,orange)
  f.box(-.04,3.021,.28,4.901,.842,.372,yellow)
  letters(f,'PARQUE',1.046,3.067,.472,1.167,.179,.023,navy)
  letters(f,'GIRASSOL',-.657,3.091,.472,2.014,.266,.026,navy)
  letters(f,'LAZER E INCLUSÃO PARA AUTISTAS',-.692,2.871,.471,1.731,.06,.012,navy)
  sunflower(b,relative(f,-2.722,3.085,.434))
  sunflower(b,relative(f,2.707,.606,.463))
}

export function horto(b:Site){
  const f=new Frame(b,206.42,0,-1537.69,dx,dz)
  const base=(s:number,t:number,h=.066)=>atGround(f,b.w,s,t,h)
  const boundary=[[-38,0],[-2.472,0],[2.472,0],[29,0],[27,-36],[12,-48],[-5,-54],[-29,-54],[-39,-36],[-45,-12],[-44,-6],[-38,0]]
  const fence=boundary.map(([s,t])=>base(s,t))
  cover(b,fence.slice(0,-1).flatMap(p=>[p.x,p.z]),.048,0x81985c,Mat.Grass)
  for(let i=0;i<boundary.length-1;i++){
    if(i===1)continue
    const [s,t]=boundary[i],[u,v]=boundary[i+1]
    const n=Math.ceil(Math.hypot(s-u,t-v)/2.671)
    for(let j=0;j<n;j++){
      const a=base(s+(u-s)*j/n,t+(v-t)*j/n)
      const c=base(s+(u-s)*(j+1)/n,t+(v-t)*(j+1)/n)
      const masonry=i>3&&i<8
      a.upright(0,-.218,0,2.245,.079,0xc3bba9,5,.072)
      b.quad(a.at(0,-.073),c.at(0,-.073),c.at(0,1.943),a.at(0,1.943),
        masonry?0xe3dbc7:0x566658,masonry?Mat.Plaster:Mat.Net,2.664,2.013)
      b.rod(a.at(0,1.917),c.at(0,1.917),.031,0x616d6b)
      b.access.fence(a.at(0,0),c.at(0,0),.072)
    }
  }
  crossing(b,201.552,-1542.947,dx,dz,5.59,3.71)
  gate(b,base(0,0,.099))
  // Walkway and fork towards the play area on the sheltered side of the grove.
  const edges=[[2.136,3.22],[2.136,-35.575],[-2.174,-35.575],[-2.174,-22.259],
    [-8.96,-18.015],[-14.16,-18.015],[-14.16,-14.814],[-8.04,-14.814],[-2.174,-17.01],[-2.174,3.22]]
  cover(b,edges.flatMap(([s,t])=>{const p=base(s,t);return [p.x,p.z]}),.092,0xc69869,Mat.Paver)
  for(const dir of [-1,1]){
    for(let i=0;i<31;i++){
      const s=dir*2.242,t=-1.076-.414*i
      const p=base(s,t)
      oval(b,p.at(0,.127),.221,.184,.227,i%3?0x657835:0x91a54b,Mat.Leaves,7,4,.527,i)
    }
    for(let i=0;i<4;i++){
      const p=relative(base(2.912*dir,-4.37-8.178*i),0,0,0,-dir)
      if(dir<0&&i===2)continue
      bench(p);b.wall(p,0,0,2.017,.449)
    }
    const waste=base(2.422*dir,-7.015)
    bin(waste);b.post(waste.at(0,0),.213)
    lightPole(base(2.545*dir,-2.19),4.725)
  }
  for(const [s,t,h] of [[-28.12,-8.081,10.115],[-24.674,-9.658,8.98],[6.268,-6.667,8.666],[13.902,-4.884,11.82]]){
    const p=base(s,t)
    palm(b,p.x,p.y,p.z,h,91*s)
    b.post(p.at(0,0),.22)
  }
  flowering(b,base(8.11,-20.112),9.978,2371,0xb0c468,.29)
  flowering(b,base(-35.584,-16.788),8.212,596,0xff9d44,.44)
  playground(b,relative(f,-20.527,0,-26.185))
}

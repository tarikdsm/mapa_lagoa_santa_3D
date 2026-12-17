import { random } from '../../world/geo.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { bench } from '../furniture.ts'
import { relative } from './details.ts'
import { press, twisting, walker, waste, wheels } from './fitness.ts'
import { foliageCluster, shrub } from './garden.ts'
import { type Pair, arc } from './masonry.ts'
import { cover } from './plaza.ts'
import { type Site, atGround, tau } from './site.ts'

const frame=[-2076.35,501,-.664364087,-.747409098] as const
export function exercisePoint(s:number,t:number):V{
  const [x,z,u,v]=frame
  return [x+s*u+t*v,0,z+s*v-t*u]
}
function shade(b:Site,f:Frame){
  const wood=0x81684c
  for(const side of [-1,1]){
    for(const y of [-1.881,1.881]){
      f.upright(y,-.159,side*1.069,2.721,.081,wood,9,.078,Mat.Wood)
      b.post(f.at(y,0,side*1.069),.082)
      b.rod(f.at(y,1.94,side*1.069),f.at(y*.69,2.443,side*1.069),.043,wood,8)
    }
    f.box(0,2.427,1.069*side,4.601,.159,.133,wood,Mat.Wood)
  }
  for(let i=-8;i<=8;i++)f.box(i*.273,2.567,0,.142,.133,2.848,tint(wood,.92+(i%3)*.065),Mat.Wood)
  for(const y of [-1.451,0,1.451]){
    const g=relative(f,y,0,0)
    const point=g.at(0,-.171,0)
    b.rod(point,g.at(0,.052),.101,0x5d5542,8)
    g.box(0,.134,0,.247,.163,1.288,0xc59552,Mat.Wood)
    g.box(0,.217,.293,.248,.091,.416,0x955741,Mat.Wood)
    for(const t of [-.491,.491])g.upright(0,.058,t,.375,.041,0x6d5132,7)
    b.wall(relative(g,0,0,0,1),0,0,1.092,.238)
  }
}
function rails(b:Site,f:Frame){
  const c=0xa78252
  for(let i=0;i<4;i++){
    const s=i*1.302-1.953
    f.upright(s,-.158,0,1.449+i*.297,.104,c,9,.089,Mat.Wood)
    b.post(f.at(s,0),.102)
    if(i)b.rod(f.at(s-1.302,.834+i*.286),f.at(s,.834+i*.286),.033,0x397467,8)
  }
  b.wall(f,0,0,3.91,.096)
}
/** A forked tree and fallen fruit over the approach, as in photo 10. */
function jamelao(b:Site,f:Frame,seed:number){
  const rng=random(seed),wood=0x5e4c3e
  const point=(a:number,d:number,h:number)=>f.at(Math.cos(a)*d,h,Math.sin(a)*d)
  b.post(f.at(0,0),.263)
  for(let j=0;j<7;j++)
    b.rod(point(j,.062,.179),point(j,.624,-.055),.136,wood,7,.047,Mat.Bark)
  const fork=f.at(-.076,1.398,.159)
  b.rod(f.at(0,-.146),fork,.274,wood,12,.21,Mat.Bark)
  for(let i=0;i<8;i++){
    const a=i*2.39996+.41,r=1.863+1.017*rng(),h=4.041+.469*(i%3)
    const joint=point(a,r*.393,h*.618)
    b.rod(fork,joint,.11,wood,8,.073,Mat.Bark)
    for(let j=-1;j<=1;j++){
      const d=j===0?.6:1,top=point(a+j*.301,r*d,h+(1-d)*5)
      b.rod(joint,top,.074,wood,6,.034,Mat.Bark)
      const col=tint(0x477129,.72+rng()*.415)
      foliageCluster(b,top,1.195,1.183,seed+i*4+j,0xc1d1bc)
      for(let k=0;k<54;k++){
        const alpha=rng()*tau,v=rng()*1.728-.96,ring=Math.sqrt(1-v*v)
        const pt=(u:number,m:number):V=>[
          top[0]+ring*Math.cos(alpha)*(1.294+u*.277)+m*.084*Math.sin(alpha),
          top[1]+v*(1.472+.32*u)-u*.06,top[2]+ring*Math.sin(alpha)*(1.409+.32*u)-m*.084*Math.cos(alpha)]
        b.rod(top,pt(0,0),.013,0x5a442f,3,.004)
        b.quad(pt(0,0),pt(.513,1),pt(1,0),pt(.426,-1),tint(col,.998+.448*rng()))
      }
    }
  }
  for(let j=0;j<325;j++){
    const a=rng()*tau,r=3.32*Math.sqrt(rng())
    const [x,,z]=point(a,r,0),y=b.w.terrain.y(x,z)+.009
    const col=[0x61354a,0xb18c40,0x894150,0x98764b][j%4]
    b.quad([x-.076,y,z],[x-.004,y+.004,z-.032],[x+.052,y+.01,z+.024],[x-.013,y+.001,z+.041],col)
  }
}

export function recanto(b:Site){
  const [x,z,dx,dz]=frame,f=new Frame(b,x,5.936,z,dx,dz)
  const base=(s:number,t:number,k=0,h=.077)=>relative(atGround(f,b.w,s,t,h),0,0,0,k)
  const field=(pairs:Pair[],h:number,c:number,m:number)=>{
    cover(b,pairs.flatMap(([s,t])=>{const p=f.at(s,0,t);return [p[0],p[2]]}),h,c,m)
  }
  field([[-18,2.771],[12,-.541],[22,-5.77],[26,12.53],[17,16.37],[-4,17.91],[-19,13.91]],.024,0x86a15a,Mat.Grass)
  field([[-4.582,1.113],[10.126,.021],[13.33,3.863],[13.507,9.965],[4.72,11.83],
    [-1.332,11.57],[-3.857,8.914]],.049,0xb98356,Mat.Earth)
  for(const [s,t,r] of [[-.573,4.603,1.796],[4.134,4.129,1.766],[9.242,3.823,1.641],
    [7.681,8.116,1.916],[1.54,8.217,1.491]]){
    field(arc(s,t,r,r*.913,0,tau-.021,23),.068,0xc6ad8f,Mat.Plaster)
  }
  walker(b,base(-.573,4.603,.177))
  wheels(b,base(4.134,4.129,2.015))
  twisting(b,base(9.242,3.823,.163))
  press(b,base(7.681,8.116,.539))
  wheels(b,base(1.54,8.217,.427))
  rails(b,base(11.448,11.231,1.184,.034))
  for(const [s,t,k] of [[-1.096,-4.101,.055],[-4.138,-3.943,.055],[13.418,6.541,.746],[.884,12.634,2.044]]){
    const f=base(s,t,k,.013)
    bench(f);b.wall(f,0,0,1.787,.372)
  }
  shade(b,base(4.219,-5.448,-.08,.016))
  const bin=base(-3.579,-1.931,0,.009)
  waste(bin)
  b.post(bin.at(0,0),.236)
  jamelao(b,base(-5.888,4.25,0,.028),7615)
  for(const [s,t,k] of [[-3.338,1.787,.03],[15.655,1.154,.118]]){
    const g=base(s,t,k)
    g.box(0,.361,0,.207,.891,.202,0x777368,Mat.Slab)
    g.box(0,.692,.061,.46,.472,.086,0x917557)
    g.box(0,.689,.116,.383,.403,.041,0xb39a7d)
    b.post(g.at(0,0),.159)
  }
  for(let i=0;i<5;i++)shrub(b,base(-9.534+1.628*i,12.21+i*.503).at(0,0),.59+i*.091,1.019,47+i)
}

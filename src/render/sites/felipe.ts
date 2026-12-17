import { Frame, Mat, type V } from '../batch.ts'
import { bench, lightPole } from '../furniture.ts'
import { atGround, type Site, tau } from './site.ts'
import { arc, type Pair } from './masonry.ts'
import { cover, platform } from './plaza.ts'
import { boardwalk } from './deck.ts'
import { relative } from './details.ts'
import { crossing } from './mamaca.ts'
import { waterfrontSign } from './heart.ts'
import { flowering } from './flowering.ts'

const v=-.65312204369,d=-.75725266328
export const felipePoint=(s:number,t:number):V=>[125.12+s*v+t*d,0,-1523.22+s*d-t*v]

/** Right bank promenade and new boards on the north landing. */
export function northPier(b:Site) {
  const f=new Frame(b,125.12,0,-1523.22,v,d)
  const base=.702
  const floor:Pair[]=[[-10.82,46.015],[10.68,46.015],[6.22,49.912],[1.217,58.35],[-1.966,58.35],[-6.67,49.831]]
  platform(b,f,floor,base,.464,0x806248,Mat.Wood,0x725843)
  const span=(t:number,k:number)=>{
    if(t<49.9)return k>0?10.67-(t-46.02)*1.143:-10.81+(t-46.02)*1.076
    return k>0?6.22-(t-49.9)*.592:-6.67+(t-49.9)*.555
  }
  for(let i=0;i<71;i++){
    const a=46.025+i*.1735
    const q=(t:number,k:number)=>f.at(span(t,k),base+.009,t)
    b.quad(q(a,-1),q(a,1),q(a+.168,1),q(a+.168,-1),[0x9e8772,0xaf9278,0xb1997f,0xa08a72][i*7%4],Mat.Wood,
      1/6,span(a,1)-span(a,-1))
  }
  boardwalk(b,[f.at(-.374,base,58.35),f.at(2.32,base,93.58)],3.183,0xa78c72,3.27)
  // Transition to the public footpath, preserving its crossfall.
  for(let j=-10;j<10;j++){
    const p=(s:number)=>atGround(f,b.w,s,44.97,.075).at(0,0)
    b.deck(p(j),p(j+1),f.at(j+1,base,46.026),f.at(j,base,46.026),0xb09577,Mat.Wood)
  }
}

function litterBin(f:Frame){
  f.upright(0,-.056,0,1.346,.039,0x443b31,8)
  for(const side of [-1,1]){
    f.box(.249*side,.927,0,.45,.56,.48,0x4c6644,Mat.Metal)
    f.box(.249*side,1.231,0,.493,.069,.507,0x526940)
    f.box(.249*side,1.193,.225,.343,.081,.046,0x2a2d28)
    f.box(.249*side,.909,.245,.351,.387,.017,0xe1dfc4)
    for(const d of [-1,1])f.b.rod(f.at(.249*side-.073*d,.865,.261),f.at(.249*side,.993,.263),.023,0x5b9946,5)
    f.box(.249*side,.854,.26,.149,.032,.012,0x48954b)
  }
}

export function felipe(b:Site){
  const f=new Frame(b,125.12,0,-1523.22,v,d)
  const base=(s:number,t:number,y=.087)=>atGround(f,b.w,s,t,y)
  const band=(a:Pair[],y:number,c:number,m:number=Mat.Paver)=>{
    const xz=a.flatMap(([s,t])=>{const [x,,z]=f.at(s,0,t);return [x,z]})
    cover(b,xz,y,c,m)
  }
  const ring=b.w.zones.find(k=>k.name==='Praça Felipe Rodrigues')!
  cover(b,ring.xy,.055,0xcbba9f,Mat.Stone)
  // The pre-existing footways at +0.10 are kept visible in the paving.
  band(arc(.42,.92,19.89,19.87,0,tau*79/80,79),.077,0x9a9c52,Mat.Grass)
  for(const side of [-1,1]){
    const island:Pair[]=[]
    for(const [s,t] of [[14.4,21.1],[18.8,17.1],[22,12],[24,5.9],[24.22,-.7],[22.7,-8.72],
      [19.37,-15.27],[14.3,-19.751],[9.86,-24.69],[6.8,-30.216],[5.14,-35.1],[4.88,-92.82],
      [5.72,-99.39],[9.45,-104.255],[13.99,-105.42],[17.63,-104.2],[20.23,-100.87],[20.57,-94.14],
      [24.818,-24.72],[26.52,2.217],[25.16,10.656],[21.86,17.255],[18,21.22],[15.565,22.63]]){
      island.push([s*side-1.06*Math.min(1,Math.max(-t/33,0)),t])
    }
    band(island,.078,0xa2a255,Mat.Grass)
    for(let i=0;i<7;i++){
      const k=relative(base(4.041*side-1.2,-33.26-i*10.97),0,0,0,-side)
      bench(k)
      b.wall(k,0,0,1.98,.46)
    }
    for(let j=0;j<6;j++){
      const pole=relative(base((26.29-j*.957)*side-.26,-7.58-j*19.536),0,0,0,-side)
      lightPole(pole,7.24)
      b.post(pole.at(0,0),.122)
    }
    const bx=base(11.36*side,16.3)
    litterBin(bx)
    b.post(bx.at(0,0),.254)
  }
  for(let j=0;j<44;j++){
    const p=(i:number,r:number):Pair=>[.47+r*Math.cos(i*Math.PI/44),1.33+r*Math.sin(i*Math.PI/44)]
    band([p(j,26.65),p(j,26.87),p(j+1,26.87),p(j+1,26.65)],.085,0xb86856,Mat.Plaster)
  }
  flowering(b,base(5.583,-5.691),9.721,529,0xe9b732)
  const p=base(8.578,29.162,.104)
  lightPole(p,6.33)
  b.post(p.at(0,0),.082)
  crossing(b,93.752,-1503.246,.67572,.73715,5.64,3.96)
  waterfrontSign(b,base(0,19.523,.075))
}

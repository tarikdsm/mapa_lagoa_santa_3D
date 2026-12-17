import { Frame, Mat, type V } from '../batch.ts'
import { bench, bin, iron, palm } from '../furniture.ts'
import { atGround, Site, tau } from './site.ts'
import { boardwalk } from './deck.ts'
import { arc, prism, type Pair } from './masonry.ts'
import { shrub } from './garden.ts'

const white=0xf4f1e6,cerulean=0x669abc,sky=0xaacbd9,grit=0xc5bca8
export const iateWalk:V[]=[
  [330.4,1.34,140.58],[323.4,1.375,139.975],[317.1,1.375,139.42],
  [309.3,1.318,138.74],[303.2,1.196,138.21],[298.1,.81,137.77],
  [292.4,.53,137.27],[281.1,.53,136.21],[193.2,.53,110.83]
]

/** Former Clube Náutico Joá. Terrain, building and road in local UTM, route
 * fitted to the visible pier in CBERS-4A. Elevations are interpretive. */
export function iate(b:Site){
  const s=-.0865,c=Math.sqrt(1-s*s),w=b.w
  const f=new Frame(b,320.65,1.375,139.735,s,c)
  const S:Pair[]=[[2,-3.18],[8.8,-3.18],[13.3,-3.44],[21.9,-4.74],
    ...arc(32.6,-3.14,3.4,3.36,-Math.PI*.445,Math.PI*.45,23),[24.3,3.39],[20.2,3.43],[19.6,2.78],
    [15.76,2.78],[15.76,5.43],[10.3,5.43],[10.3,2.95],[2,2.95]]
  const N:Pair[]=[[-2,-3.18],[-9.2,-3.18],[-12.6,-3.58],[-16.6,-3.94],
    ...arc(-18.53,-.56,2.18,2.02,-1.32,-4.91,21),[-15.16,2.44],[-15.16,5.37],[-10.63,5.37],
    [-10.28,2.95],[-2,2.95]]
  // Low, curved wings, a gate on the avenue and an open axial passage to the garden.
  for(const p of [S,N]){
    prism(f,p,-.69,3.06,sky,Mat.Plaster,white,Mat.Slab,true)
    prism(f,p,3.046,3.206,white,Mat.Plaster,0xb6b9b1,Mat.Slab)
    prism(f,p,-.31,.094,cerulean)
  }
  f.box(0,3.038,-.115,5.47,.345,6.21,white,Mat.Plaster)
  f.box(0,3.17,-.78,5.63,.251,5.41,0xc4c8be,Mat.Slab)
  b.slab(f,0,0,.04,4.22,6.79,.245,0xcdbfa1,Mat.Paver)
  for(const side of [-1,1]){
    f.box(side*1.965,1.413,-.169,.13,2.891,6.1,side<0?0xdbcdbc:sky,Mat.Plaster)
    f.box(side*1.871,1.426,-3.13,.235,2.85,.274,white)
    b.rod(f.at(side*1.925,-.1,-3.196),f.at(side*1.5,2.906,-3.244),.103,0xd6dfdc,6,.104,Mat.Plaster)
    b.access.fence(f.at(side*1.869,0,3),f.at(side*1.869,0,-3.27),.095)
    for(let i=0;i<3;i++)f.box(side*1.897,.251+i*.8,.02,.022,.013,6.16,0x958e7b)
  }
  f.box(0,2.84,.21,.53,.055,.53,white,Mat.Lamp)
  // Curved return on the street canopy, rounded off instead of a square extrusion.
  const radius=.678
  for(let i=0;i<15;i++){
    const at=(i:number,r:number,t:number)=>{
      const a=.5*Math.PI*i/15
      return f.at(3.612+r*Math.cos(a),2.17+r*Math.sin(a),t)
    }
    for(const r of [radius,radius+.244])b.quad(at(i,r,2.82),at(i+1,r,2.82),at(i+1,r,8.465),at(i,r,8.465),sky,Mat.Plaster,.094,5.645)
    b.quad(at(i,radius,8.465),at(i,radius+.244,8.465),at(i+1,radius+.244,8.465),at(i+1,radius,8.465),cerulean,Mat.Plaster)
  }
  f.box(4.412,.927,5.64,.245,2.486,5.65,sky,Mat.Plaster)
  b.access.fence(f.at(4.412,0,2.81),f.at(4.412,0,8.46),.122)
  f.box(-.56,2.97,5.645,8.365,.244,5.648,0xb1d4da,Mat.Plaster)
  f.box(-.547,2.977,8.466,8.32,.252,.071,cerulean)
  f.upright(1.947,-.258,8.018,3.207,.109,white,14)
  b.post(f.at(1.947,0,8.018),.109)
  f.box(-2.176,.624,8.084,1.735,1.744,.49,sky,Mat.Plaster)
  f.box(-2.176,1.512,8.084,1.803,.078,.554,white)
  b.wall(f,-2.176,8.084,1.735,.49)
  for(let i=-1;i<=1;i++)f.upright(-2.176+i*.548,1.537,8.074,1.32,.124,white,12)
  f.box(-4.34,1.273,7.933,1.035,3.261,1.02,sky,Mat.Plaster)
  f.panel(-4.34,2.38,8.45,.827,.242,0x224160,Mat.Sign,1,1,48)
  b.wall(f,-4.34,7.933,1.03,1.02)
  f.box(-4.21,2.729,5.25,1.193,.14,4.35,cerulean)
  b.paving(f,0,6.53,9.39,7.12,.133,grit,Mat.Paver,.62)

  // Capped white drum, open balustrade and the exposed cantilever on the lake.
  f.upright(32.59,2.94,-3.14,1.61,3.421,white,42,3.43,Mat.Plaster)
  f.upright(32.59,4.456,-3.14,.135,3.538,0xd4cfc3,42,3.538,Mat.Slab)
  const rail=(i:number,r:number,y:number)=>f.at(26.39+Math.cos(tau*i/42)*r,y,-3.79+Math.sin(tau*i/42)*r)
  for(let i=0;i<42;i++){
    for(const r of [2.61,3.82])b.rod(rail(i,r,5.64),rail(i+1,r,5.64),.102,white,6)
    if(i%3===0)b.rod(rail(i,2.61,5.64),rail(i,3.82,5.64),.071,white,5)
    if(i%6===0)b.rod(rail(i,3.62,3.12),rail(i,3.62,5.7),.094,white,7)
  }
  for(const [x0,t0,x1,t1] of [[2,-3.4,9,-3.4],[9,-3.4,30.5,-6.17],[-2,-3.4,-15.7,-4.01]]){
    const n=Math.ceil(Math.abs(x1-x0)/3.89)
    const pt=(s:number,y:number,r=0)=>f.at(x0+(x1-x0)*s,y,t0+(t1-t0)*s+r)
    b.quad(pt(0,2.79),pt(1,2.79),pt(1,2.79,-1.63),pt(0,2.79,-1.63),white,Mat.Slab,Math.abs(x1-x0),1.63)
    b.quad(pt(0,2.67,-1.63),pt(1,2.67,-1.63),pt(1,2.86,-1.63),pt(0,2.86,-1.63),white)
    for(let i=0;i<=n;i++){
      const a=pt(i/n,-.43,-1.46)
      b.rod(a,pt(i/n,2.77,-1.46),.125,0xc8bda7,8,.165,Mat.Plaster)
      b.post(a,.122)
    }
  }
  // Spiral steps seen from the garden. Upper terrace is closed.
  for(let i=0;i<20;i++){
    const a=tau*(i/23+.424),d=a+tau/23
    prism(f,[...arc(5.04,-3.38,.54,.54,a,d,2),...arc(5.04,-3.38,2.24,2.24,d,a,2)],-.361,(i+1)*.167,white)
    b.access.fence(f.at(5.04+1.43*Math.cos(a),0,-3.38+1.43*Math.sin(a)),
      f.at(5.04+1.43*Math.cos(d),0,-3.38+1.43*Math.sin(d)),.83)
  }

  // Sloping walkway, retaining the kink in the last few metres by the bank.
  for(let i=2;i<6;i++){
    const l=iateWalk[i],r=iateWalk[i+1]
    const at=(p:V,k:number,dh=0):V=>[p[0]+s*k,p[1]+dh,p[2]+c*k]
    b.deck(at(l,-1.061),at(r,-1.061),at(r,1.061),at(l,1.061),0xcbbda3)
    for(const side of [-1,1]){
      const k=side*1.085
      b.quad(at(l,k),at(r,k),at(r,k,-.57),at(l,k,-.57),0xa5957f,Mat.Plaster,5,.58)
      b.rod(at(l,k),at(r,k),.068,0xbfaf94,4,.068)
    }
  }
  boardwalk(b,iateWalk.slice(6),2.09,0xc49973,3.259)
  for(const i of [-1,1]){
    for(let k=0;k<9;k++){
      const g=atGround(f,w,1.989*i,-6.285-1.52*k)
      shrub(b,g.at(0,0),.817,1.18+(k%3)*.077,25+k*i)
    }
    const t=atGround(f,w,2.74*i,-9.264)
    bin(t)
    const g=atGround(f,w,10.1*i,-14.78)
    bench(new Frame(b,g.x,g.y,g.z,-s,-c))
    const start=atGround(f,w,i*2.73,-9.1)
    b.rod(start.at(0,-.1),start.at(0,4.16),.065,iron,7,.048)
    start.upright(0,4.16,0,.311,.087,0xfff5d4,8,.269,Mat.Lamp)
    start.upright(0,4.46,0,.094,.371,iron,9,.066)
  }
  let k=0
  const plant=(x:number,t:number,h:number)=>{
    const q=atGround(f,w,x,t)
    palm(b,q.x,q.y,q.z,h,2351+k++*27,true);b.post(q.at(0,0),.174)
  }
  for(const i of [-1,1]){
    for(const j of [-9.9,-16.3,-22.2,-27.35])plant(2.77*i,j,7+.7*Math.sin(k*1.619))
    for(let j=0;j<4;j++)plant(i*(8.84+4.936*j),-26.33+1.19*j+j*j*.657,5.69+.89*Math.cos(k))
  }
  for(const x of [-13.34,-9.51,8.68,13.44,18.71,22.265])plant(x,7.13,6.03+.89*Math.sin(k))
}

import { Frame, Mat, type V } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { arc, type Pair } from './masonry.ts'
import { type Site } from './site.ts'
import { balustrade, cafeTable, chair, elevator, ladder, lounger, plunge } from './terrace.ts'
import { pot } from './tower.ts'

const basalt=0x373432,cream=0xe9dccc,metal=0x7a7a79,blue=0x225389,wood=0x815132
const east=-21.02

/** Ceramic cantilever and water curtain on the north side of the pool.
 * The horizontal travel is linear in time, the fall is quadratic. */
function spillway(b:Site,f:Frame){
  f.box(4.934,2.556,-13.923,3.081,.559,2.736,blue,Mat.Mosaic)
  for(const t of [-15.067,-12.766]){
    f.box(5.873,1.172,t,.371,2.344,.332,0x85b5b5,Mat.Mosaic)
    b.post(f.at(5.873,0,t),.213)
  }
  f.box(3.367,2.724,-13.924,.103,.087,2.532,0x23455e)
  const path=(u:number,d:number):V=>f.at(3.321-.77*u,2.726-2.882*u*u,
    -13.924+d*1.219*(1+.052*u))
  for(let j=0;j<53;j++){
    const d=j/26-1,jet=(u:number)=>{
      const p=path(u,d)
      const v=Math.sin(j*7.911)*u*u*.103
      return f.at(3.321-.77*u+v,p[1]-f.y,-13.924+d*1.219*(1+.052*u))
    }
    for(let k=0;k<8;k++){
      b.rod(jet(k/8),jet((k+1)/8),.013+.003*Math.sin(j+k),
        j%4?0xaad9ea:0xe5f9ff,4,k<4?.014:.009,Mat.Fountain)
    }
    const a=jet(.993),u=Math.sin(j*5.9713)
    b.rod(a,[a[0]+u*.129,f.y+.013+.098*u,a[2]-.092],.046,0xbce5e9,5,.013,Mat.Fountain)
  }
  for(let k=0;k<10;k++)b.glass.quad(path(k/10,-1),path(k/10,1),path((k+1)/10,1),path((k+1)/10,-1),0xb6ecff,Mat.Crystal)
}

function pergola(b:Site,f:Frame){
  const x=8.838,t=-13.734,w=7.256,d=11.494,y=2.893
  const g=relative(f,x,0,t)
  // Pine strips, open to the sky, projecting to the edge of the portico.
  for(let i=0;i<=53;i++)g.box(0,y+.066,d*(i/53-.5),w,.111,.092,wood)
  for(const side of [-1,1]){
    for(const j of [-1,0,1]){
      const x=side*(w/2-.304),z=j*(d/2-.162)
      g.box(x,y/2,z,.137,y,.143,wood,Mat.Wood)
      b.post(g.at(x,0,z),.082)
    }
    g.box(side*(w/2-.301),y-.076,0,.16,.179,d,wood,Mat.Wood)
    g.box(0,y-.073,side*(d/2-.135),w,.183,.163,wood,Mat.Wood)
  }
  // High stools and a long counter along the back.
  g.box(2.807,.53,0,1.211,1.076,9.44,0xb27c49,Mat.Wood)
  g.box(2.804,1.123,0,1.364,.143,9.512,0x57524a,Mat.Marble)
  b.wall(relative(g,2.752,0,0,1),0,0,9.601,1.365)
  for(let i=-3;i<=3;i++){
    const p=relative(g,1.476,.223,1.214*i,1)
    chair(b,p,0x735136)
    for(const side of [-1,1])for(const d of [-1,1])p.box(d*.261,-.091,side*.243,.041,.246,.041,metal)
  }
  for(const d of [-2.767,1.793])cafeTable(b,relative(g,-.654,0,d,.668),3,0x563f2b)
}

/** Rounded shallow end, tiled shower and a shaded bar facing the open water. */
export function atlanticaRoof(b:Site,f:Frame){
  const low=-13.97,high=12.863,front=-6.416
  const stone:Pair[]=[[low,front],[high,front],[high,east],[low,east]]
  const pool:Pair[]=[[-1.143,-9.317],[-1.143,-17.992],[-.119,-17.992],
    ...arc(1.475,-17.993,1.591,.678,Math.PI,Math.PI*2,17),[4.151,-17.992],[4.151,-9.317]]
  plunge(b,f,stone,pool,1.17,0x3185ab)
  ladder(b,relative(f,-.695,0,-17.961))
  spillway(b,f)
  pergola(b,f)
  for(const s of [low,high]){
    const g=relative(f,s,0,(front+east)/2,1)
    g.box(0,.38,0,front-east,.76,.156,cream,Mat.Plaster)
    balustrade(b,relative(g,0,.744,0),front-east,.531)
  }
  balustrade(b,relative(f,(low+high)*.5,0,east),high-low,1.233)
  f.box((low+high)*.5,1.547,front,high-low,3.103,.143,cream,Mat.Plaster)
  b.wall(f,(low+high)*.5,front,high-low,.168)
  elevator(b,relative(f,1.107,0,front-.071,2),'C','SAGUÃO')
  // Three chaises facing the pool. Leave a passage to the viewing rail.
  for(let k=0;k<3;k++)lounger(b,relative(f,.236+k*1.599,0,-19.776),0x978170)
  const g=relative(f,-8.473,0,-12.647)
  g.box(0,3.067,0,10.704,.329,12.428,cream,Mat.Plaster)
  for(let j=0;j<12;j++)g.box(0,2.899,j-5.543,10.54,.023,.021,0xbdb7a7)
  for(const side of [-1,1]){
    const x=side*4.961
    for(const t of [5.883,-5.91]){
      g.box(x,1.477,t,.206,2.976,.236,0xaca491)
      b.post(g.at(x,0,t),.12)
    }
    for(let i=0;i<3;i++)g.upright(side*2.341,2.854,3.767*(i-1),.058,.127,0xffeccb,10,.139,Mat.Lamp)
    g.box(side*4.985,2.889,0,.28,.402,12.338,cream,Mat.Plaster)
  }
  for(const z of [4.139,.399,-3.577]){
    for(const i of [-1,1])cafeTable(b,relative(g,i*2.349,0,z,.57),4,0x534946)
  }
  g.box(0,2.755,5.978,7.64,.388,.276,basalt)
  letters(relative(g,0,0,5.808,2),'TERRAÇO',0,2.758,.015,3.523,.234,.013,0xe9bd82)
  pot(b,relative(f,-2.614,0,-6.952),.324,.844,387)
}

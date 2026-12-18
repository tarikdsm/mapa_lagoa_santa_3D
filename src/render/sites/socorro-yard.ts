import { Frame, Mat, type V } from '../batch.ts'
import { lantern, relative } from './details.ts'
import { flowering } from './flowering.ts'
import { shrub } from './garden.ts'
import type { Pair } from './masonry.ts'
import { platform } from './plaza.ts'
import type { Site } from './site.ts'
import { ivory } from './socorro-tower.ts'

const lawn=-.51,stone=0xdacbb4,rail=0xe7dfcb
const gateS=-3.52,gateT=13.733

// The access path is offset to the north of the tower. Its steps face the
// curved street, so their local bearing differs from the church by 45°.
export function gatePoint(s:number,t:number):Pair{
  return [gateS+(s+t)*Math.SQRT1_2,gateT+(t-s)*Math.SQRT1_2]
}

function wall(b:Site,f:Frame,p:Pair,q:Pair,front:boolean){
  const a=f.at(p[0],lawn,p[1]),c=f.at(q[0],lawn,q[1])
  const d=Math.hypot(c[0]-a[0],c[2]-a[2])
  const g=new Frame(b,...a,(c[0]-a[0])/d,(c[2]-a[2])/d)
  b.access.fence(a,c,.102)
  g.box(d/2,-1.288,0,d+.026,2.814,.203,0xecdec5,Mat.Plaster)
  g.box(d/2,.119,0,d+.038,.069,.269,stone,Mat.Stone)
  if(!front){
    g.panel(d/2,.699,0,d,1.095,rail,Mat.Net)
    g.box(d/2,1.234,0,d,.043,.048,rail)
    return
  }
  for(const y of [.299,1.019])g.box(d/2,y,0,d,.033,.051,rail)
  const n=Math.ceil(d/.171)
  for(let j=0;j<n;j++){
    const w=j%12?.016:.032
    g.upright(j*d/n,.152,0,1.015,w,rail,4)
  }
}

export function forecourt(b:Site,f:Frame){
  const inner=2.95,half=1.724
  const perimeter:Pair[]=[[-11.571,-19.7],[-11.52,.516],[-9.434,11.021],[-7.314,15.366],
    gatePoint(-half,0),gatePoint(-half,-inner),gatePoint(half,-inner),gatePoint(half,0),
    [.941,8.661],[3.196,5.316],[5.371,1.554],[6.974,-2.503],[8.733,-8.147],
    [10.561,-13.671],[12.891,-20.928]]
  platform(b,f,perimeter,lawn,2.94,0x98a24a,Mat.Grass)
  for(let j=0;j<perimeter.length;j++){
    if(j>=4&&j<=6)continue
    wall(b,f,perimeter[j],perimeter[(j+1)%perimeter.length],j>=3&&j<perimeter.length-1)
  }
  const g=relative(f,gateS,0,gateT,.5)
  // Fan the crossfall of the sidewalk into a level start to the ten treads.
  // Every strip meets the same landing, including the low end near the post.
  const edge=(s:number,street:boolean)=>{
    const p=g.at(s,-2.207,street?2.777:-.025)
    if(street)p[1]=b.w.terrain.y(p[0],p[2])+.163
    return p
  }
  for(let i=0;i<12;i++){
    const s=(i-6)*3.628/12,r=(i-5)*3.628/12
    b.deck(edge(s,false),edge(r,false),edge(r,true),edge(s,true),stone,Mat.Paver,3.628/12,2.802,s,0)
  }
  for(let j=0;j<10;j++){
    const top=lawn+.045-.175*j
    g.box(0,top-.127,-inner+(.5+j)*.295,3.47,.253,.301,stone,Mat.Stone)
    b.slab(g,0,top+.012,-inner+(.5+j)*.295,3.469,.299,.041,ivory,Mat.Stone)
  }
  for(const k of [-1,1]){
    const s=k*half
    g.box(s,-1.477,-inner/2,.221,2.169,inner,stone,Mat.Plaster)
    g.box(s,-.91,.079,.421,3.422,.401,ivory,Mat.Plaster)
    g.box(s,.805,.079,.498,.135,.515,stone,Mat.Stone)
    lantern(g,s,.584,.272,.143)
    b.access.fence(g.at(s,0,.247),g.at(s,0,-inner),.156)
    b.rod(g.at(s*.841,-1.139,.127),g.at(s*.841,.507,-inner),.035,0x605744,7)
    for(let i=0;i<4;i++)g.upright(s*.841,-2.15+.525*i,-i*.956,1.074,.031,0x605744,6)
  }
  const path:Pair[]=[gatePoint(-1.337,-inner+.036),gatePoint(1.337,-inner+.036),
    [.937,4.669],[1.017,2.339],[2.537,2.339],[2.537,-2.116],[-2.397,-2.116],
    [-2.397,2.339],[-1.042,2.339],[-1.058,4.064],[-5.911,10.078]]
  platform(b,f,path,lawn+.047,.116,stone,Mat.Paver)
  for(let j=0;j<3;j++){
    const d=.321*(1+j)
    b.slab(f,0,-.154*j,.5*d,3.813,d,.222,stone,Mat.Stone)
    for(const k of [-1,1])b.slab(f,k*(1.778+d*.5),-.154*j,-1.792,d,2.153,.21,stone,Mat.Stone)
  }
  flowering(b,relative(f,-8.786,lawn,4.036),7.617,143,0xb172aa,.733,.46)
  flowering(b,relative(f,-5.62,lawn,-15.661),3.711,152,0xe5346e,.69)
  for(const [s,t,h] of [[2.883,2.689,.747],[-2.612,3.031,.953],[-4.112,6.178,.66],[-4.589,6.971,.514]]){
    const p:V=f.at(s,lawn,t)
    shrub(b,p,.574,h,Math.floor(t*367))
    b.post(p,.281)
  }
}

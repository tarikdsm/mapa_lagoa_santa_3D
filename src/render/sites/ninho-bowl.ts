import { clamp, closest, contains } from '../../world/geo.ts'
import { triangles } from '../../world/shell.ts'
import { Frame, Mat, type V } from '../batch.ts'
import { arc, type Pair } from './masonry.ts'
import type { Site } from './site.ts'

const coping=0x232a2e,cement=0xc3b9aa,tile=0x8a3033
const circle=(s:number,t:number,r:number,a:number,d:number,n:number)=>
  arc(s,t,r,r,a*Math.PI/180,d*Math.PI/180,n)

// In the built park the deep pocket is on the side of the support building.
// This outline follows the coping in the municipal aerial survey, in metres.
const rim=[
  ...circle(23.41,-7.063,2.822,90,0,13),
  ...circle(23.443,-12.984,2.789,0,-45,8),
  [20.878,-19.495],
  ...circle(17.364,-20.51,3.659,15.8,-174.1,36),
  [13.542,-20.854],[13.247,-20.907],[12.924,-21.092],[12.354,-21.703],[12.088,-22.147],
  ...circle(7.061,-21.164,5.075,-11.8,-225,48),
  ...circle(10.94,-7.87,1.492,-45,0,8),
  ...circle(15.152,-6.961,2.72,180,90,13)
].flat()

function smooth(p:number,lo:number,hi:number){
  const t=clamp((p-lo)/(hi-lo),0,1)
  return t*t*(3-2*t)
}
function lip(s:number,t:number){
  const red=.25*smooth(s,12.93,14.45)*(1-smooth(s,20.33,21.57))*(1-smooth(t,-20.052,-19.3))
  const north=.47*smooth(s,14.826,15.749)*(1-smooth(s,22.682,23.698))*smooth(t,-5.27,-4.309)
  return red+north
}

/** Distance along a vertical circular section. The transition is tangent to
 * the floor, with a true quarter circle in the 2.40 m pocket. */
export function transition(d:number,h:number,r:number){
  const run=Math.sqrt(Math.max(0,h*(2*r-h)))
  if(d<=0)return h
  if(d>=run)return 0
  return r-Math.sqrt(Math.max(0,r*r-(run-d)**2))
}

type Cell={s:number;t:number;d:number;idx?:number;point?:V}
function level({s,t,d}:Cell){
  const depth=1.4+1-smooth((s-7.061)*.81+(t+21.164)*.586,1.19,4.176)
  const radius=2.2+.2*(depth-1)
  const wall=transition(d,depth+lip(s,t),radius)
  // The spine has two opposing curves on a common coping. The little dome
  // in front of it is a separate, tangent rise of 60 cm on the higher flat.
  const tip=Math.hypot(s-19.378,t-clamp(t,-10.636,-6.096))
  const spine=transition(tip,1.4,2.086)
  const dome=.6*(.5+.5*Math.cos(Math.PI*Math.min(1,Math.hypot(s-15.655,t+14.904)/2.215)))
  return -depth+Math.max(wall,spine,dome)
}

function cut(face:Cell[],limit:number,above:boolean){
  const kept:Cell[]=[]
  let a=face.at(-1)!
  for(const b of face){
    if((a.d-limit)*(b.d-limit)<0){
      const q=(limit-a.d)/(b.d-a.d)
      kept.push({s:a.s+(b.s-a.s)*q,t:a.t+(b.t-a.t)*q,d:limit})
    }
    if(above?b.d>=limit:b.d<=limit)kept.push(b)
    a=b
  }
  return kept
}

/** The plaza is triangulated around the opening, never across it. Subdivide
 * only the last decimetres at the lip to resolve the nearly vertical curve. */
export function bowl(b:Site,f:Frame){
  const edge=new Map<string,Cell>()
  // The lip is shared by the curved mesh and the hole cut into the flat
  // plaza. Round only this seam to the stored world XZ before triangulating.
  // Otherwise almost collinear triples can invert when sent to the GPU.
  const seam=(v:Cell)=>{
    const [x,,z]=f.at(v.s,0,v.t)
    const X=Math.fround(x),Z=Math.fround(z),key=X+'/'+Z
    const found=edge.get(key)
    if(found)return found
    v.s=(X-f.x)*f.dx+(Z-f.z)*f.dz
    v.t=(X-f.x)*f.dz-(Z-f.z)*f.dx
    edge.set(key,v)
    return v
  }
  const vertex=(v:Cell)=>{
    if(v.idx===undefined){
      v.point=f.at(v.s,level(v),v.t)
      // The steepest band rises by decimetres in millimetres of run.
      // Use the same horizontal samples for walking and for the mesh.
      if(v.d<=.12){
        v.point[0]=Math.fround(v.point[0])
        v.point[2]=Math.fround(v.point[2])
      }
      v.idx=b.point(...v.point,cement,Mat.Slab,v.s,v.t)
    }
    return v.idx
  }
  const emit=(face:Cell[])=>{
    for(let i=2;i<face.length;i++){
      const a=face[0],d=face[i-1],e=face[i]
      if(Math.abs((d.s-a.s)*(e.t-a.t)-(e.s-a.s)*(d.t-a.t))<1e-10)continue
      const i0=vertex(a),i1=vertex(d),i2=vertex(e)
      const p=a.point!,q=d.point!,r=e.point!
      const up=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])
      if(up===0)continue
      b.indices.push(i0,up>0?i1:i2,up>0?i2:i1)
      b.access.triangle(p,q,r)
    }
  }
  const triangle=(a:Cell,d:Cell,e:Cell)=>{
    const high=Math.max(a.d,d.d,e.d),lo=Math.min(a.d,d.d,e.d)
    if(high<0)return
    let face=[a,d,e]
    if(lo<0){
      face=cut(face,0,true).map(q=>q.d===0?seam(q):q)
    }
    if(lo<.12)for(const mark of [.014,.052,.12])if(mark>lo&&mark<high){
      emit(cut(face,mark,false))
      face=cut(face,mark,true)
    }
    emit(face)
  }
  const row:Cell[]=[]
  for(let j=0;j<=103;j++){
    let prev:Cell|undefined
    for(let i=0;i<=120;i++){
      // Align a column with the narrow ridge. A sample on either side of
      // the coping would bridge over its apex, leaving the rod in the air.
      const s=19.378+(i-85)*.209,t=-10.636+(j-72)*.22
      const d=closest(s,t,rim,true).distance
      const cell={s,t,d:contains(s,t,rim)?d:-d}
      if(i&&j){
        triangle(prev!,row[i],cell)
        triangle(prev!,cell,row[i-1])
      }
      prev=row[i];row[i]=cell
    }
  }
  const hole=[...edge.values()].map(v=>({v,along:closest(v.s,v.t,rim,true).at}))
    .sort((a,b)=>a.along-b.along).map(({v})=>v)
  const paving:Pair[]=[
    [-20.419,-6.129],[-13.796,.536],[-5.742,.536],[-3.969,2.21],[6.96,2.21],
    [6.96,4.148],[29.57,4.148],[32.74,-8.235],[32.74,-13.25],[32.16,-16.297],[30.82,-18.568],
    [28.853,-20.55],[25.872,-22.069],[23.072,-22.327],
    ...circle(17.364,-20.51,5.477,-21,-142,21),[12.552,-24.346],
    ...circle(7.061,-21.164,6.672,-31,-135,21),[-.181,-23.958]
  ]
  const coords=[...paving,...hole.map(({s,t}):Pair=>[s,t])]
  const point=(i:number)=>f.at(coords[i][0],0,coords[i][1])
  for(const [a,d,e] of triangles(paving.flat(),[coords.slice(paving.length).flat()])){
    const p=point(a),q=point(d),r=point(e)
    b.tread(p,q,r,0xbcb7ab,Mat.Slab,[...coords[a],...coords[d],...coords[e]])
  }
  for(let i=0,j=paving.length-1;i<paving.length;j=i++){
    const p=point(j),q=point(i)
    b.quad(p,q,f.at(coords[i][0],-4.08,coords[i][1]),f.at(coords[j][0],-4.08,coords[j][1]),
      0x95897e,Mat.Plaster,Math.hypot(q[0]-p[0],q[2]-p[2]),4.08)
  }
  for(let i=0,j=hole.length-1;i<hole.length;j=i++){
    const a=hole[j],d=hole[i],p=f.at(a.s,0,a.t),q=f.at(d.s,0,d.t)
    const u=f.at(a.s,lip(a.s,a.t),a.t),v=f.at(d.s,lip(d.s,d.t),d.t)
    if(u[1]>f.y||v[1]>f.y)b.quad(p,q,v,u,tile)
    u[1]+=.016;v[1]+=.016
    b.rod(u,v,.031,coping,5)
  }
  b.rod(f.at(19.378,.02,-10.636),f.at(19.378,.02,-6.096),.033,coping,7)
  for(let i=0;i<24;i++){
    const p=(j:number,d:number,h:number)=>{
      const a=(-177+j*7.85)*Math.PI/180
      return f.at(17.364+d*Math.cos(a),h,-20.51+d*Math.sin(a))
    }
    b.deck(p(i,3.685,.245),p(i+1,3.685,.245),p(i+1,4.194,.245),p(i,4.194,.245),tile,Mat.Plaster)
    b.quad(p(i,4.194,.245),p(i+1,4.194,.245),p(i+1,4.194,0),p(i,4.194,0),tile)
    b.quad(p(i,3.685,0),p(i+1,3.685,0),p(i+1,3.685,.245),p(i,3.685,.245),tile)
  }
  b.slab(f,19.273,.471,-3.934,7.68,.619,.479,tile)
  b.wall(f,19.273,-3.934,7.68,.61)
  f.box(19.273,.475,-4.218,7.714,.053,.078,coping)
}

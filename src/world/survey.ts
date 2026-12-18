import { Vector3 } from 'three'
import { Ground, clamp, closest, lengths, along, rad, type XZ } from './geo.ts'
import { pavingLifts, trunkRadius, type Paving, type World, type Road, type Building } from './data.ts'
import { profile, roofAt, MATRIZ, iconicTop } from './roofs.ts'
import { measureBuilding } from './metrics.ts'
import { sites } from '../render/sites/index.ts'
import { accessible, replaced } from './landmark-ids.ts'
import { hitsShop } from './frontage.ts'
import { below, landmarkIndex } from './overhead.ts'

const mod360=(a:number)=>(a%360+360)%360

/** A metric sample on the same half-cell that was sent to the GPU. */
export function grade(g:Ground,x:number,z:number){
  const u=clamp((x+g.width*.5)/g.step,0,g.cols-1.00000001)
  const v=clamp((z+g.depth*.5)/g.step,0,g.rows-1.00000001)
  const i=Math.floor(u), j=Math.floor(v), p=g.cols*j+i, d=g.data
  const a=d[p],b=d[p+1],c=d[p+g.cols],e=d[p+g.cols+1]
  const east=(u-i>v-j?b-a:e-c)*g.unit/g.step
  const south=(u-i>v-j?e-b:c-a)*g.unit/g.step
  const rise=Math.hypot(east,south)
  return {east,south,slope:100*rise,degrees:Math.atan(rise)/rad,downhill:mod360(Math.atan2(-east,south)/rad),
    normal:new Vector3(-east,1,-south).normalize()}
}

export function roofGrade(b:Building,x:number,z:number){
  if(b.uid===MATRIZ) {
    const dx=(iconicTop(b,x+.02,z)-iconicTop(b,x-.02,z))/.04
    const dz=(iconicTop(b,x,z+.02)-iconicTop(b,x,z-.02))/.04
    return {elevation:iconicTop(b,x,z),degrees:Math.atan(Math.hypot(dx,dz))/rad}
  }
  const elevation=roofAt(b,x,z)
  const face=profile(b).planes.find(p=>Math.abs(elevation-(x-b.x)*p.nx-(z-b.z)*p.nz-p.d)<.001)!
  return {elevation,degrees:Math.atan(Math.hypot(face.nx,face.nz))/rad}
}

export function streetGrade(w:World,road:Road,s:number,span=12){
  const a=along(road.xy,road.distance,s-span*.5),b=along(road.xy,road.distance,s+span*.5)
  const flat=Math.max(.01,Math.min(road.length,s+span*.5)-Math.max(0,s-span*.5))
  const delta=w.terrain.y(b.x,b.z)-w.terrain.y(a.x,a.z)
  const at=along(road.xy,road.distance,s)
  const bearing=mod360(Math.atan2(at.dx,-at.dz)/rad)
  const side=(v:number)=>w.terrain.y(at.x-v*at.dz,at.z+v*at.dx)
  const crossfall=(side(road.width*.5)-side(-road.width*.5))*100/road.width
  const azimuth=w.coords.trueBearing(at.x,at.z,bearing)
  return {delta,flat,slope:delta/flat*100,degrees:Math.atan2(delta,flat)/rad,bearing,azimuth,crossfall}
}

/** Signed change of bearing and local circumradius at three equal arc stations.
 * Return no radius for an end point or a nearly straight (quantized) line. */
export function curvature(road:Road,s:number,leg=18){
  const d=Math.min(leg,s,road.length-s)
  if(d<2.5)return
  const pos=(v:number)=>along(road.xy,road.distance,v)
  const a=pos(s-d),b=pos(s),c=pos(s+d)
  const u=b.x-a.x,v=b.z-a.z,p=c.x-b.x,q=c.z-b.z
  const ab=Math.hypot(u,v),bc=Math.hypot(p,q),ac=Math.hypot(c.x-a.x,c.z-a.z)
  if(Math.min(ab,bc,ac)<1.e-5)return
  const det=u*q-v*p
  const turn=Math.atan2(det,u*p+v*q)/rad
  const radius=Math.abs(turn)<Math.max(1.15,10/d)?null:(ab*bc*ac)/(2*Math.abs(det))
  return {turn,radius,span:d*2}
}

type Bin={patch:Paving; start:number}
type Patches={surfaces:Paving[]; bins?:Map<number,Bin[]>}

function indexTriangles(cell:Patches){
  const bins=cell.bins=new Map<number,Bin[]>()
  for(const patch of cell.surfaces){
    const {coords:p,indices:t}=patch
    for(let i=0;i<t.length;i+=3){
      const a=2*t[i],b=2*t[i+1],c=2*t[i+2]
      const x=Math.min(31,Math.floor((p[a]+p[b]+p[c])/2400))
      const z=Math.min(31,Math.floor((p[a+1]+p[b+1]+p[c+1])/2400))
      const key=x+z*32
      const bin=bins.get(key)
      if(bin)bin.push({patch,start:i})
      else bins.set(key,[{patch,start:i}])
    }
  }
  return bins
}

function hit(x:number,z:number,patch:Paving,i:number){
  const {coords:p,indices:t}=patch
  const a=t[i]*2,b=t[i+1]*2,c=t[i+2]*2
  const det=(u:number,v:number)=>(x-p[u])*(p[v+1]-p[u+1])-(z-p[u+1])*(p[v]-p[u])
  return det(a,b)>=-1e-4 && det(b,c)>=-1e-4 && det(c,a)>=-1e-4
}

/** Re-usable walking surface. Triangles are indexed lazily by the 8 m terrain cell. */
export class Survey {
  private pavement=new Map<number,Patches>()
  readonly access
  private readonly fairAccess
  fair=true
  private readonly overhead
  constructor(readonly world:World) {
    const city=sites(world)
    this.access=city.access
    this.fairAccess=city.fairAccess
    this.overhead=landmarkIndex(city.models)
    for(const p of world.paving)if(p.kind!==6){
      const key=p.x+p.z*16384
      const a=this.pavement.get(key)
      if(a)a.surfaces.push(p)
      else this.pavement.set(key,{surfaces:[p]})
    }
  }
  pavingAt(x:number,z:number){
    const {width,depth}=this.world.meta
    const a=Math.floor((x+width*.5)/256)*256-width*.5,c=Math.floor((z+depth*.5)/256)*256-depth*.5
    const sector=this.pavement.get(a+c*16384)
    if(!sector)return -1
    const bins=sector.bins??indexTriangles(sector)
    const possible=bins.get(Math.floor((x-a)/8)+Math.floor((z-c)/8)*32)
    if(possible)for(const k of possible){
      if(hit((x-a)*100,(z-c)*100,k.patch,k.start))return k.patch.kind
    }
    return -1
  }
  floor(x:number,z:number,level='') {
    const y=this.world.terrain.y(x,z)
    const lift=pavingLifts[this.pavingAt(x,z)]??0
    return Math.max(y+lift,this.world.lake(x,z)?.level??-Infinity,this.access.on(level)?.height(x,z)??-Infinity)
  }
  landmark(x:number,z:number,ceiling=Infinity){
    return below(this.overhead,x,z,ceiling,this.fair)
  }
  /** Highest modeled surface, in local metres. Flight and orbit queries use the
   * real roof over the pedestrian, even at a portico with no base footprint. */
  surface(x:number,z:number){
    const w=this.world,b=w.building(x,z)
    const top=this.landmark(x,z)?.elevation??-Infinity
    let h=this.floor(x,z)
    if(b&&!replaced.has(b.uid))h=Math.max(h,roofAt(b,x,z))
    return Math.max(h,top)
  }
  /** Select a walkable floor at a picked 3D point, without projecting a
   * terrace through the roof into a lobby at the same coordinates. */
  levelAt(x:number,y:number,z:number){
    let result='',best=.38
    for(const [key,channel] of this.access.levels){
      const delta=Math.abs(y-channel.height(x,z))
      if(delta<best&&this.canStand(x,z,.285,key)){result=key;best=delta}
    }
    return result
  }
  canStand(x:number,z:number,r=.285,storey='') {
    const channel=this.access.on(storey)
    if(!channel)return false
    const w=this.world
    if(Math.abs(x)+r>=w.meta.width*.5||Math.abs(z)+r>=w.meta.depth*.5||channel.blocked(x,z,r))return false
    const level=channel.height(x,z)
    if(storey)return Number.isFinite(level)&&level>this.world.terrain.y(x,z)
    if(this.fair&&this.fairAccess.blocked(x,z,r))return false
    if(w.lake(x,z)&&!Number.isFinite(level))return false
    for(const id of w.forest.near(x,z,r+.57)){
      const t=w.tree(id)
      if((x-t.x)**2+(z-t.z)**2<(r+trunkRadius(t))**2)return false
    }
    const building=w.building(x,z)
    if(building&&!accessible.has(building.uid))return false
    for(const b of w.structures.near(x,z,r+.57)){
      if(accessible.has(b.uid))continue
      if(hitsShop(w,b,x,z,r))return false
      if(x<b.minX-r || x>b.maxX+r || z<b.minZ-r || z>b.maxZ+r)continue
      if(closest(x,z,b.xy,true).distance<r || b.holes.some(p=>closest(x,z,p,true).distance<r))return false
    }
    return true
  }
  /** Prefer a nearby pavement or centreline over an inaccessible rooftop or a lake. */
  standAt(x:number,z:number,preferStreet=false):XZ {
    const w=this.world
    const street=w.road(x,z,135)
    if(!preferStreet && this.canStand(x,z))return {x,z}
    if(street){
      const {at:{x:a,z:b,dx,dz},road:r}=street
      for(const offset of r.kind<3?[r.width*.5+.62,-r.width*.5-.62,0]:[0,.37,-.37]){
        const p={x:a-dz*offset,z:b+dx*offset}
        if(this.canStand(p.x,p.z))return p
      }
    }
    const water=w.lake(x,z)
    if(water){
      const p=closest(x,z,water.xy,true)
      x=p.x;z=p.z
    }
    for(let r=.675;r<=175;r*=1.36)for(let j=0;j<24;j++){
      const t=j*Math.PI/12,a=x+r*Math.cos(t),b=z+r*Math.sin(t)
      if(this.canStand(a,b))return {x:a,z:b}
    }
    return {x:-1940.31,z:1026.12}
  }
  inspect(x:number,z:number){
    const w=this.world, gps=w.coords.gps(x,z), reference=w.building(x,z), water=w.lake(x,z)
    const structure=reference&&!replaced.has(reference.uid)?reference:undefined
    const street=w.road(x,z,70)
    const floor=(water?water.level:w.terrain.y(x,z))+w.meta.origin[2]
    const paving=this.pavingAt(x,z),landmark=this.landmark(x,z)
    const cover=!structure&&!water&&!landmark&&paving<0?w.cover?.at(x,z):undefined
    return {x,z,gps,structure,reference,landmark,water,street,floor,ground:grade(w.terrain,x,z),paving,cover,
      shape:structure&&measureBuilding(w.terrain,structure),
      bend:street&&curvature(street.road,street.at.at),
      road:street&&streetGrade(w,street.road,street.at.at),
      roof:structure&&roofGrade(structure,x,z)}
  }
}

/** Intersections with a shoreline, including islands. Also label an endpoint on the boundary. */
function waterCrossings(w:World,a:XZ,b:XZ,ts:number[]) {
  const dx=b.x-a.x,dz=b.z-a.z
  const levels=new Map<number,number>()
  for(const water of w.lakes){
    if(Math.min(a.x,b.x)>water.maxX||Math.max(a.x,b.x)<water.minX||
       Math.min(a.z,b.z)>water.maxZ||Math.max(a.z,b.z)<water.minZ)continue
    for(const p of [water.xy,...water.holes]){
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        const x=p[i]-a.x,z=p[i+1]-a.z,ex=p[j]-p[i],ez=p[j+1]-p[i+1]
        const d=dx*ez-dz*ex
        if(Math.abs(d)<1e-10)continue
        const t=(x*ez-z*ex)/d,u=(x*dz-z*dx)/d
        if(t< -1e-10||t>1+1e-10||u< -1e-10||u>1+1e-10)continue
        const f=clamp(t,0,1)
        ts.push(f)
        levels.set(f,water.level)
      }
    }
  }
  return levels
}

/** Split at each terrain triangle and shore. Measure on the water surface,
 * never on the artificial support hidden below it. Exclude steps and roofs. */
export function section(w:World,points:XZ[]) {
  let horizontal=0,total=0,ascent=0,descent=0,peak=0
  const samples:{x:number;z:number;h:number;s:number}[]=[]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],ts=[0,1]
    const split=(lo:number,hi:number)=>{
      const step=w.meta.step
      for(let t=Math.floor(Math.min(lo,hi)/step)+1;t*step<Math.max(lo,hi)-1e-8;t++){
        const f=(t*step-lo)/(hi-lo)
        if(f>0&&f<1)ts.push(f)
      }
    }
    split(a.x,b.x);split(a.z,b.z);split(a.x-a.z,b.x-b.z)
    const levels=waterCrossings(w,a,b,ts)
    ts.sort((x,y)=>x-y)
    for(const t of ts){
      const x=a.x+t*(b.x-a.x),z=a.z+t*(b.z-a.z)
      const h=(levels.get(t)??w.floor(x,z))+w.meta.origin[2]
      const prev=samples.at(-1)
      if(prev){
        const flat=Math.hypot(x-prev.x,z-prev.z)
        if(flat<.00001)continue
        const dy=h-prev.h
        horizontal+=flat;total+=Math.hypot(flat,dy)
        ascent+=Math.max(0,dy);descent+=Math.max(0,-dy)
        peak=Math.max(peak,Math.abs(dy)/flat*100)
      }
      samples.push({x,z,h,s:horizontal})
    }
  }
  const delta=(samples.at(-1)?.h??0)-(samples[0]?.h??0)
  return {horizontal,total,ascent,descent,peak,delta,degrees:Math.atan2(delta,horizontal)/rad,samples}
}

export function circuitProfile(w:World){
  const distances=lengths(w.circuit)
  const path=distances.map((_,i)=>({x:w.circuit[i*2],z:w.circuit[i*2+1]}))
  return section(w,path)
}

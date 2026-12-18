import { Coordinates, Ground, Spatial, area, closest, extent, inside, lengths, type Bounds, type Ring } from './geo.ts'
import { iconicTop, MATRIZ, roofAt } from './roofs.ts'
import { planted, plannedGarden, screenedFronts } from './landmark-ids.ts'
import { PavingIndex } from './paving.ts'
import { trailCanopy } from './olhos.ts'
import { GroundCover } from './cover.ts'
import type { Front, PackedFront } from './frontage.ts'

/** Ground footprint of the solid part of each model at walking height.
 * The diameter is a model parameter. CHMv2 only measures canopy height. */
export function trunkRadius(t:{height:number;seed:number}){
  const scale=[.041,.0128,.0213][t.seed%3]*(.75+t.seed%383/1070)
  return Math.max(.06,Math.min(.568,t.height*scale))
}
export type Quality = 'low'|'medium'|'high'|'ultra'
export const styles = ['Casa','Edifício','Comércio','Galpão','Igreja','Instituição','Hotel','Cobertura']
export const sources = ['OpenStreetMap','Google Open Buildings','Microsoft ML Buildings','Complemento local estimado','Open Buildings Temporal • contorno estimado']
export const origins = ['Altura ou andares informados','Altura estimada por satélite','Altura estimada pelo gerador']
export const roadTypes = ['Via principal','Avenida','Rua','Acesso','Estrada de terra','Passeio','Ciclovia','Pista de pouso','Pista de táxi']
export interface Manifest {
  format:number; name:string; origin:[number,number,number]; epsg:number
  limits:[number,number,number,number]; width:number; depth:number; step:number; horizon:number; farStep:number; coverStep?:number
  stats: { buildings:number; roads:number; km:number; drivableKm:number; trees:number; water:number; streetNames:number;osmKm:number;osmSections:number
    byFootprint:Record<string,number>; byHeight:Record<string,number> }
}
export interface Footprint extends Bounds { xy:Ring; holes:Ring[] }
export interface Building extends Footprint {
  id:number; uid:string; kind:number; roof:number; seed:number; name:string; origin:number; source:number
  x:number; z:number; height:number; base:number; top:number; size:number
  front?:Front; highGround?:number
}
export interface Lake extends Footprint { level:number; name:string; id:string; area:number }
export interface Road extends Bounds {
  id:number; kind:number; name:string; width:number; lanes:number; flags:number; xy:Ring; distance:number[]; length:number
}
export type Feature={kind:string;x:number;z:number;name:string}
export type Zone={kind:string;name:string;xy:Ring}
export type Paving={x:number;z:number;kind:number;coords:Uint16Array;indices:Uint16Array}
export const pavingLifts=[.043,.16,.035,.10,.087,.048,.16]
export type Panorama={x:number;z:number;id:string;yaw:number;opticalOffset:number;author:string;license:string;date:string;source:string;collection:string}
export type Packed = {
  /** Road index, station in decimetres, bank in XZ, associated light records. */
  lights?:[number,number,-1|1,number][]
  circuit:Ring
  olhos?:Ring
  buildings:[Ring,number,number,number,number,number,number,string,string,Ring[]][]
  fronts?:PackedFront[]
  lakes:Omit<Lake,keyof Bounds>[]
  roads:[number,number,number,number,number,number,Ring][]
  names:string[]; districts:[string,number,number][]; points:[string,number,number,string][]
  zones:[string,string,Ring][]
}

function unpack(p:number[]){
  for(let i=0;i<p.length;i++) p[i]/=10
  return p
}
function cleanRings(rings:Ring[]){
  return rings.map(unpack).filter(r=>r.length>5)
}

/** Geometry, projection and collision sources are independent of the renderer or HTML. */
export class World {
  readonly coords:Coordinates
  readonly bounds:Bounds
  readonly terrain:Ground
  readonly cover?:GroundCover
  readonly horizon:Ground
  readonly buildings:Building[]
  readonly roads:Road[]
  readonly lightHints:NonNullable<Packed['lights']>
  readonly lakes:Lake[]
  readonly points:Feature[]
  readonly zones:Zone[]
  readonly districts:Feature[]
  readonly structures=new Spatial<Building>(36)
  readonly streets=new Spatial<Road>(80)
  readonly waters=new Spatial<Lake>(128)
  readonly forest=new Spatial<number>(28)
  readonly paving:Paving[]=[]
  readonly pavement:PavingIndex
  readonly circuit:Ring
  readonly olhos:Ring
  readonly plantings:typeof planted

  constructor(readonly meta:Manifest, raw:Packed, heights:Int16Array, hills:Int16Array,
              readonly trees:Uint16Array,readonly panoramas:Panorama[],pavement:Uint16Array,cover?:Uint8Array){
    if(meta.format!==1 || trees.length!==meta.stats.trees*4) throw Error('Formato de cidade incompatível ou arquivo incompleto.')
    this.coords=new Coordinates(meta.origin)
    this.circuit=unpack(raw.circuit)
    this.lightHints=raw.lights??[]
    this.olhos=unpack(raw.olhos??[])
    this.bounds={minX:-meta.width/2,maxX:meta.width/2,minZ:-meta.depth/2,maxZ:meta.depth/2}
    this.terrain=new Ground(heights,meta.width,meta.depth,meta.step)
    if(cover)this.cover=new GroundCover(cover,meta.width,meta.depth,meta.coverStep)
    this.horizon=new Ground(hills,meta.horizon*2,meta.horizon*2,meta.farStep,.1)
    this.lakes=raw.lakes.map(a=>{
      const xy=unpack(a.xy)
      const l:Lake={...a,...extent(xy),xy,holes:cleanRings(a.holes)}
      this.waters.add(l,l)
      return l
    })
    this.roads=raw.roads.map(([id,kind,width,lanes,flags,n,p])=>{
      const xy=unpack(p),distance=lengths(xy)
      const r={id,kind,name:raw.names[n],width,lanes,flags,xy,distance,length:distance[distance.length-1],...extent(xy)}
      // Insert short bounding boxes so curved roads do not occupy whole districts.
      const keys=new Set<number>(),step=this.streets.step
      for(let j=2;j<xy.length;j+=2) {
        const r0=width*.5+3
        const i0=Math.floor((Math.min(xy[j-2],xy[j])-r0)/step),i1=Math.floor((Math.max(xy[j-2],xy[j])+r0)/step)
        const j0=Math.floor((Math.min(xy[j-1],xy[j+1])-r0)/step),j1=Math.floor((Math.max(xy[j-1],xy[j+1])+r0)/step)
        for(let a=i0;a<=i1;a++) for(let b=j0;b<=j1;b++) {
          const key=a+b*4096
          if(!keys.has(key)){this.streets.addPoint(r,(a+.5)*step,(b+.5)*step);keys.add(key)}
        }
      }
      return r
    })
    this.buildings=raw.buildings.map(([p,h,kind,roof,origin,source,seed,name,uid,holes],index)=>{
      const xy=unpack(p),bb=extent(xy),x=(bb.minX+bb.maxX)*.5,z=(bb.minZ+bb.maxZ)*.5
      const rings=cleanRings(holes)
      const {low,high}=this.terrain.range({xy,holes:rings,...bb})
      const height=h/10, top=Math.max(this.terrain.y(x,z)+height,high+2.18)
      const building:Building={xy,holes:rings,height,id:index+1,kind,roof,origin,source,seed,name,
        uid,x,z,base:low-.7,highGround:high,top,size:Math.abs(area(xy)),...bb}
      const front=raw.fronts?.[index]
      if(screenedFronts.has(uid))building.front={edge:-1,road:-1,depth:0}
      else if(front)building.front={edge:front[0],road:front[1],depth:front[2]/100,activity:front[3]}
      this.structures.add(building,bb)
      return building
    })
    this.districts=raw.districts.map(([name,x,z])=>({kind:'bairro',name,x,z}))
    this.points=raw.points.map(([kind,x,z,name])=>({kind,x,z,name}))
    this.zones=raw.zones.map(([kind,name,p])=>({kind,name,xy:unpack(p)}))
    for(let i=0;i<trees.length;i+=4){
      const t=this.tree(i)
      if(!plannedGarden(t.x,t.z))this.forest.addPoint(i,t.x,t.z)
    }
    this.plantings=planted.concat(trailCanopy(this))
    for(const [i,t] of this.plantings.entries())this.forest.addPoint(-1-i,t.x,t.z)
    for(let i=0;i<pavement.length;){
      const x=pavement[i++]*256-this.meta.width/2,z=pavement[i++]*256-this.meta.depth/2
      const kind=pavement[i++],vertices=pavement[i++],count=pavement[i++]
      const coords=pavement.subarray(i,i+=2*vertices)
      const indices=pavement.subarray(i,i+=count*(kind===6?2:3))
      if(i>pavement.length || kind>6) throw Error('Malha de pavimentação truncada.')
      this.paving.push({x,z,kind,coords,indices})
    }
    this.pavement=new PavingIndex(this.paving,meta.width,meta.depth)
  }
  tree(i:number){
    if(i<0)return this.plantings[-1-i]
    return {x:this.trees[i]*.5-this.meta.width*.5,z:this.trees[i+1]*.5-this.meta.depth*.5,
      height:this.trees[i+2]*.1,seed:this.trees[i+3]}
  }
  lake(x:number,z:number){return this.waters.near(x,z).find(a=>inside(x,z,a))}
  building(x:number,z:number){return this.structures.near(x,z).find(b=>inside(x,z,b))}
  road(x:number,z:number,r=80,car=false){
    let best:{road:Road,at:ReturnType<typeof closest>}|undefined
    let limit=r
    for(const road of this.streets.near(x,z,r)){
      if(car && road.kind>=5) continue
      const at=closest(x,z,road.xy)
      if(at.distance<limit){
        best={road,at}
        limit=at.distance
      }
    }
    return best
  }
  floor(x:number,z:number) {
    const y=this.terrain.y(x,z)
    return Math.max(y,this.lake(x,z)?.level??-Infinity)
  }
  surface(x:number,z:number) {
    const y=this.floor(x,z)
    const b=this.building(x,z)
    return b?Math.max(y,b.uid===MATRIZ?iconicTop(b,x,z):roofAt(b,x,z)):y
  }
}

export type FileSource = (path:string)=>Promise<ArrayBuffer>
export async function loadWorld(fetchFile:FileSource) {
  const text=new TextDecoder()
  const read=(file:string)=>fetchFile('data/'+file)
  const json=async <T>(file:string):Promise<T>=>JSON.parse(text.decode(await read(file)))
  const unzip=async (file:string)=>{
    const buffer=await read(file)
    if(new Uint8Array(buffer)[0]!==31||new Uint8Array(buffer)[1]!==139) return buffer
    const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
    return new Response(stream).arrayBuffer()
  }
  const manifest=json<Manifest>('manifesto.json')
  const [meta,data,h,far,t,p,street,cover]=await Promise.all([manifest,unzip('cidade.json.gz'),
    read('relevo.bin'),read('serras.bin'),read('copas.bin'),json<Panorama[]>('360/index.json'),unzip('pavimento.bin.gz'),
    manifest.then(async m=>m.coverStep===undefined?undefined:new Uint8Array(await unzip('cobertura.bin.gz')))])
  return new World(meta,JSON.parse(text.decode(data)),new Int16Array(h),new Int16Array(far),new Uint16Array(t),p,new Uint16Array(street),cover)
}

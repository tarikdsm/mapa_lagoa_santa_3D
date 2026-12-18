import {
  BoxGeometry, Group, Mesh, Vector3, type Material, type BufferGeometry, type WebGLRenderer,
  DataTexture, RGFormat, LinearFilter, LinearMipmapLinearFilter, type PerspectiveCamera
} from 'three'
import { loadWorld, type Building, type FileSource, type Paving, type Quality, type World, type Zone } from '../world/data.ts'
import { clamp, extent, type XZ } from '../world/geo.ts'
import { assets, fileReader, type Assets } from './assets.ts'
import { lightTexture, lampGlows } from './night.ts'
import { lighting, sunlight } from './light.ts'
import { familyFor, outdoor } from './families.ts'
import { surfaces, type Surfaces, stillWater, skyMaterial, glassMaterial } from './shaders.ts'
import { Batch, Mat, type MeshData } from './batch.ts'
import { SiteVisibility } from './visibility.ts'
import { terrain, mountains, water, leisure, pavement } from './surface.ts'
import { house, dress } from './houses.ts'
import { grove, foliage } from './forest.ts'
import { Grass } from './grass.ts'
import { rigFlag } from './flag.ts'
import { branches } from './crowns.ts'
import { Passes } from './passes.ts'
import { StreetKit } from './streets.ts'
import { vehicleTypes } from '../world/vehicle.ts'
import type { StreetLight } from '../world/lighting.ts'
import { landmarks } from './landmarks.ts'
import { sites } from './sites/index.ts'
import { plannedGarden } from '../world/landmark-ids.ts'

export type Layer='terrain'|'buildings'|'roads'|'trees'|'lakes'|'details'|'fair'|'cars'
type Progress=(amount:number,step:string)=>void
const next=()=>new Promise<void>(r=>setTimeout(r))
const solidList=['terrain','buildings','roads','trees','lakes','details','fair','cars'] as Layer[]

export interface Sector {
  x:number;z:number;width:number;depth:number
  buildings:Building[]; paving:Paving[]; canopy:number[]; zones:Zone[]
}

/** Common geographic batches for WebGL and glTF. */
export function sectors(w:World,span=512):Sector[]{
  if(!Number.isSafeInteger(span)||span<=0||span%256!==0)throw RangeError('Use setores múltiplos de 256 m.')
  const {width,depth}=w.meta,cols=Math.ceil(width/span),rows=Math.ceil(depth/span)
  const tiles:Sector[]=[]
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    tiles.push({x:i*span-width/2,z:j*span-depth/2,width:Math.min(span,width-i*span),depth:Math.min(span,depth-j*span),
      buildings:[],paving:[],canopy:[],zones:[]})
  }
  const at=(x:number,z:number)=>tiles[clamp(Math.floor((x+width/2)/span),0,cols-1)+cols*clamp(Math.floor((z+depth/2)/span),0,rows-1)]
  for(const b of w.buildings)at(b.x,b.z).buildings.push(b)
  for(const p of w.paving)at(p.x,p.z).paving.push(p)
  for(let i=0;i<w.trees.length;i+=4){
    const t=w.tree(i)
    if(plannedGarden(t.x,t.z))continue
    at(t.x,t.z).canopy.push(i)
  }
  for(const [index,t] of w.plantings.entries())at(t.x,t.z).canopy.push(-index-1)
  for(const z of w.zones) {
    const e=extent(z.xy)
    at(e.minX,e.minZ).zones.push(z)
  }
  return tiles
}

interface Block {
  tile:Sector; land:Mesh; houses:Mesh|null; roads:Mesh|null; forest:Mesh|null
}
type Detail={key:number; meshes:Mesh[]; x:number; z:number; span:number; tier:number; d:number; used:number}
export type SceneOptions = { base?:string; read?:FileSource; progress?:Progress; hour?:number; maxTextureSize?:number; prepared?:Surfaces }

export class LagoaSanta {
  readonly root=new Group()
  readonly layers=Object.fromEntries(solidList.map(k=>[k,true])) as Record<Layer,boolean>
  readonly u
  readonly materials:Surfaces
  readonly opaque:ReadonlySet<Material>
  readonly solids
  readonly glazing=glassMaterial()
  readonly foliage
  readonly foliageDepth
  readonly branches
  readonly branchesDepth
  readonly grass:Grass
  readonly nearby:Mesh[]=[]
  readonly waterMat
  readonly poolMat
  readonly pools:Mesh[]=[]
  readonly skyMat
  private readonly glows
  readonly streets
  readonly passes
  readonly blocks:Mesh[]=[]
  readonly trees:Mesh[]=[]
  readonly tiles:Block[]=[]
  private readonly details=new Map<number,Detail>()
  private readonly curbs=new Map<number,Paving>()
  private previous=new Vector3(Infinity,Infinity,Infinity)
  private revision=0
  private serial=0
  private currentQuality:Quality='high'
  private pending=true
  private storm=0
  private flag?:ReturnType<typeof rigFlag>
  private readonly civic:Mesh[]=[]
  private readonly visibility=new SiteVisibility()
  hour=13.8
  water!:Mesh
  horizon!:Mesh
  sky!:Mesh
  constructor(readonly world:World,readonly graphics:Assets,limit=Infinity,prepared?:Surfaces){
    this.root.name='Lagoa Santa • UTM 23S'
    this.u=lighting(graphics)
    if(world.cover){
      const {data,width,height}=world.cover.channels(limit)
      const mix=new DataTexture(data,width,height,RGFormat)
      mix.minFilter=LinearMipmapLinearFilter;mix.magFilter=LinearFilter
      mix.generateMipmaps=true;mix.needsUpdate=true
      this.u.uCover.value=mix;this.u.uHasCover.value=1
    }
    this.u.uSize.value.set(world.meta.width,world.meta.depth)
    this.u.uDatum.value=world.meta.origin[2]
    this.streets=new StreetKit(world)
    this.u.uLights.value=lightTexture(world,this.streets.lamps,limit)
    this.glows=lampGlows(world,this.u,sites(world).models)
    this.root.add(this.glows)
    // The warm-up may still be compiling these exact material objects.
    // Keep the uniform dictionaries in place and share the city's values.
    this.materials=prepared??surfaces()
    this.opaque=new Set(Object.values(this.materials))
    this.solids=this.materials.housing
    for(const mat of Object.values(this.materials))Object.assign(mat.uniforms,this.u)
    this.foliage=foliage(this.u)
    this.foliageDepth=foliage(this.u,true)
    this.branches=branches(this.u)
    this.branchesDepth=branches(this.u,true)
    this.grass=new Grass(world,this.u)
    // Only the main pass needs the blades. Picking, shadows and reflections
    // use the underlying terrain, which already has the same colour blend.
    this.root.add(this.grass.mesh)
    this.waterMat=stillWater(this.u)
    this.poolMat=stillWater(this.u,true)
    this.skyMat=skyMaterial(this.u)
    this.passes=new Passes(world,this.u)
    for(const p of world.paving) if(p.kind===6)this.curbs.set(p.x+p.z*16384,p)
    sunlight(this.u,this.hour)
  }
  private append(geometry:BufferGeometry,material:Material,name:string){
    const obj=new Mesh(geometry,material)
    obj.name=name
    obj.matrixAutoUpdate=false
    obj.matrixWorldAutoUpdate=false
    this.root.add(obj);this.blocks.push(obj)
    return obj
  }
  private compile(b:MeshData,layer:string,material:Material=this.solids){
    const geo=b.finish()
    return geo?this.append(geo,material,layer):null
  }
  async build(progress?:Progress){
    const w=this.world
    this.sky=this.append(new BoxGeometry(2,2,2),this.skyMat,'Céu')
    this.sky.frustumCulled=false
    this.sky.renderOrder=10
    const h=new Batch()
    mountains(h,w)
    this.horizon=this.compile(h,'Serras',this.materials.sports)!
    const l=new Batch()
    for(const p of w.lakes)water(l,p)
    this.water=this.compile(l,'Lagoas',this.waterMat)!
    this.water.renderOrder=1
    for(const g of this.graphics.crowns.parts){
      const obj=this.append(g,this.branches,'Árvores próximas')
      obj.frustumCulled=false
      obj.renderOrder=2
      this.nearby.push(obj)
    }
    const all=sectors(w)
    let t=performance.now()
    for(const [i,tile] of all.entries()){
      const {x,z,width,depth,buildings,canopy,paving,zones}=tile
      const id=` · ${x} ${z}`
      const g=new Batch()
      terrain(g,w,x,z,x+width,z+depth,w.meta.step)
      const land=this.compile(g,'Relevo'+id,this.materials[outdoor(x,z)])!
      const a=new Batch()
      for(const b of buildings)house(a,b)
      const houses=this.compile(a,'Edificações'+id)
      const p=new Batch()
      for(const chunk of paving)if(chunk.kind!==6)pavement(p,w,chunk,true)
      for(const zone of zones)leisure(p,w,zone)
      const roads=this.compile(p,'Vias'+id,this.materials[outdoor(x,z)])
      const forest=canopy.length?this.append(grove(w,canopy),this.foliage,'Vegetação'+id):null
      if(forest){this.trees.push(forest);forest.renderOrder=2}
      this.tiles.push({tile,land,houses,roads,forest})
      if(performance.now()-t>54){
        progress?.(.46+.47*(i+1)/all.length,'Construindo os bairros')
        await next(); t=performance.now()
      }
    }
    const fixed=new Batch()
    landmarks(fixed,w)
    this.civic.push(this.compile(fixed,'Marcos locais',this.materials.props)!)
    for(const site of sites(w).models){
      const model=this.compile(site,site.label,this.materials[familyFor(site.key)])
      if(model){
        model.userData.site=site.key
        if(site.key==='biblia')this.flag=rigFlag(model.geometry)
        model.userData.cutoutShadow=site.surface.some((s,j)=>j%4===3&&(s===Mat.Shoot||s===Mat.Net))
        this.visibility.add(model)
        this.civic.push(model)
      }
      if(site.pool.count){
        const pool=this.compile(site.pool,site.label+' · piscina',this.poolMat)!
        pool.userData.site=site.key
        this.pools.push(pool)
        this.civic.push(pool)
      }
      if(site.glass.count){
        const glass=this.compile(site.glass,site.label+' · vitrines',this.glazing)!
        glass.userData.site=site.key
        this.civic.push(glass)
      }
    }
    this.setHour(this.hour)
    return this
  }
  setHour(hour:number){
    this.hour=hour
    sunlight(this.u,hour,this.storm)
    this.streetLights()
    this.passes.invalidate()
  }
  setWeather(storm:number,night:number){
    this.storm=clamp(storm,0,1)
    this.setHour(13.8+6.6*clamp(night,0,1))
  }
  setLayer(name:Layer,on:boolean){
    this.layers[name]=on;this.refresh()
  }
  setSatellite(on:boolean){
    this.u.uPhotoMix.value=on?1:0;this.refresh()
  }
  setContours(on:boolean){
    this.u.uContours.value=on?1:0
  }
  private refresh(){
    this.streetLights()
    this.passes.invalidate()
    this.previous.set(Infinity,Infinity,Infinity)
  }
  private streetLights(){
    this.u.uStreet.value=this.u.uPhotoMix.value===0&&this.layers.roads?1:0
    this.glows.visible=!!this.u.uStreet.value&&this.layers.details&&this.u.uDay.value<.997
  }
  private detailBlock(x:number,z:number,span:number,tier:number,key:number):Detail {
    const w=this.world,b=new Batch()
    const inside=({x:a,z:c}:XZ)=>a>=x&&a<x+span&&c>=z&&c<z+span
    const meshes:Mesh[]=[]
    if(tier===0){
      const k=this.curbs.get(x+z*16384)
      if(k)pavement(b,w,k)
      const geo=this.compile(b,'Guias',this.materials[outdoor(x,z)])
      if(geo)meshes.push(geo)
    }else{
      const owners:{end:number;id:number}[]=[]
      for(const e of w.structures.near(x+span*.5,z+span*.5,span*.5))if(inside(e)){
        const start=b.indices.length
        dress(b,w,e,tier===2)
        if(b.indices.length!==start)owners.push({end:b.indices.length/3,id:e.id})
      }
      const geo=this.compile(b,'Acabamento')
      if(geo){
        geo.userData.owners=owners
        meshes.push(geo)
      }
      if(tier===1){
        const roads=new Batch(),cars=new Batch()
        const posts:{start:number;end:number;post:StreetLight}[]=[]
        for(const p of this.streets.items.near(x+span*.5,z+span*.5,span*.5))if(inside(p)){
          if(p.car){p.draw(cars);continue}
          const start=roads.indices.length/3
          p.draw(roads)
          if(p.post)posts.push({start,end:roads.indices.length/3,post:p.post})
        }
        const vehicles=this.compile(cars,'Carros de rua',this.materials.props)
        if(vehicles)meshes.push(vehicles)
        const furniture=this.compile(roads,'Mobiliário',this.materials.props)
        if(furniture){
          if(posts.length)furniture.userData.posts=posts
          meshes.push(furniture)
        }
      }
    }
    return {key,x,z,span,tier,d:0,meshes,used:this.serial}
  }
  private drop(entry:Detail){
    for(const m of entry.meshes){
      this.root.remove(m)
      const i=this.blocks.indexOf(m)
      if(i>=0)this.blocks.splice(i,1)
      m.geometry.dispose()
    }
    this.details.delete(entry.key)
  }
  private detail(x:number,z:number,alt:number,q:number,active:boolean){
    const required:Detail[]=[]
    const jobs:Detail[]=[]
    this.serial++
    this.pending=false
    const set=(e:Detail)=>{
      e.used=this.serial
      for(const m of e.meshes){
        m.visible=active&&(m.name==='Acabamento'?this.layers.buildings:
          this.layers.roads&&(m.name!=='Carros de rua'||this.layers.cars))
      }
    }
    if(active)for(const [tier,span,dist] of [
      [0,256,[83,137,195,274][q]],[1,128,[127,201,311,435][q]],[2,64,[41,79,117,156][q]]
    ]){
      if(alt>dist)continue
      const radius=Math.sqrt(dist*dist-alt*alt)
      const {width,depth}=this.world.meta
      const x0=Math.max(0,Math.floor((x-radius+width*.5)/span)),x1=Math.min(width/span-1,Math.floor((x+radius+width*.5)/span))
      const z0=Math.max(0,Math.floor((z-radius+depth*.5)/span)),z1=Math.min(depth/span-1,Math.floor((z+radius+depth*.5)/span))
      for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
        const a=i*span-width*.5,c=j*span-depth*.5
        const d=Math.hypot(Math.max(0,Math.abs(x-a-span*.5)-span*.5),Math.max(0,Math.abs(z-c-span*.5)-span*.5))
        if(d>radius)continue
        const key=i+j*256+tier*65536
        const e=this.details.get(key)
        if(e)required.push(e)
        else jobs.push({key,x:a,z:c,span,tier,d,meshes:[],used:0})
      }
    }
    for(const e of required)set(e)
    const start=performance.now()
    for(const j of jobs.sort((a,b)=>a.d-b.d||a.tier-b.tier)){
      if(j.d>14 && performance.now()-start>7.5){this.pending=true;break}
      const e=this.detailBlock(j.x,j.z,j.span,j.tier,j.key)
      this.details.set(e.key,e)
      set(e)
      this.revision++
    }
    const spent:Detail[]=[]
    for(const e of this.details.values())if(e.used!==this.serial){
      for(const m of e.meshes)m.visible=false
      spent.push(e)
    }
    const keep=active?15+q*5:5
    if(spent.length>keep)for(const e of spent.sort((a,b)=>b.used-a.used).slice(keep))this.drop(e)
  }
  update(time:number,cameraPosition:Vector3,quality:Quality='high'){
    this.u.uClock.value=time
    this.u.uViewOrigin.value.copy(cameraPosition)
    const {x,y,z}=cameraPosition
    if(this.currentQuality!==quality){
      this.refresh()
      this.currentQuality=quality
    }
    const q=['low','medium','high','ultra'].indexOf(quality)
    const detail=this.u.uPhotoMix.value===0
    const radius=detail&&this.layers.trees&&this.layers.details?[0,29,48,64][q]:0
    this.grass.update(cameraPosition,q,radius>0&&this.layers.terrain)
    if(detail&&this.layers.buildings&&(x+963)**2+(z+1603)**2+(y-74)**2<850**2)this.flag?.(time,this.storm)
    const alt=Math.max(0,y-this.world.terrain.y(x,z))
    if(!this.pending && cameraPosition.distanceToSquared(this.previous)<(alt>450?40:7)**2)return
    this.previous.copy(cameraPosition)
    this.u.uCarCount.value=0
    if(detail&&this.layers.roads&&this.layers.details&&this.layers.cars&&alt<38){
      const d=(p:XZ)=>(p.x-x)**2+(p.z-z)**2
      for(const c of this.streets.parked.index.near(x,z,42).sort((p,q)=>d(p)-d(q)).slice(0,8)){
        const half=vehicleTypes[c.type].length*.5
        this.u.uParked.value.set([c.x,c.z,half*c.dx,half*c.dz],4*this.u.uCarCount.value++)
      }
    }
    this.u.uTreeRadius.value=radius
    this.graphics.crowns.refresh(this.world,cameraPosition,radius)
    this.nearby.forEach((m,j)=>m.visible=this.graphics.crowns.parts[j].instanceCount>0)
    const reach=[1660,2470,3610,5790][q]+alt*.92
    for(const t of this.tiles){
      const {x:a,z:c,width,depth}=t.tile
      const d=Math.hypot(Math.max(0,Math.abs(x-a-width*.5)-width*.5),Math.max(0,Math.abs(z-c-depth*.5)-depth*.5))
      t.land.visible=this.layers.terrain
      if(t.houses)t.houses.visible=detail&&this.layers.buildings&&d<reach
      if(t.roads)t.roads.visible=detail&&this.layers.roads&&d<reach
      if(t.forest)t.forest.visible=detail&&this.layers.trees&&d<reach*.95
    }
    for(const m of this.civic){
      const ball=m.geometry.boundingSphere!
      m.visible=detail&&this.layers.buildings&&(m.userData.site!=='feira'||this.layers.fair)&&
        ball.center.distanceTo(cameraPosition)<reach+ball.radius
    }
    this.water.visible=detail&&this.layers.lakes
    this.horizon.visible=this.layers.terrain
    this.detail(x,z,alt,q,detail&&this.layers.details)
  }
  /** Optional: enable shadows and planar reflection just before the host renderer draws the scene. */
  prepare(renderer:WebGLRenderer,camera:PerspectiveCamera){
    this.visibility.prepare(camera,renderer.domElement.height)
    this.passes.render(renderer,this,camera,this.currentQuality,this.revision,this.u.uClock.value)
  }
  get settled(){return !this.pending}
  dispose(){
    this.root.removeFromParent()
    for(const m of this.blocks)if(!this.nearby.includes(m))m.geometry.dispose()
    this.root.clear()
    this.blocks.length=this.trees.length=this.nearby.length=this.tiles.length=this.civic.length=this.pools.length=0
    this.details.clear()
    this.visibility.clear()
    this.flag=undefined
    this.passes.dispose()
    this.grass.dispose()
    this.glows.geometry.dispose()
    this.glows.material.dispose()
    for(const a of Object.values(this.graphics))a.dispose()
    this.u.uLights.value?.dispose()
    this.u.uCover.value?.dispose()
    for(const m of [...this.opaque,this.glazing,this.foliage,this.foliageDepth,this.branches,this.branchesDepth,this.skyMat,this.waterMat,this.poolMat])m.dispose()
  }
}

export async function createLagoaSanta(options:SceneOptions={}){
  const {progress}=options
  const read=options.read??fileReader(new URL(options.base??'./',document.baseURI).href)
  progress?.(.06,'Lendo as coordenadas')
  const [w,a]=await Promise.all([loadWorld(read).then(w=>{progress?.(.29,'Preparando as texturas');return w}),assets(read,options.maxTextureSize)])
  progress?.(.39,'Triangulando o terreno')
  await next()
  const scene=new LagoaSanta(w,a,options.maxTextureSize,options.prepared)
  scene.hour=options.hour??13.8
  await scene.build(progress)
  progress?.(.97,'Iluminando a cidade')
  return scene
}

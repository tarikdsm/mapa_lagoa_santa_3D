import { trunkRadius, type World } from './data.ts'
import type { Sector } from '../render/city.ts'
import { Batch, Mat, type V } from '../render/batch.ts'
import { house } from '../render/houses.ts'
import { terrain, pavement, water } from '../render/surface.ts'
import { extent } from './geo.ts'
import { sites } from '../render/sites/index.ts'
import { frontage, shopPlan } from './frontage.ts'
import { profile } from './roofs.ts'
import { streetLighting } from './lighting.ts'
import { parking, parkingId } from './parking.ts'
import { carPoint, vehicleTypes, type CarMount } from './vehicle.ts'

export type CollisionLayer='terrain'|'road'|'curb'|'building'|'landmark'|'trunk'|'post'|'car'|'water'
export type CollisionRange={layer:CollisionLayer;start:number;count:number;id?:string}
export type CollisionOptions={
  /** Simplified solids of the removable street vehicles, indexed by parking(). */
  cars?:boolean
  terrain?:boolean;roads?:boolean;curbs?:boolean;buildings?:boolean;landmarks?:boolean;trunks?:boolean;posts?:boolean;water?:boolean;fair?:boolean
  /** Store XZ relative to the centre of this sector before rounding to Float32. */
  relative?:boolean
}
export type CollisionTile={
  positions:Float32Array;indices:Uint32Array;ranges:CollisionRange[]
  x:number;z:number;width:number;depth:number
  offset:{x:number;z:number}
}

/** Three rectangular sections form a closed hull from the tyres to the roof.
 * Consistent outward winding also works for single-sided physics meshes. */
function vehicleHull(b:Batch,c:CarMount){
  const {length,width,height}=vehicleTypes[c.type]
  const section=(x0:number,x1:number,h:number,t:number):V[]=>[
    carPoint(c,x0,h,-t),carPoint(c,x0,h,t),carPoint(c,x1,h,t),carPoint(c,x1,h,-t)]
  const lower=section(-length/2,length/2,-.023,width*.5)
  const top=section(-length/2,length/2,.793,width*.5)
  const roof=section(c.type==='sedan'?-.891:c.type==='hatch'?-1.32:-1.467,.323,height-.032,width*.393)
  b.quad(lower[3],lower[2],lower[1],lower[0],0)
  b.quad(roof[0],roof[1],roof[2],roof[3],0)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    b.quad(lower[i],lower[j],top[j],top[i],0)
    b.quad(top[i],top[j],roof[j],roof[i],0)
  }
}

/** Mesh collider, independent of GPU visibility and camera streaming.
 * Add offset to recover city coordinates (zero by default). Each range addresses indices,
 * never bytes. Tile ownership follows building centre or lake bounding-box centre.
 * Keep a neighbour margin for buildings spanning two tiles. Use world.lake for triggers. */
export function collisionTile(w:World,t:Sector,options:CollisionOptions={}):CollisionTile{
  const {x,z,width,depth}=t
  const b=new Batch(),ranges:CollisionRange[]=[]
  let start=0
  function end(layer:CollisionLayer,id?:string){
    const count=b.indices.length-start
    if(count)ranges.push({layer,start,count,id})
    start=b.indices.length
  }
  if(options.terrain!==false){
    terrain(b,w,x,z,x+width,z+depth,w.meta.step)
    end('terrain')
  }
  if(options.roads!==false){
    for(const patch of t.paving)if(patch.kind!==6)pavement(b,w,patch)
    end('road')
    if(options.curbs!==false){
      for(const patch of t.paving)if(patch.kind===6)pavement(b,w,patch)
      end('curb')
    }
  }
  if(options.buildings!==false){
    for(const building of t.buildings){
      house(b,building)
      if(building.front?.activity||building.kind===2){
        const f=frontage(w,building)
        if(f){
          const y=w.terrain.y(f.x,f.z)
          const plan=shopPlan(building,f.width,profile(building).min-y)
          if(plan){
            // One solid casing up to the lintel. Keep overhead canopies and
            // recessed merchandise out of the pedestrian collision volume.
            const d=plan.reveal+.073,h=y+plan.top-building.base
            b.box(f.x+d*.5*f.dz,building.base+h*.5,f.z-d*.5*f.dx,plan.width,h,d,0,Mat.Plain,f.dx,f.dz)
          }
        }
      }
      end('building',building.uid)
    }
  }
  // Preserve portals, stepped platforms and piers. Falling water, light fittings
  // and leaves have no solid volume. Keep the stone under the water collidable.
  if(options.landmarks??options.buildings!==false)for(const site of sites(w).models){
    if(site.x<x||site.x>=x+width||site.z<z||site.z>=z+depth)continue
    if(site.key==='feira'&&options.fair===false)continue
    const table=new Map<number,number>()
    for(let i=0;i<site.indices.length;i+=3){
      const mat=site.surface[4*site.indices[i]+3]
      if(mat===Mat.Leaves||mat===Mat.Shoot||mat===Mat.Palm||mat===Mat.Lamp||mat===Mat.Gravel||mat===Mat.Flag||mat===Mat.Petal||
         mat===Mat.Sign||mat===Mat.LitSign||mat===Mat.Fountain)continue
      for(let j=i;j<i+3;j++){
        const k=site.indices[j]
        let v=table.get(k)
        if(v===undefined){
          const p=k*3
          v=b.point(site.positions[p],site.positions[p+1],site.positions[p+2],0,mat)
          table.set(k,v)
        }
        b.indices.push(v)
      }
    }
    end('landmark',site.key)
  }
  if(options.cars){
    for(const c of parking(w).index.near(x+width*.5,z+depth*.5,Math.max(width,depth)*.5)){
      if(c.x<x||c.x>=x+width||c.z<z||c.z>=z+depth)continue
      vehicleHull(b,c)
      end('car',parkingId(c))
    }
  }
  if(options.posts){
    for(const p of streetLighting(w).supports.near(x+width*.5,z+depth*.5,Math.max(width,depth)*.5)){
      if(p.x<x||p.x>=x+width||p.z<z||p.z>=z+depth)continue
      const h=w.terrain.y(p.x,p.z)
      b.rod([p.x,h-.17,p.z],[p.x,h+p.height,p.z],p.radius,0,8,p.power?.098:.064,Mat.Plain,true)
    }
    end('post')
  }
  if(options.trunks){
    const {access}=sites(w)
    for(const i of t.canopy){
      const a=w.tree(i)
      const y=Math.max(w.terrain.y(a.x,a.z),i<0?access.height(a.x,a.z):-Infinity)
      const radius=trunkRadius(a)
      b.rod([a.x,y-.32,a.z],[a.x,y+a.height*.42,a.z],radius,0,8,radius*.78,Mat.Bark,true)
    }
    end('trunk')
  }
  if(options.water)for(const lake of w.lakes){
    const e=extent(lake.xy)
    const a=.5*(e.minX+e.maxX),d=.5*(e.minZ+e.maxZ)
    if(a>=x&&a<x+width&&d>=z&&d<z+depth){
      water(b,lake)
      end('water',lake.id)
    }
  }
  const offset=options.relative?{x:x+width/2,z:z+depth/2}:{x:0,z:0}
  if(options.relative)for(let i=0;i<b.positions.length;i+=3){
    b.positions[i]-=offset.x
    b.positions[i+2]-=offset.z
  }
  const positions=new Float32Array(b.positions)
  const indices=new Uint32Array(b.indices.length)
  let n=0
  for(const range of ranges){
    const first=n
    for(let i=range.start;i<range.start+range.count;i+=3){
      const a=b.indices[i],c=b.indices[i+1],d=b.indices[i+2]
      const x1=positions[3*c]-positions[3*a],z1=positions[3*c+2]-positions[3*a+2],y1=positions[3*c+1]-positions[3*a+1]
      const x2=positions[3*d]-positions[3*a],z2=positions[3*d+2]-positions[3*a+2],y2=positions[3*d+1]-positions[3*a+1]
      const nx=y1*z2-y2*z1,ny=z1*x2-z2*x1,nz=x1*y2-x2*y1
      if(nx*nx+ny*ny+nz*nz<1.e-16)continue
      const m=b.surface[4*a+3]
      const flip=ny<0&&(range.layer==='terrain'||range.layer==='water'||range.layer==='road'||
        (range.layer==='building'&&(m===Mat.Metal||m===Mat.Ceramic||m===Mat.Slab)))
      indices[n++]=a;indices[n++]=flip?d:c;indices[n++]=flip?c:d
    }
    range.start=first;range.count=n-first
  }
  return {x,z,width,depth,offset,positions,indices:indices.subarray(0,n),ranges}
}

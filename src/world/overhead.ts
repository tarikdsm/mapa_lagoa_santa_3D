import { Mat, type Packed } from '../render/batch.ts'
import type { Landmark } from '../render/sites/index.ts'
import { rad, Spatial, type Bounds } from './geo.ts'

type Layer='solid'|'pool'|'glass'
export type SiteHit={
  key:string; name:string; layer:Layer; triangle:number; material:number
  elevation:number; degrees:number; normal:{x:number;y:number;z:number}
}
type Part={batch:Packed;layer:Layer;index?:Spatial<number>}
type Entry=Bounds & {key:string;name:string;parts:Part[]}

// One shared, lazy index for each landmark. The bounding boxes are computed
// from the mesh, since eaves, piers and overhangs can be outside cadastral rings.
const catalogue=new WeakMap<Landmark[],Spatial<Entry>>()
export function landmarkIndex(models:Landmark[]){
  const hit=catalogue.get(models)
  if(hit)return hit
  const list=new Spatial<Entry>(64)
  for(const model of models){
    const parts:Part[]=[{batch:model,layer:'solid'},{batch:model.pool,layer:'pool'},{batch:model.glass,layer:'glass'}]
    let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
    for(const {batch:{positions:p}} of parts){
      for(let i=0;i<p.length;i+=3){
        minX=Math.min(minX,p[i]);maxX=Math.max(maxX,p[i])
        minZ=Math.min(minZ,p[i+2]);maxZ=Math.max(maxZ,p[i+2])
      }
    }
    const entry={key:model.key,name:model.label,parts,minX,maxX,minZ,maxZ}
    list.add(entry,entry)
  }
  catalogue.set(models,list)
  return list
}

// A primitive index is much smaller than a second copy of every mesh.
// Cover every intersected bin, even for a centimetre-wide sliver at an edge.
function bins({positions:p,indices:t,surface:m}:Packed){
  const out=new Spatial<number>(2)
  for(let i=0;i<t.length;i+=3){
    const mat=m[t[i]*4+3]
    if(mat===Mat.Shoot||mat===Mat.Leaves||mat===Mat.Palm||mat===Mat.Fountain||mat===Mat.Net||mat===Mat.Gravel||mat===Mat.Flag||mat===Mat.Petal)continue
    const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3
    const det=(p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2])
    if(Math.abs(det)<1e-10)continue
    out.add(i,{minX:Math.min(p[a],p[b],p[c]),minZ:Math.min(p[a+2],p[b+2],p[c+2]),
      maxX:Math.max(p[a],p[b],p[c]),maxZ:Math.max(p[a+2],p[b+2],p[c+2])},.000001)
  }
  return out
}

/** Cast down from a local elevation, using the same triangle indices as the
 * exported meshes. Unlike walking decks this also hits roofs and furniture.
 * The upward normal is independent of the winding of a two-sided sheet. */
export function below(models:Spatial<Entry>,x:number,z:number,ceiling=Infinity,fair=true):SiteHit|undefined{
  let top=-Infinity,best:SiteHit|undefined
  for(const e of models.near(x,z)){
    if(!fair&&e.key==='feira')continue
    if(x<e.minX||x>e.maxX||z<e.minZ||z>e.maxZ)continue
    for(const part of e.parts){
      const {batch,layer}=part
      const {positions:p,indices:t}=batch
      const cells=part.index??=bins(batch)
      for(const i of cells.near(x,z)){
        const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3
        const dx=x-p[a],dz=z-p[a+2]
        const ux=p[b]-p[a],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vz=p[c+2]-p[a+2]
        const inv=1/(ux*vz-uz*vx)
        const u=(dx*vz-dz*vx)*inv,v=(dz*ux-dx*uz)*inv
        if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue
        const uy=p[b+1]-p[a+1],vy=p[c+1]-p[a+1]
        const y=p[a+1]+u*uy+v*vy
        if(y>ceiling||y<=top)continue
        const nx=(uz*vy-uy*vz)*inv,nz=(uy*vx-ux*vy)*inv
        const ny=1/Math.hypot(nx,1,nz)
        top=y
        best={key:e.key,name:e.name,layer,triangle:i/3,material:batch.surface[t[i]*4+3],
          elevation:y,degrees:Math.acos(ny)/rad,normal:{x:nx*ny,y:ny,z:nz*ny}}
      }
    }
  }
  return best
}

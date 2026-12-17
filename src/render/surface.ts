import { ShapeUtils, Vector2 } from 'three'
import { Batch, Mat } from './batch.ts'
import { type Paving, type World, type Lake, type Zone, pavingLifts } from '../world/data.ts'
import { clamp, type Ring } from '../world/geo.ts'

export function triangles(p:Ring, holes:Ring[]=[]) {
  if(p.length===6 && !holes.length) return [[0,1,2]]
  if(p.length===8 && !holes.length) {
    const cross=(a:number,b:number,c:number)=>(p[b]-p[a])*(p[c+1]-p[a+1])-(p[b+1]-p[a+1])*(p[c]-p[a])
    if(cross(0,2,4)*cross(0,4,6)>0) return [[0,1,2],[0,2,3]]
    return [[0,1,3],[1,2,3]]
  }
  const vectors=(r:Ring)=>{
    const v:Vector2[]=[]
    for(let i=0;i<r.length;i+=2) v.push(new Vector2(r[i],r[i+1]))
    return v
  }
  return ShapeUtils.triangulateShape(vectors(p),holes.map(vectors))
}

export function terrain(b:Batch,w:World,x0:number,z0:number,x1:number,z1:number,step:number){
  const cols=1+(x1-x0)/step, rows=1+(z1-z0)/step
  const { terrain:g,meta:{width,depth} }=w
  const start=b.count
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const x=x0+i*step,z=z0+j*step
    const id=b.point(x,g.y(x,z),z,0xffffff,Mat.Ground,x/width+.5,.5-z/depth)
    if(i && j) b.indices.push(id-cols-1,id-1,id,id-cols-1,id,id-cols)
  }
  if(step===w.meta.step) return
  // Vertical skirts stop distant lower-resolution cells revealing the sky at LOD transitions.
  const skirt=(a:number,n:number,dir:number)=>{
    let idx=0,down=0
    for(let k=0;k<n;k++){
      const t=a+dir*k,u=3*t,v=2*t
      const q=b.point(b.positions[u],b.positions[u+1]-12,b.positions[u+2],0xffffff,Mat.Ground,b.uv[v],b.uv[v+1])
      if(k) b.indices.push(idx,t,q,idx,q,down)
      idx=t; down=q
    }
  }
  skirt(start,cols,1); skirt(start+(rows-1)*cols,cols,1)
  skirt(start,rows,cols); skirt(start+cols-1,rows,cols)
}

export function mountains(b:Batch,w:World) {
  const halfX=w.meta.width/2,halfZ=w.meta.depth/2,limit=w.meta.horizon
  function patch(side:number,sign:number) {
    const hw=side===0?halfX:halfZ, hd=side===0?halfZ:halfX
    const coord:number[]=[]
    for(let x=-hw;x<=hw;x+=w.meta.step) coord.push(x)
    if(side===0){
      for(let d=50;d<limit-hw;d+=50) {coord.unshift(-hw-d);coord.push(hw+d)}
      coord.unshift(-limit);coord.push(limit)
    }
    const n=coord.length
    for(let j=0;j<=Math.ceil((limit-hd)/50);j++){
      const v=Math.min(limit,hd+j*50)*sign
      for(let i=0;i<n;i++){
        const x=side?v:coord[i], z=side?coord[i]:v
        const dx=Math.max(0,Math.abs(x)-halfX),dz=Math.max(0,Math.abs(z)-halfZ)
        const dist=Math.hypot(dx,dz)
        const t=clamp(dist/135,0,1)
        const y=w.terrain.y(x,z)*(1-t)+w.horizon.y(x,z)*t
        const id=b.point(x,y,z,0xffffff,Mat.Horizon,x/(limit*2)+.5,.5-z/(limit*2))
        if(i&&j)b.indices.push(id-n-1,id-1,id,id-n-1,id,id-n)
      }
    }
  }
  for(const s of [-1,1]) {patch(0,s);patch(1,s)}
}

const materials = [Mat.Asphalt,Mat.Paver,Mat.Earth,Mat.Paver,Mat.Cycle,Mat.Runway,Mat.Plaster]
const pigments = [0x585758,0xb7afa3,0xa77150,0xb9ae98,0xa94b39,0x53545a,0xbcbab0]
export function pavement(b:Batch,w:World,chunk:Paving) {
  const {x,z,coords,indices,kind}=chunk
  const color=pigments[kind],mat=materials[kind]
  const base=b.count,wall=kind===6
  for(let i=0;i<coords.length;i+=2){
    const px=x+coords[i]/100,pz=z+coords[i+1]/100,y=w.terrain.y(px,pz)
    b.point(px,y+pavingLifts[kind],pz,color,mat,px,pz)
    if(wall)b.point(px,y+.001,pz,0x898577,mat,px,pz)
  }
  if(wall) {
    for(let i=0;i<indices.length;i+=2){
      const a=base+indices[i]*2,d=base+indices[i+1]*2
      b.indices.push(a,d,d+1,a,d+1,a+1)
    }
  } else for(const i of indices)b.indices.push(base+i)
}

export function water(b:Batch,lake:Lake){
  const first=b.count
  for(const ring of [lake.xy,...lake.holes]) {
    for(let i=0;i<ring.length;i+=2)b.point(ring[i],lake.level,ring[i+1],0x427c75,0,ring[i],ring[i+1])
  }
  for(const [a,d,e] of triangles(lake.xy,lake.holes)) b.indices.push(first+a,first+d,first+e)
}

export function leisure(b:Batch,w:World,z:Zone) {
  if(z.kind!=='pitch' && z.kind!=='swimming_pool') return
  const first=b.count, pool=z.kind==='swimming_pool'
  for(let i=0;i<z.xy.length;i+=2){
    const x=z.xy[i],v=z.xy[i+1]
    b.point(x,w.terrain.y(x,v)+.13,v,pool?0x5399ac:0x668e43,pool?Mat.Plain:Mat.Grass,x,v)
  }
  for(const [a,d,e] of triangles(z.xy))b.indices.push(first+a,first+d,first+e)
}

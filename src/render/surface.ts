import { triangles } from '../world/shell.ts'
import { Batch, Mat } from './batch.ts'
import { type Paving, type World, type Lake, type Zone, pavingLifts } from '../world/data.ts'
import { clamp, closest, contains, type Ring } from '../world/geo.ts'
import uphill from '../world/topo-plan.json' with {type:'json'}

export { triangles }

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

/** Match the inner terrain at every boundary sample. Beyond the 135 m
 * transition use the actual 50 m grid, including its origin, on both axes.
 * North/south strips also cover the corners, sharing the exact side seams. */
export function mountains(b:Batch,w:World) {
  const halfX=w.meta.width/2,halfZ=w.meta.depth/2,limit=w.meta.horizon
  const stride=w.horizon.step
  function outside(half:number){
    const a=[half,half+50,half+100,half+150]
    for(let x=stride*Math.ceil((half+166)/stride);x<limit;x+=stride)a.push(x)
    a.push(limit)
    return a
  }
  function inside(half:number,coarse:boolean){
    const r=coarse?stride:w.meta.step
    const line=[-half]
    for(let i=1-Math.ceil(half/r);i*r<half;i++)line.push(i*r)
    line.push(half)
    return line
  }
  for(const side of [0,1]){
    const hw=side===0?halfX:halfZ,hd=side===0?halfZ:halfX
    const outer=side===0?outside(hw).slice(1):[]
    const edge=outer.map(x=>-x).reverse()
    const rows=outside(hd)
    const bands=[false,true].map(coarse=>[...edge,...inside(hw,coarse),...outer])
    for(const sign of [-1,1]){
      let prev:number[]|undefined,start=0
      for(const d of rows){
        const row=bands[d-hd>=150?1:0],id=b.count,v=d*sign
        for(const u of row){
          const x=side?v:u,z=side?u:v
          const dist=Math.hypot(Math.max(0,Math.abs(x)-halfX),Math.max(0,Math.abs(z)-halfZ))
          const t=clamp(dist/135,0,1)
          const y=w.terrain.y(x,z)*(1-t)+w.horizon.y(x,z)*t
          b.point(x,y,z,0xffffff,Mat.Horizon,x/(limit*2)+.5,.5-z/(limit*2))
        }
        if(prev){
          let i=0,j=0
          // Stitch unequally spaced rows without skirts, T junctions or holes.
          while(i+1<prev.length||j+1<row.length){
            if(j+1<row.length&&(i+1===prev.length||row[j]+row[j+1]<=prev[i]+prev[i+1])){
              b.indices.push(start+i,id+j,id+j+1);j++
            }else{
              b.indices.push(start+i,id+j,start+i+1);i++
            }
          }
        }
        prev=row;start=id
      }
    }
  }
}

const materials = [Mat.Asphalt,Mat.Paver,Mat.Earth,Mat.Paver,Mat.Cycle,Mat.Runway,Mat.Plaster]
const pigments = [0x585758,0xb7afa3,0xa77150,0xb9ae98,0xa94b39,0x53545a,0xbcbab0]
const singleTrack=uphill.flat()
// Signed cross-track distance and half-width, interpolated over the very
// same cut triangles. GLB exports keep ordinary planar UVs for baked clay.
function crossTrack(w:World,x:number,z:number){
  let lateral=0,radius=0,best=Infinity
  const consider=(p:Ring,r:number)=>{
    const k=closest(x,z,p)
    if(k.distance>=best||k.distance>r+1)return
    lateral=k.dx*(z-k.z)-k.dz*(x-k.x)
    radius=r;best=k.distance
  }
  for(const r of w.streets.near(x,z))if(r.kind===4)consider(r.xy,r.width/2)
  if(x>4016&&x<4227&&z>-676&&z< -196)consider(singleTrack,.91)
  return {lateral,radius}
}
export function pavement(b:Batch,w:World,chunk:Paving,tracks=false) {
  const {x,z,coords,indices,kind}=chunk
  const track=kind===3&&x+256>=-2450&&x<=-2019&&z+256>=320&&z<=950
  const color=track?0xd0b396:pigments[kind],mat=track?Mat.Slab:materials[kind]
  const base=b.count,wall=kind===6
  for(let i=0;i<coords.length;i+=2){
    const px=x+coords[i]/100,pz=z+coords[i+1]/100,y=w.terrain.y(px,pz)
    if(tracks&&kind===2){
      const {lateral,radius}=crossTrack(w,px,pz)
      b.point(px,y+pavingLifts[kind],pz,color,Mat.Track,lateral,radius)
    }else if(kind===1&&(px+963)**2+(pz+1603)**2<28.76**2){
      b.point(px,y+pavingLifts[kind],pz,0xd4c7af,Mat.Slab,px,pz)
    }else b.point(px,y+pavingLifts[kind],pz,color,mat,px,pz)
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
  // Individual playing surfaces replace these generalised outlines.
  if(z.kind==='pitch'&&(contains(-767.16,-1664.38,z.xy)||contains(119,-580,z.xy)
    ||contains(740.146,-186.495,z.xy)))return
  const first=b.count, pool=z.kind==='swimming_pool'
  for(let i=0;i<z.xy.length;i+=2){
    const x=z.xy[i],v=z.xy[i+1]
    b.point(x,w.terrain.y(x,v)+.13,v,pool?0x5399ac:0x668e43,pool?Mat.Plain:Mat.Grass,x,v)
  }
  for(const [a,d,e] of triangles(z.xy))b.indices.push(first+a,first+d,first+e)
}

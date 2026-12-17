import { ShapeUtils, Vector2 } from 'three'
import type { Building } from './data.ts'
import type { Ring } from './geo.ts'
import { profile, type Face } from './roofs.ts'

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

type P=[number,number]

function clip(a:P[],f:Face,g:Face){
  // Keep the half-plane where f is below g, adding the exact ridge intersection.
  const out:P[]=[]
  const gap=(p:P)=>(g.nx-f.nx)*p[0]+(g.nz-f.nz)*p[1]+g.d-f.d
  let q=a[a.length-1],v=gap(q)
  for(const p of a){
    const u=gap(p)
    if((u<0)!==(v<0)){
      const t=v/(v-u)
      out.push([q[0]+(p[0]-q[0])*t,q[1]+(p[1]-q[1])*t])
    }
    if(u>=0)out.push(p)
    q=p;v=u
  }
  return out
}

// Vertex x and z are relative to the building centre. Vertical coordinates
// use the common city datum. Both runtime and measurements consume this mesh.
export function roofMesh(b:Building,add:(x:number,z:number,y:number)=>number,indices:number[]){
  const {planes}=profile(b)
  const p=b.holes.length?b.xy.concat(...b.holes):b.xy
  const faces=triangles(b.xy,b.holes)
  if(planes.length===1){
    const base=add(p[0]-b.x,p[1]-b.z,planes[0].d)
    for(let i=2;i<p.length;i+=2) add(p[i]-b.x,p[i+1]-b.z,planes[0].d)
    for(const [i,j,k] of faces) indices.push(base+i,base+k,base+j)
    return
  }
  // Clip each triangle, rather than the convex hull, so notches and courtyards survive.
  for(const face of faces){
    const tri=face.map((v):P=>[p[2*v]-b.x,p[2*v+1]-b.z])
    for(const f of planes){
      let poly=tri
      for(const g of planes) if(f!==g && poly.length>=3) poly=clip(poly,f,g)
      if(poly.length<3) continue
      let first=0
      for(let i=0;i<poly.length;i++){
        const [x,z]=poly[i],index=add(x,z,f.nx*x+f.nz*z+f.d)
        if(i===0)first=index
      }
      for(let j=2;j<poly.length;j++){
        const a=poly[0],v=poly[j-1],u=poly[j]
        const signed=(v[0]-a[0])*(u[1]-a[1])-(u[0]-a[0])*(v[1]-a[1])
        if(Math.abs(signed)>.00001) {
          if(signed>0)indices.push(first,first+j,first+j-1)
          else indices.push(first,first+j-1,first+j)
        }
      }
    }
  }
}

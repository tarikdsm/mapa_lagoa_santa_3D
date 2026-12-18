import type { BufferGeometry, Mesh, PerspectiveCamera, Vector3 } from 'three'
import { Mat } from './batch.ts'

/** Opaque triangle sets only. Keep long/thin features such as posts and
 * diagonals. Every tier is a prefix of one GPU index buffer. CPU surveying,
 * colliders, the glTF and the vertex normals use the full original mesh. */
const sizes=[.64,.32,.16,.08,.04]
export function detailRanges(geometry:BufferGeometry){
  const p=geometry.attributes.position.array,index=geometry.index!
  const ids=index.array,count=ids.length/3,surface=geometry.attributes.surface?.array
  const tier=new Uint8Array(count)
  const offsets=new Uint32Array(sizes.length+1)
  const scale=sizes.map(s=>s*s)
  for(let i=0;i<count;i++){
    const a=3*ids[i*3],b=3*ids[i*3+1],c=3*ids[i*3+2]
    const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2]
    const x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2]
    const max=Math.max(u*u+v*v+w*w,x*x+y*y+z*z,(u-x)**2+(v-y)**2+(w-z)**2)
    const area2=(v*z-w*y)**2+(w*x-u*z)**2+(u*y-v*x)**2
    let k=0
    // The small faces of a continuous sheet have to stay together at distance.
    if(surface?.[ids[i*3]*4+3]!==Mat.Flag)while(k<sizes.length&&max<16*scale[k]&&area2<scale[k]*scale[k])k++
    tier[i]=k
    offsets[k]+=3
  }
  let next=0
  for(let j=0;j<offsets.length;j++){
    const n=offsets[j];offsets[j]=next;next+=n
  }
  // Copy once, then write back into the WebGL array. Stable within a tier.
  const copy=ids.slice()
  for(let i=0;i<count;i++){
    const k=tier[i],j=offsets[k]
    ids[j]=copy[3*i];ids[j+1]=copy[3*i+1];ids[j+2]=copy[3*i+2]
    offsets[k]+=3
  }
  index.needsUpdate=true
  return offsets
}

export class SiteVisibility {
  private entries:{mesh:Mesh;ends:Uint32Array}[]=[]
  add(mesh:Mesh){
    if((mesh.geometry.index?.count??0)<4500)return
    this.entries.push({mesh,ends:detailRanges(mesh.geometry)})
  }
  select(eye:Vector3,pixelsPerRadian:number){
    for(const {mesh,ends} of this.entries){
      if(!mesh.visible)continue
      const bounds=mesh.geometry.boundingSphere!
      const distance=Math.max(0,eye.distanceTo(bounds.center)-bounds.radius)
      const limit=distance<90?0:.39*distance/pixelsPerRadian
      let i=0
      while(i<sizes.length&&sizes[i]>limit)i++
      mesh.geometry.setDrawRange(0,ends[i])
    }
  }
  prepare(camera:PerspectiveCamera,height:number){
    // The vertical projection scale already includes optical zoom.
    this.select(camera.position,Math.max(350,height*.5*camera.projectionMatrix.elements[5]))
  }
  clear(){this.entries.length=0}
}

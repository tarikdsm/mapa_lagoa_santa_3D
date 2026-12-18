import { BufferAttribute, BufferGeometry, Vector3 } from 'three'

// One material per batch. UV metres are independent of world orientation.
export const Mat = {
  Plain:0, Ground:1, Horizon:2, Wall:3, Tower:4, Shop:5, Ceramic:6, Slab:7, Metal:8,
  Asphalt:9, Paver:10, Earth:11, Cycle:12, Stripe:13, Glass:14, Lamp:15,
  Plaster:16, Brick:17, Sign:18, Wood:19, Bark:20, Palm:21, Grate:22, Garage:23, WaterTank:24,
  Grass:25, WallBack:26, WallBase:27, Net:28, Leaves:29, ShopGlass:30, LitSign:31,
  Runway:32, Blacktop:33, Solar:34, Blind:35, Mosaic:36, Fountain:37, Canvas:38, Stone:39, Bronze:40,
  Painting:41, Stained:42, Marble:43, Lining:44, Enamel:45, Airskin:46, Gallery:47,
  Crystal:48, Exhibit:49, Shoot:50, Pool:51, LagoonTile:52, MirrorGlass:53, Track:54, Gravel:55,
  Flag:56, Petal:57, Display:58, Aluminium:59, AutoPaint:60, AutoGlass:61, Tire:62, Neon:63, Linen:64,
  Packet:65, Cladding:66, FloorTile:67, Veneer:68, Striped:69
} as const
export type V = [number,number,number]

export function tint(c:number,f:number){
  return (Math.min(255,(c>>16)*f)<<16)|(Math.min(255,((c>>8)&255)*f)<<8)|Math.min(255,(c&255)*f)
}

export class Batch {
  positions:number[]=[]
  uv:number[]=[]
  surface:number[]=[]
  indices:number[]=[]
  get count(){ return this.positions.length/3 }
  point(x:number,y:number,z:number,c:number,m=0,u=0,v=0) {
    const index=this.count
    this.positions.push(x,y,z)
    this.uv.push(u,v)
    this.surface.push((c>>16)&255,(c>>8)&255,c&255,m)
    return index
  }
  triangle(a:V,b:V,d:V,c:number,m=0,tex?:number[]){
    const id=this.count
    let j=0
    for (const p of [a,b,d]){
      this.point(...p,c,m,tex?tex[j]:p[0],tex?tex[j+1]:p[2])
      j+=2
    }
    this.indices.push(id,id+1,id+2)
  }
  quad(a:V,b:V,d:V,e:V,c:number,m=0,u=1,v=1,s=0,t=0){
    const id=this.count
    this.point(...a,c,m,s,t)
    this.point(...b,c,m,s+u,t)
    this.point(...d,c,m,s+u,t+v)
    this.point(...e,c,m,s,t+v)
    this.indices.push(id,id+1,id+2,id,id+2,id+3)
  }
  /** Oriented box with local X tangent (dx,dz). Top, bottom and all four sides. */
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:number,m=0,dx=1,dz=0,bottom=true){
    const a=dx*w*.5,b=dz*w*.5,rx=-dz*d*.5,rz=dx*d*.5,y0=y-h*.5,y1=y+h*.5
    const p:V=[x-a-rx,y0,z-b-rz],q:V=[x+a-rx,y0,z+b-rz],r:V=[x+a+rx,y0,z+b+rz],s:V=[x-a+rx,y0,z-b+rz]
    const P:V=[p[0],y1,p[2]],Q:V=[q[0],y1,q[2]],R:V=[r[0],y1,r[2]],S:V=[s[0],y1,s[2]]
    this.quad(q,p,P,Q,c,m,w,h)
    this.quad(r,q,Q,R,c,m,d,h)
    this.quad(s,r,R,S,c,m,w,h)
    this.quad(p,s,S,P,c,m,d,h)
    this.quad(P,S,R,Q,c,m,d,w)
    if(bottom) this.quad(p,q,r,s,c,m,w,d)
  }
  /** Tapered pole between arbitrary metre coordinates, also used for curbside equipment. */
  rod(a:V,b:V,r:number,c:number,n=6,r2=r,m=0,cap=false){
    const axis=new Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const h=axis.length()
    if(h<.0001) return
    axis.multiplyScalar(1/h)
    const i=new Vector3().crossVectors(axis,Math.abs(axis.y)>.95?new Vector3(1,0,0):new Vector3(0,1,0)).normalize()
    const k=new Vector3().crossVectors(axis,i)
    const start=this.count
    for(let j=0;j<=n;j++){
      const t=j*Math.PI*2/n,cos=Math.cos(t),sin=Math.sin(t)
      const x=i.x*cos+k.x*sin,y=i.y*cos+k.y*sin,z=i.z*cos+k.z*sin
      const id=this.count
      this.point(a[0]+r*x,a[1]+r*y,a[2]+r*z,c,m,j/n,h*.0)
      this.point(b[0]+r2*x,b[1]+r2*y,b[2]+r2*z,c,m,j/n,h)
      if(j) this.indices.push(id-2,id,id+1,id-2,id+1,id-1)
      if(cap && j>1 && j<n) this.indices.push(start+1,id-1,id+1,start,id,id-2)
    }
  }
  finish(){return geometry(this)}
}

/** Static survey data. Keep the author's double precision coordinates for
 * ray tests and glTF export, share packed UVs and colours with WebGL. */
export class Packed {
  readonly positions:Float64Array
  readonly uv:Float32Array
  readonly surface:Uint8Array
  readonly indices:Uint16Array|Uint32Array
  readonly count:number
  constructor(b:Batch){
    this.count=b.count
    this.positions=new Float64Array(b.positions)
    this.uv=new Float32Array(b.uv)
    this.surface=new Uint8Array(b.surface)
    this.indices=b.count>65534?new Uint32Array(b.indices):new Uint16Array(b.indices)
  }
  finish(){return geometry(this)}
}
export type MeshData=Batch|Packed

function geometry(data:MeshData){
  if(!data.indices.length)return null
  const geo=new BufferGeometry()
  const uv=data.uv instanceof Float32Array?data.uv:new Float32Array(data.uv)
  const surface=data.surface instanceof Uint8Array?data.surface:new Uint8Array(data.surface)
  const index=data.count>65534?new Uint32Array(data.indices):new Uint16Array(data.indices)
  geo.setAttribute('position',new BufferAttribute(new Float32Array(data.positions),3))
  geo.setAttribute('uv',new BufferAttribute(uv,2))
  geo.setAttribute('surface',new BufferAttribute(surface,4,false))
  geo.setIndex(new BufferAttribute(index,1))
  geo.computeVertexNormals()
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
  return geo
}

/** Local frame of a façade. Positive depth points out into the street. */
export class Frame {
  constructor(readonly b:Batch,readonly x:number,readonly y:number,readonly z:number,readonly dx:number,readonly dz:number){}
  at(s:number,t:number,out=0):V {
    return [this.x+s*this.dx+out*this.dz,this.y+t,this.z+s*this.dz-out*this.dx]
  }
  box(s:number,t:number,out:number,w:number,h:number,d:number,c:number,m=0,bottom=true){
    this.b.box(...this.at(s,t,out),w,h,d,c,m,this.dx,this.dz,bottom)
  }
  panel(s:number,t:number,out:number,w:number,h:number,c:number,m=0,u=w,v=h,du=0,dv=0){
    this.b.quad(this.at(s+w/2,t-h/2,out),this.at(s-w/2,t-h/2,out),
       this.at(s-w/2,t+h/2,out),this.at(s+w/2,t+h/2,out),c,m,u,v,du,dv)
  }
  upright(s:number,t:number,out:number,h:number,r:number,c:number,n=6,r2=r,m=0){
    this.b.rod(this.at(s,t,out),this.at(s,t+h,out),r,c,n,r2,m,true)
  }
}

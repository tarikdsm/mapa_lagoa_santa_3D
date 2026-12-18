import type { World } from '../../world/data.ts'
import { Spatial, clamp, contains, type Bounds } from '../../world/geo.ts'
import { Batch, Frame, Mat, type V } from '../batch.ts'

type Face = {a:V;b:V;c:V;inv:number}
type Barrier = {x:number;z:number;dx:number;dz:number;scale:number;width:number}
const determinant=(a:V,b:V,c:V)=>(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])
const bounds=(...p:V[]):Bounds=>({
  minX:Math.min(...p.map(q=>q[0])),maxX:Math.max(...p.map(q=>q[0])),
  minZ:Math.min(...p.map(q=>q[2])),maxZ:Math.max(...p.map(q=>q[2]))
})

/** Ground detail is shared by the walker and the renderer. Indexing only walkable
 * faces lets a route continue under a roof and across a bridge over a lake. */
export type Landing={level:string;name:string;at:V;yaw:number;radius?:number}
export class Access {
  readonly levels=new Map<string,Access>()
  readonly lifts:{from:Landing;to:Landing}[]=[]
  /** Stair thresholds run along the landing. The positive side in local
   * depth is the approach, the negative side belongs to the next storey. */
  private readonly stairs:{a:V;dx:number;dz:number;l2:number;from:string;to:string}[]=[]
  stair(a:V,b:V,from:string,to:string){
    const dx=b[0]-a[0],dz=b[2]-a[2],l2=dx*dx+dz*dz
    if(l2<.01||from===to)throw Error('Passagem entre pavimentos inválida')
    this.stairs.push({a,dx,dz,l2,from,to})
  }
  /** Only an actual crossing changes storey. A balcony or a room over the
   * same XZ stays independent. The caller also checks height and obstacles. */
  cross(x:number,z:number,u:number,v:number,level:string){
    for(const {a,dx,dz,l2,from,to} of this.stairs){
      if(level!==from&&level!==to)continue
      const p=(x-a[0])*dz-(z-a[2])*dx,q=(u-a[0])*dz-(v-a[2])*dx
      if(level===from?p< -1e-8||q>=0:p>1e-8||q<0)continue
      if(Math.abs(q-p)<1e-10)continue
      const k=p/(p-q)
      const s=(x-a[0]+(u-x)*k)*dx+(z-a[2]+(v-z)*k)*dz
      if(s>=0&&s<=l2)return level===from?to:from
    }
    return level
  }
  connect(a:Landing,b:Landing){
    this.lifts.push({from:a,to:b},{from:b,to:a})
  }
  on(level:string){return level?this.levels.get(level):this}
  lift(x:number,z:number,level:string){
    return this.lifts.find(({from:p})=>level===p.level&&Math.hypot(x-p.at[0],z-p.at[2])<(p.radius??2.15))?.to
  }
  // A terrain cell can contain thousands of small faces in a curved ramp.
  // Use finer bins only for floors, queried repeatedly to smooth each step.
  private readonly decks=new Spatial<Face>(2)
  private readonly fences=new Spatial<Barrier>(8)
  private readonly closed=new Spatial<number[]>(12)
  exclude(ring:V[]){
    this.closed.add(ring.flatMap(a=>[a[0],a[2]]),bounds(...ring))
  }
  triangle(a:V,b:V,c:V) {
    const det=determinant(a,b,c)
    if(Math.abs(det)>1e-8)this.decks.add({a,b,c,inv:1/det},bounds(a,b,c),.006)
  }
  /** Additional floor surfaces for this storey, without terrain or roads.
   * Each triangle faces up. Obstacles and head clearance are separate. */
  *floors():Generator<readonly [Readonly<V>,Readonly<V>,Readonly<V>]>{
    for(const {a,b,c,inv} of this.decks.unique())yield inv<0?[a,b,c]:[a,c,b]
  }
  fence(a:V,b:V,width=.06) {
    const dx=b[0]-a[0],dz=b[2]-a[2]
    this.fences.add({x:a[0],z:a[2],dx,dz,width,scale:1/Math.max(1e-9,dx*dx+dz*dz)},bounds(a,b),width+.5)
  }
  height(x:number,z:number) {
    let y=-Infinity
    for(const {a,b,c,inv} of this.decks.near(x,z)){
      const u=((x-a[0])*(c[2]-a[2])-(z-a[2])*(c[0]-a[0]))*inv
      const v=((b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0]))*inv
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)y=Math.max(y,a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]))
    }
    return y
  }
  blocked(x:number,z:number,r:number){
    for(const p of this.closed.near(x,z))if(contains(x,z,p))return true
    for(const b of this.fences.near(x,z,Math.max(0,r-.49))){
      const t=clamp(((x-b.x)*b.dx+(z-b.z)*b.dz)*b.scale,0,1)
      if((x-b.x-b.dx*t)**2+(z-b.z-b.dz*t)**2<(r+b.width)**2)return true
    }
    return false
  }
}

/** One culled mesh per landmark. Metres, right-handed, Y up. */
export class Site extends Batch {
  /** Position and horizontal direction of each stadium projector lens. */
  readonly spots:{point:V;dx:number;dz:number}[]=[]
  /** Non-structural panes draw after opaque faces and never occlude exhibits. */
  readonly glass=new Batch()
  /** Planar, non-solid water above the modelled floor of a swimming pool. */
  readonly pool=new Batch()
  /** Ground and each overlapping floor keep separate barriers and walking triangles. */
  private active?:Access
  get access(){return this.active??this.main}
  upstairs(level:string,draw:()=>void){
    if(!level||this.active||this.main.levels.has(level))throw Error('Andar inválido ou repetido '+level)
    const channel=this.active=new Access()
    this.main.levels.set(level,channel)
    try{draw()}finally{this.active=undefined}
  }
  constructor(readonly w:World,private readonly main:Access,readonly key:string,readonly label:string,
    readonly x:number,readonly z:number){ super() }
  /** Floors can come from either winding, including mirrored ramps. Keep the
   * authored diagonal and UVs but give each face a positive Y normal so a
   * one-sided mesh collider supports a player approaching from above. */
  private faceUp(k:number,a:V,b:V,c:V){
    if(determinant(a,b,c)>0){
      const i=this.indices[k+1]
      this.indices[k+1]=this.indices[k+2];this.indices[k+2]=i
    }
  }
  tread(a:V,b:V,c:V,color:number,mat:number,tex?:number[],walk=true){
    this.triangle(a,b,c,color,mat,tex)
    this.faceUp(this.indices.length-3,a,b,c)
    if(walk)this.access.triangle(a,b,c)
  }
  deck(a:V,b:V,c:V,d:V,color:number,mat:number=Mat.Paver,u?:number,v?:number,s=0,t=0){
    this.quad(a,b,c,d,color,mat,u??Math.hypot(a[0]-b[0],a[2]-b[2]),v??Math.hypot(a[0]-d[0],a[2]-d[2]),s,t)
    this.faceUp(this.indices.length-6,a,b,c);this.faceUp(this.indices.length-3,a,c,d)
    this.access.triangle(a,b,c);this.access.triangle(a,c,d)
  }
  slab(f:Frame,s:number,y:number,t:number,l:number,d:number,h:number,color:number,mat:number=Mat.Plaster){
    f.box(s,y-h*.5,t,l,h,d,color,mat)
    const a=f.at(s-l*.5,y,t-d*.5),b=f.at(s+l*.5,y,t-d*.5)
    const c=f.at(s+l*.5,y,t+d*.5),e=f.at(s-l*.5,y,t+d*.5)
    this.access.triangle(a,b,c);this.access.triangle(a,c,e)
  }
  /** Drape a rectangle over the irregular terrain, including its crossfall. */
  paving(f:Frame,s:number,t:number,l:number,d:number,lift:number,c:number,m:number=Mat.Paver,step=1.33){
    const cols=Math.ceil(l/step),rows=Math.ceil(d/step)
    const row:V[]=[]
    for(let j=0;j<=rows;j++){
      let prev:V|undefined
      for(let i=0;i<=cols;i++){
        const a=f.at(s+l*(i/cols-.5),0,t+d*(j/rows-.5))
        a[1]=this.w.terrain.y(a[0],a[2])+lift
        const last=row[i]
        const id=this.point(...a,c,m,s+i*l/cols,t+j*d/rows)
        if(j&&i){
          this.indices.push(id-cols-2,id-cols-1,id,id-cols-2,id,id-1)
          this.access.triangle(prev!,last,a);this.access.triangle(prev!,a,row[i-1])
        }
        row[i]=a;prev=last
      }
    }
  }
  post(a:V,r:number){this.access.fence(a,a,r)}
  /** Closed rectangular plan, with four straight edges and round-off only
   * from the radius of the visitor. Use for large pieces of furniture. */
  solid(f:Frame,s:number,t:number,w:number,d:number){
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>f.at(s+i*w/2,0,t+j*d/2))
    this.access.exclude(corners)
    for(let i=0;i<4;i++)this.access.fence(corners[i],corners[(i+1)%4],.006)
  }
  wall(f:Frame,s:number,t:number,width:number,thickness:number){
    this.access.fence(f.at(s-width*.5,0,t),f.at(s+width*.5,0,t),thickness*.5)
  }
}
/** Position a local frame on the terrain. The normal along depth is (dz,−dx). */
export function atGround(f:Frame,w:World,s:number,t:number,lift=0){
  const [x,,z]=f.at(s,0,t)
  return new Frame(f.b,x,w.terrain.y(x,z)+lift,z,f.dx,f.dz)
}
export const tau=2*Math.PI

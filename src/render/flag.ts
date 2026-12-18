import type { BufferAttribute, BufferGeometry } from 'three'
import { type Batch, Mat, type V } from './batch.ts'
import { clothRect } from './flag-art.ts'
import { signHeight } from './lettering.ts'

const columns=42,rows=30,stride=columns+1,side=stride*(rows+1)
const width=7.70,height=5.40,step=width/columns,wind=-.415

/** Integrate unit tangents instead of displacing vertices sideways, so a
 * gust gathers the cloth without lengthening any of its horizontal threads.
 * The halyard is fixed. The travelling waves lag at the lower free corner. */
function weave(p:Float32Array|Float64Array,start:number,hoist:V,time:number,storm:number){
  const phase=time*(3.38+storm*1.9),gust=Math.sin(.765*time)+.28*Math.cos(1.464*time)
  const heading=wind+.105*gust
  let k=start
  for(let j=0;j<=rows;j++){
    const v=j/rows
    let x=hoist[0],y=hoist[1]-height*v,z=hoist[2]
    for(let i=0;i<=columns;i++){
      if(i){
        const u=(i-.5)/columns,s=width*u,wave=2.153*s-phase+.49*v+.14*gust
        const ripple=4.59*s-2.46*phase+.77*v-.52*Math.sin(2.4*v+s)
        const yaw=heading+(.22+.31*u+.062*gust)*Math.sin(wave)+(.062+.148*u)*Math.sin(ripple)
        const pitch=-(.17+.04*gust-.09*storm)*(1-u)+.12*u*Math.sin(.72*wave-v)+.065*u*Math.cos(ripple)
        x+=step*Math.cos(yaw)*Math.cos(pitch)
        y+=step*Math.sin(pitch)
        z+=step*Math.sin(yaw)*Math.cos(pitch)
      }
      p[k++]=x;p[k++]=y;p[k++]=z
    }
  }
  p.copyWithin(k,start,k)
}

/** The reverse has its own winding and UVs so the motto reads correctly.
 * Keep the two grids adjacent in the same vertex buffer as the square. */
export function flag(b:Batch,hoist:V){
  const p=new Float64Array(6*side),rect=clothRect
  weave(p,0,hoist,0,0)
  for(let back=0;back<2;back++)for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const k=3*(back*side+stride*j+i)
    const u=(rect.left+rect.width*(back?1-i/columns:i/columns))/2048
    const v=1-(rect.top+rect.height*j/rows)/signHeight
    const d=b.point(p[k],p[k+1],p[k+2],0xffffff,Mat.Flag,u,v)
    if(!i||!j)continue
    const a=d-stride-1,c=d-1,r=d-stride
    if(back)b.indices.push(a,r,c,r,d,c)
    else b.indices.push(a,c,r,r,c,d)
  }
}

export function rigFlag(geometry:BufferGeometry){
  const surface=geometry.attributes.surface.array
  const first=surface.findIndex((c,i)=>i%4===3&&c===Mat.Flag)>>2
  if(first<0)throw Error('Bandeira sem malha de tecido')
  const position=geometry.attributes.position as BufferAttribute
  const normal=geometry.attributes.normal as BufferAttribute
  const offset=3*first,p=position.array as Float32Array,n=normal.array
  const anchor:V=[p[offset],p[offset+1],p[offset+2]]
  return (time:number,storm:number)=>{
    weave(p,offset,anchor,time,storm)
    for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
      const k=offset+3*(j*stride+i),back=k+3*side
      const left=i?k-3:k,right=i<columns?k+3:k,top=j?k-3*stride:k,foot=j<rows?k+3*stride:k
      const a=p[foot]-p[top],b=p[foot+1]-p[top+1],c=p[foot+2]-p[top+2]
      const d=p[right]-p[left],e=p[right+1]-p[left+1],f=p[right+2]-p[left+2]
      const x=b*f-c*e,y=c*d-a*f,z=a*e-b*d,h=1/Math.hypot(x,y,z)
      n[k]=x*h;n[k+1]=y*h;n[k+2]=z*h
      n[back]=-n[k];n[back+1]=-n[k+1];n[back+2]=-n[k+2]
    }
    for(const attr of [position,normal]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(offset,6*side)
      attr.needsUpdate=true
    }
  }
}

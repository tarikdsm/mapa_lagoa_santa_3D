import type { Paving } from './data.ts'

type Cell={patches:Paving[];bins?:{offsets:Uint32Array;faces:Uint32Array}}

/** Each face belongs to a single 8 m terrain cell. Preserve patch and face order
 * for shared edges. The binary format limits each patch to 65535 triangles. */
function index(cell:Cell){
  const offsets=new Uint32Array(1025)
  const faces=new Uint32Array(cell.patches.reduce((n,p)=>n+p.indices.length/3,0))
  const keys=new Uint16Array(faces.length)
  let n=0
  for(const {coords:p,indices:t} of cell.patches){
    for(let i=0;i<t.length;i+=3){
      const a=2*t[i],b=2*t[i+1],c=2*t[i+2]
      const x=Math.min(31,Math.floor((p[a]+p[b]+p[c])/2400))
      const z=Math.min(31,Math.floor((p[a+1]+p[b+1]+p[c+1])/2400))
      const k=x+z*32
      keys[n++]=k
      offsets[k+1]++
    }
  }
  for(let i=1;i<offsets.length;i++)offsets[i]+=offsets[i-1]
  const write=offsets.slice()
  n=0
  for(const [j,p] of cell.patches.entries()){
    for(let i=0;i<p.indices.length/3;i++)faces[write[keys[n++]]++]=j*65536+i
  }
  return cell.bins={offsets,faces}
}

function hit(x:number,z:number,patch:Paving,i:number){
  const {coords:p,indices:t}=patch
  const a=t[i]*2,b=t[i+1]*2,c=t[i+2]*2
  const det=(u:number,v:number)=>(x-p[u])*(p[v+1]-p[u+1])-(z-p[u+1])*(p[v]-p[u])
  return det(a,b)>=-1e-4 && det(b,c)>=-1e-4 && det(c,a)>=-1e-4
}

/** A shared, lazy index of the final pavement, including the hand-fitted kerbs. */
export class PavingIndex{
  private cells=new Map<number,Cell>()
  constructor(patches:Paving[],private width:number,private depth:number){
    for(const p of patches)if(p.kind!==6){
      const key=p.x+p.z*16384
      const a=this.cells.get(key)
      if(a)a.patches.push(p)
      else this.cells.set(key,{patches:[p]})
    }
  }
  at(x:number,z:number){
    const a=Math.floor((x+this.width*.5)/256)*256-this.width*.5
    const c=Math.floor((z+this.depth*.5)/256)*256-this.depth*.5
    const cell=this.cells.get(a+c*16384)
    if(!cell)return -1
    const {offsets,faces}=cell.bins??index(cell)
    const key=Math.floor((x-a)/8)+Math.floor((z-c)/8)*32
    for(let i=offsets[key];i<offsets[key+1];i++){
      const k=faces[i],p=cell.patches[k>>>16]
      if(hit((x-a)*100,(z-c)*100,p,3*(k&65535)))return p.kind
    }
    return -1
  }
}

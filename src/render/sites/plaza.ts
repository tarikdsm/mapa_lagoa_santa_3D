import { type Ring } from '../../world/geo.ts'
import { triangles } from '../../world/shell.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import type { Pair } from './masonry.ts'
import type { Site } from './site.ts'

export const limestone=0xd3c8b7, tileBlue=0x214588, skyBlue=0x33518b

/** Raised platform, in metres in the local frame. The upper surface is continuous
 * and walkable even when the slope below is irregular. */
export function platform(b:Site,f:Frame,path:Pair[],level:number,depth:number,
                         color=limestone,mat:number=Mat.Stone,rimColor=0xa79881){
  const pts=path.map(([s,t])=>f.at(s,level,t))
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){
    const a=pts[j],d=pts[i],p:V=[a[0],a[1]-depth,a[2]],q:V=[d[0],d[1]-depth,d[2]]
    b.quad(p,q,d,a,rimColor,Mat.Plaster,Math.hypot(a[0]-d[0],a[2]-d[2]),depth)
  }
  for(const [i,j,k] of triangles(path.flat())){
    b.tread(pts[i],pts[j],pts[k],color,mat,[...path[i],...path[j],...path[k]])
  }
}

/** One-sided curved tread, with solid riser on the exposed edge. */
export function ringStep(b:Site,f:Frame,start:number,end:number,inner:number,outer:number,y:number,rise:number,
                          c:number,m:number=Mat.Stone,face:'in'|'out'='out',walk=true,
                          steps=Math.max(4,Math.ceil((end-start)*12.5/.418)),outerStart=start,outerEnd=end){
  // Common angular stations on each shared rim avoid hairline gaps between
  // consecutive rows. A constant-width aisle needs different angles at its ends.
  const at=(a:number,r:number,h=y)=>f.at(Math.sin(a)*r,h,Math.cos(a)*r)
  for(let i=0;i<steps;i++){
    const u=start+(end-start)*i/steps,v=start+(end-start)*(i+1)/steps
    const p=outerStart+(outerEnd-outerStart)*i/steps,q=outerStart+(outerEnd-outerStart)*(i+1)/steps
    const [a,d,r]=face==='out'?[p,q,outer]:[u,v,inner]
    const l=(a+d)*.5
    const A=at(u,inner),B=at(v,inner),C=at(q,outer),D=at(p,outer)
    if(walk)b.deck(A,B,C,D,c,m,(d-a)*outer,outer-inner,a*outer,inner)
    else b.quad(A,B,C,D,c,m,(d-a)*outer,outer-inner,a*outer,inner)
    b.quad(at(a,r,y-rise),at(d,r,y-rise),at(d,r),at(a,r),tint(c,.865),m,(d-a)*r,rise,a*r,y-rise)
    if(m===Mat.Stone&&i%5===0&&outer>4){
      const q=face==='out'?.072:-.072
      b.rod(at(l,r-q,y+.005),at(l,r+q*.39,y+.005),.009,0x988872,4)
    }
  }
}

/** Cut the overlaid pavement exactly on terrain boundaries. The seams match
 * the main mesh and never hover above convex streets. */
export function cover(b:Site,xy:Ring,lift:number,color:number,m:number=Mat.Paver,walk=true){
  const g=b.w.terrain
  function pieces(pts:Pair[],axis:number){
    if(axis===3){
      // Intersections on opposite sides of a grid cut can be closer than
      // one Float32 step. Use the actual rendered XZ before testing area.
      const at=([u,v]:Pair):V=>{
        const x=Math.fround(u),z=Math.fround(v)
        return [x,g.y(x,z)+lift,z]
      }
      for(let i=2;i<pts.length;i++){
        const a=at(pts[0]),d=at(pts[i-1]),e=at(pts[i])
        if(Math.abs((d[0]-a[0])*(e[2]-a[2])-(e[0]-a[0])*(d[2]-a[2]))<1e-5)continue
        b.tread(a,d,e,color,m,undefined,walk)
      }
      return
    }
    const val=([x,z]:Pair)=>axis===0?x:axis===1?z:x-z
    const lo=Math.min(...pts.map(val)),hi=Math.max(...pts.map(val))
    const line=Math.round((lo+hi)*.5/g.step)*g.step
    if(line<=lo+1e-6||line>=hi-1e-6){pieces(pts,axis+1);return}
    for(const dir of [1,-1]){
      const clipped:Pair[]=[]
      let prev=pts.at(-1)!,a=dir*(val(prev)-line)
      for(const q of pts){
        const d=dir*(val(q)-line)
        if(a*d<0){
          const t=a/(a-d)
          clipped.push([prev[0]+t*(q[0]-prev[0]),prev[1]+t*(q[1]-prev[1])])
        }
        if(d>=0)clipped.push(q)
        a=d;prev=q
      }
      if(clipped.length>=3)pieces(clipped,axis)
    }
  }
  for(const face of triangles(xy))pieces(face.map(i=>[xy[2*i],xy[2*i+1]]),0)
}

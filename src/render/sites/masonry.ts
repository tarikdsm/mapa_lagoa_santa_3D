import { triangles } from '../../world/shell.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { Site } from './site.ts'

export type Pair=[number,number]

/** Prism described in local facade coordinates. Points can trace circular ends
 * or reentrant corners. Lower and upper ends may follow a slope. */
export function prism(f:Frame,outline:Pair[],base:number,top:number,color:number,
                      mat:number=Mat.Plaster,roofColor=color,roof:number=mat,edges=false) {
  const b=f.b
  const at=(i:number,y:number):V=>f.at(outline[i][0],y,outline[i][1])
  for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const a=at(j,base),d=at(i,base),p=at(i,top),q=at(j,top)
    const d0=Math.hypot(d[0]-a[0],d[2]-a[2])
    b.quad(a,d,p,q,color,mat,d0,top-base)
    if(edges&&b instanceof Site)b.access.fence(a,d,.042)
  }
  for(const [i,j,k] of triangles(outline.flat())){
    const uv=[...outline[i],...outline[j],...outline[k]]
    b.triangle(at(i,top),at(j,top),at(k,top),roofColor,roof,uv)
    b.triangle(at(i,base),at(k,base),at(j,base),tint(color,.76),mat)
  }
}
export function arc(cx:number,cz:number,rx:number,rz:number,start:number,end:number,n:number){
  const a:Pair[]=[]
  for(let j=0;j<=n;j++){
    const t=start+(end-start)*j/n
    a.push([cx+rx*Math.cos(t),cz+rz*Math.sin(t)])
  }
  return a
}

export function ledge(f:Frame,s:number,y:number,t:number,w:number,depth:number,h:number,col:number,base:number){
  if(f.b instanceof Site)f.b.slab(f,s,y,t,w,depth,h,col)
  else f.box(s,y-h/2,t,w,h,depth,col,Mat.Plaster)
  f.box(s,(y-h+base)*.5,t,w-.025,y-base-h,depth-.013,tint(col,.82),Mat.Plaster)
}

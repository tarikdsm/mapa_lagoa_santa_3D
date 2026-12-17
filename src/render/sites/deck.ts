import { random } from '../../world/geo.ts'
import { Mat, tint, type V } from '../batch.ts'
import type { Site } from './site.ts'

/** Joined timber boardwalk with mitred corners. Y values describe the top of the
 * planks. Each top triangle also belongs to the independent walking surface. */
export function boardwalk(b:Site,axis:V[],width:number,shade=0xb48559,span=3.25,spacing=.182){
  const rng=random(axis.length+117)
  const dir=axis.slice(1).map(([x,,z],i)=>{
    const dx=x-axis[i][0],dz=z-axis[i][2],l=Math.hypot(dx,dz)
    return {dx:dx/l,dz:dz/l,l}
  })
  const perp=axis.map((_,i)=>{
    const a=dir[Math.max(0,i-1)],c=dir[Math.min(dir.length-1,i)]
    const m=1/(1+a.dx*c.dx+a.dz*c.dz)
    return {x:-(a.dz+c.dz)*m,z:(a.dx+c.dx)*m}
  })
  for(let i=0;i<dir.length;i++){
    const d=dir[i],a=axis[i],q=axis[i+1],u=perp[i],v=perp[i+1]
    const at=(f:number,s:number,h=0):V=>[
      a[0]+(q[0]-a[0])*f+s*(u.x+(v.x-u.x)*f),
      a[1]+(q[1]-a[1])*f+h,
      a[2]+(q[2]-a[2])*f+s*(u.z+(v.z-u.z)*f)]
    const r=width*.5
    const count=Math.ceil(d.l/spacing)
    for(let j=0;j<count;j++){
      const k=j/count,t=(j+1)/count
      const p=at(k,-r),q0=at(t,-r),q1=at(t,r),s=at(k,r)
      const color=tint(shade,.87+rng()*.215)
      b.deck(p,q0,q1,s,color,Mat.Wood,1/6,width)
      for(const j of [-r,r])b.quad(at(k,j,-.112),at(t,j,-.112),at(t,j),at(k,j),tint(color,.8),Mat.Wood,.18,.112)
    }
    for(const x of [-1,1]){
      const v=x*r*.76
      b.rod(at(0,v,-.165),at(1,v,-.165),.102,0x5d4431,5,.107,Mat.Wood)
    }
    b.quad(at(0,-r,-.112),at(1,-r,-.112),at(1,r,-.112),at(0,r,-.112),0x654734,Mat.Wood,d.l,width)
    const ends=Math.ceil(d.l/span)
    for(let k=0;k<=ends;k++){
      if(i&&k===0)continue
      const t=k/ends
      for(const side of [-1,1]){
        const p=at(t,side*r*.76,-.21)
        const base=Math.min(b.w.terrain.y(p[0],p[2])-.24,p[1]-.06)
        b.rod([p[0],base,p[2]],p,.107,0x694b34,8,.099,Mat.Bark)
      }
      b.rod(at(t,-r*.94,-.196),at(t,r*.94,-.196),.092,0x68462e,6,.086,Mat.Wood)
    }
    if(i===0||i===dir.length-1){
      const t=i===0?0:1
      b.quad(at(t,-r,-.112),at(t,r,-.112),at(t,r),at(t,-r),0x916040,Mat.Wood,width,.112)
    }
  }
}

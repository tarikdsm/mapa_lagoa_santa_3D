import { random } from '../../world/geo.ts'
import { Batch, Mat, tint, type V } from '../batch.ts'
import { tau } from './site.ts'

/** Twigs from the structural branch tips to individual bunches of leaves.
 * The same upright UV convention works in WebGL and in the GLB. */
export function foliageCluster(b:Batch,p:V,r:number,h:number,seed:number,col:number,variant=0){
  const rng=random(seed+86478)
  for(let j=0;j<39;j++){
    const a=2.39996*j+rng()*.26,t=rng()*1.885-.785
    const dx=Math.cos(a),dz=Math.sin(a),rise=Math.sin(t),d=Math.cos(t)
    const e=.354+.429*rng()
    const axis=(v:number):V=>[p[0]+dx*r*d*v,p[1]+h*v*rise,p[2]+dz*r*d*v]
    const q=axis(e)
    b.rod(p,q,r*.014,0x775740,4,r*.005,Mat.Bark)
    for(let k=-1;k<=1;k++){
      const l=a+k*.671,sx=Math.cos(l),sz=Math.sin(l)
      const roll=rng()*2.89-1.451,u=Math.cos(roll),v=Math.sin(roll)
      const width=(.206+rng()*.130)*r,len=(.441+rng()*.326)*r
      const at=(a:number,c:number):V=>[
        q[0]+len*a*d*sx+width*c*(sz*u-rise*sx*v),
        q[1]+len*a*rise+width*c*d*v,
        q[2]+len*a*d*sz-width*c*(sx*u+rise*sz*v)]
      const tile=Math.floor(4*rng())
      b.quad(at(-.085,-1),at(-.085,1),at(.91,1),at(.91,-1),
        tint(col,.801+rise*.117+.199*rng()),Mat.Shoot,.164,.246,
        (variant+tile%2*.5)/3+.0013,.252-Math.floor(tile/2)*.25)
    }
  }
}

/** Rounded volume with continuous seams. Used for bushes and small cast ornaments. */
export function oval(b:Batch,p:V,rx:number,h:number,rz:number,c:number,m:number=Mat.Plain,
                     cols=11,rows=6,rough=0,seed=2){
  const rng=random(seed),k=b.count
  for(let i=0;i<=rows;i++){
    const t=(i/rows-.5)*Math.PI,r=Math.cos(t)
    for(let j=0;j<cols;j++){
      const a=tau*j/cols
      const rev=(i===0||i===rows)?1:1+rough*(rng()-.5)
      b.point(p[0]+rx*r*Math.cos(a)*rev,p[1]+h*Math.sin(t)*rev,p[2]+rz*r*Math.sin(a)*rev,
        tint(c,1+rough*(rng()-.72)),m,j*.4,i*.5)
      if(i){
        const A=k+cols*(i-1)+j,B=k+cols*(i-1)+(j+1)%cols
        if(i>1)b.indices.push(A,A+cols,B)
        if(i<rows)b.indices.push(A+cols,B+cols,B)
      }
    }
  }
}

export function shrub(b:Batch,p:V,r:number,h:number,seed:number,c=0x54702e){
  const rng=random(seed)
  const [x,y,z]=p
  b.rod([x,y-.08,z],[x,y+h*.72,z],r*.09,0x57442c,5,r*.057,Mat.Bark)
  oval(b,[x,y+h*.51,z],r,h*.51,r,tint(c,.86),Mat.Leaves,11,7,.42,seed)
  for(let i=0;i<8;i++){
    const a=i*2.39996,f=r*(.56+rng()*.28)
    const t=tint(c,.82+rng()*.38)
    oval(b,[x+Math.cos(a)*f,y+h*(.47+rng()*.34),z+Math.sin(a)*f],r*.46,h*.292,r*.514,t,Mat.Leaves,6,4,.5,seed+i*11)
  }
  // small protruding leaves break up the silhouette at pedestrian height
  for(let i=0;i<58;i++) {
    const a=i*2.39996,t=(rng()-.28)*2.18,q=r*(.89+rng()*.39)*Math.cos(t)
    const u=x+Math.cos(a)*q,v=z+Math.sin(a)*q,d=y+h*(.53+.45*Math.sin(t))
    const w=.018+.026*rng(),len=.025+rng()*.108
    const l:V=[u+w*Math.cos(a)*2,d+len,v+w*Math.sin(a)*2]
    b.triangle([u-w*Math.sin(a),d,v+w*Math.cos(a)],[u+w*Math.sin(a),d,v-w*Math.cos(a)],l,
      tint(c,1.1+rng()*.49),Mat.Leaves)
  }
}

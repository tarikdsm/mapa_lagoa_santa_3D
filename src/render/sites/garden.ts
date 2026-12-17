import { random } from '../../world/geo.ts'
import { Batch, Mat, tint, type V } from '../batch.ts'
import { tau } from './site.ts'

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

import { random } from '../../world/geo.ts'
import { Frame, Mat, tint } from '../batch.ts'
import { oval } from './garden.ts'
import { tau, type Site } from './site.ts'

const tile=0x70847e,stone=0xcac5b6,lip=0xe4e1d7
const surface=2.13,basin=.483
export const sprayHeight=1.2

/** A continuous profile, so the open bowl has a real inside even from above.
 * Separate angular strips give each band its actual length of mosaic. */
function shell(b:Site,f:Frame,sides:number,sections:number[][]){
  for(let i=1;i<sections.length;i++){
    const [r,h]=sections[i-1],[R,H,col,mat]=sections[i]
    const length=2*Math.max(R,r)*Math.sin(Math.PI/sides)
    const at=(j:number,d:number,y:number)=>{
      const a=(j+.5)*tau/sides
      return f.at(d*Math.cos(a),y,d*Math.sin(a))
    }
    for(let j=0;j<sides;j++){
      b.quad(at(j,r,h),at(j+1,r,h),at(j+1,R,H),at(j,R,H),
        col,mat,length,Math.hypot(h-H,r-R),j*length,h)
    }
  }
}

export function fountain(b:Site,f:Frame){
  shell(b,f,10,[
    [3.354,-.21],[3.354,.066,0x746b5d,Mat.Stone],[3.215,.114,lip,Mat.Stone],
    [3.215,.177,0xc4c0af,Mat.Plaster],[3.162,.19,stone,Mat.Stone],
    [3.162,.525,tile,Mat.Mosaic],[3.243,.542,0x877d6a,Mat.Stone],
    [3.243,.609,stone,Mat.Stone],[3.222,.631,lip,Mat.Stone],
    [2.97,.631,lip,Mat.Stone],[2.95,.61,stone,Mat.Stone],[2.95,.185,0x458396,Mat.Mosaic]
  ])
  for(let i=0;i<10;i++){
    const at=(j:number)=>{
      const a=(j+.5)*tau/10
      return f.at(Math.cos(a)*2.96,basin,Math.sin(a)*2.96)
    }
    b.triangle(f.at(0,basin),at(i+1),at(i),0x418e99,Mat.Fountain)
  }
  b.post(f.at(0,0),3.337)
  // Tapered pedestal under the overhang and a second, round bowl.
  shell(b,f,56,[
    [.671,.18],[.671,.58,0x77817a,Mat.Mosaic],[.636,.667,lip,Mat.Stone],
    [.384,.667,stone,Mat.Stone],[.347,.75,tile,Mat.Mosaic],[.259,1.265,tile,Mat.Mosaic],
    [.418,1.387,tile,Mat.Mosaic],[.873,1.55,tile,Mat.Mosaic],[1.129,1.745,tile,Mat.Mosaic],
    [1.283,1.977,tile,Mat.Mosaic],[1.305,2.064,0x588084,Mat.Mosaic],
    [1.339,2.078,stone,Mat.Stone],[1.339,2.122,lip,Mat.Stone],
    [1.206,2.122,lip,Mat.Stone],[1.069,1.801,0x347881,Mat.Mosaic]
  ])
  f.upright(0,surface-.037,0,.037,1.309,0x56a5a9,56,1.328,Mat.Fountain)
  f.upright(0,surface-.03,0,.092,.107,0x616458,12,.069,Mat.Bronze)
  f.upright(0,surface+.056,0,.012,.067,0xcdfff9,12,.056,Mat.Lamp)
  const rng=random(173420)
  // One aerating nozzle. Droplets leave the same throat and fall back into
  // the upper bowl on ballistic arcs, with a maximum head of 1.20 m.
  for(let j=0;j<33;j++){
    const a=j*2.39996,apex=j===0?sprayHeight:.54+.637*rng(),span=.19+.6*rng()
    const u=Math.sin(a)*span,v=Math.cos(a)*span
    const at=(t:number)=>f.at(u*t,surface+.054+(apex-.054)*4*t*(1-t),v*t)
    const c=tint(0xd4f2f8,.84+.24*rng())
    for(let k=0;k<12;k++){
      const r=k>6?.008:.016
      if(k>=7&&rng()<.45)continue
      b.rod(at(k/12),at((k+1)/12),r,c,4,r*.87,Mat.Fountain)
    }
    oval(b,at(1),.039,.031,.041,c,Mat.Fountain,5,3,.291,j)
  }
  // Thin broken curtains follow the lip before dropping into the lower tank.
  for(let j=0;j<80;j++){
    const a=tau*(j+rng()*.61)/80,w=.002+.039*rng(),reach=.185+.31*rng()
    const drop=(u:number,t:number)=>{
      const r=1.328+t*reach
      return f.at(Math.cos(u)*r,surface-(surface-basin)*t*t,Math.sin(u)*r)
    }
    const c=tint(0xa0d8e2,.69+.43*rng())
    for(let k=0;k<8;k++){
      const left=(i:number)=>a-w*(1-.091*i),right=(i:number)=>a+w*(1-.091*i)
      b.quad(drop(left(k),k/8),drop(right(k),k/8),drop(right(k+1),(k+1)/8),drop(left(k+1),(k+1)/8),
        c,Mat.Fountain,2*w,.195,a,k*.195)
    }
    oval(b,drop(a,1),.056+.061*rng(),.017+.052*rng(),.093,0xcbefee,Mat.Fountain,6,3,.61,j)
    const p=drop(a,1)
    b.rod(p,[p[0]+.11*Math.cos(a),p[1]+.04+rng()*.12,p[2]+.11*Math.sin(a)],.013,0xc5e9f1,4,.005,Mat.Fountain)
  }
}

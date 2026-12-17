import type { World,Building } from '../world/data.ts'
import { MATRIZ, profile, rotunda, tower } from '../world/roofs.ts'
import { Batch, Frame, Mat, type V } from './batch.ts'
import { iron, paint, strip } from './furniture.ts'

const plaster=0xf1eada, stone=0x8a8677
function cross(f:Frame,s:number,y:number,t:number,h:number,thick:number,c:number){
  f.box(s,y+h*.5,t,thick,h,thick,c)
  f.box(s,y+h*.731,t,h*.475,thick,thick*1.03,c)
}

/** The circular nave, sweeping portico and separate tapering belfry.
 * The footprint comes from OSM. The section of each arch is a visual estimate. */
function matriz(b:Batch,w:World,church:Building){
  const {x,z,rx,rz,cap}=rotunda
  const base=profile(church).min
  const rim=(angle:number,elev:number,out=0):V=>{
    const a=angle*Math.PI*2,t=elev*Math.PI/2
    const flute=1+.0105*Math.cos(a*10)
    return [x+(rx*flute+out)*Math.cos(t)*Math.cos(a),base+.01+cap*Math.sin(t),z+(rz*flute+out)*Math.cos(t)*Math.sin(a)]
  }
  for(let i=0;i<100;i++){
    const a=i/100,d=(i+1)/100
    const t0=.124*Math.sin((i%10)*Math.PI/10)
    const t1=.124*Math.sin(((i+1)%10)*Math.PI/10)
    for(let j=0;j<14;j++){
      const t=j/14,q=(j+1)/14
      const p=rim(a,t0+(1-t0)*t),u=rim(d,t1+(1-t1)*t)
      const v=rim(d,t1+(1-t1)*q),r=rim(a,t0+(1-t0)*q)
      b.quad(u,p,r,v,plaster,Mat.Plaster,.7,.61,i*.7,j*.61)
      if(i%10===0)b.rod(rim(a,t,.04),rim(a,q,.04),.13,0xd9d3c4,6,.132)
    }
    const p=rim(a,t0),r=rim(d,t1)
    const foot=(v:V):V=>[v[0],w.terrain.y(v[0],v[2])-.15,v[2]]
    b.quad(foot(p),foot(r),r,p,0x44618a,Mat.Glass,.693,5.35,i*.693)
    b.rod(p,r,.138,plaster,6)
    if(i%10===0)b.rod(foot(p),p,.244,plaster,8,.25)
    else b.rod(foot(p),p,.043,0x8894a0,4)
    if(i%10===0) b.rod(rim(a,0,.04),rim(a,.17,.04),.174,plaster,7,.207)
  }
  const lantern=new Frame(b,x,base+cap,z,-1,0)
  lantern.upright(0,-.252,0,.919,2.258,0x555b5c,20,2.049)
  for(let i=0;i<14;i++){
    const a=i*2*Math.PI/14
    lantern.upright(Math.cos(a)*2.16,-.297,Math.sin(a)*2.16,1.03,.1,plaster,6)
  }
  lantern.upright(0,.66,0,.25,2.67,plaster,28,2.61)
  lantern.upright(0,.91,0,.377,2.61,plaster,28,.418)
  cross(lantern,0,1.05,0,3.43,.104,iron)

  const front=new Frame(b,-245.34,base,-1642.08,-1,0)
  const arch=(s:number,t:number):V=>front.at(s,4.04-3.2*(s/5.2)**2,t)
  for(let i=0;i<26;i++){
    const s=-5.2+i*.4,r=s+.4
    const a=arch(s,1.02),c=arch(r,1.02)
    b.quad(arch(s,-7.01),arch(r,-7.01),c,a,plaster,Mat.Plaster,.42,8)
    b.rod(a,c,.163,0xe2dcca,7)
    const p=arch(s,.616),q=arch(r,.616)
    b.quad(front.at(s,-3.18,.616),front.at(r,-3.18,.616),q,p,0x647681,Mat.Glass,.4,6,i*.4)
    if(i%2===1)b.rod(front.at(s,-3.47,.663),p,.047,paint,5)
  }
  for(const s of [-1,1]){
    b.rod(front.at(s*6.8,-4.2,1.02),arch(s*5.2,1.02),.397,plaster,8,.241)
    b.rod(front.at(s*6.35,-4.14,.64),arch(s*5.16,.65),.471,plaster,8,.334)
  }
  front.box(.0,.014,1.45,13.41,.268,3.96,plaster,Mat.Plaster)
  front.box(4.78,.042,1.994,10.4,.292,2.03,plaster,Mat.Plaster)
  for(const h of [-2.87,-1.01,.127,1.549])front.box(0,h,.732,9.33,.104,.104,plaster)
  for(let i=0;i<5;i++)front.box(.0,-3.25-i*.165,1.039+i*.412,11.75,.22,.49,stone)
  // Slender triangular tower supported on curved buttresses.
  const y=w.terrain.y(tower.x,tower.z),h=tower.height
  const at=(u:number,v:number):V=>{
    const t=u*Math.PI*2,r=.084+1.052*(1-v)+2.221*(1-Math.min(1,4.26*v))**2
    return [tower.x+Math.cos(t)*r,y+v*h,tower.z+Math.sin(t)*r]
  }
  for(let i=0;i<3;i++){
    const a=i/3,d=(i+1)/3
    for(let j=0;j<22;j++) {
      const p=j/22,q=(j+1)/22
      b.quad(at(a,p),at(d,p),at(d,q),at(a,q),plaster,Mat.Plaster,2,1.1)
    }
    b.rod(at(a,.726),at(a,.79),.213,iron,6,.17)
  }
  const t=new Frame(b,tower.x,y,tower.z,-1,0)
  cross(t,0,h-.19,0,2.335,.099,0x88774e)
  t.box(0,.161,0,6.374,.488,5.44,stone,Mat.Plaster)
  for(let i=-1;i<=1;i+=2) {
    const x=-245.6+8.33*i
    const a=new Frame(b,x,w.terrain.y(x,-1638.9),-1638.9,-1,.0)
    a.box(0,.42,0,6.35,1.066,.449,stone,Mat.Plaster)
    a.panel(0,1.843,0,6.34,1.967,0xb4bebc,Mat.Grate)
  }
  strip(b,w,-245.28,-1639.48,1,0,10.28,4.28,0xafaa95,.073,Mat.Paver)
}

export function temples(b:Batch,w:World){
  for(const e of w.buildings){
    if(e.uid===MATRIZ)matriz(b,w,e)
  }
}

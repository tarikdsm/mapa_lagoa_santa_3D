import type { World,Building } from '../world/data.ts'
import { MATRIZ, ROSARIO, profile, rotunda, tower } from '../world/roofs.ts'
import { Batch, Frame, Mat, type V } from './batch.ts'
import { edges } from './houses.ts'
import { concrete, iron, paint, strip } from './furniture.ts'

const plaster=0xf1eada, enamel=0x315d80, oak=0x503329, stone=0x8a8677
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

function rosario(b:Batch,w:World,church:Building){
  const e=edges(church.xy).find(e=>e.dx<-.5&&e.dz<-.65&&e.len>6)!
  const base=w.terrain.y(e.x,e.z)
  const f=new Frame(b,e.x,base,e.z,e.dx,e.dz)
  const top=church.top-base+.102,r=e.len*.5
  const border=Math.min(5.52,top-1.51),door=border*.58
  for(const s of [-r+.12,r-.12]){
    f.box(s,border*.45,.068,.296,border*1.13,.177,enamel)
    f.box(s,border-.12,.152,.46,.223,.344,plaster)
  }
  for(const side of [-1,1]) {
    const s=side*r
    const p=f.at(s,border,.122),q=f.at(0,top,.122)
    b.triangle(f.at(0,border-.03,.122),p,q,plaster,Mat.Plaster)
    const a=f.at(s,border+.012,.42)
    const u=f.at(0,top+.02,.42)
    b.rod(a,u,.119,oak,6)
    b.quad(a,u,f.at(0,top+.02,-1.58),f.at(s,border+.012,-1.58),0x854631,Mat.Ceramic,3.72,2)
  }
  f.box(.0,door*.505,.111,2.32,door,.174,0x254465)
  for(const s of [-.524,.524]){
    f.box(s,door*.453,.218,.986,door*.892,.094,0x354f6a)
    for(let j=0;j<3;j++)f.box(s,.653+j*.675,.279,.672,.531,.038,enamel)
  }
  for(let i=-1;i<=1;i++) {
    const x=i*2.193,y=border*.799
    f.box(x,y,.073,1.254,1.583,.213,enamel)
    f.panel(x,y,.186,1.04,1.41,0x314551,Mat.Glass)
    for(let k=-2;k<=2;k++)f.box(x+k*.24,y,.201,k===0?.068:.026,1.389,.045,paint)
    for(let k=-3;k<=3;k++)f.box(x,y+k*.218,.211,1.043,.034,.045,0xadb9aa)
    f.box(x,y-.824,.144,1.337,.096,.293,0xccccbb)
  }
  f.panel(0,border+.405,.176,.541,.397,0x514537,Mat.Grate)
  cross(f,0,top+.056,.066,1.48,.092,oak)
  for(let j=0;j<3;j++)f.box(0,.021-.144*j,.42+.362*j,3.004,.169,.456,concrete)
  const [x,,z]=f.at(-2.043,0,3.686)
  const c=new Frame(b,x,w.terrain.y(x,z),z,f.dx,f.dz)
  c.box(0,.228,0,.824,.546,.815,0xe4dfd4)
  c.box(0,.593,0,.564,.208,.558,0xc7c6bb)
  cross(c,0,.673,0,6.659,.156,oak)
  for(const i of [-1,1]){
    const [x,,z]=f.at(i*3.413,0,3.94)
    const gate=new Frame(b,x,w.terrain.y(x,z),z,f.dx,f.dz)
    gate.box(0,.17,0,4.37,.467,.243,plaster,Mat.Plaster)
    gate.panel(0,.962,0,4.36,1.25,0x99a397,Mat.Net)
  }
}

export function temples(b:Batch,w:World){
  for(const e of w.buildings){
    if(e.uid===MATRIZ)matriz(b,w,e)
    if(e.uid===ROSARIO)rosario(b,w,e)
  }
}

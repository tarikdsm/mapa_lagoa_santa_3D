import type { Building,World } from '../world/data.ts'
import { MATRIZ, ROSARIO, profile, roofAt, type Face } from '../world/roofs.ts'
import { clamp, inside, random, type Ring } from '../world/geo.ts'
import { Batch, Frame, Mat, tint, type V } from './batch.ts'
import { triangles } from './surface.ts'

const stucco=[0xf0e1ca,0xe1ddcd,0xece5d8,0xdcd6c9,0xb2b09f,0xb7c9c2,0xe4b584,0xceb59e,0xe6d59f,0xa1b4be,0xece0d1,0xf5edde,0xd2b099,0xa2af94,0xd6cec6,0xeddfc9]
const grays=[0xc3c3bd,0xe5e7e6,0xe2dbce,0xdbcfba,0xd1cdc1,0xbfbdb2,0xa3adb2,0x929292]
const clay=[0xb9623a,0xad5c41,0xb76e51,0xa65942,0x954f35,0x965438,0xb66943,0xc77b51]
const sheets=[0xbfbab0,0xcac8c1,0xaaa9a5,0x9c9990,0x848583,0x9c9991,0xadaca5,0xe1daca]
const paint=[0x9e3831,0x305066,0x537565,0xab6432,0x5a6954,0x3e5b74,0xd7a04f,0x665042,0x263f4a,0x1a5957]
type P=[number,number]

function clip(a:P[],f:Face,g:Face){
  // Keep the half-plane where f is below g, adding the exact ridge intersection.
  const out:P[]=[]
  const gap=(p:P)=>(g.nx-f.nx)*p[0]+(g.nz-f.nz)*p[1]+g.d-f.d
  let q=a[a.length-1],v=gap(q)
  for(const p of a){
    const u=gap(p)
    if((u<0)!==(v<0)){
      const t=v/(v-u)
      out.push([q[0]+(p[0]-q[0])*t,q[1]+(p[1]-q[1])*t])
    }
    if(u>=0)out.push(p)
    q=p;v=u
  }
  return out
}

export function roof(batch:Batch,b:Building) {
  const {planes,dx,dz}=profile(b)
  const p=b.holes.length?b.xy.concat(...b.holes):b.xy
  const color=b.roof===0?clay[b.seed%8]:b.roof===1?tint(sheets[b.seed%8],1.12):sheets[(b.seed>>5)%8]
  const mat=b.roof===0?Mat.Ceramic:planes.length===1 && b.roof===2?Mat.Slab:Mat.Metal
  const add=(x:number,z:number,h:number)=>batch.point(x+b.x,h,z+b.z,color,mat,x*dx+z*dz,z*dx-x*dz)
  const faces=triangles(b.xy,b.holes)
  if(planes.length===1){
    const base=batch.count
    for(let i=0;i<p.length;i+=2) add(p[i]-b.x,p[i+1]-b.z,planes[0].d)
    for(const [i,j,k] of faces) batch.indices.push(base+i,base+k,base+j)
    return
  }
  // Clip each triangle, rather than the convex hull, so notches and courtyards survive.
  for(const face of faces){
    const tri=face.map((v):P=>[p[2*v]-b.x,p[2*v+1]-b.z])
    for(const f of planes){
      let poly=tri
      for(const g of planes) if(f!==g && poly.length>=3) poly=clip(poly,f,g)
      if(poly.length<3) continue
      const first=batch.count
      for(const [x,z] of poly)add(x,z,f.nx*x+f.nz*z+f.d)
      for(let j=2;j<poly.length;j++){
        const a=poly[0],v=poly[j-1],u=poly[j]
        const signed=(v[0]-a[0])*(u[1]-a[1])-(u[0]-a[0])*(v[1]-a[1])
        if(Math.abs(signed)>.00001) {
          if(signed>0)batch.indices.push(first,first+j,first+j-1)
          else batch.indices.push(first,first+j-1,first+j)
        }
      }
    }
  }
}

function sides(batch:Batch,b:Building,p:Ring,c:number,style:number){
  const {planes,min}=profile(b)
  const levels=Math.max(1,Math.round((b.height+min-b.top)/3.12))
  const floor=clamp((b.height+min-b.top)/levels,2.65,3.8)
  const bottom=min-floor*levels
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
    const x=p[j],z=p[j+1],dx=p[i]-x,dz=p[i+1]-z
    const L=Math.hypot(dx,dz)
    if(L<.04) continue
    const splits=[0,1]
    if(planes.length>1){
      for(let a=0;a<planes.length-1;a++)for(let d=a+1;d<planes.length;d++){
        const f=planes[a],g=planes[d],nx=f.nx-g.nx,nz=f.nz-g.nz
        const t=((b.x-x)*nx+(b.z-z)*nz+g.d-f.d)/(dx*nx+dz*nz)
        if(t>.0005&&t<.9995){
          const y=f.d+(x+dx*t-b.x)*f.nx+(z+dz*t-b.z)*f.nz
          if(y-roofAt(b,x+dx*t,z+dz*t)<.001) splits.push(t)
        }
      }
      splits.sort((a,d)=>a-d)
    }
    const bays=Math.max(1,Math.round(L/(b.kind===1?2.9:b.kind===2?4.3:3.45)))
    const material=L<2.05?Mat.Plaster:style
    let last=-1
    for(const t of splits){
      if(t-last<.0001)continue
      const px=x+dx*t,pz=z+dz*t, y=roofAt(b,px,pz)
      const k=batch.count
      const u=t*bays+(b.seed%50)
      batch.point(px,b.base,pz,c,material,u,(b.base-bottom)/floor)
      batch.point(px,y,pz,c,material,u,(y-bottom)/floor)
      if(last>=0)batch.indices.push(k-2,k-1,k,k,k-1,k+1)
      last=t
    }
  }
}

/** All wall faces are fixed in map space at every quality level. */
export function house(batch:Batch,b:Building) {
  let wall=b.kind===0?stucco[b.seed%16]:grays[b.seed%8]
  let m:number=b.kind===1||b.kind===6?Mat.Tower:b.kind===2?Mat.Shop:b.kind===3?Mat.Blind:Mat.Wall
  if(b.kind===0 && b.seed%19===0)m=Mat.Brick
  if(b.source===3 || b.name==='Takono'){
    wall=b.uid==='ls-igreja'?0xc0c99b:b.uid==='ls-distribuidora'?0x83ad54:b.name==='Takono'?0xcb6848:0xd8d7d1
    m=Mat.Plaster
  }
  if(b.uid===MATRIZ){wall=0x60808d;m=Mat.Glass}
  if(b.uid===ROSARIO){wall=0xfff5e2;m=Mat.Plaster}
  sides(batch,b,b.xy,wall,m)
  for (const hole of b.holes)sides(batch,b,hole,tint(wall,.86),Mat.Wall)
  roof(batch,b)
}

type Edge={x:number,z:number,dx:number,dz:number,len:number,idx:number}
export function edges(p:Ring) {
  const result:Edge[]=[]
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const x=(p[j]+p[i])*.5,z=(p[j+1]+p[i+1])*.5
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1],len=Math.hypot(dx,dz)
    if(len>.1)result.push({x,z,dx:dx/len,dz:dz/len,len,idx:j})
  }
  return result
}

function bestFace(w:World,b:Building,edges:Edge[]) {
  const near=w.road(b.x,b.z,80,true)
  let best=Infinity,id=-1
  for(const e of edges){
    if(e.len<2.25)continue
    const x=near?near.at.x-e.x:b.x-e.x,z=near?near.at.z-e.z:b.z-e.z
    const norm=x*e.dz-z*e.dx
    const score=Math.hypot(x,z)-norm*.7-Math.min(16,e.len)*.33
    if(score<best){best=score;id=e.idx}
  }
  return id
}

export function dress(batch:Batch,w:World,b:Building,close=false){
  if(b.source===3||b.name==='Takono'||b.uid===MATRIZ||b.uid===ROSARIO)return
  const rng=random(b.seed), style=paint[b.seed%paint.length], details=edges(b.xy)
  const front=bestFace(w,b,details)
  const {min,planes,dx,dz}=profile(b)
  const chalk=stucco[(b.seed>>3)%16]
  for(const e of details){
    if(e.len<1.2)continue
    const f=new Frame(batch,e.x,w.terrain.y(e.x,e.z),e.z,e.dx,e.dz)
    const h=min-f.y,l=e.len
    if(!close){
      if(planes.length===1)f.box(0,h+.09,0,l+.05,.24,.16,chalk,Mat.Plaster)
      else if(b.roof===0 && e.len>2.3) {
        const a=f.at(-l*.5,0),d=f.at(l*.5,0)
        a[1]=roofAt(b,a[0],a[2]);d[1]=roofAt(b,d[0],d[2])
        if(Math.abs(a[1]-d[1])<.05 && Math.abs(a[1]-min)<.06)f.box(0,h-.04,.09,l+.2,.16,.32,0x89533a)
      }
    }
    if(e.idx!==front || l<2.5 || h<2.25)continue
    const offset=(rng()-.5)*l*.4
    if(b.kind===2) {
      const width=clamp(l*.86,2.1,14)
      const ht=Math.min(h-.46,3.25)
      if(!close){
        f.panel(0,ht+.06,.085,width,.82,style,Mat.Sign,1,1,(b.seed%24),0)
        f.box(0,ht-.46,.6,width,.095,1.22,style,Mat.Plain)
        f.box(0,ht-.57,1.19,width,.19,.08,tint(style,.77))
        f.box(0,ht-.68,1.16,width,.042,.12,0xe6dbbf)
      }else{
        for(const x of [-width*.5,width*.5]) f.box(x,ht*.46,.085,.22,ht+.25,.25,chalk)
        f.box(0,.09,.31,width,.19,.68,0xb7b1a4,Mat.Paver)
        f.panel(width*.31,1.6,.082,.62,.72,0x934137,Mat.Sign,1,1,(b.seed+1)%24,0)
        f.box(-width*.39,ht+.46,.58,1.08,.14,.086,0x242a2d)
      }
    } else if(b.kind===1 || b.kind===6){
      const n=Math.max(2,Math.round(b.height/3.18)), floor=b.height/n
      const width=Math.min(8,l*.78)
      for(let k=1;k<n;k++){
        const y=h-floor*k
        if(y<1.7)continue
        if(!close){
          f.box(0,y,.43,width,.16,1.03,0xe3dbc9,Mat.Plaster)
          f.panel(0,y+.57,.95,width,.87,0x638184,Mat.Glass)
          f.box(0,y+1,.93,width,.08,.1,0x3a4647)
        }else{
          for(let j=-width/2;j<=width/2;j+=1.3) f.box(j,y+.53,.92,.045,1,.05,0x3e494a)
        }
      }
      if(!close)f.box(0,2.95,.87,width,.2,1.78,chalk)
    } else {
      const garage=l>6.5 && b.seed%3!==0
      const dw=garage?Math.min(4.5,l*.52):1.22
      if(!close){
        f.panel(offset,1.03,.06,dw,2.33,garage?tint(grays[b.seed%8],.7):style,garage?Mat.Garage:Mat.Wood)
        f.box(offset,2.26,.28,dw+.46,.16,.69,style)
        if(b.seed%3===0)f.box(0,.22,.033,l,.45,.07,0x71685c,Mat.WallBase)
      }else{
        f.box(offset,.08,.25,dw+.22,.14,.55,0xb9ad9b,Mat.Paver)
        for(const s of [-1,1])f.box(offset+s*(dw*.5+.07),1.08,.072,.14,2.3,.14,chalk)
        f.box(offset+.3,1.08,.113,.04,.17,.055,0xd3c8ac)
        if(l>4) f.box(-l*.46,h*.47,.063,.075,h,.085,0x6c7675)
      }
    }
  }
  if(close||planes.length>1||b.size<57||!inside(b.x,b.z,b)) return
  const f=new Frame(batch,b.x,b.top,b.z,dx,dz)
  if(b.seed%3===0){
    f.upright(0,.1,0,.92,.59,0x26547a,10,.72,Mat.WaterTank)
    f.upright(0,1.02,0,.11,.76,0x30648b,10,.73)
    f.box(0,.06,0,1.4,.12,1.4,0x8c8b7c)
  }else if(b.seed%5===0){
    f.box(0,.22,0,3.1,.12,1.9,0x314653,Mat.Solar)
  }else if(b.kind===1){
    f.box(0,.85,0,2.8,1.7,2.66,0xd6d4cb,Mat.Plaster)
    f.box(0,1.78,0,3.05,.19,2.91,0x8c8a7e)
  }
}

import { Frame, Mat, type V } from '../batch.ts'
import { rotunda } from '../../world/roofs.ts'
import { cross } from './details.ts'
import { Site, tau } from './site.ts'

const shell=0xfff9ea, chalk=0xe8e0d0, glass=0x446197, metal=0x87887f
const top=10.939,rx=rotunda.rx,rz=rotunda.rz
export const sanctuary={x:rotunda.x,z:rotunda.z,dx:-Math.sqrt(1-.077**2),dz:.077,y:23.837}
export function sanctuaryPoint(s:number,t:number):V{
  const {x,y,z,dx,dz}=sanctuary
  return [x+dx*s+dz*t,y,z+dz*s-dx*t]
}
const archAngle=Math.PI/6
const radius=(a:number,h:number,inner:number)=>{
  const r=1+Math.cos(a*12)*.009
  const angle=Math.asin(Math.min(1,h/(top-inner)))
  return Math.cos(angle)*r
}

function lantern(b:Site,f:Frame){
  f.upright(0,top-.292,0,.929,2.14,0x645c53,32,1.982)
  for(let i=0;i<19;i++){
    const t=i*tau/19
    f.upright(Math.cos(t)*2.138,top-.331,Math.sin(t)*2.138,1.096,.107,chalk,7)
  }
  f.upright(0,top+.622,0,.209,2.599,shell,40,2.346)
  f.upright(0,top+.831,0,.381,2.351,shell,40,.497)
  f.upright(0,top+1.208,0,.246,.5,metal,16,.212)
  for(const i of [-1,1])f.box(i*.47,top+1.343,0,.397,.236,.331,0x303537)
  cross(f,0,top+1.325,0,3.313,.096,0x544e48)
}

/** Twelve original painted panels. V follows the meridian on the underside.
 * As a panel narrows towards the oculus, adjust the texture window so that the
 * faces retain their width. End points follow the small pointed arches. */
function fresco(b:Site,f:Frame,i:number){
  const index=[2,5,7,1,4,6,11,0,9,8,3,10][i]
  const start=i*archAngle+.031,end=(i+1)*archAngle-.031
  const rows=15,cols=10,origin=b.count
  for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const u=k/cols,v=j/rows
    const a=start+u*(end-start)
    const limit=1.388-.127*Math.abs(2*u-1)**1.591
    const foot=Math.max(.715,Math.asin(spring(i,(a-i*archAngle)/archAngle)/top)+.044)
    const l=foot+v*(limit-foot)
    const radius=Math.cos(l)*(1+.009*Math.cos(12*a))
    const y=(top-.239)*Math.sin(l)
    const p=f.at((rx-.234)*radius*Math.sin(a),y,(rz-.234)*radius*Math.cos(a))
    const scale=Math.min(1,1.436*Math.cos(l))
    // Looking up, east is on the viewer's right when facing the altar.
    const s=(index%6+.5+(u-.5)*scale*.963)/6
    const t=(1-Math.floor(index/6)+.018+(l-.715)/(1.388-.715)*.961)/2
    const id=b.point(...p,0xffffff,Mat.Painting,s,t)
    if(j&&k)b.indices.push(id-cols-2,id-1,id,id-cols-2,id,id-cols-1)
  }
  const pt=(r:number,k:number):V=>{
    const id=(origin+cols*r+r+k)*3
    return [b.positions[id],b.positions[id+1],b.positions[id+2]]
  }
  for(let k=0;k<cols;k++)for(const j of [0,rows])b.rod(pt(j,k),pt(j,k+1),.033,0xc1a173,5)
  for(let j=0;j<rows;j++)for(const k of [0,cols])b.rod(pt(j,k),pt(j+1,k),.026,0xd4bb8c,5)
}

/** Intersect each meridian with one of three curves. Open the shell for
 * the high portico to the south and the longer sanctuary arch to the north. */
const isAxial=(i:number)=>i===0||i===11||i===5||i===6
function spring(i:number,u:number){
  if(isAxial(i)){
    const v=i===0||i===6?u:1-u
    return (i===0||i===11?7.65:8.833)*(1-v**1.476)
  }
  return 3.216*(1-Math.abs(2*u-1)**1.557)
}

export function northHeight(x:number){
  let a=0,d=1
  for(let j=0;j<20;j++){
    const q=(a+d)/2,t=q*archAngle,h=spring(6,q)
    if(rx*radius(t,h,0)*Math.sin(t)<Math.abs(x))a=q
    else d=q
  }
  return spring(6,(a+d)/2)
}

function windows(b:Site,f:Frame,i:number,lo:number,hi:number,steps:number,k:number){
  const spot=(u:number,h:number)=>f.at((rx-.181)*Math.sin((i+u)*archAngle),h,
    (rz-.181)*Math.cos((i+u)*archAngle))
  const l=(k-1)/steps,h=k/steps
  const a=spot(l,0),d=spot(h,0),p=spot(l,lo),q=spot(h,hi)
  const c=[0x21366a,0x254699,0x3a5d83,0x4b69ae,0x39599c,0x708db8][(k+i*3)%6]
  const point=(j:number,r:number)=>spot(j? h:l,(j?hi:lo)*r)
  // Arched glazing with a lead lattice, cobalt and amber lights.
  for(let j=0;j<5;j++){
    const paint=j===3&&k%4===2?0xb8a261:j===2&&k%3===1?0x466b88:c
    b.quad(point(0,j/5),point(1,j/5),point(1,(j+1)/5),point(0,(j+1)/5),paint,Mat.Stained)
    b.rod(point(0,j/5),point(1,j/5),.017,0x52565d,4)
  }
  b.rod(p,q,.098,shell,7)
  b.rod(d,q,k%4===0?.038:.016,k%4===0?metal:0x494c53,5)
  b.access.fence(a,d,.152)
  const edge=(u:number,m:number):V=>{
    const t=(i+u)*archAngle,r=radius(t,m,0)
    return f.at(rx*r*Math.sin(t),m,rz*r*Math.cos(t))
  }
  b.quad(p,q,edge(h,hi),edge(l,lo),chalk,Mat.Plaster)
}

/** Twin parabolic vaults share their lower perimeter vertices with the dome.
 * The vestibule is open. The rear arch ends behind the chancel. */
function vault(b:Site,f:Frame,i:number,steps:number,k:number,a:V,d:V,u:V,v:V){
  const back=i===5||i===6,t=back?-24.981:16.413
  const x=(p:V)=>(p[0]-f.x)*f.dx+(p[2]-f.z)*f.dz
  const depth=t-((d[0]-f.x)*f.dz-(d[2]-f.z)*f.dx)
  const A=f.at(x(a),a[1]-f.y,t),D=f.at(x(d),d[1]-f.y,t)
  const near=(p:V):V=>f.at(x(p)*.959,Math.max(0,p[1]-f.y-.238),
    (p[0]-f.x)*f.dz-(p[2]-f.z)*f.dx)
  const r=Math.hypot(a[0]-d[0],a[1]-d[1],a[2]-d[2])
  b.quad(a,d,D,A,shell,Mat.Plaster,r,Math.abs(depth),x(a),0)
  b.quad(near(a),near(d),near(D),near(A),0xf6efdd,Mat.Lining,r,Math.abs(depth))
  // The inner ellipse and the extruded lining have different normals.
  // Bridge their lips with the actual points used on both meshes.
  b.quad(u,v,near(d),near(a),0xf1e8d7,Mat.Lining,r,.242)
  b.rod(u,v,.087,0xe8d4ad,6,.087,Mat.Lining)
  b.quad(A,D,near(D),near(A),shell,Mat.Plaster,r,.291)
  b.rod(A,D,.078,0xd9d1bd,6)
  const left=x(A),right=x(D)
  const insideT=t+(back?1.364:-.659)
  const windowPoint=(p:V,y:number)=>f.at(x(p),y,insideT)
  if(back){
    b.quad(windowPoint(A,-.052),windowPoint(D,-.052),windowPoint(D,D[1]-f.y),windowPoint(A,A[1]-f.y),
      0xe0dacc,Mat.Plaster,r,5.933)
    b.access.fence(windowPoint(A,0),windowPoint(D,0),.071)
  }else{
    const open=Math.abs((left+right)/2)<1.664
    const y0=open?2.596:.0
    b.quad(windowPoint(A,y0),windowPoint(D,y0),windowPoint(D,D[1]-f.y),windowPoint(A,A[1]-f.y),
      0x3f5b72,Mat.Glass,Math.abs(left-right),D[1]-f.y,left,0)
    if(k%2===0)b.rod(windowPoint(D,y0),windowPoint(D,D[1]-f.y),.046,0xb2b3ab,5)
    if(!open)b.access.fence(windowPoint(A,0),windowPoint(D,0),.06)
  }
  if(k===1&&i%6===0||k===steps&&i%6===5)b.rod(A,a,.146,chalk,7)
  const atSill=(u:number,d:number)=>f.at(u,.059,d)
  const edge=(i===11||i===5)&&k===1||(i===0||i===6)&&k===steps
  if(edge)b.rod(atSill(i===11||i===6?-5.789:5.789,t),
    atSill(i===11||i===6?-5.789:5.789,back?-10.239:10.239),.242,0xcec5b5,7,.232)
}

export function dome(b:Site,f:Frame){
  const res=20,levels=19
  for(let i=0;i<12;i++){
    const coords=(k:number,j:number,inner=0):V=>{
      const u=k/res,a=(i+u)*archAngle
      const lo=Math.asin(spring(i,u)/top),h=lo+(Math.PI/2-lo)*j/levels
      const r=Math.cos(h)*(1+Math.cos(12*a)*.009)
      return f.at((rx-inner)*Math.sin(a)*r,(top-inner)*Math.sin(h),(rz-inner)*Math.cos(a)*r)
    }
    for(let k=1;k<=res;k++){
      for(let j=0;j<levels;j++){
        const outer=coords(k-1,j),tip=coords(k-1,j+1)
        b.quad(outer,coords(k,j),coords(k,j+1),tip,shell,Mat.Plaster,.302,.901,k*.302,j*.901)
        b.quad(coords(k-1,j,.176),coords(k,j,.176),coords(k,j+1,.176),coords(k-1,j+1,.176),
          0xf7edd8,Mat.Plaster,.302,.901,k*.302,j*.901)
        if(k===1){
          b.rod(outer,tip,.108,0xe5ddce,7,.099)
          b.rod(coords(0,j,.219),coords(0,j+1,.219),.121,0xe1d6b9,7,.111)
        }
      }
      if(isAxial(i))vault(b,f,i,res,k,coords(k-1,0),coords(k,0),coords(k-1,0,.176),coords(k,0,.176))
      else windows(b,f,i,spring(i,(k-1)/res),spring(i,k/res),res,k)
    }
    fresco(b,f,i)
  }
  for(const u of [-1,1]){
    const s=u*rx*.504
    b.access.fence(f.at(s,0,rz*.866),f.at(s,0,16.271),.152)
    b.access.fence(f.at(s,0,-rz*.866),f.at(s,0,-24.802),.152)
  }
  lantern(b,f)
  f.upright(0,10.127,0,.412,1.125,0xdbc899,32,1.395)
  f.upright(0,10.017,0,.129,1.011,0xdac891,32,1.104)
  f.upright(0,9.976,0,.077,.907,0xffefc9,32,.908,Mat.Lamp)
  for(let i=0;i<12;i++){
    const a=i*archAngle
    const at=(r:number,h:number)=>f.at(Math.sin(a)*r,h,Math.cos(a)*r)
    b.rod(at(.975,10.098),at(2.696,10.352),.095,0xede2c5,5,.188)
    b.rod(at(1.181,9.979),at(1.181,10.214),.093,0xfff8cd,7,.103,Mat.Lamp,true)
  }
}

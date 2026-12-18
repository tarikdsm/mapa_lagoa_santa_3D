import { random } from '../../world/geo.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { flag } from '../flag.ts'
import { palm } from '../furniture.ts'
import { atGround, type Site, tau } from './site.ts'
import { flowering } from './flowering.ts'

export const biblePoint=(s:number,t:number):V=>[-963+s,39.4,-1603-t]
const circle=28.6533
const lights=[[-18.12,11.85],[-5.59,15.12],[10.89,18.17],[14.5,5.87],[16.08,-5.42],[4.91,-15.24],[-11.34,-17.83],[-14.95,-5.08]]
export const gardenLights=lights.map(([s,t])=>({x:-963+s,z:-1603-t,r:13.2}))

/** Urban design drawing PRJ-EXE-URB-LGS-PDB. The four paths are parallel-
 * sided, not wedges. Compute each boundary's angle anew at each radius.
 * Follow the local grade all the way to the outside kerb. */
function beds(b:Site,f:Frame){
  const rng=random(7829315),turf=0x5c8139,purple=0x532743,lily=0x778737
  const polar=(a:number,r:number,h=.219):V=>{
    const p=f.at(r*Math.sin(a),0,r*Math.cos(a))
    p[1]=b.w.terrain.y(p[0],p[2])+h
    return p
  }
  // Each lip descends to the concrete then runs beneath it. The pavement
  // triangles are cut on a centimetre grid so their edges may vary a little.
  const rim=(a:V,d:V,u:V,v:V)=>{
    const foot=(p:V,q:V):V=>{
      const x=p[0]*.88+q[0]*.12,z=p[2]*.88+q[2]*.12
      return [x,b.w.terrain.y(x,z)+.143,z]
    }
    const j=foot(a,u),k=foot(d,v)
    b.deck(a,d,k,j,0x93846a,Mat.Slab)
    b.deck(j,k,v,u,0x9f937e,Mat.Slab)
  }
  const lines=(r:number)=>{
    const edge=tau/8-Math.asin(.803/r),inner=tau/8-Math.asin(2.27/r)
    const width=1.35+.0185*(circle-5-r)**2
    const axis=Math.min(inner-.016,Math.asin(Math.min(.94,width/r)))
    return [-edge,-inner,-axis,axis,inner,edge]
  }
  const radii=Array.from({length:21},(_,i)=>5+(circle-10)*i/20)
  for(let j=1;j<=4;j++)radii.push(circle-5+j*.85)
  const bevel=(d:number,r:number,side:number)=>{
    const inset=d+side*.105/r
    return polar(inset,r+(r===5?-.094:r===radii.at(-1) ? .117 : 0),.143)
  }
  for(let q=0;q<4;q++){
    const centre=q*tau/4
    for(let j=1;j<radii.length;j++){
      const r0=radii[j-1],r1=radii[j],a=lines(r0),c=lines(r1)
      for(let h=0;h<5;h++){
        const n=[2,12,10,12,2][h]
        const color=j>20||!h||h===4?turf:h===2?purple:lily
        const angle=(t:number[],i:number)=>centre+t[h]+(t[h+1]-t[h])*i/n
        for(let i=0;i<n;i++){
          const p=polar(angle(a,i),r0),u=polar(angle(a,i+1),r0)
          const v=polar(angle(c,i+1),r1),w=polar(angle(c,i),r1)
          b.deck(p,u,v,w,color,Mat.Grass)
          if(j===1)rim(p,u,bevel(angle(a,i),r0,!i&&!h?-1:0),bevel(angle(a,i+1),r0,i===n-1&&h===4?1:0))
          if(j===radii.length-1)rim(w,v,bevel(angle(c,i),r1,!i&&!h?-1:0),bevel(angle(c,i+1),r1,i===n-1&&h===4?1:0))
          if(!i&&!h)rim(p,w,bevel(centre+a[h],r0,-1),bevel(centre+c[h],r1,-1))
          if(i===n-1&&h===4)rim(u,v,bevel(centre+a[5],r0,1),bevel(centre+c[5],r1,1))
        }
      }
    }
    // Variegated strap leaves, with broader, shorter purple leaves along the axis.
    for(let i=0;i<1510;i++){
      const r=Math.sqrt(25+rng()*((circle-5)**2-25)),bounds=lines(r)
      const da=(rng()*2-1)*bounds[4],violet=Math.abs(da)<bounds[3]
      const [x,y,z]=polar(centre+da,r,.207)
      const rot=rng()*tau,span=(.204+.159*rng())*(violet?.71:1)
      const c=violet?(rng()>.55?0xb75d94:0x873963):(rng()>.65?0xdadf85:0xafbc55)
      const base=b.point(x,y,z,tint(c,.33),Mat.Petal)
      for(let l=0;l<6;l++){
        const a=rot+l*2.39996,dx=Math.sin(a),dz=Math.cos(a)
        const w=violet?.061:.028,d=span*(.43+rng()*.68),h=span*(.59+.56*rng())
        const m=x+dx*d*.41,n=z+dz*d*.41
        const k=b.point(m-dz*w,y+h*.74,n+dx*w,tint(c,.71+.16*rng()),Mat.Petal)
        b.point(m+dz*w,y+h*.79,n-dx*w,tint(c,.93+.17*rng()),Mat.Petal)
        b.point(x+dx*d,y+h*(.69+.47*rng()),z+dz*d,tint(c,1.19),Mat.Petal)
        b.indices.push(base,k,k+1,k,k+2,k+1)
      }
    }
  }
  for(let i=0;i<192;i++){
    const a=tau*i/192,d=tau*(i+1)/192
    b.quad(polar(a,circle+.29,.072),polar(d,circle+.29,.072),polar(d,circle+.15,.072),polar(a,circle+.15,.072),0xedd99c,Mat.Stripe)
  }
}

/** Radiating, pleated, silver-blue fan leaves of the Bismarck palms. */
function fan(b:Site,f:Frame,seed:number){
  const rng=random(seed)
  f.upright(0,-.17,0,3.71,.249,0x675842,11,.19,Mat.Bark)
  b.post(f.at(0,0),.245)
  for(let i=0;i<28;i++){
    const a=i*2.39996+seed,tilt=-.47+1.84*i/27+.059*rng()
    const dark=tint(0x597a67,.79+rng()*.35),light=tint(0x8fae96,.78+rng()*.41)
    const axis=(r:number,s=0,h=0):V=>{
      const d=r*Math.cos(tilt)-h*Math.sin(tilt)
      return f.at(d*Math.sin(a)+s*Math.cos(a),3.27+r*Math.sin(tilt)+h*Math.cos(tilt),d*Math.cos(a)-s*Math.sin(a))
    }
    const neck=axis(1.49)
    b.rod(axis(0),neck,.042,dark,4,.023,Mat.Petal)
    for(let k=-9;k<=9;k++){
      const angle=k*.119,reach=1.53+rng()*.275
      const pt=(q:number,r:number,h:number)=>axis(1.49+r*Math.cos(q),r*Math.sin(q),h-.21*r*r)
      const mid=pt(angle,reach,.061)
      b.triangle(neck,pt(angle-.069,reach*.83,0),mid,dark,Mat.Petal)
      b.triangle(neck,mid,pt(angle+.069,reach*.845,0),light,Mat.Petal)
    }
  }
}

function grove(b:Site,f:Frame){
  // Projected against the 28.6533 m rim of the plan. Keep trunks off the paths.
  const trees=[
    [4.73,26.12],[-5.02,23.48],[-17.1,19.3],[-22.4,9.14],[-25.23,-3.95],
    [-19.74,-17.49],[-9.99,-24.38],[.17,-26.41],[15.07,-21.78],[19.36,-14.56],
    [26.37,2.26],[24.32,10.61],[16.99,20.09],[-10.89,6.66],[-8.52,11.29],
    [6.6,9.59],[10.67,7.79],[12.13,-9.82],[8.97,-12.08],[-7.05,-13.32],[-11.62,-9.32]
  ]
  const rng=random(615485)
  for(const [j,[s,t]] of trees.entries()){
    const p=atGround(f,b.w,s,t,.20),h=8.07+5.92*rng()
    palm(b,p.x,p.y,p.z,h,2023+401*j)
    b.post(p.at(0,0),.13+.012*h)
    const l=atGround(f,b.w,s*.952,t*.952,.21)
    l.upright(0,0,0,.064,.13,0x363938,9)
    l.upright(0,.06,0,.012,.096,0xffeacb,9,.096,Mat.Lamp)
  }
  for(const d of [-1,1]){
    fan(b,atGround(f,b.w,0,11.48*d,.211),d*37+691)
    for(const [s,t,h] of [[10.17,.19,3.48],[13.04,1.913,3.89],[13.18,-1.63,2.98]]){
      const p=atGround(f,b.w,s*d,t*d,.21)
      palm(b,p.x,p.y,p.z,h,381+d*13+Math.floor(417*s))
      b.post(p.at(0,0),.163)
    }
  }
  flowering(b,atGround(f,b.w,25.56,-4.97,.211),8.37,77,0x9875cb,.58,.79)
  for(const [s,t] of lights){
    const p=atGround(f,b.w,s,t,.2),iron=0x363d3d
    p.upright(0,-.09,0,.38,.115,iron,7,.078)
    p.upright(0,.231,0,2.69,.062,iron,7,.044)
    p.upright(0,2.91,0,.147,.075,iron,9,.176)
    p.upright(0,3.057,0,.346,.146,0xfff6d9,9,.211,Mat.Lamp)
    for(let i=0;i<4;i++){
      const a=i*tau/4
      b.rod(p.at(.156*Math.sin(a),3.05,.156*Math.cos(a)),p.at(.21*Math.sin(a),3.42,.21*Math.cos(a)),.014,iron,4)
    }
    p.upright(0,3.405,0,.125,.273,iron,9,.065)
    p.upright(0,3.52,0,.087,.047,iron,7,.019)
    b.post(p.at(0,0),.109)
  }
}

function mast(b:Site,f:Frame){
  f.box(0,.138,0,1.90,.484,1.90,0xb3ada2,Mat.Slab)
  b.solid(f,0,0,1.9,1.9)
  const steel=0xbec2bd
  f.box(0,.385,0,1,.01,1,0x878d92)
  for(const i of [-1,1])for(const j of [-1,1]){
    f.upright(.27*i,.39,.27*j,.012,.085,0x777e80,10)
    f.upright(.27*i,.402,.27*j,.072,.057,steel,6)
    f.upright(.27*i,.474,.27*j,.045,.031,0x67686a,9)
  }
  for(let k=0;k<4;k++){
    const dx=Math.cos(k*tau/4),dz=Math.sin(k*tau/4)
    const p=(d:number,h:number,w:number)=>f.at(d*dx-w*dz,h,d*dz+w*dx)
    for(const w of [-.011,.011])b.triangle(p(.125,.39,w),p(.49,.39,w),p(.125,.789,w),0x9ca3a7)
    b.quad(p(.49,.39,-.011),p(.49,.39,.011),p(.125,.789,.011),p(.125,.789,-.011),steel)
  }
  const tubes=[.273,.2191,.1683,.1413,.1143],seams=[0,9,17,24,31,38]
  for(const [i,d] of tubes.entries()){
    const a=seams[i]+.39,h=seams[i+1]-seams[i]
    f.upright(0,a,0,h,d/2,steel,14)
    f.upright(0,a+h-.052,0,.048,d/2+.009,0x878c8c,14)
  }
  // Two concentrated lights, the halyard and the clips at head and foot.
  for(const i of [-1,1]){
    f.box(.746*i,.479,0,.07,.187,.085,0x505359)
    f.box(.746*i,.606,0,.197,.086,.298,0x1f3036)
    f.box(.746*i,.652,0,.172,.009,.242,0xffffff,Mat.Lamp)
  }
  f.box(.092,38.39,.032,.326,.052,.112,steel)
  b.rod(f.at(.168,1.421,.08),f.at(.168,38.37,.08),.009,0x827f6d,5)
  for(const y of [1.421,32.62,38.02])b.rod(f.at(0,y),f.at(.18,y,.08),.023,0x8f9392)
  flag(b,f.at(.168,38.02,.08))
}

export function biblia(b:Site){
  const f=new Frame(b,b.x,b.w.terrain.y(b.x,b.z)+.16,b.z,1,0)
  beds(b,f);grove(b,f);mast(b,f)
}

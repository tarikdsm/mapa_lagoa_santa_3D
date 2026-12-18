import { random } from '../../world/geo.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { atGround, tau, type Site } from './site.ts'
import { letters } from './letters.ts'
import { oval, shrub } from './garden.ts'
import { cover } from './plaza.ts'
import { displayHeight, displayPitch, texan } from './texan.ts'

const x=-2065.23,z=1898.93
const length=Math.hypot(35.1,31.7),dx=-35.1/length,dz=-31.7/length
export const planePoint=(s:number,t:number):V=>[x+dx*s+dz*t,58.48,z+dz*s-dx*t]
const iron=0x383e3e,blue=0x20497a,concrete=0xbab4a3
// The scanned outlines do not locate the pedestal. Offset the display
// towards the island so the tip stays behind the MG-010 curb.
export const planeInset=-1.62
const lightPositions=[[-4.61,2.26],[.727,-3.25],[4.2,1.13]]
export const planeLights=lightPositions.map(([s,t])=>{
  const [x,,z]=planePoint(s,t+planeInset)
  return {x,z,r:9.4}
})

function stand(b:Site,f:Frame){
  const s=1.617,ground=atGround(f,b.w,s,0),top=f.y+displayHeight+s*Math.tan(displayPitch)
  b.slab(ground,0,.27,0,1.863,1.77,.48,concrete)
  b.slab(ground,0,.393,0,1.36,1.36,.123,0xd4cfc1)
  ground.upright(0,.39,0,.085,.492,iron,16)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    ground.upright(.399*Math.cos(a),.469,.399*Math.sin(a),.051,.034,0x9fa3a1,6)
  }
  const h=top-ground.y-.771
  ground.upright(0,.474,0,h-.442,.261,0x383837,18,.228)
  ground.upright(0,h-.264,0,.082,.291,0x666762,16)
  ground.upright(0,h-.182,0,.352,.222,iron,14,.35)
  ground.box(0,h+.11,0,1.136,.162,.681,0x424442)
  for(const k of [-1,1]){
    const a=ground.at(k*.489,h+.164,.03),d=ground.at(k*.144,h-.483,.03)
    b.rod(a,d,.062,iron,6)
    b.rod(ground.at(0,h-.114,k*.17),ground.at(.023,h+.297,k*.622),.036,iron,6)
  }
  b.solid(ground,0,0,1.391,1.39)
  for(const [s,t] of lightPositions){
    const g=atGround(f,b.w,s,t,.112)
    g.box(0,.08,0,.377,.168,.284,iron)
    g.box(0,.211,0,.313,.136,.202,0x272f31)
    g.box(0,.28,0,.289,.018,.178,0xffdc9e,Mat.Lamp)
    b.post(g.at(0,0),.163)
  }
}

// Small single-stroke script for the top line of the roadside panel.
function welcome(b:Site,f:Frame){
  const strokes:Record<string,[number,number[][]]>={
    B:[.877,[[.09,0,.31,.82,.53,1.07,.791,.991,.83,.87,.719,.716,.36,.531,.497,.565,.71,.531,.782,.343,.65,.149,.417,.025,.133,.03,.018,.124,-.014,.304,.002,.597,.124,.889,.402,1.078,.608,1.108]]],
    e:[.54,[[0,.026,.22,.213,.414,.413,.358,.514,.119,.418,.062,.22,.134,.042,.338,-.012,.563,.134]]],
    m:[.948,[[0,.051,.217,.469,.274,.494,.154,.018,.433,.392,.576,.501,.599,.4,.464,.02,.752,.437,.903,.507,.92,.37,.813,.114,.878,.022,1.04,.138]]],
    '-':[.54,[[.052,.291,.439,.311]]],
    v:[.611,[[0,.12,.161,.403,.208,.501,.187,.252,.243,.039,.36,-.006,.544,.204,.619,.444,.579,.534,.514,.395,.587,.261,.714,.313]]],
    i:[.337,[[0,.123,.233,.497,.133,.138,.163,.029,.28,.02,.43,.18],[.294,.75,.339,.792]]],
    n:[.72,[[0,.104,.21,.437,.277,.514,.17,.018,.409,.373,.587,.517,.67,.456,.561,.098,.612,.021,.795,.177]]],
    d:[.66,[[.534,.397,.41,.517,.228,.491,.076,.293,.072,.073,.204,.011,.385,.154,.586,.483,.812,1.06,.666,.918,.474,.233,.486,.057,.618,.028,.84,.18]]],
    o:[.596,[[.5,.363,.367,.523,.203,.491,.073,.28,.098,.064,.249,.018,.456,.162,.509,.391,.451,.507,.358,.381,.478,.256,.688,.377]]],
    a:[.611,[[.521,.369,.394,.513,.233,.488,.067,.244,.098,.031,.252,.026,.551,.494,.451,.118,.52,.014,.699,.191]]]
  }
  let x=1.32
  for(const ch of 'Bem-vindo ao'){
    if(ch===' '){x-=.167;continue}
    const [span,paths]=strokes[ch]
    for(const path of paths)for(let j=2;j<path.length;j+=2){
      const p=(i:number)=>f.at(x-.506*path[i],1.939+.451*path[i+1],.073)
      b.rod(p(j-2),p(j),.014,blue,5)
    }
    x-=span*.506
  }
}

function board(b:Site,f:Frame){
  const g=atGround(f,b.w,2.244,3.446)
  const pale=0xd9dfda
  for(const side of [-1,1]){
    const s=side*3.212
    g.upright(s,-.24,0,2.893,.069,iron,9)
    g.upright(s,-.104,0,.348,.14,concrete,8)
    g.upright(s,2.636,0,.041,.078,0x737d77,9)
  }
  g.box(0,1.65,0,6.354,1.965,.102,pale,Mat.Aluminium)
  for(const h of [.73,2.566])g.box(0,h,-.087,6.4,.066,.079,iron)
  for(const s of [-2.914,-1.49,0,1.49,2.914])g.box(s,1.65,-.069,.048,1.862,.043,0x6e7f7e)
  b.wall(g,0,0,6.55,.152)
  const navy=0x183454
  letters(g,'PARQUE AERONÁUTICO',-.522,1.351,.052,5.046,.465,.016,0x1b3d68,0,.073)
  welcome(b,g)

  // An abbreviated shield, built from geometry at the scale of the panel.
  const s=2.549
  g.box(s,1.832,.067,.789,.765,.027,navy)
  const shield=(a:number,r:number,z:number)=>g.at(s+r*Math.cos(a),1.458+r*Math.sin(a),z)
  for(let i=0;i<16;i++){
    const a=Math.PI+i*Math.PI/16,d=a+Math.PI/16
    b.triangle(g.at(s,1.458,.08),shield(a,.394,.08),shield(d,.394,.08),navy)
    b.rod(shield(a,.394,.087),shield(d,.394,.087),.012,0xd9b74c,4)
  }
  g.panel(s,1.646,.084,.706,.653,0x28538b)
  letters(g,'PAMA LS',s,2.099,.084,.645,.112,.014,pale)
  const p=(i:number)=>shield(Math.PI*(i/5+.5),i%2?.082:.212,.105)
  for(let i=0;i<10;i++){
    const a=p(i),d=p(i+1),hub=g.at(s,1.592,.114)
    a[1]+=.134;d[1]+=.134
    b.triangle(a,d,hub,i%2?0xe3ca6a:0xf4e5ad)
  }
  for(const k of [-1,1])for(let j=0;j<3;j++)
    g.box(s+k*.214,1.606+j*.049,.109,.122+j*.041,.03,.014,0xc9d4de)
}

function landscaping(b:Site,f:Frame){
  const rng=random(1378)
  const path=[[-10.76,4.864],[8.34,4.864],[9.377,3.742],[9.095,-2.08],[9.6,-4.6],
    [9.431,-6.86],[7.22,-8.57],[2.95,-9.865],[-2.42,-9.47],[-6.878,-7.875],
    [-8.492,-4.88],[-10.493,-1.691],[-11.575,1.614]]
  cover(b,path.flatMap(([s,t])=>{
    const p=f.at(s,0,t)
    return [p[0],p[2]]
  }),.092,0x7c9047,Mat.Grass)
  const ground=(s:number,t:number,h=0)=>{
    const p=f.at(s,0,t)
    p[1]=b.w.terrain.y(p[0],p[2])+h
    return p
  }
  // Follow the crossfall all the way around the island. Leave two openings
  // in the low hedge to the street so the virtual visitor can loop around.
  for(let j=0;j<path.length;j++){
    const [s,t]=path[j],[u,v]=path[(j+1)%path.length]
    const n=Math.ceil(Math.hypot(u-s,v-t)/.68)
    for(let k=0;k<n;k++){
      const x=s+(u-s)*k/n,z=t+(v-t)*k/n
      const q=(i:number,h:number)=>ground(x+(u-s)*i/n,z+(v-t)*i/n,h)
      b.quad(q(0,-.032),q(0,.098),q(1,.098),q(1,-.032),concrete)
      if(j===0&&(Math.abs(x-7.23)<1.11||Math.abs(x+6.62)<1.091))continue
      if(j===2&&Math.abs(z+.49)<1.239||j===7&&Math.abs(x+.38)<1.16)continue
      const col=j===0||j===12?0x748e39:0x51763b
      const p=ground(x*.961,z*.951,.207)
      oval(b,p,.514,.215+rng()*.077,.478,tint(col,.88+rng()*.36),Mat.Leaves,9,5,.31,k+87*j)
      if(j===0||j===12){
        for(let i=0;i<12;i++){
          const hue=i%3?0xec9443:0xc35925
          const flower=ground(x+.68*rng(),z-.023+rng()*.14,.338+.095*rng())
          oval(b,flower,.051,.052,.051,hue,Mat.Leaves,4,3,.41,k*47+i)
        }
      }
    }
  }
  // Three tiers of clipped shrubs on the uphill side of the lawn.
  for(const [s,t,r,h] of [[-4.4,-4.637,1.21,1.76],[-6.31,-3.101,.86,1.32],[-6.1,.11,.88,.826],
      [4.646,-4.875,1.019,1.583],[5.861,-5.586,.608,1.105],[5.182,-3.508,.677,.871],
      [-2.97,-6.044,.704,.735],[1.02,-7.758,.6,.675],[6.198,2.212,.665,.889],[-8.338,2.712,.985,.607]]){
    const q=ground(s,t,.079)
    shrub(b,q,r,h,Math.floor(20165*r),h>1.2?0x416233:0x6e8731)
    b.post(q,r*.951)
  }
  for(let j=0;j<6;j++){
    const q=ground(-.18+j*.952,3.17,.078)
    for(let i=0;i<12;i++){
      const a=i*2.39996,rad=.19+.234*rng(),h=.28+.459*rng()
      const c=Math.cos(a),d=Math.sin(a)
      const stem:V=[q[0]+rad*c*.376,q[1]+h*.82,q[2]+rad*d*.376]
      const left:V=[stem[0]+.064*d,stem[1],stem[2]-.064*c],right:V=[stem[0]-.064*d,stem[1],stem[2]+.064*c]
      const tip:V=[q[0]+rad*c,q[1]+h,q[2]+rad*d]
      b.triangle(q,left,right,0x486339,Mat.Leaves)
      b.triangle(left,tip,right,0x5e7b3d,Mat.Leaves)
    }
  }
}

export function aviaozinho(b:Site){
  const f=new Frame(b,x,b.w.terrain.y(x,z),z,dx,dz)
  landscaping(b,f)
  const display=atGround(f,b.w,0,planeInset)
  stand(b,display)
  texan(b,display)
  board(b,f)
}

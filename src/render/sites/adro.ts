import { Frame, Mat, tint, type V } from '../batch.ts'
import { oval, shrub } from './garden.ts'
import { cross, relative } from './details.ts'
import { platform } from './plaza.ts'
import { arc, type Pair } from './masonry.ts'
import type { Site } from './site.ts'

const white=0xece4d4,grass=0x769743,azulejo=0x2468be,stone=0x9e8e7a
const adro=-.544

function fence(b:Site,f:Frame,a:Pair,c:Pair,mesh=true){
  const base=f.at(a[0],adro,a[1]),tip=f.at(c[0],adro,c[1])
  const length=Math.hypot(base[0]-tip[0],base[2]-tip[2])
  const u=new Frame(b,...base,(tip[0]-base[0])/length,(tip[2]-base[2])/length)
  const n=Math.ceil(length/2.49)
  b.access.fence(base,tip,.057)
  if(mesh){
    u.panel(length/2,.607,0,length,1.114,white,Mat.Net)
    for(const y of [.071,1.155])u.box(length/2,y,0,length,.031,.031,white)
    for(let j=0;j<=n;j++)u.upright(j/n*length,-.093,0,1.297,.028,white,6)
  }
  u.box(length*.5,-.061,0,length,.161,.199,white,Mat.Plaster)
  // Broken courses of exposed stone below the wrought-iron fence.
  if(a[0]<-8&&c[0]<-8){
    u.box(length*.5,-1.135,0,length,2.072,.29,0x533627)
    for(let j=0;j<9;j++) {
      const cols=Math.round(length/(.34+.037*(j%5)))
      for(let i=0;i<cols;i++){
        const c=tint(0x9b6347,.69+.53*(.5+.5*Math.sin(j*706+i*173)))
        u.box((i+.5)*length/cols,-.223-.197*j,0,length/cols-.012,.181,.341+.062*Math.sin(j*311+i*674),c,Mat.Stone)
      }
    }
  }
}

function topiary(b:Site,f:Frame,s:number,t:number,h:number){
  const p=relative(f,s,adro,t)
  b.post(p.at(0,0,0),.119)
  p.upright(0,0,0,h*.853,.085,0x544634,7,.04,Mat.Bark)
  for(let i=-2;i<=2;i++)b.rod(p.at(0,.45,0),p.at(i*.175*h,.808*h,Math.sin(i*7.91)*.226*h),.034,0x544634,6,.014)
  p.upright(0,.419*h,0,.533*h,.196*h,0x455627,12,.532*h,Mat.Leaves)
  oval(b,p.at(0,h*.919,0),h*.54,h*.13,h*.52,0x597334,Mat.Leaves,19,8,.19)
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6
    oval(b,p.at(h*.383*Math.cos(a),h*.838,h*.383*Math.sin(a)),.141*h,.144*h,.161*h,0x506423,Mat.Leaves,7,5,.31,i+9)
  }
}

export function chapelYard(b:Site,f:Frame){
  // A raised, walled forecourt fits between the two independently mapped streets.
  const a:Pair=[-.754,6],d:Pair=[-11.529,6],e:Pair=[-13.77,-19.792],g:Pair=[6.665,-19.792]
  const path:Pair[]=[a,d,e,g,[6.63,-7.508],[4.118,-3.42],[2.719,-.148]]
  platform(b,f,path,adro,2.45,grass,Mat.Grass,0xbba387)
  for(const [v,u] of [[d,e],[e,g],[g,path[4]],[path[4],path[5]],[path[5],path[6]],[path[6],a]]){
    fence(b,f,v,u)
  }
  fence(b,f,a,[-1.935,6]);fence(b,f,[-3.87,6],d)
  // The timber floor ends at t=.0215. A narrow stone threshold spans the
  // joint with the first chord of the curved tread at t=.043.
  b.slab(f,0,.004,.022,2.144,.163,.078,stone,Mat.Stone)
  // Two curved treads and a half-round doorstep.
  for(let i=0;i<3;i++){
    const r=1.622-.176*i
    const disc=arc(0,.043,r,r*.824,0,Math.PI,26)
    const h=adro+.177*(i+1)
    platform(b,f,disc,h,.204,0x6a6053,Mat.Stone,azulejo)
  }
  platform(b,f,[[.708,.73],[-1.151,.73],[-3.836,6],[-1.948,6]],adro+.014,.048,stone,Mat.Stone)
  // Side entrance and paving between the chapel and the annex.
  platform(b,f,[[-3.68,.455],[-8.324,.455],[-8.324,-19.326],[-3.68,-19.326]],adro+.016,.091,0xbeab90,Mat.Stone)
  const u=relative(f,-4.86,0,-7.492)
  for(let i=0;i<3;i++)b.slab(u,0,adro+.178*(3-i),.284+i*.286,1.681,.355,.194,stone,Mat.Stone)

  // The approach slopes down towards the point of the triangular plot.
  const end=f.at(-8.94,0,18.484),landing=b.w.terrain.y(end[0],end[2])+.182-f.y
  const foot=(s:number,t:number,y:number)=>f.at(s,y,t)
  const point=(side:number,k:number,level=0)=>foot(-2.892-6.048*k+side*(.94-.042*k),6+k*12.484,
    adro+.014+(landing-adro-.014)*k+level)
  b.deck(point(-1,0),point(1,0),point(1,1),point(-1,1),stone,Mat.Stone,1.89,13.875)
  for(const side of [-1,1]){
    const s=side===1?a:d
    const p=foot(s[0],s[1],adro),r=side===1?foot(-7.69,16.75,landing+.26):foot(-10.388,17.155,landing+.36)
    const l=point(side,0),v=point(side,1),low=(a:V):V=>[a[0],a[1]-2.052,a[2]]
    b.deck(p,l,v,r,grass,Mat.Grass,3,12)
    for(const [q,k] of [[p,r],[r,v],[l,v]]){
      b.quad(low(q),low(k),k,q,white,Mat.Plaster,1,2)
      const up=(v:V):V=>[v[0],v[1]+.011,v[2]]
      b.rod(up(q),up(k),.072,white,5)
      if(q!==l)b.access.fence(q,k,.072)
    }
  }
  const timber=relative(f,-1.595,adro-.073,6.798)
  b.post(timber.at(0,0,0),.233)
  timber.box(0,.169,0,.539,.382,.526,0x968d82,Mat.Stone)
  cross(timber,0,.348,0,5.943,.171,0x42352a)
  topiary(b,f,-1.344,5.959,1.717)
  topiary(b,f,-5.511,5.95,1.494)
  topiary(b,f,-10.179,5.944,1.593)
  for(const [s,t] of [[-3.278,1.533],[-2.655,1.588],[-7.546,4.969],[-8.31,4.846],[-9.11,-6.598]]){
    shrub(b,f.at(s,adro,t),.432,.58,Math.abs(Math.round(t*437)))
  }
}

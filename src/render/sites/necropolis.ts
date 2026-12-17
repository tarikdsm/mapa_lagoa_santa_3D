import { random } from '../../world/geo.ts'
import { Frame, Mat, tint } from '../batch.ts'
import { palm } from '../furniture.ts'
import { cross, relative } from './details.ts'
import { shrub, oval } from './garden.ts'
import { letters } from './letters.ts'
import { bust } from './monument.ts'
import { pequizeiro } from './pequi.ts'
import { cover } from './plaza.ts'
import { atGround, type Site } from './site.ts'

const axis=[-1289.92,-1768.92,-.772458769632173,.6350649173260553] as const
const white=0xe9e3d9,iron=0x344438,stone=0x968e81,dark=0x564939
export function gardenPoint(s:number,t:number){
  const [x,z,u,v]=axis
  return [x+s*u+t*v,0,z+s*v-t*u] as [number,number,number]
}

function enclosure(b:Site,f:Frame) {
  const wall=(s:number,t:number,d:number,side:number,thickness=.222)=>{
    const part=relative(f,s,0,t,side),n=Math.round(d/3.55)
    for(let i=0;i<n;i++){
      const a=atGround(part,b.w,(i+.5)*d/n-d*.5,0)
      const width=d/n
      a.box(0,.813,0,width+.015,2.064,thickness,white,Mat.Plaster)
      a.box(0,1.864,0,width+.021,.078,thickness+.08,0xd8d3c6)
      a.box(0,.054,0,width+.01,.18,thickness+.04,0xb7ad9d,Mat.Stone)
      a.box(width/2,.794,0,.256,2.152,thickness+.098,white,Mat.Plaster)
    }
    b.wall(part,0,0,d,thickness)
  }
  wall(-14.75,-17.96,35.92,1)
  wall(13.55,-17.96,35.92,1)
  wall(-.6,-35.92,28.3,0)
  for(const dir of [-1,1]){
    const last=dir<0?14.75:13.55
    wall(dir*(last+1.02)*.5,0,last-1.02,0)
    const p=atGround(f,b.w,dir*.989,0)
    p.box(0,1.247,0,.54,2.716,.5,white,Mat.Plaster)
    p.box(0,2.617,0,.612,.084,.562,white)
    for(let i=0;i<5;i++)p.box(0,2.668+i*.027,0,.52-i*.044,.028,.48-i*.056,white)
    const left=p.at(dir*.261,2.53,.119),right=p.at(dir*1.61,1.853,.119)
    b.triangle(left,right,p.at(dir*.261,1.694,.119),white,Mat.Plaster,[0,.813,1.35,.143,0,0])
    const back=p.at(dir*.261,2.53,-.119),edge=p.at(dir*1.61,1.853,-.119)
    b.triangle(back,edge,p.at(dir*.261,1.694,-.119),white,Mat.Plaster,[0,.813,1.35,.143,0,0])
    b.quad(back,left,right,edge,white)
    b.rod(left,right,.045,white,6)
    b.post(p.at(0,0),.265)
    const plate=atGround(f,b.w,dir*1.988,0)
    plate.box(0,1.48,.153,1.328,.351,.044,0x182448)
    const title=dir===1?'TÚMULO P. W. LUND':'PETER WILHELM LUND'
    letters(plate,title,0,dir===1?1.48:1.545,.176,1.196,.092,.004,white)
    if(dir<0){
      letters(plate,'1801 - 1880',0,1.401,.176,.61,.064,.003,white)
      p.box(0,1.36,.258,.356,.597,.022,0xdfdcd1)
      p.box(0,1.586,.272,.338,.083,.009,0x96382a)
      for(let i=0;i<6;i++)p.box(.015,1.518-i*.076,.274,.247-i%3*.035,.02,.007,0x70756a)
    }
  }
  // One hinged leaf is turned fully inward so the path remains open.
  const gate=relative(atGround(f,b.w,.7,-.711),0,0,0,1)
  for(let j=-5;j<=5;j++){
    const h=2.409+.161*Math.cos(j*.31)
    gate.upright(j*.136,0,0,h,.013,iron)
    gate.upright(j*.136,h-.064,0,.131,.028,iron,5,.003)
  }
  for(const h of [.145,.78,2.242])gate.box(0,h,0,1.394,.038,.041,iron)
  b.wall(gate,0,0,1.387,.037)
}

function tablet(f:Frame,title:string,subtitle:string,black=false){
  const b=f.b as Site
  f.box(0,.358,0,.687,1.039,.612,0xd3cab9,Mat.Marble)
  const ground=black?0x49473e:0xe9dfce,fg=black?0xe6d9ac:0x4f423d
  const panel=(q:number,y:number,r:number,w:number,d:number,c:number)=>{
    const p=(s:number,v:number)=>f.at(s,y-.489*v,v)
    for(const s of [-1,1]){
      b.quad(p(w*s,-d),p(w*s,d),f.at(s*w,y-r-.489*d,d),f.at(s*w,y-r+.489*d,-d),c)
      b.quad(p(w,d*s),p(-w,d*s),f.at(-w,y-r-.489*d*s,d*s),f.at(w,y-r-.489*d*s,d*s),c)
    }
    b.quad(p(w,d),p(-w,d),p(-w,-d),p(w,-d),c,Mat.Marble,q,q)
  }
  panel(.79,1.031,.281,.411,.39,0xe0d7ca)
  panel(.56,1.055,.026,.321,.244,ground)
  // Rotate the raised inscriptions to the slope of the commemorative stone.
  const first=b.count
  letters(f,title,0,.061,0,.568,.058,.004,fg)
  letters(f,subtitle,0,-.044,0,.52,.043,.004,fg)
  for(let i=first;i<b.count;i++){
    const p=3*i,y=b.positions[p+1]-f.y
    const depth=(b.positions[p]-f.x)*f.dz-(b.positions[p+2]-f.z)*f.dx
    const dz=-.8983*y-.561*depth
    b.positions[p]+=dz*f.dz
    b.positions[p+1]=f.y+1.058+.4392*y+.8983*depth
    b.positions[p+2]-=dz*f.dx
  }
  b.wall(f,0,0,.67,.618)
}
function stele(b:Site,f:Frame) {
  // Memorial to Lund on a stepped granite base. The enclosure around it is planted.
  f.box(0,-.094,0,1.86,.568,1.448,stone,Mat.Stone)
  f.box(0,.305,0,1.216,.239,.982,stone,Mat.Stone)
  f.box(0,1.367,0,.634,1.932,.582,0x878076,Mat.Stone)
  f.box(0,2.357,0,.731,.118,.674,stone,Mat.Stone)
  bust(b,f,2.41)
  for(const [h,height,c] of [[.621,.267,0x50453d],[1.329,.375,0x635849],[1.81,.534,0x937c5a]]){
    f.box(0,h,.309,.49,height,.044,c,Mat.Bronze)
    f.box(0,h,.334,.438,height-.046,.018,tint(c,1.176),Mat.Bronze)
    if(h>1.76)letters(f,'PETER LUND',0,1.92,.344,.387,.052,.004,dark)
    for(let j=0;j<6;j++){
      const y=h-.34*height+j*(h>1.76?.075:.127)*height
      f.box(0,y,.345,.373-(j*j%5)*.019,.011,.005,tint(c,.755))
    }
    for(const d of [-.221,.221])for(const e of [-1,1])
      oval(b,f.at(d,h+e*(height*.5-.025),.334),.008,.008,.008,0xb5965b)
  }
  b.wall(f,0,0,1.79,1.447)
  for(const side of [-1,1])for(let j=0;j<14;j++){
    const p=side*1.044,t=-.722+j*.105
    f.box(p,.006,t,.212,.048,.108,0x674631)
    for(let k=-1;k<2;k++)b.rod(f.at(p,.013,t),f.at(p+k*.094,.189+.09*Math.sin(j*31+k),t+.036),.028,0x748251,4,.002)
  }
}
function angel(b:Site,f:Frame){
  const gray=0xb8b09e
  f.box(0,.021,0,.533,.413,.496,gray,Mat.Stone)
  // Faceted wings and joined hands. Front and back have different reliefs.
  const rings=[[.216,.14,.121],[.899,.204,.165],[1.358,.244,.157],[1.454,.172,.128],
    [1.499,.216,.142],[1.706,.215,.172],[1.906,.128,.136],[1.957,.051,.073]]
  for(let i=1;i<rings.length;i++){
    const at=(j:number,k:number)=>f.at(Math.cos(k*Math.PI/5)*rings[j][1],rings[j][0],Math.sin(k*Math.PI/5)*rings[j][2])
    for(let j=0;j<10;j++)b.quad(at(i-1,j),at(i-1,j+1),at(i,j+1),at(i,j),gray,Mat.Stone)
  }
  for(const side of [-1,1]){
    const g=relative(f,0,0,0,side===1?0:2)
    for(const d of [-1,1]){
      const line=(x:number,y:number,u:number,v:number,t=.142)=>b.rod(g.at(x*d,y,t),g.at(u*d,v,t),.011,0x7b7767,4)
      line(.116,.236,0,.812,.104)
      line(0,.895,.199,1.32,.113)
      line(0,1.47,.164,1.595)
      line(.018,1.685,.123,1.893)
      b.triangle(g.at(d*.022,1.42,.173),g.at(.222*d,1.491,.102),g.at(.198*d,1.79,.116),0xc9bcab,Mat.Stone)
    }
  }
  oval(b,f.at(0,1.847,.145),.076,.1,.053,0xc7bca6,Mat.Stone)
  for(const d of [-1,1]){
    oval(b,f.at(d*.029,1.855,.197),.016,.006,.008,0x5d5c52)
    b.rod(f.at(0,1.62,.19),f.at(d*.121,1.539,.159),.018,white,6,.031)
  }
  b.post(f.at(0,0),.251)
}
function warming(b:Site,f:Frame){
  f.box(0,.011,0,1.311,.477,.873,stone,Mat.Stone)
  f.box(0,1.273,0,1.018,2.076,.694,0xb7ae99,Mat.Stone)
  f.box(0,1.8,.36,.433,.587,.071,0x55473b,Mat.Bronze)
  f.box(0,1.509,.407,.291,.063,.026,0x84715b,Mat.Bronze)
  oval(b,f.at(0,1.836,.392),.141,.192,.12,0x8a775f,Mat.Bronze,13,7,.155)
  for(const d of [-1,1]){
    oval(b,f.at(d*.048,1.853,.497),.039,.018,.015,dark,Mat.Bronze)
    oval(b,f.at(d*.048,1.78,.499),.055,.022,.021,dark,Mat.Bronze)
  }
  oval(b,f.at(0,1.816,.512),.026,.031,.029,0x988163,Mat.Bronze)
  letters(f,'EUGENE WARMING',0,1.223,.35,.87,.077,.006,0x665746)
  for(let i=0;i<8;i++)f.box(0,1.09-i*.082,.349,.79-.064*(i%4),.018,.006,0x91846f)
  b.wall(f,0,0,1.307,.862)
}
export function necropolis(b:Site) {
  const [x,z,d,e]=axis
  const f=new Frame(b,x,0,z,d,e)
  const patch=(s:number,t:number,w:number,depth:number,lift:number,c:number,m:number)=>{
    const flat=[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([u,v])=>{
      const [x,,z]=f.at(s+u*w*.5,0,t+v*depth*.5);return [x,z]
    })
    cover(b,flat,lift,c,m)
  }
  patch(-.6,-17.97,28.3,35.82,.055,0x799047,Mat.Grass)
  patch(-.6,.366,28.27,1.11,.137,0x9e968c,Mat.Paver)
  patch(0,-6.664,1.96,12.96,.099,0xb6a28c,Mat.Stone)
  patch(0,-17.87,8.41,9.231,.103,0xc1ae97,Mat.Stone)
  patch(8.81,-18.67,9,9.88,.072,0x85603d,Mat.Earth)
  enclosure(b,f)
  const base=(s:number,t:number,lift=.06)=>atGround(f,b.w,s,t,lift)
  const kerb=(s:number,t:number,w:number,side:number)=>{
    const p=relative(base(s,t),0,0,0,side)
    for(let i=0;i<Math.ceil(w/1.26);i++){
      const d=w/Math.ceil(w/1.26)
      const k=atGround(p,b.w,(i+.5)*d-w/2,0)
      k.box(0,.148,0,d+.006,.431,.202,0xac9881,Mat.Stone)
      b.slab(k,0,.377,0,d+.004,.249,.058,0xc2b096,Mat.Stone)
    }
  }
  for(const side of [-1,1]){
    kerb(side*4.198,-17.87,9.219,1)
    kerb(side*2.61,-13.253,3.186,0)
  }
  kerb(1.331,-22.47,5.688,0)
  stele(b,base(0,-18.1,.113))
  tablet(base(.062,-19.87,.112),'P. BRANDT - W. BEHRENS','J. R. MULLER')
  tablet(base(-5.789,-17.61),'PETER WILHELM LUND','1801 - 1880',true)
  const crucifix=base(-5.952,-20.673)
  cross(crucifix,0,0,0,2.956,.087,0x563a2b)
  b.post(crucifix.at(0,0),.067)
  angel(b,base(-6.95,-26.97))
  warming(b,base(8.468,-16.43))
  pequizeiro(b,base(8.46,-21.52))
  for(const [s,t] of [[6.21,-19.57],[10.91,-20.37]]){
    const k=base(s,t)
    for(const d of [-1,1])k.box(.669*d,.147,0,.205,.532,.451,0x968171,Mat.Stone)
    k.box(0,.444,0,1.806,.103,.538,0xb0a18e,Mat.Stone)
    b.wall(k,0,0,1.75,.52)
  }
  // Leaf litter follows the slope below the largest canopy.
  const rng=random(76453)
  for(let i=0;i<970;i++){
    const s=4.59+8.51*rng(),t=-23.73+8.78*rng()
    const p=base(s,t,.081+rng()*.008),r=.043+.057*rng(),d=.028+.036*rng()
    const a=relative(p,0,0,0,rng()*4)
    b.quad(a.at(-r,0),a.at(.014,.007,d),a.at(r,.006),a.at(-.009,.003,-d),tint(i%5?0xb07b44:0x687039,.63+rng()*.77))
  }
  for(const [s,t,h] of [[-2.92,.617,7.89],[-9.59,-2,8.87],[-5.316,-12.673,8.67],
    [5.18,-8.2,9.1],[-11.76,-30.14,9.512],[11.58,-33.06,9.67]]){
    const p=base(s,t)
    palm(b,p.x,p.y,p.z,h,Math.round(s*516))
    b.post(p.at(0,0),.208)
  }
  for(const side of [-1,1]){
    for(let j=0;j<14;j++){
      const s=side*4.646,t=-13.574-j*.611
      shrub(b,base(s,t).at(0,0),.36,.494+.118*Math.sin(j*17),71*j+31,0x748837)
    }
  }
}

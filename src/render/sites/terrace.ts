import { triangles } from '../../world/shell.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { letters } from './letters.ts'
import { relative } from './details.ts'
import { type Pair, prism } from './masonry.ts'
import { type Site, tau } from './site.ts'

const chrome=0x969d9b,rattan=0x443831,slat=0x493c35

/** Flush lift doors. The link between floors is a virtual transfer. */
export function elevator(b:Site,f:Frame,floor:string,label:string){
  f.box(0,1.216,.026,1.886,2.432,.087,0x333b40)
  for(const side of [-1,1]){
    f.box(side*.383,1.134,.082,.754,2.243,.089,side<0?0x9da3a3:0xa1acab)
    f.box(side*.864,1.21,.124,.203,2.422,.18,0xbdbeb9,Mat.Metal)
    f.box(side*.222,1.12,.134,.013,2.213,.014,0xc9ccc7)
  }
  f.box(0,2.327,.137,1.755,.221,.142,0x787b76)
  f.box(0,2.346,.213,.383,.147,.045,0x1b2727)
  letters(f,floor,0,2.342,.239,.075*floor.length,.093,.006,0xd7f7c9)
  letters(f,label,0,2.606,.056,1.587,.122,.021,0x393532)
  f.box(-1.157,1.082,.102,.175,.462,.056,chrome)
  for(const i of [-1,1])f.box(-1.157,1.082+i*.072,.139,.057,.054,.034,i<0?0x374044:0xedbf64,Mat.Lamp)
  f.box(0,.016,.097,1.739,.035,.28,0xa2a397)
  b.wall(f,0,.121,1.941,.203)
}
/** Glass panes sit between the upright profiles. The frame origin is at the sill. */
export function balustrade(b:Site,f:Frame,width:number,height=1.067,walk=true){
  const n=Math.ceil(width/1.51),span=width/n
  f.box(0,.041,0,width,.082,.136,chrome)
  b.rod(f.at(-width*.5,height),f.at(width*.5,height),.037,0xd5dbd8,8,.037,0,true)
  for(let j=0;j<=n;j++){
    const x=span*j-width*.5
    f.box(x,height*.5,0,.038,height,.064,chrome)
    if(j)b.glass.quad(f.at(x-span+.023,.086),f.at(x-.023,.086),f.at(x-.023,height-.035),
      f.at(x-span+.023,height-.035),0x96cecc,Mat.Crystal)
  }
  if(walk)b.wall(f,0,0,width,.054)
}

export function sunshade(b:Site,f:Frame,size:number,c:number,y=2.246,round=4){
  f.box(0,.075,0,.409,.15,.409,0x483f3c,Mat.Slab)
  f.upright(0,.079,0,y+.204,.027,0x61463a,9,.022)
  b.post(f.at(0,0),.089)
  const n=round,r=size*(n===4?.678:.493)
  const top=f.at(0,y+.334),mid=f.at(0,y-.366)
  for(let i=0;i<n;i++){
    const points=(k:number,h:number,radius:number)=>f.at(
      radius*Math.cos(tau*k/n+Math.PI/4),y+h,radius*Math.sin(tau*k/n+Math.PI/4))
    const a=points(i,0,r),d=points(i+1,0,r)
    const q=points(i+.5,-.068,r*Math.cos(Math.PI/n))
    b.triangle(a,q,top,tint(c,.914),Mat.Canvas,[0,0,.5,0,0,1])
    b.triangle(q,d,top,tint(c,1.052),Mat.Canvas,[.5,0,1,0,0,1])
    b.rod(top,a,.016,0x422f22,5)
    b.rod(mid,points(i,.123,r*.603),.015,0x5e4332,5)
    b.rod(a,q,.01,tint(c,1.22),4)
    b.rod(q,d,.01,tint(c,1.22),4)
  }
}

export function lounger(b:Site,f:Frame,c=0x383238,walk=true){
  for(const side of [-1,1]){
    for(const z of [-.789,.049,.733])f.box(side*.313,.169,z,.042,.383,.045,rattan)
    b.rod(f.at(side*.307,.327,-.331),f.at(side*.307,.844,-.912),.027,rattan,6)
    f.box(side*.311,.317,.207,.047,.052,1.375,rattan)
    for(const z of [-.458,.15])f.box(side*.343,.433,z,.033,.211,.036,rattan)
    f.box(side*.343,.548,-.158,.057,.038,.658,rattan)
  }
  f.box(0,.344,.271,.627,.074,1.214,c,Mat.Canvas)
  for(let j=0;j<2;j++){
    const pt=(s:number,a:number)=>f.at(s,.376+.515*a-j*.048,-.338-.579*a)
    b.quad(pt(-.327,0),pt(.327,0),pt(.327,1),pt(-.327,1),c,Mat.Canvas)
  }
  for(let j=0;j<19;j++)f.box(0,.3825,.856-j*.063,.611,.003,.006,tint(c,1.31))
  if(walk)b.wall(relative(f,0,0,0,1),0,0,1.336,.565)
}

export function chair(b:Site,f:Frame,c=slat){
  for(const side of [-1,1])for(const d of [-1,1]){
    const a=side*.201
    b.rod(f.at(a,.449,d*.193),f.at(a*1.27,.006,d*.242),.021,c,5)
    if(d<0){
      b.rod(f.at(a,.416,-.19),f.at(a*1.16,.837,-.279),.023,c,5)
      f.box(a*1.16,.619,-.016,.051,.032,.41,c)
    }else b.rod(f.at(a*1.13,.621,.167),f.at(a,.393,.156),.014,c,5)
  }
  f.box(0,.412,0,.449,.059,.439,c,Mat.Canvas)
  f.box(0,.702,-.257,.427,.247,.027,c,Mat.Canvas)
  b.post(f.at(0,0),.235)
}

export function cafeTable(b:Site,f:Frame,n=3,c=slat,wood=false){
  f.upright(0,.011,0,.045,.252,c,10)
  f.upright(0,.04,0,.678,.047,c,7,.031)
  f.upright(0,.706,0,.052,.474,c,19,.477,wood?Mat.Wood:0)
  for(let j=-4;j<=4;j++)f.box(0,.759,j*.093,Math.sqrt(.469**2-(j*.093)**2)*2,.004,.006,tint(c,.741))
  b.post(f.at(0,0),.435)
  for(let j=0;j<n;j++)chair(b,relative(relative(f,0,0,0,4*j/n),0,0,-.731),tint(c,1.146))
}

/** Open a real recess in the patio. Coping, vertical ceramic lining, underwater
 * floor, caustics, and a transparent reflective surface occupy different heights. */
export function plunge(b:Site,f:Frame,court:Pair[],outline:Pair[],depth=1.34,tile=0x247cb7){
  b.access.exclude(outline.map(([s,t])=>f.at(s,0,t)))
  const pts=[...court,...outline]
  const point=(i:number,h:number)=>f.at(pts[i][0],h,pts[i][1])
  const deck=triangles(court.flat(),[outline.flat()])
  for(const [i,j,k] of deck){
    const p=point(i,0),q=point(j,0),r=point(k,0)
    b.triangle(p,q,r,0xe1d7c7,Mat.Stone,[...pts[i],...pts[j],...pts[k]])
    b.access.triangle(p,q,r)
  }
  const corner=(i:number,h:number)=>f.at(outline[i][0],h,outline[i][1])
  for(const [i,j,k] of triangles(outline.flat())){
    const uv=[...outline[i],...outline[j],...outline[k]]
    b.triangle(corner(i,-depth),corner(j,-depth),corner(k,-depth),tile,Mat.LagoonTile,uv)
    b.pool.triangle(corner(i,-.094),corner(j,-.094),corner(k,-.094),0x47cadd,Mat.Pool,uv)
  }
  for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const a=corner(j,0),d=corner(i,0)
    const span=Math.hypot(a[0]-d[0],a[2]-d[2])
    b.quad(corner(j,-depth),corner(i,-depth),d,a,tint(tile,.811),Mat.LagoonTile,span,depth)
    b.box((a[0]+d[0])*.5,f.y-.006,(a[2]+d[2])*.5,span+.089,.063,.22,0xf5f1db,Mat.Marble,
      (d[0]-a[0])/span,(d[2]-a[2])/span)
    b.access.fence(a,d,.048)
  }
}

export function ladder(b:Site,f:Frame){
  for(const s of [-.27,.27]){
    let p=f.at(s,-.1,-.368)
    for(let j=0;j<=12;j++){
      const t=(j/12-.5)*Math.PI
      const q=f.at(s,.428+Math.cos(t)*.372,.014+Math.sin(t)*.382)
      b.rod(p,q,.028,chrome,7);p=q
    }
    b.rod(p,f.at(s,-1.264,.396),.028,chrome,7)
    f.upright(s,0,-.368,.067,.079,chrome,8,.048)
    b.post(f.at(s,0,-.368),.044)
  }
  for(let k=0;k<4;k++)f.box(0,-.18-.272*k,.396,.538,.037,.147,chrome)
}

export function planter(b:Site,f:Frame,width:number,depth:number,h:number,c:number){
  const r=width*.5,d=depth*.5
  prism(f,[[-r,-d],[r,-d],[r,d],[-r,d]],-.02,h,c,Mat.Plaster,0x4c4132,0,true)
  for(const j of [-1,1]){
    f.box(0,h,j*d,width+.06,.078,.088,0xd0c0ad,Mat.Slab)
    f.box(j*r,h,0,.091,.08,depth+.06,0xd0c0ad,Mat.Slab)
  }
}

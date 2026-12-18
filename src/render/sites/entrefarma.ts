import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { daher, ground, handrail, pane } from './daher.ts'
import { letters } from './letters.ts'
import { extinguisher } from './fuel.ts'
import type { Site } from './site.ts'

const plum=0x281c47,navy=0x25265b,lime=0x84b11f,green=0x518b2c,yellow=0xffbc0e
const white=0xfaf9f3,cream=0xece6db,gray=0x7f8681,steel=0xc2c5bd,ink=0x202125
const products=[0xb3c9d2,0x80a567,0x49868b,0x5677a8,0xe6996e,0xcdcccc,0xc64f50,0xd2cf8d]
const width=10.715,depth=11.363,level=46.218

/** Curved green cross from the branch's window. Two intersecting ellipses. */
function cross(b:Site,f:Frame,r:number){
  for(const turn of [0,1]){
    const edge=(i:number)=>{
      const a=i*Math.PI/18,x=r*Math.cos(a),y=r*.419*Math.sin(a)
      return f.at(turn?y:x,turn?x:y,.019*turn)
    }
    for(let i=0;i<36;i++)b.rod(edge(i),edge(i+1),r*.111,green,6,r*.111,Mat.Neon)
  }
}

function window(b:Site,f:Frame){
  const w=width/2
  f.box(0,3.493,.01,width,.991,.322,white,Mat.Aluminium)
  f.box(0,2.972,.051,width,.091,.322,lime)
  f.box(0,4.059,.026,width,.194,.346,navy)
  f.box(0,4.13,.784,width,.174,1.77,white,Mat.Aluminium)
  f.box(0,4.261,1.649,width,.417,.135,plum,Mat.Aluminium)
  f.box(0,4.097,1.735,width,.091,.064,lime,Mat.Neon)
  for(const x of [-4.25,-2.124,0,2.124,4.25])f.box(x,4.021,.969,.842,.046,.252,white,Mat.Lamp)
  for(const i of [-1,1])f.box(i*4.132,3.494,.167,2.458,.995,.039,navy)
  cross(b,relative(f,2.382,3.556,.24),.352)
  letters(f,'Entrefarma',-.329,3.527,.18,4.342,.653,.051,navy,0,.031)
  letters(f,'04',-4.754,3.506,.191,.476,.356,.037,white)
  for(const s of [-w,-.679,2.103,w]){
    f.box(s,1.524,.018,.261,3.088,.34,white,Mat.Aluminium)
    b.post(f.at(s,0,0),.161)
    for(const [h,c] of [[1.777,plum],[1.583,lime]])f.box(s,h,.039,.269,.114,.341,c)
  }
  pane(b,f,3.761,0,0,3.09,2.956,steel)
  pane(b,f,-2.982,0,0,4.356,2.956,steel)
  pane(b,f,-.494,.014,-.107,.956,2.857,steel)
  f.box(.72,2.789,0,2.655,.334,.173,cream)
  f.box(.712,.007,-.565,1.864,.014,.936,plum,Mat.Linen)
  letters(f,'FARMÁCIA',3.754,1.898,.016,2.614,.38,.017,white)
  f.box(3.732,1.919,.003,3.056,.82,.025,plum)
  f.box(3.738,1.458,.013,3.064,.093,.024,lime)
  // Three contrasting panels to the right of the opening, as shown in 2023.
  f.box(-1.557,1.472,.066,1.546,2.872,.121,white)
  f.box(-1.557,.564,.129,1.547,1.088,.034,plum)
  f.box(-3.815,1.462,.029,2.634,2.822,.036,yellow)
  cross(b,relative(f,-1.567,1.545,.142),.307)
  letters(f,'Entrega',-1.565,2.313,.132,1.271,.324,.017,plum,0,.05)
  for(const v of [-.4,-.204,0,.204,.4])f.box(-1.559+v,.497,.148,.099,.031,.022,lime)
  f.box(-3.819,.557,.053,2.63,.957,.027,green)
  cross(b,relative(f,-3.829,1.969,.098),.566)
}

function gondola(b:Site,f:Frame,n:number,w:number,rows:number){
  const top=.176+.311*rows
  f.box(0,.094,0,w,.188,.671,plum)
  f.box(0,top*.5,0,w-.034,top,.141,light)
  for(const side of [-1,1])f.box(side*(w*.5-.036),top*.5,0,.051,top,.624,white)
  for(let j=0;j<rows;j++){
    const y=.201+j*.311
    f.box(0,y,0,w,.049,.699,white,Mat.Aluminium)
    f.box(0,y-.019,0,w,.033,.713,j%2?lime:navy)
    const count=Math.ceil(w/.674),span=(w-.104)/count
    for(let i=0;i<count;i++){
      const x=(i-count*.5+.5)*span,k=n*3+i+3*j,c=products[k%products.length]
      const h=[.234,.251,.259,.187][k%4]
      f.box(x,y+.023+.5*h,0,span-.012,h,.557,c,Mat.Packet)
      for(const t of [-.358,.358])f.box(x+.054,y,t,.104,.047,.014,(i+j+n)%4?white:yellow)
    }
  }
  f.box(0,top+.051,0,w+.013,.089,.695,light)
  b.solid(f,0,0,w,.712)
}
const light=0xe6e6dd

function inside(b:Site,f:Frame){
  const half=width*.5
  for(const s of [-1,1]){
    const g=relative(f,s*(half-.521),0,-5.697,-s)
    for(let i=-1;i<=1;i++)gondola(b,relative(g,i*3.54,0,0),2+i,3.489,6)
    g.box(0,2.448,-.034,10.608,.534,.355,plum)
    g.box(0,2.188,.139,10.618,.036,.182,lime)
    letters(g,s<0?'HIGIENE':'CUIDADOS',0,2.474,.149,2.193,.304,.022,white)
  }
  for(const [i,s] of [-.826,2.615].entries())for(const t of [-3.279,-6.178]){
    gondola(b,relative(f,s,0,t,1),i+2,2.683,4)
  }
  // Back shelving and a long staffed counter, with two payment terminals.
  gondola(b,relative(f,.184,0,-10.764),1,8.878,6)
  f.box(.134,2.466,-10.931,8.986,.47,.279,navy)
  letters(f,'FARMÁCIA',.139,2.471,-10.752,2.637,.319,.033,white)
  f.box(.053,.514,-9.084,7.452,1.028,.718,white)
  f.box(.053,.107,-9.084,7.494,.214,.734,plum)
  f.box(.053,.709,-9.084,7.527,.141,.741,lime)
  f.box(.053,1.043,-9.084,7.605,.099,.878,light,Mat.Marble)
  b.solid(f,.053,-9.084,7.59,.875)
  for(const s of [-2.115,2.117]){
    f.box(s,1.246,-9.054,.127,.34,.099,gray)
    f.box(s,1.5,-9.048,.637,.398,.083,ink)
    f.box(s+.586,1.181,-8.886,.199,.178,.273,plum)
    f.panel(s+.588,1.214,-8.737,.16,.071,0x62968b,Mat.Neon)
    for(const i of [-1,0,1])f.box(s+.594+i*.047,1.139,-8.739,.03,.026,.023,white)
  }
  const g=relative(f,3.956,0,-1.107,1)
  g.box(0,.428,0,.971,.857,.724,yellow)
  g.box(0,.903,0,1.017,.116,.801,light,Mat.Aluminium)
  g.box(0,.973,0,.878,.051,.679,0x5e7f8c,Mat.MirrorGlass)
  b.solid(g,0,0,1.018,.809)
  g.upright(.888,0,0,.476,.145,cream,12,.194)
  g.upright(.888,.468,0,.139,.202,yellow,12,.067)
  b.post(g.at(.888,0,0),.178)
  for(const x of [-3.419,0,3.411])for(let j=0;j<6;j++){
    const t=-.906-j*1.841
    f.box(x,3.072,t,1.777,.084,.31,steel)
    for(const d of [-.088,.088])f.box(x,3.011,t+d,1.653,.046,.087,white,Mat.Lamp)
  }
  for(let k=0;k<23;k++)f.box(0,3.116,-.092-.494*k,width,.02,.016,steel)
  extinguisher(f,-.522,-.362)
}

function shell(b:Site,f:Frame){
  b.slab(f,0,0,-5.161,width,depth+1.33,1.176,0xe9e1d9,Mat.FloorTile)
  for(const i of [-1,1]){
    const x=i*width*.5
    f.box(x,1.633,-depth*.5,.22,5.281,depth+.011,cream,Mat.Plaster)
    b.access.fence(f.at(x,0,0),f.at(x,0,-depth),.111)
  }
  f.box(0,1.653,-depth,width,5.241,.251,cream,Mat.Plaster)
  b.wall(f,0,-depth,width,.246)
  f.box(0,3.709,-depth*.5,width,1.176,depth+.122,white,Mat.Plaster)
  f.box(0,4.383,-depth*.5,width+.386,.216,depth+.688,0xbab7ad,Mat.Metal)
  window(b,f)
  inside(b,f)
}

/** The shop sits above the west edge of the filling station. A south ramp
 * along the railing reaches the same landing as the five short steps. */
function landing(b:Site,f:Frame){
  const lip=1.158,edge=2.332
  for(let k=0;k<5;k++){
    const t=lip+.1174+k*.2348,y=-(k+1)*.15
    b.slab(f,.999,y,t,2.529,.236,.631,cream,Mat.Slab)
    f.box(.999,y+.009,t+.079,2.498,.013,.047,yellow)
  }
  for(const s of [2.283,-.289]){
    handrail(b,relative(f,s,0,0,-1),lip,edge,0,0,-.749,gray)
  }
  handrail(b,f,-5.309,-.289,lip,0,0,gray)
  handrail(b,f,2.277,5.384,lip,0,0,gray)
  const north=5.317,south=12.308
  const top=(s:number)=>-.498*Math.max(0,Math.min(1,(s-north)/(south-north)))
  const u=(s:number,t:number)=>f.at(s,top(s),t)
  b.deck(u(north,-.441),u(south,-.441),u(south,lip),u(north,lip),0xb8aba0,Mat.Paver)
  for(const t of [-.441,lip]){
    handrail(b,f,north,south,t,0,-.498,gray)
    b.quad(u(north,t),u(south,t),f.at(south,-1.157,t),f.at(north,-1.157,t),cream,Mat.Slab)
  }
  for(const x of [-5.317,5.319])b.access.fence(f.at(x,0,x<0?lip:-.433),f.at(x,0,-.865),.054)
}

function neighbours(b:Site,f:Frame){
  const facade=relative(f,15.454,0,35.474,2)
  // Complete the roof shown on the aerial on the other side of shop 03.
  const closed=(g:Frame,w:number,d:number,h:number)=>{
    g.box(0,(h-1.385)*.5,-d/2,w,h+1.385,d,0xd4d0c2,Mat.Plaster)
    g.box(0,h+.089,-d/2,w+.153,.179,d+.206,light,Mat.Metal)
    g.box(0,3.81,.748,w,.296,1.662,0xdbdbce,Mat.Cladding)
    for(const i of [-1,1]){
      const s=i*w*.239
      g.box(s,1.369,.013,w*.442,3.219,.124,gray)
      g.panel(s,1.343,.089,w*.414,3.028,0x7e898c,Mat.Garage)
      g.panel(s,3.336,.031,w*.421,.511,0x5b6f76,Mat.Glass)
      for(let k=-1;k<=1;k++)g.box(s+k*w*.109,3.344,.044,.036,.544,.041,steel)
    }
    for(const s of [-.488,0,.488])g.box(s*w,1.411,.089,.173,4.584,.21,cream,Mat.Slab)
    b.solid(g,0,-d*.5+.078,w,d+.154)
  }
  closed(facade,6.959,6.828,4.298)
  closed(relative(f,19.508,0,56.909,1),6.966,11.121,4.366)
  // Two roof levels. The back room shares the party wall with the front bay.
  // Keep the visible silhouette, without a second storefront inside the building.
  f.box(2.055,2.163,56.756,12.689,7.046,7.426,0xd5cbbc,Mat.Plaster)
  f.box(2.055,5.797,56.756,12.766,.247,7.503,0x999996,Mat.Metal)
  for(const s of [-4.244,8.354])f.box(s,5.961,56.756,.163,.337,7.521,light,Mat.Plaster)
  b.solid(f,2.055,56.756,12.689,7.426)
  b.paving(f,16.578,32.577,9.234,5.598,.086,0xbbac91,Mat.Paver,.741)
  b.paving(f,20.841,48.243,1.631,29.621,.084,0xa69c8d,Mat.Paver,.663)
}

export function entrefarma(b:Site){
  const f=daher(b,level)
  const g=relative(f,19.475,0,47.717,1)
  shell(b,g)
  landing(b,g)
  neighbours(b,f)
}

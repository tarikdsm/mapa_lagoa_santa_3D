import { Frame, Mat, tint, type V } from '../batch.ts'
import { car, palm } from '../furniture.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { shrub } from './garden.ts'
import { type Site } from './site.ts'
import { balustrade, cafeTable, elevator, lounger } from './terrace.ts'
import { courtyard, restaurant, lobby } from './esuites-patio.ts'

// Ortho 7827/615. Axis of the long western facade, normal towards the lake.
// Local zero is the courtyard. The upper street is two storeys above it.
export const spa=[-1369.98246,3.842,-192.94737,-.3186284563,.9478796901] as const
export function spaPoint(s:number,t:number,y=0):V{
  const [x,h,z,u,v]=spa
  return [x+s*u+t*v,y+h,z+s*v-t*u]
}
const plaster=0xe5e4dc,green=0x95a9a2,white=0xf2f2e8,alum=0xa9b4b5,shadow=0x687a7c
const pitch=3.145,entry=6.362
const end=10.343,outer=28.152,back=-20.252

/** Recessed aluminium sliders, dark reveals, dotted with open curtains.
 * The room windows sit on 3.65 m centres, a wider glazed strip spans the hall. */
function windowBay(f:Frame,s:number,y:number,width:number,seed:number,height=1.726){
  const c=seed%11===0?0x345255:seed%4===0?0x627970:0x8bacaa
  f.box(s,y,.026,width+.143,height+.13,.083,0x747c7a)
  f.box(s,y,.074,width+.034,height+.03,.037,c,Mat.Glass)
  const sheet=seed%4!==0
  if(sheet){
    for(const side of [-1,1]){
      const n=2+seed%4,d=width*(.11+.043*(seed%5))
      for(let j=0;j<n;j++){
        f.box(s+side*(width*.499-d*(j+.5)/n),y,.102,d/n+.001,height-.084,.017,
          tint(0x9bbaba,(j%2?.847:.957)-(seed%6)*.025))
      }
    }
  }
  for(const i of [-1,0,1]){
    f.box(s+width*i*.5,y,.127,i?.057:.042,height+.062,.056,alum)
    f.box(s,y+(i===0?-.29:i*.5)*height,.121,width+.037,.044,.052,alum)
  }
  f.box(s,y-height*.5-.034,.109,width+.17,.071,.276,white,Mat.Slab)
}

function glazedStrip(f:Frame,s:number,y:number,width:number,h:number,n:number,rows=1){
  f.box(s,y,.025,width+.032,h+.01,.081,0x679497,Mat.Glass)
  for(let j=0;j<=n;j++)f.box(s+width*(j/n-.5),y,.1,.055,h,.087,0x394649)
  for(let j=0;j<=rows;j++)f.box(s,y+h*(j/rows-.5),.11,width,.059,.09,0x354041)
}

function wing(b:Site,f:Frame,sign:number){
  const center=(end+outer)*.5*sign,w=outer-end
  const east=sign<0?14.01:10.411
  const segment=(x0:number,x1:number,z0:number,z1:number,low:number,high:number,c:number)=>{
    f.box((x0+x1)*.5*sign,(low+high)*.5,(z0+z1)*.5,x1-x0,high-low,z1-z0,c,Mat.Plaster)
  }
  const close=(a:number,d:number,v:number,v2:number)=>{
    b.access.fence(f.at(a*sign,0,v),f.at(d*sign,0,v2),.092)
  }
  // A click from orbit must not spawn the visitor inside one of the
  // unopened room volumes. The accessible gallery is on the south side.
  const solid=(s0:number,s1:number,t0:number,t1:number)=>{
    b.access.exclude([[s0,t0],[s1,t0],[s1,t1],[s0,t1]].map(([s,t])=>f.at(s*sign,0,t)))
  }
  if(sign<0){
    solid(16.803,outer,-38.109,east)
    solid(end,16.806,-38.109,-19.11)
    solid(end,16.806,5.443,east)
  }else{
    solid(end,outer,-38.109,east-12.472)
    solid(end,outer,east-9.354,east)
  }
  // Plinth under the projecting breakfast room. The north side opens onto the deck.
  segment(end,outer,-38.114,east,-3.792,-.017,0xabaaa3)
  close(outer,outer,-38.114,east)
  close(end,outer,east,east)
  if(sign<0){
    segment(16.813,outer,-38.114,east,-.023,3.206,plaster)
    segment(end,16.82,5.451,east,-.022,3.201,white)
    segment(end,16.82,-38.114,-19.126,-.026,3.207,white)
    close(end,end,5.451,east)
    close(end,end,-38.114,-19.126)
    restaurant(b,f)
  }else{
    segment(end,outer,-38.114,east,-.023,3.209,plaster)
    close(end,end,back,east)
    const front=relative(f,end,0,0,-1)
    glazedStrip(front,-5.56,1.433,27.98,2.798,21,2)
    for(let i=0;i<9;i++){
      const p=relative(f,end-.479,0,-18.334+i*3.07)
      p.box(0,.188,0,.945,.383,2.756,0xd7d8d0,Mat.Plaster)
      shrub(b,p.at(0,.35),.414,.71,541+i)
    }
  }
  for(let i=0;i<5;i++)windowBay(relative(f,0,0,east),center+(i-2)*3.436,1.62,2.74,5*i+19,2.473)
  // Four terraces, recessed at every storey. The lower face includes the
  // darker blue-green band above the courtyard, white on the outer returns.
  for(let k=0;k<4;k++){
    const floor=entry+(k-1)*pitch
    const endT=east-3.118*(k+1),h=pitch
    const roomColor=k===3?green:plaster
    segment(end,outer,-38.114,endT,floor-.037,floor+h,roomColor)
    const g=relative(f,0,floor,endT)
    const a=relative(f,0,floor,endT+1.561)
    const inside=relative(f,end*sign,floor,0,-sign)
    const outside=relative(f,outer*sign,floor,0,sign)
    for(let j=0;j<9;j++){
      const t=-18.414+3.661*j
      if(t<endT-1.082)windowBay(inside,t*sign,1.646,1.791,k*13+j+3)
    }
    for(let j=0;j<14;j++){
      const t=-35.583+3.673*j
      if(t<endT-1.321)windowBay(outside,-sign*t,1.614,1.827,k*21+j+4)
    }
    // Lake-facing suites with sliding doors, fins, tables and parapet lights.
    for(let j=-2;j<=2;j++){
      const x=center+j*3.51
      windowBay(g,x,1.245,2.584,k*29+j+4,2.388)
      g.box(x,2.723,.223,3.541,.126,.577,white)
      if(j<2)g.box(x+1.755,1.014,.87,.142,2.028,1.729,plaster,Mat.Plaster)
    }
    const walk=sign>0&&k===3
    if(walk){
      b.slab(f,center,floor,endT+1.56,w+ .14,3.129,.272,0xccc2aa,Mat.Stone)
      b.wall(g,center,.065,w,.186)
      for(let j=-2;j<=1;j++)b.wall(relative(g,center+(j+.5)*3.51,0,.874,1),0,0,1.706,.125)
    }else a.box(center,-.118,0,w+.144,.24,3.144,white,Mat.Slab)
    balustrade(b,relative(g,center,0,3.064),w,1.087,walk)
    for(const side of [-1,1]){
      const x=center+side*w*.5
      const ledge=relative(a,x,0,0,1)
      ledge.box(0,.246,0,3.107,.487,.106,roomColor)
      balustrade(b,relative(ledge,0,.482,0),3.138,.601,walk)
    }
    if(walk){
      cafeTable(b,relative(g,center-4.93,0,1.566),2,0x695141)
      lounger(b,relative(g,center+7.102,0,1.653,2),0xb8a58f)
    }
  }
  // Twin rooftop tanks, sun collectors on brackets, pale mechanical roof.
  const y=entry+pitch*3
  const top=relative(f,center,y,0)
  const length=east+38.114-12.472
  const mid=-38.114+length/2
  for(const s of [-1,1]){
    top.box(s*(w*.5-.153),.412,mid,.29,.824,length,white,Mat.Plaster)
    top.box(0,.418,mid+s*(length*.5-.135),w,.837,.272,plaster,Mat.Plaster)
    for(let k=0;k<7;k++){
      const a=mid-10.7+k*3.012+3.67
      const x=s*5.413
      const p=(u:number,v:number):V=>top.at(x+u,.426+s*u*.296,a+v)
      b.quad(p(-1.331,-1.433),p(1.331,-1.433),p(1.331,1.433),p(-1.331,1.433),0x3a4849,Mat.Solar,2.66,2.864)
      for(const j of [-1,1])b.rod(p(-1.331,1.433*j),p(1.331,1.433*j),.046,alum,4)
    }
  }
  top.box(0,.464,mid+1.944,6.122,.917,length-11.547,0xbfb9ab,Mat.Metal)
  top.box(0,1.109,-26.09,6.115,2.203,4.744,plaster,Mat.Plaster)
  for(const s of [-3.5,0,3.5]){
    top.upright(s,.016,-32.169,1.634,1.403,0x6e8fa9,14,1.511,Mat.WaterTank)
    top.upright(s,1.645,-32.169,.362,1.523,0x516f88,14,.711)
  }
}

/** Western entrance, a storey of parking bays with two floors over the
 * portico. The main glass entrance and back glazing are on the same axis. */
function backbone(b:Site,f:Frame){
  const roof=entry+pitch*3
  const g=relative(f,0,entry,-39.602,2)
  for(const side of [-1,1]){
    f.box(side*9.256,.918,-29.181,2.19,14.18,17.912,plaster,Mat.Plaster)
    f.box(side*8.502,-1.512,-21.119,3.792,9.2,1.692,plaster)
    f.box(side*18.278,entry+3*pitch*.5+pitch*.5,-38.888,19.68,2*pitch,1.462,white,Mat.Plaster)
    f.box(side*24.37,entry+pitch*.5,-38.893,7.47,pitch,1.601,plaster)
    b.wall(f,18.22*side,-38.116,20.03,.089)
    glazedStrip(relative(f,0,entry,-38.124,2),side*14.29,1.411,11.91,2.664,7)
    for(let j=0;j<3;j++)g.box(side*(10.016+3.865*j),3.005,.14,.693,.069,.124,0xffdd97,Mat.Lamp)
    b.wall(f,24.361*side,-39.71,7.667,.091)
    b.wall(f,9.404*side,-39.164,.321,1.892)
    f.box(side*8.107,entry+1.58,-38.29,.33,3.18,3.04,white)
    b.post(f.at(side*8.107,entry,-39.63),.228)
    for(let i=0;i<2;i++)for(let k=0;k<3;k++)
      windowBay(g,side*(9.983+3.555*k),4.739+i*pitch,1.886,i+14*k)
    g.box(side*21.807,5.982,.133,.673,3.932,.14,0x486269,Mat.Glass)
    g.box(side*21.807,5.993,.219,.707,.065,.065,shadow)
    g.box(side*20.406,4.812,.162,.526,9.681,.481,plaster)
    g.box(side*7.948,4.814,.217,.397,9.719,.617,white)
    g.box(side*4.013,5.252,.451,.418,10.735,1.11,white)
    b.post(g.at(4.013*side,0,.818),.334)
    const cg=relative(f,0,0,back)
    windowBay(cg,side*6.665,4.701,1.797,127)
    for(let k=0;k<2;k++){
      const a=g.at(side*(4.402+k*2.172),2.964,1.426)
      g.b.rod(a,[a[0],a[1]-.102,a[2]],.112,0xffdfad,10,.114,Mat.Lamp,true)
    }
  }
  // The upper hall and the central stair are open to the two levels below.
  f.box(0,entry+2*pitch,-29.745,17.04,2*pitch,19.071,white,Mat.Plaster)
  f.box(0,entry+3*pitch-.748,-29.245,17.09,1.564,18.286,green,Mat.Plaster)
  f.box(0,roof+.417,-29.71,17.605,.798,20.154,plaster,Mat.Plaster)
  f.box(0,roof+1.097,-30.114,16.511,.687,7.221,0xc1bdac,Mat.Metal)
  glazedStrip(g,0,6.272,15.759,6.429,14,4)
  g.box(0,3.016,2.3,8.164,.225,4.911,white,Mat.Metal)
  g.box(0,2.875,4.705,8.171,.311,.082,plaster)
  g.box(0,10.567,.621,8.438,.382,.424,plaster)
  g.box(-24.437,4.911,.174,3.675,6.318,.216,0xacbdc6,Mat.Plaster)
  letters(g,'ESUITES',-24.437,5.127,.304,2.791,.478,.036,0x305750)
  letters(g,'LAGOA SANTA',-24.437,4.652,.308,2.556,.199,.041,0x355348)
  for(let i=-2;i<=2;i++){
    f.box(i*3.964,roof+.844,-23.108,3.792,.142,2.199,0x3a494d,Mat.Solar)
    windowBay(relative(f,0,0,back),i*3.671,11.074,1.789,i+14)
    windowBay(relative(f,0,0,back),i*3.671,14.17,1.789,i+32)
  }
}

function parking(b:Site,f:Frame){
  const h=entry-.061,asphalt=0x7b7a74,dx=f.dz,dz=-f.dx
  b.slab(f,0,h,-45.46,56.59,15.27,4.591,asphalt,Mat.Blacktop)
  b.slab(f,0,h+.018,-48.533,6.872,9.221,.039,0xc7bdae,Mat.Stone)
  // A short drive apron meets the sloping Rua dos Operários sidewalk.
  for(let j=-6;j<6;j++){
    const p=(i:number,drive:boolean,extra=0):V=>{
      if(drive)return f.at(i*.571,h+.019,-53.089)
      const a=f.at(i*.571,0,-55.335+i*.0388-extra)
      a[1]=b.w.terrain.y(a[0],a[2])+.143
      return a
    }
    b.deck(p(j,true),p(j+1,true),p(j+1,false),p(j,false),0xd7d4c6,Mat.Stone,.571,2.28)
    b.deck(p(j,false),p(j+1,false),p(j+1,false,.19),p(j,false,.19),0xd7d4c6,Mat.Stone,.571,.19)
    if(j===-6||j===5){
      const s=j===-6?-6:6
      const a=p(s,true),v=p(s,false)
      b.quad([a[0],a[1]-2.08,a[2]],[v[0],v[1]-1.781,v[2]],v,a,0xbebcaf)
    }
  }
  const palette=[0xaaa9a3,0x323338,0x787476,0x225267,0xeeeae8,0x4e4b51,0x9f3f36]
  for(const side of [-1,1]){
    const fore=relative(f,side*15.931,h,-52.756)
    fore.box(0,.084,0,24.721,.369,1.132,0x7e8b4b,Mat.Grass)
    for(let j=0;j<18;j++){
      const x0=side*(3.483+1.341*j),x1=x0+side*1.341
      const point=(s:number)=> {
        const p=f.at(s,0,-55.143+.062*s)
        p[1]=b.w.terrain.y(p[0],p[2])+.028
        return p
      }
      b.quad(point(x0),point(x1),f.at(x1,h+.273,-53.306),f.at(x0,h+.273,-53.306),
        0x819552,Mat.Grass,1.35,2.393)
      if(j%2===1)shrub(b,f.at(x0,h+.224,-53.146),.316,.418,j+75)
    }
    b.wall(f,15.931*side,-52.886,24.901,1.056)
    b.wall(relative(f,side*28.178,0,-45.461,1),0,0,15.231,.176)
    for(let k=0;k<9;k++){
      const x=side*(5.876+k*2.568)
      f.box(x-1.274*side,h+.016,-42.257,.109,.026,4.943,0xe8ba57)
      if((k*3+side+1)%7>1&&k!==1){
        const [a,,d]=f.at(x,0,-42.104)
        car(b,b.w,a,d,dx,dz,palette[(3*k+2+side)%7],k+21,.016,f.y+h)
        b.wall(relative(f,x,0,-42.104,1),0,0,2.733,1.539)
      }
    }
    for(let k=0;k<2;k++){
      const p=fore.at(side*(k*6.262-4.153),.236)
      palm(b,...p,10.923+k*.89,31+k*5+side)
      const x=k*10.669-4.944
      fore.upright(x,.02,0,4.175,.051,0xd5d5cc,7)
      fore.upright(x,4.187,0,.216,.214,white,11,.247,Mat.Lamp)
    }
  }
  const sign=relative(f,-6.641,h,-53.018,2)
  sign.box(0,.688,0,4.889,1.146,.417,0x426854,Mat.Slab)
  letters(sign,'HOTEL E SPA',0,.832,.224,3.868,.423,.033,white)
  letters(sign,'LAGOA SANTA',0,.393,.224,3.598,.207,.026,white)
}

export function esuites(b:Site){
  const f=new Frame(b,...spa)
  for(const sign of [-1,1])wing(b,f,sign)
  backbone(b,f)
  parking(b,f)
  lobby(b,f)
  elevator(b,relative(f,-8.019,entry,-36.55,1),'T','VARANDA SUL')
  b.access.connect(
    {level:'',name:'Recepção',at:f.at(-6.47,entry,-36.55),yaw:190.24,radius:2.87},
    {level:'',name:'Varanda sul',at:f.at(12.31,entry+pitch*2,-.688),yaw:72.48,radius:1.5})
  courtyard(b,f)
}

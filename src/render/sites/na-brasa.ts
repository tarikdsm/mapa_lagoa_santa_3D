import { Frame, Mat, tint, type V } from '../batch.ts'
import { palm } from '../furniture.ts'
import { relative, roofPlane } from './details.ts'
import { bottle, pendant } from './dining.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const E=-64.324,S=-1454.687,q=Math.SQRT1_2
const wood=0x764224, slat=0xa16a3e, dark=0x39271b, steel=0x343d38, stone=0xb59468
const ivory=0xeee9d7, red=0xc82f19, green=0x1a684e, gold=0xecb137
const gallery=.508, room=1.027
export function grillPoint(s:number,t:number):V{
  return [E+q*(t-s),0,S+q*(s+t)]
}

/** Cast metal column with two round marks over the lakeside tables. */
function column(b:Site,f:Frame){
  const g=relative(f,4.39,0,.162,-.078)
  g.upright(0,-.212,0,4.557,.594,0x9d9c8d,24,.591,Mat.Aluminium)
  g.upright(0,4.336,0,.101,.604,steel,24,.613)
  g.upright(0,-.126,0,.219,.652,dark,24)
  b.post(g.at(0,0),.641)
  for(const i of [-1,1])b.rod(g.at(i*.518,.153,.31),g.at(i*.518,3.299,.31),.018,ivory,7)
  g.box(0,1.575,.544,.854,2.769,.131,0xbabcae,Mat.Aluminium)
  letters(g,'NA BRASA',.146,1.52,.619,2.119,.293,.028,0x31211b,0,.129,Math.PI/2)
  letters(g,'GRILL',-.211,1.476,.634,1.059,.19,.024,red,0,.137,Math.PI/2)
  const rear=relative(g,0,0,0,2)
  rear.box(0,1.547,.549,.774,2.678,.118,0xbabcae,Mat.Aluminium)
  letters(rear,'NA BRASA',.134,1.52,.62,2.155,.278,.027,dark,0,.129,Math.PI/2)
  letters(rear,'GRILL',-.181,1.472,.625,1.19,.172,.027,red,0,.132,Math.PI/2)
  badge(b,g)
  badge(b,rear)
}

function badge(b:Site,base:Frame){
  const g=relative(base,0,0,.139)
  const disc=(y:number,z:number,r:number,c:number,h=.054)=>{
    b.rod(g.at(0,y,z),g.at(0,y,z+h),r,c,29,r,0,true)
  }
  for(const [y,r,c] of [[3.322,.592,gold],[4.414,.51,steel]]){
    disc(y,.452,r,c)
    disc(y,.496,r*.94,ivory)
    disc(y,.537,r*.866,c,.027)
    disc(y,.56,r*.845,ivory,.026)
  }
  letters(g,'BOHEMIA',0,4.409,.598,.733,.118,.017,0x322d22)
  disc(4.241,.592,.056,gold,.025)
  for(const side of [-1,1]){
    g.box(.278*side,4.27,.608,.172,.014,.018,gold)
    g.box(.278*side,4.532,.608,.172,.014,.018,gold)
  }
  for(let i=-1;i<=1;i++){
    const p=(s:number,y:number)=>g.at(s+i*.101,y,.623+Math.abs(i)*.004)
    b.triangle(p(-.137,3.352),p(.107,3.321),p(.043,3.722-.104*Math.abs(i)),i?red:gold)
  }
  letters(g,'NA BRASA',0,3.208,.605,.736,.119,.017,dark)
  letters(g,'GRILL',0,3.039,.605,.357,.072,.017,red)
}

function parasol(f:Frame,c:number,y=2.219){
  const b=f.b,peak=f.at(0,y+.461,0),pole=0x473825
  f.upright(0,.74,0,y-.271,.031,pole,8,.029)
  f.upright(0,y+.439,0,.066,.061,pole)
  const corner=(i:number,h=0)=>f.at(1.548*Math.cos(i*Math.PI/4),y+h,1.548*Math.sin(i*Math.PI/4))
  for(let j=0;j<8;j++){
    const fabric=tint(c,j%2===0?.936:1)
    b.triangle(corner(j),corner(j+1),peak,fabric)
    b.quad(corner(j),corner(j,-.144),corner(j+1,-.144),corner(j+1),fabric)
    b.rod(corner(j,-.028),f.at(0,y+.414),.013,pole,4)
    const u=Math.PI*j/4
    b.rod(f.at(.836*Math.cos(u),y+.144,.836*Math.sin(u)),f.at(0,y-.368),.012,pole,4)
  }
}

function seat(b:Site,f:Frame,c:number,folding=false){
  if(folding){
    f.box(0,.419,0,.405,.046,.407,c,Mat.Wood)
    f.box(0,.772,-.25,.433,.163,.045,c,Mat.Wood)
    for(const s of [-.182,.182]){
      b.rod(f.at(s,0,.205),f.at(s,.813,-.242),.03,c,4)
      b.rod(f.at(s,0,-.219),f.at(s,.459,.164),.025,c,4)
    }
  }else{
    f.box(0,.422,0,.402,.051,.404,c)
    for(const d of [-1,1]){
      for(const h of [-1,1])b.rod(f.at(.213*d,0,h*.217),f.at(.178*d,.41,h*.167),.029,c,4,.036)
      f.box(d*.208,.559,0,.042,.061,.354,c)
      b.rod(f.at(.177*d,.42,.148),f.at(.212*d,.561,.152),.019,c,4)
    }
    for(let j=-3;j<=3;j++)b.rod(f.at(.057*j,.412,-.166),f.at(.067*j,.789,-.244+.006*j*j),.018,c,4,.026)
    f.box(0,.792,-.208,.464,.088,.052,c)
  }
  b.post(f.at(0,0,-.032),.236)
}

function grillTable(b:Site,f:Frame,kind:number,j:number){
  const c=kind===0?ivory:kind===1?red:wood
  const cover=kind===2?0xdbcdb2:c
  for(const d of [-1,1])for(const h of [-1,1])f.box(.301*d,.35,.292*h,.063,.704,.064,c)
  f.box(0,.733,0,.747,.067,.764,cover,kind===3?Mat.Wood:0)
  b.solid(f,0,0,.736,.746)
  const n=kind===2?2:4
  for(let i=0;i<n;i++){
    const g=relative(f,0,0,0,4*i/n)
    seat(b,relative(g,0,0,-.702,Math.sin(i*4.3+j)*.069),c,kind>=2)
  }
  if(j%3===0){
    f.box(.191,.835,-.192,.163,.128,.114,steel)
    f.box(.191,.898,-.192,.149,.036,.083,ivory)
    bottle(f,-.124,.767,-.176,red,.184)
    bottle(f,-.221,.767,-.176,gold,.159)
  }
}

function canopy(b:Site,f:Frame,x0:number,x1:number,t:number,width:number,h:number){
  const at=(s:number,j:number,dh=0)=>{
    const a=Math.PI*(j/16-.5)
    return f.at(s,h+.975*Math.cos(a)+dh,t+width*.5*Math.sin(a))
  }
  for(let j=0;j<16;j++){
    const shade=tint(j%3===0?0x2a8e79:0x2b9982,.889+.135*Math.cos(.57*j))
    b.quad(at(x0,j),at(x1,j),at(x1,j+1),at(x0,j+1),shade)
    if(j%4===0)b.rod(at(x0,j,-.042),at(x1,j,-.042),.039,steel)
  }
  b.rod(at(x0,16,-.042),at(x1,16,-.042),.039,steel)
  const n=Math.ceil((x1-x0)/4.96)
  for(let i=0;i<=n;i++){
    const x=x0+(x1-x0)*i/n
    for(let j=0;j<16;j++)b.rod(at(x,j,-.059),at(x,j+1,-.059),.05,steel,5)
    for(const k of [0,16]){
      const p=at(x,k),q=f.at(x,0,t+width*(k===16?.5:-.5))
      b.rod(p,q,.054,steel)
      b.post(q,.061)
      b.rod(at(x,k,-.584),at(x,k===16?13:3,-.125),.029,steel)
    }
    b.rod(at(x,0,-.042),at(x,16,-.042),.028,steel)
    if(i<n){
      const mid=x+(x1-x0)/(2*n)
      for(const side of [-1,1])b.rod(f.at(mid+side*.497,h+.757,t),f.at(mid+side*.497,h+.967,t),.009,steel,4)
      f.box(mid,h+.75,t,1.231,.079,.132,steel)
      f.box(mid,h+.708,t,1.184,.031,.095,0xfff1cc,Mat.Lamp)
    }
  }
}

function gate(b:Site,f:Frame){
  // Low masonry bed and the palm behind the street sign.
  f.box(6.852,-.186,.668,9.391,.61,1.295,0xc5a16e,Mat.Plaster)
  f.box(6.852,.125,.664,9.212,.024,1.119,0x799042,Mat.Grass)
  b.solid(f,6.852,.66,9.391,1.293)
  const root=f.at(8.328,.118,.616)
  palm(b,...root,6.466,1351)
  // Low retaining kerb, glass panels with a red strip and a double slatted gate.
  for(const [x0,x1] of [[-18.09,-1.19],[1.19,12.75]]){
    const n=Math.ceil((x1-x0)/1.773),width=(x1-x0)/n
    const s=(x0+x1)/2
    f.box(s,-.177,0,x1-x0,.581,.186,stone,Mat.Plaster)
    f.box(s,.11,0,x1-x0,.071,.209,ivory)
    f.box(s,1.437,0,x1-x0,.042,.056,steel)
    b.wall(f,s,0,x1-x0,.242)
    for(let j=0;j<=n;j++){
      const x=x0+j*width
      f.box(x,.803,0,.038,1.315,.046,steel)
      if(j<n){
        b.glass.quad(f.at(x,.137),f.at(x+width,.137),f.at(x+width,1.421),f.at(x,1.421),0x8bb2a4,Mat.Crystal)
        f.box(x+width*.5,.996,.018,width,.066,.022,red)
      }
    }
  }
  for(const i of [-1,1]){
    const x=i*1.255
    f.box(x,.636,0,.139,1.429,.14,dark,Mat.Wood)
    b.post(f.at(x,0),.091)
    const g=relative(f,x,0,0,i*.967)
    for(let j=0;j<8;j++)g.box(i*(.112+j*.119),.546,0,.091,1.083,.044,wood,Mat.Wood)
    for(const y of [.297,.917])g.box(.532*i,y,.028,1.003,.038,.031,steel)
    b.wall(g,.532*i,0,1.013,.073)
  }
}

function counter(b:Site,f:Frame){
  const g=relative(f,0,room,-19.56)
  g.box(0,1.84,0,20.803,3.981,.203,0xe4e0d2,Mat.Plaster)
  b.wall(g,0,0,20.83,.221)
  g.box(-1.684,.529,1.706,11.58,1.058,.775,0xb25428,Mat.Brick)
  g.box(-1.684,1.064,1.706,11.663,.094,.925,0x353638,Mat.Marble)
  b.solid(g,-1.684,1.706,11.65,.9)
  for(let i=0;i<9;i++)bottle(g,i*1.238-6.742,1.111,1.699,[0x475b25,0x9a641b,0x4a2e1d][i%3],.255)
  for(const [x,c] of [[-8.54,red],[-9.515,green],[8.33,green],[9.285,red]]){
    g.box(x,1.023,.529,.905,2.046,.766,c)
    g.panel(x,.984,.926,.816,1.762,0x3b4744,Mat.Glass)
    g.box(x+.301,.914,.957,.031,.492,.039,ivory)
    for(let i=0;i<4;i++)g.box(x,.326+i*.321,.95,.806,.035,.024,0xebe4bd)
    g.panel(x,1.891,.93,.747,.087,ivory,Mat.Neon)
    b.solid(g,x,.53,.891,.774)
  }
  g.box(-1.59,1.815,.457,8.3,2.769,.167,0x673a23,Mat.Wood)
  // Board in front of the line of posts, coffee machine and serving ledge.
  for(const y of [1.34,2.886])g.box(-1.59,y,.618,8.385,.08,.212,dark,Mat.Wood)
  const coffee=relative(g,-5.965,1.111,1.691)
  coffee.box(0,.173,0,.658,.346,.366,steel,Mat.Aluminium)
  coffee.box(0,.293,.203,.642,.104,.132,red)
  coffee.box(0,.041,.217,.661,.041,.116,0xb3b5ae)
  for(const i of [-1,1]){
    coffee.upright(.168*i,.179,.231,.067,.021,dark)
    coffee.upright(.168*i,.062,.232,.085,.046,ivory,9,.063)
    coffee.upright(.168*i,.114,.232,.044,.049,ivory,9,.066)
  }
  const fire=relative(g,5.953,0,.764)
  fire.box(0,.468,0,2.671,.936,1.227,0xa54f2e,Mat.Brick)
  fire.box(0,1.484,-.53,2.674,1.124,.192,0x493327)
  fire.box(0,.959,0,2.805,.094,1.341,0x423832,Mat.Marble)
  for(const i of [-1,1])fire.box(i*1.196,1.498,0,.271,1.098,1.195,0xad522c,Mat.Brick)
  for(let j=0;j<6;j++)fire.box(0,2.114+j*.217,0,2.73-j*.372,.219,1.21-j*.09,0xb55e38,Mat.Brick)
  fire.box(0,3.392,0,.796,.774,.721,0xb55e38,Mat.Brick)
  for(let j=0;j<4;j++){
    const y=1.117+.194*j
    b.rod(fire.at(-1.11,y,.324),fire.at(1.11,y,.324),.017,steel,6)
    for(let i=0;i<7;i++)b.rod(fire.at(.247*i-.853,y,.324),fire.at(.247*i-.642,y,.324),
      .088,tint(0xb75228,.826+.123*Math.sin(13*i+2*j)),7,.078,0,true)
  }
  fire.box(0,1.034,0,1.971,.034,.754,0xfd541b,Mat.Neon)
  b.solid(g,5.953,.764,2.699,1.281)
  letters(g,'NA BRASA GRILL',-1.59,2.283,.547,6.68,.51,.052,0xffdfa0,0,.104,0,Mat.Neon)
  for(let j=0;j<5;j++)pendant(g,-6.54+j*2.397,2.714,1.61,3.87)
}

function timberRoof(b:Site,f:Frame){
  const g=relative(f,0,room,-13.959,1)
  for(const side of [-1,1]){
    roofPlane(g,0,5.171,side*6.04,3.331,-10.477,10.477,0xb76f4e,wood,0x83543d)
    for(let j=0;j<8;j++)g.box(side*j*.811,4.932-j*.247,0,.113,.129,20.766,wood,Mat.Wood)
    for(const t of [-9.836,-4.918,-1.398,1.398,4.918,9.836]){
      const p=g.at(side*5.335,-.131,t)
      g.box(side*5.335,1.694,t,.204,3.594,.21,wood,Mat.Wood)
      b.post(p,.147)
      b.rod(g.at(0,4.873,t),g.at(side*5.69,3.142,t),.124,dark,4)
      b.rod(g.at(side*5.331,2.429,t),g.at(side*4.094,3.578,t),.094,dark,4)
      b.rod(g.at(0,3.05,t),g.at(side*5.341,3.05,t),.109,dark,4)
      if(side===1)g.upright(0,2.981,t,1.856,.077,wood,5)
      pendant(g,side*2.195,2.766,t,4.264,0x747268)
    }
    const x=side*10.18
    f.box(x,room+2,-13.977,.213,4.116,11.596,0xe8e5d2,Mat.Plaster)
    b.solid(f,x,-13.977,.213,11.596)
    const p=(t:number,y:number)=>f.at(x,room+y,t)
    b.triangle(p(-19.81,3.108),p(-8.116,3.108),p(-13.964,5.112),ivory,Mat.Plaster,[0,0,12,0,6,2])
    for(const t of [-16.415,-12.667]){
      const h=relative(f,x,room,t,-side)
      h.box(0,1.843,.142,2.796,1.322,.104,dark)
      h.panel(0,1.843,.201,2.642,1.172,0x425951,Mat.Glass)
      for(let i=-1;i<=1;i++)h.box(i*.648,1.846,.239,.055,1.208,.079,wood)
    }
  }
  f.box(0,room+5.169,-13.959,21.112,.137,.193,0xa35536)
}

function wings(b:Site,f:Frame){
  // Secondary volumes from the orthophoto. Leave the side passage by the cantina.
  for(const [x,w,back,front,c] of [[-14.766,8.942,-19.712,-7.733,0xe5dfcb],[14.06,7.599,-19.82,-4.43,0x9e9d92]]){
    const t=(back+front)/2,d=front-back
    f.box(x,1.776,t,w,4.631,d,0xe7ddc4,Mat.Plaster)
    b.solid(f,x,t,w,d)
    const g=relative(f,x,0,t)
    if(x<0){
      for(const side of [-1,1])roofPlane(g,0,5.339,side*(w/2+.197),4.086,-d/2-.191,d/2+.19,c,wood,c)
    }else{
      f.box(x,4.177,t,w+.426,.279,d+.416,c,Mat.Metal)
      for(let j=0;j<26;j++)f.box(x-3.78+j*.301,4.33,t,.038,.058,d+.41,tint(c,1.087))
    }
    f.box(x,3.776,front+.082,w,.278,.173,wood)
    for(const dx of [-1.87,1.87]){
      f.box(x+dx,2.34,front+.065,2.748,1.334,.127,wood,Mat.Wood)
      f.panel(x+dx,2.34,front+.14,2.612,1.214,0x354f52,Mat.Glass)
      for(const i of [-1,0,1])f.box(x+dx+i*.639,2.34,front+.153,.045,1.234,.056,wood)
    }
    f.box(x,.516,front+.121,w,.54,.267,0xb78754,Mat.Stone)
  }
}

export function naBrasa(b:Site){
  const f=new Frame(b,E,1.362,S,-q,q)
  // Split the approach to avoid a steep ramp at the kerb.
  for(let i=0;i<3;i++)b.slab(f,0,-.151*i,.232+.464*i,2.366,.465,.55,stone,Mat.Paver)
  b.slab(f,-2.774,0,-1.951,30.704,3.902,.764,0x9c927b,Mat.Slab)
  for(let i=0;i<3;i++)b.slab(f,-4.054,gallery*(i+1)/3,-4.065-i*.329,28.098,.331,1.05,0xae8962,Mat.Stone)
  b.slab(f,-4.056,gallery,-6.613,28.103,3.454,1.349,0xae947a,Mat.Stone)
  for(let i=0;i<3;i++)b.slab(f,0,gallery+(room-gallery)*(i+1)/3,-8.503-i*.329,20.063,.331,1.423,0xae8962,Mat.Stone)
  b.slab(f,0,room,-14.477,20.44,10.306,1.592,0xb9a688,Mat.Stone)
  gate(b,f)
  column(b,f)
  // Open-sided dining. A continuous aisle at s=0 connects all levels.
  for(const [i,x] of [-16.153,-12.463,-8.886,-5.212,-2.157,2.288,5.493,8.697,11.64].entries()){
    const g=relative(f,x,0,-1.967,.032*Math.cos(i))
    grillTable(b,g,i<5?1:0,i)
    if(i===5||i===6||i===7)parasol(g,i===6?ivory:green)
  }
  canopy(b,f,-18.114,-.866,-2.035,3.576,2.535)
  canopy(b,f,-10.286,10.118,-6.37,3.034,3.043)
  for(const [i,x] of [-16.247,-13.12,-8.131,-5.034,-2.188,2.158,5.266,8.277].entries()){
    grillTable(b,relative(f,x,gallery,-6.317),i<2?1:3,i)
  }
  for(const [i,x] of [-8.314,-6.326,-3.63,-1.721,1.741,3.66,6.489,8.39].entries()){
    for(const [j,t] of [-10.933,-13.746].entries())grillTable(b,relative(f,x,room,t),2,i+j)
  }
  timberRoof(b,f)
  wings(b,f)
  counter(b,f)
}

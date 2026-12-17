import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { oval, shrub } from './garden.ts'
import { letters } from './letters.ts'
import { type Site } from './site.ts'
import { balustrade, cafeTable, elevator } from './terrace.ts'
import { pot } from './tower.ts'
import { armchair } from './atlantica-room.ts'

const oak=0x754730,cream=0xe8e2d2,warm=0xc78d48,linen=0xe9cc9e,white=0xf5f1ea,dark=0x272322
const sea=0x16433d,steel=0x959997
function reception(b:Site,f:Frame){
  const g=relative(f,-3.668,0,-1.694,1)
  g.box(0,.598,0,4.022,1.196,.747,dark,Mat.Marble)
  g.box(0,1.181,0,4.118,.083,.881,dark)
  g.box(0,.634,.381,3.775,.906,.039,0xffdca2,Mat.Lamp)
  g.box(0,1.131,.397,3.796,.041,.068,0xd3a45b)
  g.box(0,.172,.414,3.801,.091,.076,0x241f19)
  g.box(-.42,1.317,.083,.331,.187,.242,white,Mat.Enamel)
  b.wall(g,0,0,4.116,.796)
  for(const s of [-1.21,1.195]){
    g.box(s,1.376,-.094,.075,.315,.066,steel)
    g.box(s,1.429,.027,.546,.305,.089,dark)
    g.box(s+.463,1.259,.092,.224,.11,.233,0xe3e5dd)
  }
  g.box(.911,2.946,-1.518,5.415,5.959,.145,0x969691,Mat.Slab)
  g.box(.061,2.311,-1.407,2.748,.642,.096,sea)
  letters(g,'TRANSAMERICA',.044,2.411,-1.344,2.326,.218,.015,white)
  letters(g,'LAGOA SANTA',.038,2.173,-1.344,1.452,.132,.016,white)
  b.wall(g,.841,-1.502,5.317,.191)
  for(const t of [.433,1.968]){
    g.box(t,2.967,-.814,.621,.051,.243,0xffedce,Mat.Lamp)
  }
  const shelf=relative(f,-5.633,0,.174)
  shelf.box(0,3.156,0,1.924,6.22,.215,oak)
  b.wall(shelf,0,.121,1.936,.444)
  for(let j=0;j<6;j++){
    const y=2.821+.494*j
    shelf.box(0,y,.156,1.921,.055,.395,warm,Mat.Wood)
    shelf.box(0,y-.019,.332,1.914,.014,.042,0xf6d69d,Mat.Lamp)
    for(let k=0;k<8;k++){
      const x=(k-3.5)*.202,c=[0x365536,0x9b663b,0x5a312a,0x455b58][(k+j*7)%4]
      shelf.upright(x,y+.029,.222,.271,.061,c,6,.057)
      shelf.upright(x,y+.289,.222,.106,.025,c,6)
      shelf.upright(x,y+.092,.222,.11,.062,0xb19a6b,6)
    }
  }
  for(const i of [-1,1]){
    shelf.box(i*.406,1.125,.291,.811,2.244,.619,0x484242)
    shelf.panel(i*.396,1.081,.622,.724,1.904,0x7c9489,Mat.Glass)
    shelf.box(i*.405,2.083,.646,.716,.114,.038,white,Mat.Lamp)
  }
}

function lounge(b:Site,f:Frame){
  const g=relative(f,4.163,0,-.779)
  g.box(0,.012,0,4.441,.018,3.766,0xc4b5a1,Mat.Canvas)
  for(const i of [-1,1])for(const j of [-1,1])
    armchair(b,relative(g,1.144*i,0,j*.967,2+Math.atan2(i,j)*2/Math.PI),0xb0612d)
  g.upright(0,0,0,.49,.297,oak,17,.443)
  for(let i=0;i<17;i++){
    const a=2*Math.PI*i/17
    b.rod(g.at(Math.cos(a)*.314,.03,Math.sin(a)*.314),g.at(Math.cos(a)*.511,.491,Math.sin(a)*.511),.012,warm)
  }
  g.upright(0,.487,0,.045,.506,0x9c6b45,18)
  g.upright(0,.538,0,.179,.105,cream,12,.157)
  shrub(b,g.at(0,.709,0),.236,.294,231)
  b.post(g.at(0,0),.451)
  for(let j=-1;j<=1;j++){
    const x=j*.697,z=-j*.314,y=2.619+j*.623
    g.upright(x,y,z,6.375-y,.014,dark)
    oval(b,g.at(x,y,z),.236,.253,.236,0xabad9e,Mat.MirrorGlass,16,9)
    oval(b,g.at(x,y-.101,z),.216,.194,.216,0xffdfbb,Mat.Lamp,16,8)
    g.upright(x,y-.068,z,.032,.235,0xb7a18c,19,.239)
  }
  // Luggage cart by the curtain.
  const p=relative(f,2.207,0,2.394)
  p.box(0,.161,0,.853,.119,.536,0x595453)
  for(const side of [-1,1]){
    p.upright(.369*side,.166,0,1.212,.024,steel,6)
    for(const v of [-.194,.194])oval(b,p.at(side*.361,.079,v),.083,.083,.048,dark)
    b.rod(p.at(side*.365,1.361,0),p.at(.19*side,1.525,0),.024,steel)
  }
  p.box(0,1.528,0,.398,.043,.043,steel)
  b.wall(p,0,0,.791,.51)
}

function breakfast(b:Site,f:Frame){
  const w=11.092
  b.slab(f,12.224,0,-5.986,w+.091,10.011,3.055,0xb69370,Mat.Stone)
  const g=relative(f,12.325,0,-10.924)
  g.box(0,1.647,.006,11.233,3.326,.132,oak,Mat.Wood)
  b.wall(g,0,0,w,.176)
  for(let j=0;j<3;j++){
    const y=1.25+j*.761
    g.box(0,y,.122,10.77,.527,.161,0xe2c9a4,Mat.Wood)
    g.box(0,y-.198,.242,10.667,.132,.223,oak,Mat.Wood)
    g.box(0,y+.254,.193,10.573,.027,.098,0xffdfab,Mat.Lamp)
    for(let i=0;i<12;i++){
      const x=(i-5.5)*.836
      for(const side of [-1,0,1]){
        const p=g.at(x+side*.093,y-.119,.247)
        b.rod(p,g.at(x+side*.153,y+.055*(i%3),.282),.092,tint(0x658239,.914+.115*(i%3)),5,.024)
      }
    }
  }
  const buffet=relative(g,0,0,1.532)
  buffet.box(0,.477,0,8.589,.94,1.136,0xb78251,Mat.Wood)
  buffet.box(0,.982,0,8.688,.112,1.283,0x352f2b,Mat.Marble)
  b.solid(buffet,0,0,8.66,1.211)
  for(let i=-4;i<=4;i++){
    const x=i*.873
    if(i<0){
      buffet.upright(x,1.047,0,.1,.335,0xa0987a,14,.263)
      buffet.upright(x,1.142,0,.149,.281,0xb5b3aa,14,.329)
      oval(b,buffet.at(x,1.29),.327,.167,.319,0xaaaca8,Mat.MirrorGlass,12,7)
      buffet.box(x,1.434,0,.203,.047,.057,dark)
    }else{
      buffet.box(x,1.088,0,.719,.121,.741,0xaf7246,Mat.Wood)
      for(let j=0;j<9;j++){
        const p=buffet.at(x+.222*(j%3-1),1.193+.025*(j%2),.225*(Math.floor(j/3)-1))
        oval(b,p,.089,.074,.107,[0xc98e42,0xa43319,0xd68d1e,0xe6bb71][(j+i)%4])
      }
    }
  }
  // Cake stands, bowls of fruit and a timber rack with two shelves of bread.
  for(const [x,t] of [[-2.81,.491],[.091,.53],[3.88,-.198]]){
    buffet.upright(x,1.038,t,.087,.077,white,10,.085)
    buffet.upright(x,1.115,t,.041,.174,white,14,.18)
    buffet.upright(x,1.153,t,.123,.151,0xa75a28,16,.156)
    buffet.upright(x,1.267,t,.038,.162,0xe2bb79,15)
    for(let j=0;j<8;j++)oval(b,buffet.at(x+.116*Math.cos(.785*j),1.313,t+.116*Math.sin(.785*j)),
      .028,.023,.027,0x8f2127,Mat.Enamel,6,4)
  }
  const stand=relative(buffet,1.594,1.122,-.165)
  for(let j=0;j<2;j++){
    const h=.29+j*.283
    stand.box(0,h,0,1.361,.048,.621,0xc68b54,Mat.Wood)
    for(let k=-2;k<=2;k++)for(const d of [-1,1]){
      const p=stand.at(k*.233,h+.085,d*.143)
      oval(b,p,.093,.067,.123,tint(0xd48533,1+.11*Math.cos(k*4.77+j)),Mat.Canvas,8,6,.113,43+j+k)
    }
    for(const k of [-1,1]){
      const s=k*.658
      b.rod(stand.at(s,.044,(j-.5)*.752),stand.at(s,.726),.018,0x493b33,5)
    }
  }
  const vase=relative(buffet,.364,1.046,-.476)
  vase.upright(0,0,0,.387,.113,white,12,.085,Mat.Enamel)
  for(let i=0;i<9;i++){
    const tip=vase.at(.314*Math.cos(i*7.332),.9+.28*Math.cos(i*3.72),.241*Math.sin(i*7.332))
    const joint=vase.at(Math.cos(i*7.332)*.088,.651,.074*Math.sin(i*7.332))
    b.rod(vase.at(0,.371),joint,.012,0x424a25,4)
    b.rod(joint,tip,.014,0x607933,5,.059)
    oval(b,tip,.061,.138,.055,0x739833,Mat.Plain,7,4,.161,i)
  }
  for(let i=0;i<13;i++){
    g.box(0,3.114,.234+i*.349,11.164,.153,.139,tint(0xb9855b,i%2?.978:1.063),Mat.Wood)
    if(i%3===0)g.box(0,3.138,.351+i*.349,10.717,.028,.087,0xffebb9,Mat.Lamp)
  }
  g.box(0,3.267,4.998,11.12,.131,10.058,cream)
  for(const s of [8.576,12.113,15.821]){
    cafeTable(b,relative(f,s,0,-2.642,.558),4,0x744a2f,true)
    if(s!==8.576)cafeTable(b,relative(f,s,0,-5.762,.558),4,0x744a2f,true)
  }
  // Dining counter under the timber canopy, aligned with the glazed facade.
  const bar=relative(f,17.704,0,-5.007,-1)
  bar.box(0,1.614,0,7.727,3.226,.174,oak,Mat.Wood)
  bar.box(0,1.691,.099,6.673,1.335,.077,0x973c29)
  bar.box(0,1.127,.414,6.807,.103,.83,0x38322c,Mat.Marble)
  bar.box(0,.549,.489,6.614,1.092,.456,0xb68151,Mat.Wood)
  b.solid(bar,0,.428,6.822,.822)
  b.wall(g,0,9.931,w,.071)
  for(let i=0;i<10;i++){
    const x=i*w/10+6.724
    b.glass.quad(f.at(x,0,-.984),f.at(x+w/10,0,-.984),f.at(x+w/10,3.167,-.984),
      f.at(x,3.167,-.984),0x8eb5c2,Mat.Crystal)
    f.box(x,1.613,-.963,.053,3.241,.073,steel)
  }
}

/** Double height glazed lobby, overlooked by the upper mezzanine. */
export function atlanticaLobby(b:Site,f:Frame){
  const width=13.32
  b.slab(f,0,0,-5.53,width,11.133,2.844,0xded4c1,Mat.Marble)
  f.box(0,3.197,-8.284,width,.378,5.634,0x32302f)
  f.box(0,1.568,-11.003,width,3.272,.181,0x989485,Mat.Slab)
  f.box(0,5.082,-10.966,width,3.733,.2,0xc9c3ae,Mat.Plaster)
  b.wall(f,0,-10.993,width,.154)
  f.box(0,6.471,-5.372,width,.243,11.365,cream)
  balustrade(b,relative(f,0,3.328,-5.484),width,1.095,false)
  for(const side of [-1,1]){
    elevator(b,relative(f,side*2.92,0,-10.912),'T',side<0?'COBERTURA':'SUÍTE')
    for(let j=0;j<4;j++){
      const t=-6.073-j*1.376
      f.upright(3.988*side,2.941,t,.089,.161,0xffe8c2,12,.177,Mat.Lamp)
    }
    // Narrow vertical folds follow the curves flanking the two entry portals.
    for(let j=0;j<34;j++){
      const s=(2.501+j*.112)*side,t=Math.sqrt(7.816**2-s*s)-4.417-.049*(j%2)
      f.box(s,3.249,t,.133,6.072,.106,tint(0xc1b4a3,j%2?.871:1.09),Mat.Canvas)
    }
  }
  const wall=(s:number,center:number,length:number,h:number,c:number)=>{
    const g=relative(f,s,0,center,1)
    g.box(0,h*.5,0,length,h,.161,c,c===oak?Mat.Wood:Mat.Slab)
    b.wall(g,0,0,length,.124)
  }
  wall(-6.573,-5.56,11.295,6.484,0x9e9586)
  wall(6.61,-1.897,4.208,6.46,oak)
  wall(6.61,-9.617,2.778,6.46,oak)
  f.box(6.62,4.913,-6.163,.168,3.323,4.733,oak,Mat.Wood)
  const p=relative(f,6.451,0,-1.81,-1)
  p.box(0,2.378,0,1.752,2.614,.118,0x464636)
  // A painted grove on the lounge wall.
  for(let i=-8;i<=8;i++){
    const x=i*.093,shift=Math.sin(i*4.47)*.107
    b.rod(p.at(x,1.154,.087),p.at(x+shift,3.614,.087),.035,
      [0xa1946d,0x8b854e,0x605033,0xcfb971][(i+8)%4],4,.034)
  }
  pot(b,relative(f,.002,0,-10.032),.328,.917,783)
  reception(b,f)
  lounge(b,f)
  breakfast(b,f)
}

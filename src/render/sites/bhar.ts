import { Frame, Mat, tint, type V } from '../batch.ts'
import { car } from '../furniture.ts'
import { relative, roofPlane } from './details.ts'
import { bottle } from './dining.ts'
import { letters } from './letters.ts'
import { parasol } from './patio.ts'
import type { Site } from './site.ts'

const E=-12.601,S=-1512.898,m=-.83016198355,n=.55752226957
const onyx=0x262423, wood=0x78472b, slat=0xa3663a, brick=0xaa633d
const white=0xf4f1e6, canvas=0xe7d8b8, cream=0xffe7b6, gold=0xf5aa16, coral=0xe96520
export function bharPoint(s:number,t:number):V{
  return [E+m*s+n*t,0,S+n*s-m*t]
}

function sign(b:Site,f:Frame){
  for(const x of [-3.027,3.027]){
    f.box(x,1.719,0,.077,3.443,.087,onyx)
    b.post(f.at(x,0),.079)
    for(let j=0;j<14;j++)f.upright(x+.033*Math.cos(j*2),.206+j*.235,.055,.071,.028,cream,6,.033,Mat.Lamp)
  }
  f.box(0,3.437,0,6.132,.077,.082,onyx)
  for(const x of [-.572,.696])f.box(x,3.214,.022,.043,.681,.043,onyx)
  f.box(0,3.414,.059,2.917,.431,.092,0x242e31)
  f.box(0,3.045,.079,1.405,.317,.079,0x242e31)
  letters(f,'meu bhar',.221,3.43,.117,2.315,.427,.038,0x57ceff,0,.012,.016,Mat.Neon,.242)
  letters(f,'Orla',0,3.011,.13,1.116,.309,.037,0xafecff,0,.036,.044,Mat.Neon,.326)
  // A backlit mug with a bent handle and three arcs of foam.
  const g=relative(f,-1.136,3.404,.175)
  const tube=(u:number,v:number,x:number,y:number,c:number,r=.023)=>{
    b.rod(g.at(u,v,.039),g.at(x,y,.039),r,c,7,r,Mat.Neon,true)
  }
  const blue=0x5fcfff
  g.box(0,-.029,0,.312,.391,.022,0x0b6d7d)
  for(let k=-1;k<=1;k++)tube(.084*k,.097,.077*k,-.166,0x50ecba,.03)
  for(const d of [-1,1])tube(d*.168,.171,d*.151,-.228,blue)
  tube(-.164,-.226,.164,-.226,blue)
  const arc=(x:number,y:number,r:number,a:number,d:number,c:number)=>{
    for(let j=0;j<7;j++){
      const u=a+Math.PI*j/7,v=u+Math.PI/7
      tube(x+d*r*Math.cos(u),y+r*Math.sin(u),x+d*r*Math.cos(v),y+r*Math.sin(v),c)
    }
  }
  for(let i=-1;i<=1;i++)arc(.104*i,.167,.079,0,1,0xe4fdff)
  tube(-.184,.158,.191,.154,white)
  arc(-.166,0,.119,Math.PI*.5,.861,blue)
}

function yucca(b:Site,f:Frame){
  f.upright(0,0,0,.468,.204,wood,10,.327,Mat.Wood)
  f.upright(0,.46,0,.041,.341,onyx,10)
  for(let j=0;j<3;j++){
    const x=Math.sin(j*2.088)*.094,z=Math.cos(j*2.088)*.095,h=1.81-j*.388
    f.upright(x,.48,z,h-.481,.047,slat,7,.031)
    for(let i=0;i<23;i++){
      const a=i*2.399+j,u=Math.sin(a),v=Math.cos(a)
      const radius=.154+.0128*i,height=.652-.024*i
      const p=(r:number,t:number,w:number)=>f.at(x+u*r+v*w,h+t,z+r*v-u*w)
      const c=tint(i%2?0x628435:0x425e26,.976+.186*u)
      const offset=radius*.451
      b.triangle(p(.012,0,0),p(offset,height*.63,-.054),p(offset,height*.63,.054),c)
      b.triangle(p(offset,height*.63,.054),p(radius,height,0),p(offset,height*.63,-.054),tint(c,1.128))
    }
  }
  b.post(f.at(0,0),.323)
}

function stringLights(b:Site,f:Frame,x:number,l:number,r:number,h:number){
  const n=Math.ceil((r-l)/.52)
  const p=(i:number,d=0)=>f.at(x,h-.23*Math.sin(i/n*Math.PI)+d,l+(r-l)*i/n)
  for(let i=0;i<n;i++){
    b.rod(p(i),p(i+1),.009,onyx,4)
    b.rod(p(i),p(i,-.075),.017,onyx,5)
    b.rod(p(i,-.075),p(i,-.154),.035,cream,6,.052,Mat.Lamp,true)
    b.rod(p(i,-.154),p(i,-.184),.052,cream,6,.024,Mat.Lamp,true)
  }
}

function diningSet(b:Site,f:Frame,index:number,open:boolean,stools=false){
  const c=open?onyx:wood
  const color=open?coral:index%2===0?0xd7a332:0xad422b
  for(let j=-1;j<=1;j++){
    f.box(0,.744,.26*j,.851,.058,.257,c,Mat.Wood)
    if(open)f.box(.074,.75,.26*j,.014,.044,.261,slat)
  }
  for(const d of [-1,1])for(const i of [-1,1]){
    f.box(.304*i,.362,.293*d,.061,.721,.064,c)
    b.rod(f.at(.311*i,.663,.27*d),f.at(.322*i,.046,-.351*d),.031,c,5)
  }
  b.solid(f,0,0,.858,.783)
  const count=stools?2:4
  for(let i=open&&index===3?1:0;i<count;i++){
    const g=relative(f,0,0,0,i*4/count+.021*Math.sin(index+i))
    const chair=relative(g,0,0,-.714)
    for(const j of [-1,1]){
      b.rod(chair.at(.197*j,.826,-.251),chair.at(.191*j,.024,.198),.031,c,5)
      b.rod(chair.at(.197*j,.44,.182),chair.at(.184*j,.018,-.219),.03,c,5)
    }
    chair.box(0,.424,0,.411,.063,.437,open?wood:color,Mat.Wood)
    chair.box(0,.773,-.224,.449,.153,.049,color,Mat.Wood)
    b.post(chair.at(0,0),.24)
  }
  f.box(.259,.833,-.26,.141,.121,.178,onyx)
  f.box(.259,.901,-.26,.122,.062,.102,white)
  if(index%2===0)bottle(f,-.212,.773,-.257,0x614324,.24)
}

function bartop(b:Site,f:Frame){
  const p=relative(f,-2.242,0,-12.982)
  p.box(0,.567,2.282,7.71,1.134,.837,brick,Mat.Brick)
  // Offset half-bricks on every other course, even when baked to glTF.
  for(let j=0;j<13;j++){
    for(let i=0;i<30;i++){
      const lo=Math.max(-3.853,-3.853+.27*i-.135*(j%2))
      const hi=Math.min(3.853,-3.853+.27*(i+1)-.135*(j%2))
      if(hi-lo<.03)continue
      const k=Math.sin((i*587.43+j*1071.3)*2.31)
      p.box((lo+hi)/2,.043+j*.084,2.708+.003*k,hi-lo-.011,.073,.028,tint(0xc9895f,.907+.133*k),Mat.Plaster)
    }
  }
  p.box(0,1.143,2.282,7.807,.099,.94,0x242626,Mat.Marble)
  b.solid(p,0,2.282,7.79,.926)
  for(const i of [-1,1]){
    p.box(i*3.48,.56,1.094,.741,1.117,1.909,brick,Mat.Brick)
    p.box(i*3.48,1.154,1.064,.811,.097,1.863,onyx)
    b.solid(p,i*3.48,1.08,.797,1.858)
    p.box(i*3.062,1.872,2.217,.111,1.37,.112,wood)
  }
  p.box(0,2.662,2.221,6.354,.232,.733,wood,Mat.Wood)
  for(let i=0;i<26;i++){
    const x=(i-12.5)*.218
    p.upright(x,2.513,2.471,.021,.059,white,7)
    p.upright(x,2.414,2.471,.097,.008,white,5)
    p.upright(x,2.274,2.471,.147,.058,0x91a5a3,8,.022,Mat.Crystal)
  }
  for(const i of [-1,1]){
    p.box(i*2.251,1.174,.511,1.264,2.346,.869,onyx)
    p.panel(i*2.251,1.119,.957,1.133,1.947,0x49645f,Mat.Glass)
    p.box(i*2.251,2.208,.954,1.186,.117,.032,i===1?0xe3381d:0x90c050,Mat.Neon)
    for(let j=0;j<4;j++)p.box(i*2.251,.332+j*.459,.966,1.116,.029,.035,white)
  }
  for(const y of [1.109,1.596,2.101]){
    p.box(0,y,.256,2.876,.046,.396,wood,Mat.Wood)
    for(let j=-6;j<=6;j++)bottle(p,.21*j,y+.023,.289,[0x507523,0xba672e,0x7d3021][(j+6)%3])
  }
  // Service monitor and brass taps.
  p.box(-2.213,1.435,2.261,.67,.39,.114,onyx)
  p.box(-2.213,1.279,2.205,.127,.18,.155,onyx)
  p.panel(-2.213,1.459,2.323,.599,.281,0x243338,Mat.Glass)
  for(const i of [-1,1]){
    p.upright(.191*i,1.193,2.119,.58,.058,gold,9)
    b.rod(p.at(.191*i,1.666,2.115),p.at(.191*i,1.641,2.291),.036,onyx,7)
    p.upright(.191*i,1.581,2.29,.171,.024,onyx)
  }
}

function canopy(b:Site,f:Frame){
  const rear=relative(f,.246,0,-10.18)
  for(const d of [-1,1]){
    roofPlane(rear,0,5.331,7.62*d,3.391,-3.593,3.298,0xbb8157,wood,0xbb8255)
    const g=relative(f,.243+7.192*d,0,-10.412,-d)
    g.box(0,1.713,0,6.508,3.719,.215,0xeee3c6,Mat.Plaster)
    b.wall(g,0,0,6.517,.212)
    g.box(0,1.952,.087,4.226,1.95,.127,wood)
    g.panel(0,1.938,.17,4.024,1.767,0x325057,Mat.Glass)
    for(let j=-2;j<=2;j++)g.box(.733*j,1.943,.19,.057,1.834,.07,wood)
    for(let j=1;j<10;j++)rear.box(d*.742*j,5.122-.189*j,0,.089,.124,6.797,wood)
    for(const z of [-3.19,.171,3.132]){
      b.rod(rear.at(0,5.094,z),rear.at(7.391*d,3.212,z),.125,wood,4)
      b.rod(rear.at(0,3.065,z),rear.at(7.212*d,3.065,z),.112,wood,4)
      for(let i=1;i<=3;i++)b.rod(rear.at(i*d*1.599,3.082,z),rear.at((i-1)*d*1.599,4.983-.402*(i-1),z),.063,wood,4)
    }
  }
  rear.box(0,1.61,-3.113,14.4,3.701,.252,0xe5d7bb,Mat.Plaster)
  b.wall(rear,0,-3.113,14.398,.281)
  b.triangle(rear.at(-7.466,3.269,-3.114),rear.at(0,5.221,-3.114),rear.at(7.484,3.269,-3.114),wood,Mat.Wood,[0,0,7.44,2,14.9,0])
  const entry=relative(f,.124,0,-5.026)
  for(const d of [-1,1]){
    const p=entry.at(-7.182,3.256,d*2.381),q=entry.at(7.44,3.256,d*2.381)
    b.quad(p,q,entry.at(7.44,3.786),entry.at(-7.182,3.786),d>0?white:0xe4e0d0)
    entry.box(.129,3.194,d*2.364,14.648,.208,.166,white)
  }
  for(const x of [-6.926,-2.314,2.589,7.12]){
    for(const d of [-1,1]){
      b.rod(entry.at(x,3.724),entry.at(x,3.154,d*2.399),.054,white,5)
      entry.box(x,1.662,d*2.318,.213,3.31,.212,white)
      b.post(entry.at(x,0,d*2.318),.142)
      entry.upright(x,3.022,d*2.264,.069,.085,white,9,.083,Mat.Lamp)
    }
  }
  for(let j=0;j<6;j++)stringLights(b,f,-5.89+j*2.381,-9.995,-2.733,3.061)
  for(const x of [-2.741,0,2.741])stringLights(b,f,x,-2.736,.045,3.128)
  for(let i=0;i<5;i++){
    const x=-5.64+i*2.843
    const h=2.847-.309*Math.sin(i*2.213)
    f.upright(x,h+.226,-9.154,4.941-Math.abs(x-.246)*.255-h-.226,.009,onyx,5)
    f.upright(x,h,-9.154,.296,.47,i%2?coral:gold,13,.041)
    f.upright(x,h-.038,-9.154,.068,.091,cream,9,.085,Mat.Lamp)
  }
}

function railings(b:Site,f:Frame){
  for(const [x,t,w,a] of [[-1.195,0,11.663,0],[7.144,0,.841,0],[7.472,-3.624,7.234,1],[-6.984,-3.644,7.296,1]]){
    const g=relative(f,x,0,t,a),n=Math.ceil(w/2.416)
    b.wall(g,0,0,w,.079)
    for(let i=0;i<=n;i++)g.box((i/n-.5)*w,.546,0,.097,1.138,.102,onyx)
    for(let i=0;i<5;i++)g.box(0,.179+i*.225,0,w,.037,.044,onyx)
    g.box(0,1.11,0,w,.076,.089,onyx)
    for(let i=0;i<n*2;i++){
      const s=((i+.5)/(2*n)-.5)*w
      g.box(s,-.011,.087,.148,.052,.116,onyx)
      g.box(s,-.044,.113,.128,.019,.072,0xffd286,Mat.Lamp)
    }
  }
}

export function meuBhar(b:Site){
  const f=new Frame(b,E,1.786,S,m,n)
  b.paving(f,.253,2.466,14.411,5.117,.053,0x94897a,Mat.Paver,.49)
  b.slab(f,.26,0,-1.662,14.587,3.339,1.126,0x845232,Mat.Wood)
  b.slab(f,.26,0,-5.536,14.552,4.444,1.104,0xd2c6ae,Mat.Stone)
  b.slab(f,.26,0,-10.536,14.531,5.576,1.141,0xafa48f,Mat.Stone)
  b.slab(f,-2.39,.016,-8.633,7.985,1.761,.032,0x4c753c,Mat.Grass)
  for(let i=0;i<4;i++)b.slab(f,5.659,-.169*i,.172+i*.342,2.024,.344,.783,slat,Mat.Wood)
  for(const x of [4.673,6.654]){
    for(const t of [0,1.317]){
      f.box(x,.382-.183*t,t,.075,1.185+.322*t,.075,onyx)
      b.post(f.at(x,0,t),.064)
    }
    for(const y of [.447,.996])b.rod(f.at(x,y,0),f.at(x,y-.502,1.349),.035,onyx)
    b.wall(relative(f,x,0,.668,1),0,0,1.33,.069)
  }
  for(const [s,t,k] of [[.02,2.244,351],[-3.561,2.206,372]]){
    const [x,,z]=f.at(s,0,t),d=s>0?-1:1
    car(b,b.w,x,z,d*n,-d*m,0xecebe3,k,.053)
    b.solid(f,s,t,1.674,3.795)
  }
  railings(b,f)
  sign(b,f)
  for(const x of [-4.232,-1.585,1.165,4.113])yucca(b,relative(f,x,0,-.485))
  for(const [i,x] of [-5.514,-2.871,-.194,2.571].entries()){
    const g=relative(f,x,0,-1.736,.011*Math.sin(i))
    diningSet(b,g,i,true)
    parasol(g,i===1?0xcfb17e:canvas,2.256,1.303)
  }
  for(const [i,x] of [-5.725,-3.582,.124,3.739,5.956].entries()){
    diningSet(b,relative(f,x,0,-5.579),i,false,i!==2)
  }
  for(const [i,x] of [2.918,4.393,5.941].entries())diningSet(b,relative(f,x,0,-10.27),i,false,true)
  canopy(b,f)
  bartop(b,f)
}

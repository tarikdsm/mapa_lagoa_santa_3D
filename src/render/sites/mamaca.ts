import { Frame, Mat, type V } from '../batch.ts'
import { cables, car, strip, wire } from '../furniture.ts'
import { hip } from './colonial.ts'
import { lantern, relative } from './details.ts'
import { letters } from './letters.ts'
import { prism, type Pair } from './masonry.ts'
import { type Site } from './site.ts'

const lime=0xfff9eb,indigo=0x293d88,ultra=0x2d478d,hardwood=0x55382a
const dim=0x1a2428,trim=0xeee4cb

/** Wide street marking in the reconstructed historic frontage, kept below
 * pavements. Surface is decorative and never affects the kerb heights. */
export function crossing(b:Site,x:number,z:number,dx:number,dz:number,depth=5.52,width=3.26){
  strip(b,b.w,x,z,dx,dz,width,depth,0xb65746,.081,Mat.Stripe,.343)
  const n=Math.ceil(depth/.84)
  for(let i=0;i<n;i++){
    const t=depth*((i+.5)/n-.5)
    strip(b,b.w,x-t*dz,z+t*dx,dx,dz,width-.526,.395,0xede5d3,.094,Mat.Stripe,.312)
  }
}

function shutters(f:Frame,x:number,y:number,w:number,h:number,closed:boolean){
  f.box(x,y,.059,w+.167,h+.134,.168,indigo)
  f.box(x,y,.146,w,h,.069,0x151816)
  f.box(x,y+.513*h+.036,.127,w+.238,.096,.252,0x354d95)
  f.box(x,y-.5*h-.042,.139,w+.269,.113,.288,indigo)
  if(closed){
    for(const u of [-1,1]){
      const s=x+u*w*.247
      f.box(s,y,.191,w*.481,h-.034,.102,0x324e9d)
      for(const v of [-1,1])f.box(s+v*w*.215,y,.223,.032,h-.046,.081,indigo)
      for(let k=0;k<15;k++)f.box(s,y-h*.459+h*k*.065,.246,w*.402,.05,.053,0x2e448d)
      for(const k of [-1,1])f.box(s+u*w*.192,y+k*h*.364,.267,.091,.042,.055,0x241f24)
    }
  }else{
    f.panel(x,y-.201*h,.193,w,h*.562,0x48372b,Mat.Glass)
    for(let i=0;i<4;i++)f.box(x+(i/3-.5)*(w-.059),y-.229*h,.213,.038,h*.547,.046,trim)
    for(let i=0;i<3;i++)f.box(x,y-h*.486+i*.258*h,.225,w,.044,.059,trim)
    f.box(x,y+h*.011,.239,w+.013,.067,.096,trim)
    const v=x-w*.5
    f.box(v+.021,y+h*.25,.171,.042,h*.467,.114,hardwood)
  }
}

function ramp(b:Site,f:Frame){
  const t0=.157,t1=1.196,color=0x626b78
  const y=(s:number)=>.551-.085*(s+3.033)
  const lip=(s:number,t:number,h=0)=>f.at(s,Math.min(.551,y(s))+h,t)
  for(const [a,d] of [[-4.48,-3.033],[-3.033,2.87]]){
    b.deck(lip(a,t0),lip(d,t0),lip(d,t1),lip(a,t1),0x987e60,Mat.Stone)
    for(const [s,t] of [[a,d],[d,a]]){
      const e=s===a?t1:t0
      b.quad(f.at(s,-.245,e),f.at(t,-.245,e),lip(t,e),lip(s,e),0x968069,Mat.Plaster,Math.abs(a-d),.605)
    }
    for(const h of [.123,.705,.951])b.rod(lip(a,t1,h),lip(d,t1,h),.022,color,7)
    for(const s of [a,(a+d)/2,d])b.rod(lip(s,t1),lip(s,t1,.976),.023,color,7)
    b.access.fence(lip(a,t1),lip(d,t1),.034)
  }
  for(let i=0;i<3;i++){
    const s=-4.746-.327*i,y=.406-i*.158
    b.slab(f,s,y,.673,.356,.989,.528,0x9d8871,Mat.Stone)
  }
  b.rod(lip(-4.48,t1,.951),f.at(-5.578,.961,t1),.022,color,7)
  f.upright(-5.567,-.041,t1,1.03,.024,color)
  b.access.fence(lip(-4.48,t1),lip(-5.568,t1),.03)
}

export function mamaca(b:Site){
  const f=new Frame(b,-226.25,18.215,-1590.45,.8030980282,-.5958469242)
  const shape:Pair[]=[[-5.777,0],[5.777,0],[5.777,-13.559],[-5.777,-13.559]]
  prism(f,shape,-1.999,7.654,lime,Mat.Plaster,0x795138)
  f.box(0,.014,.025,11.573,1.091,.12,indigo,Mat.Plaster)
  for(let i=-2;i<=2;i++)shutters(f,i*2.025,5.757,1.202,1.944,true)
  for(let i=-1;i<=1;i++)shutters(f,1.021+i*2.354,2.038,1.284,1.553,false)
  f.box(-3.737,1.914,.055,1.382,2.836,.185,indigo)
  f.box(-3.737,1.918,.142,1.205,2.718,.073,0x192446)
  for(const side of [-1,1]){
    for(let i=0;i<4;i++)f.box(-3.737+side*(.078+.144*i),1.918,.217,.135,2.688,.066,0x273b7b)
    f.box(-3.737+side*.078,1.669,.276,.054,.233,.069,0xa07e4a)
    lantern(f,side*5.131,3.644,.061,.149)
  }
  f.box(-3.737,3.355,.123,1.51,.098,.242,0x364994)
  hip(relative(f,0,0,-6.81),12.805,14.632,7.926,2.119)
  letters(f,'CASARÃO VILLA REAL',.037,4.036,.011,7.271,.479,.064,0x534437,0,.155)
  letters(f,'RESTAURANTE',.013,3.554,.015,2.712,.217,.043,0x503f32)
  for(const s of [-1,1]){
    const wing=relative(f,5.785*s,0,0,s)
    for(let j=0;j<4;j++)shutters(wing,s*(2.085+j*3.016),5.703,1.087,1.81,true)
  }
  ramp(b,f)
  crossing(b,-231.42,-1594.223,.746,-.666,5.571,2.836)
  const pole=(x:number,z:number)=>new Frame(b,x,b.w.terrain.y(x,z),z,.754,-.657)
  const a=pole(-235.652,-1585.588),d=pole(-213.541,-1605.697)
  cables(a,d,10.29)
  for(let i=0;i<4;i++){
    const h=6.41+.137*i
    for(const k of [a,d])k.box(0,h,.122,.172,.047,.246,0x363432)
    wire(b,a.at(0,h,.18),d.at(0,h,.18),.33+i*.051,i===0?.031:.015)
  }
  wire(b,a.at(0,6.418,.136),f.at(-5.736,4.866,.049),.227,.017)
  for(const [x,z,c,seed] of [[-216.434,-1602.95,0xf0efed,81],[-220.44,-1599.448,0x44494e,13],[-225.02,-1595.271,0x535d64,107]]){
    car(b,b.w,x,z,.751,-.66,c,seed)
    b.solid(new Frame(b,x,0,z,.751,-.66),0,0,seed%3?4.39:3.77,1.68)
  }
}

function shop(f:Frame,x:number,width:number){
  f.box(x,1.366,.043,width,2.793,.207,dim)
  for(const side of [-1,1]){
    const p=x+side*width*.31
    f.panel(p,1.314,.161,width*.362,2.566,0x4e5956,Mat.ShopGlass)
    f.box(p,1.313,.173,.046,2.57,.057,0x412e21)
    f.box(x+side*width*.473,1.49,.081,.117,3.021,.331,0x59473c)
    const w=width*.169
    const colors=[0x9f6129,0xcfbaa0,0x4c6764,0x933d2f,0xaa8854,0xffdd9d]
    for(let k=0;k<5;k++){
      const y=.25+k*.367
      f.box(p,y,.187,w*1.973,.049,.086,0x64534a)
      for(let i=-3;i<=3;i++){
        const j=Math.abs(Math.round(Math.sin(i*.81+k*.43+x)*138))
        const h=.157+j%7*.016
        f.box(p+i*w*.272,y+h/2+.022,.195,w*.238,h,.042,colors[j%colors.length])
      }
    }
    for(const i of [-1,0,1])f.box(p+i*w,1.353,.222,.042,2.478,.047,0x41382f)
    f.box(p,2.379,.24,w*1.721,.034,.036,0xf7d69a,Mat.Lamp)
  }
  f.box(x,2.665,.193,width,.147,.192,trim)
  f.box(x,.046,.233,width,.141,.476,0x85756b,Mat.Stone)
}

/** Adjacent commercial fronts give the historic house its street proportions.
 * The block behind each fascia follows the source polygon. */
export function neighbors(b:Site){
  const f=new Frame(b,-217.1,18.26,-1598.05,.8,-.6)
  const wall=0x993d42
  f.box(0,1.975,-10.423,11.43,7.202,20.846,wall,Mat.Plaster)
  shop(f,0,9.716)
  f.box(0,4.262,.133,11.425,2.397,.306,0x946e5d)
  f.box(0,4.282,.314,11.137,2.223,.267,0xcbc1ac,Mat.Blind)
  f.box(0,4.327,.525,5.771,1.217,.281,0x334444)
  letters(f,'SUPERPÃO',0,4.354,.672,5.122,.611,.085,0xffcc57)
  const point=(s:number,y:number):V=>f.at(s,y,.184)
  f.box(0,5.843,-.162,6.58,.676,.583,wall,Mat.Plaster)
  for(let i=0;i<22;i++){
    const arc=(j:number)=>point(1.601*Math.cos(j*Math.PI/22),6.07+1.252*Math.sin(j*Math.PI/22))
    b.triangle(point(0,6.037),arc(i),arc(i+1),wall)
    b.rod(arc(i),arc(i+1),.094,0x613333,6)
  }
  f.box(0,3.063,.553,10.948,.207,1.364,wall)
  f.box(0,2.811,1.184,10.949,.407,.103,wall)
  for(let i=-1;i<=1;i++)f.box(i*3.655,3.227,.629,.066,.092,1.281,0xc9bca7)
  const a=new Frame(b,-235.45,18.045,-1581.9,.7987,-.6017)
  a.box(0,2.977,-5.652,14.486,9.703,11.302,0xddd3b6,Mat.Plaster)
  for(const i of [-1,0,1]){
    shop(a,i*4.419,4.226)
    a.box(i*4.419,5.596,.027,3.038,1.222,.151,0x494636)
    a.panel(i*4.419,5.607,.128,2.988,1.192,0x4e514f,Mat.Glass)
    for(let j=-1;j<=1;j++)a.box(i*4.419+j*.789,5.603,.146,.036,1.199,.081,0x9b9080)
  }
  a.box(0,3.381,.248,14.465,1.251,.611,0xe0b44a)
  a.box(0,7.784,.121,14.509,.208,.452,0xd7d0b7,Mat.Plaster)
  for(const side of [-1,1]){
    const f0=new Frame(b,-226.25,18.215,-1590.45,.8030980282,-.5958469242)
    f0.box(side*5.985,1.554,.106,.592,3.152,.184,0x242e4c)
    for(let i=-2;i<=2;i++)f0.box(side*5.985+i*.113,1.473,.213,.105,2.987,.064,indigo)
  }
  for(const u of [-1,1])a.box(u*6.98,1.512,.122,.411,3.061,.459,0xe8b439)
}

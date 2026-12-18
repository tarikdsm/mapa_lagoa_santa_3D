import { Frame, Mat, tint, type V } from '../batch.ts'
import { car, palm } from '../furniture.ts'
import { relative, roofPlane } from './details.ts'
import { bottle, pendant, planter, supper } from './dining.ts'
import { letters } from './letters.ts'
import { parasol, patioTable } from './patio.ts'
import type { Site } from './site.ts'

// South-east frontage. The two runs of parasols and projecting gable
// fix the orientation more closely than the original partial footprints.
const E=-24.323,S=-1502.056,m=-.7515431267,n=.6596839612
const wood=0x71442b, beam=0x43291e, rail=0x8e5333, cream=0xffeed1
const white=0xe7e2ce, brick=0xac6136, red=0xb62b20, floor=0xb4a48d
const metal=0x4a4945, silver=0xa5a9a0, glass=0x71909b, tile=0xc4966e
const hall=.461
export function cabanaPoint(s:number,t:number):V{
  return [E+m*s+n*t,0,S+n*s-m*t]
}

/** Two clear screens above the trays, heat lamps and the ceramic bowls. */
function buffet(b:Site,f:Frame){
  b.solid(f,0,0,1.384,4.176)
  f.box(0,.446,0,1.212,.892,4.114,wood,Mat.Wood)
  f.box(0,.066,0,1.23,.132,4.133,beam)
  f.box(0,.919,0,1.409,.104,4.227,0x343435,Mat.Marble)
  f.box(0,.986,0,1.153,.031,3.978,silver,Mat.Aluminium)
  const dishes=[0xe1d4b9,0xcc8933,0x746229,0x834323,0x5d8039,0xe7a152,0x754630,0xb5331c]
  for(const side of [-1,1]){
    const u=.276*side
    for(let i=0;i<8;i++){
      const t=i*.48-1.686,c=dishes[(i+(side>0?2:0))%8]
      f.upright(u,1,t,.088,.155,white,12,.21)
      f.upright(u,1.088,t,.002,.181,c,12)
      for(let j=-1;j<=1;j++)for(let k=0;k<2;k++){
        f.upright(u+(k-.5)*.123,1.09,t+j*.088,.031,.055,tint(c,1.07+.124*j-.171*k),5,.038)
      }
      b.rod(f.at(u+.118*side,1.097,t),f.at(u+.303*side,1.163,t-.085),.013,silver)
    }
    const p=(t:number,top:number)=>f.at((top?.182:.605)*side,top?1.655:1.353,t)
    b.glass.quad(p(-2,0),p(2,0),p(2,1),p(-2,1),glass,Mat.Crystal)
    b.rod(p(-2,0),p(2,0),.011,silver,5)
    for(const t of [-2,0,2]){
      b.rod(f.at(0,.95,t),f.at(0,1.722,t),.033,silver,7)
      b.rod(p(t,0),f.at(0,1.708,t),.016,metal,5)
    }
    f.box(side*.146,1.64,0,.046,.041,3.918,0xffda8a,Mat.Lamp)
  }
  f.box(0,1.701,0,.427,.088,4.157,silver,Mat.Aluminium)
  for(const t of [-1.6,-.67,.33,1.45])bottle(f,.01,1.745,t,0x724128,.278)
}

function entrance(b:Site,f:Frame){
  const p=relative(f,.173,hall,-1.801)
  for(const side of [-1,1]){
    const x=side*3.13
    roofPlane(p,0,5.869,side*3.492,4.309,-6.503,.372,tile,beam,wood)
    p.box(x,1.914,0,.205,4.99,.24,beam,Mat.Wood)
    b.post(p.at(x,0),.15)
    b.rod(p.at(x,4.15,.188),p.at(0,5.557,.188),.094,beam,5)
    p.box(side*1.607,1.764,.024,.187,4.344,.272,wood,Mat.Wood)
    b.wall(p,side*2.384,0,1.522,.294)
    p.box(side*2.348,.153,0,1.401,1.212,.182,wood,Mat.Wood)
    p.panel(side*2.351,1.887,.055,1.336,2.377,0x433836,Mat.Glass)
    p.box(side*2.386,3.453,0,1.349,.457,.172,wood,Mat.Wood)
    for(let i=0;i<5;i++)p.box(side*(1.79+.283*i),1.849,.11,.044,2.443,.049,beam)
    planter(b,f,.173+side*2.376,-1.363,1.432)
  }
  for(let i=-16;i<=16;i++){
    const h=2.053-Math.abs(i)*.0845
    p.box(i*.191,3.235+.5*h,0,.19,h,.203,tint(wood,.922+.149*Math.sin(i*1.81)),Mat.Wood)
  }
  p.box(0,3.23,.063,6.461,.197,.27,beam)
  p.box(0,3.339,.134,3.786,.053,.185,rail)
  p.box(0,3.142,-.074,3.042,.113,.18,beam)
  // Close the top of the cross-gable above the main ridge.
  b.triangle(p.at(-3.46,4.152,-6.476),p.at(3.46,4.152,-6.476),p.at(0,5.743,-6.476),
    wood,Mat.Wood,[0,0,6.92,0,3.46,1.59])
  letters(p,'CABANA',0,4.653,.123,3.175,.477,.071,0xd09753,.412,.055)
  letters(p,'CABANA',0,4.653,.194,3.035,.385,.018,0xffb64c,.412,.108,0,Mat.Neon)
  letters(p,'da',0,4.104,.126,.543,.281,.041,cream,0,.047,.05,Mat.Neon,.224)
  letters(p,'praia',0,3.741,.126,1.253,.327,.041,cream,0,.042,.05,Mat.Neon,.224)
  pendant(p,0,5.335,.383,5.735)
}

function pavilion(b:Site,f:Frame){
  const g=relative(f,.402,hall,-8.451,1)
  for(const side of [-1,1]){
    roofPlane(g,0,5.02,side*4.405,3.398,-8.66,8.66,tile,beam,0x80593e)
    f.box(.402,hall+3.22,-8.451+4.22*side,17.196,.168,.196,beam)
    for(let i=1;i<=6;i++)g.box(side*i*.657,4.779-i*.242,0,.084,.137,17.173,wood,Mat.Wood)
    for(const t of [-8.069,-4.295,-1.671,1.354,4.351,8.108]){
      b.rod(g.at(0,4.78,t),g.at(side*4.178,3.206,t),.093,beam,4)
      b.rod(g.at(0,3.088,t),g.at(side*4.192,3.088,t),.109,beam,4)
      if(side===1)g.upright(0,3.087,t,1.687,.067,wood,6)
      if(side>0||Math.abs(t)>2){
        g.box(side*4.149,1.554,t,.174,3.496,.176,wood,Mat.Wood)
        b.post(g.at(side*4.149,0,t),.129)
      }
      pendant(g,side*2.053,2.65,t,3.991)
    }
    const x=.402+side*8.216
    const p=(t:number,y:number)=>f.at(x,hall+y,t)
    b.triangle(p(-12.789,3.297),p(-4.109,3.297),p(-8.451,5.014),wood,Mat.Wood,[0,0,8,0,4,1.6])
    if(side===1)continue
    f.box(x,2.054,-8.462,.199,3.724,8.559,0xedddb3,Mat.Plaster)
    b.solid(f,x,-8.462,.198,8.565)
    for(const t of [-6.225,-10.136]){
      const s=relative(f,x,hall,t,1)
      s.box(0,1.754,.111,3.082,2.095,.114,wood)
      s.panel(0,1.754,.178,2.928,1.969,0x3b514c,Mat.Glass)
      for(let i=-2;i<=2;i++)s.box(i*.491,1.754,.202,.044,2.032,.054,beam)
    }
  }
  const r=relative(f,.4,hall,-12.715)
  r.box(0,1.719,0,16.481,3.457,.252,white,Mat.Plaster)
  b.solid(r,0,0,16.47,.25)
  r.box(0,.635,.147,16.491,1.267,.09,brick,Mat.Brick)
  r.box(-.694,1.937,.189,3.914,1.272,.123,0x574332,Mat.Wood)
  for(const side of [-1,1]){
    r.box(-.694,1.871+.449*side,.382,3.904,.065,.37,beam)
    for(let i=0;i<13;i++)bottle(r,i*.302-2.52,1.904+.449*side,.353,
      [0xa47e32,0x4e3f22,0x57602c][i%3],.29+.076*Math.cos(i*3.522))
  }
  r.box(-.715,.563,1.639,4.256,1.124,.761,wood,Mat.Wood)
  r.box(-.715,1.117,1.639,4.33,.103,.923,0x343536,Mat.Marble)
  b.solid(r,-.715,1.639,4.321,.91)
  for(const side of [-1,1])pendant(r,side*1.04-.699,2.382,1.612,3.847)
  for(const [i,u] of [-2.22,-1.817,.842].entries()){
    bottle(r,u,1.169,1.604,i===2?0xaa431c:0x496232)
    r.upright(u-.103,1.169,1.778,.145,.039,0xd3cfb5,8,.045)
  }
  r.box(.426,1.272,1.541,.174,.211,.155,metal)
  r.box(.426,1.392,1.791,.549,.066,.417,0x716e64)
  r.box(.426,1.424,1.773,.473,.013,.341,0xccc7bc)
  // Service wing and return in the orthophoto.
  r.box(0,1.488,-2.72,16.742,3.577,5.436,white,Mat.Plaster)
  b.solid(r,0,-2.72,16.742,5.442)
  r.box(0,3.321,-2.713,17.064,.168,5.872,0xa5a099,Mat.Metal)
  for(let i=-22;i<=22;i++)r.box(.379*i,3.423,-2.713,.049,.057,5.898,0xb9b2a5)
  r.box(-2.049,1.354,-7.438,12.319,3.266,4.251,0xe6d0b1,Mat.Plaster)
  b.solid(r,-2.049,-7.437,12.319,4.251)
  r.box(-2.049,3.069,-7.425,12.5,.18,4.411,0x9e9f94,Mat.Metal)
  for(let i=0;i<3;i++)for(const x of [-6.133,5.113,7.365])supper(b,relative(f,x,hall,-5.774-i*2.592),i)
  buffet(b,relative(f,-3.257,hall,-8.145))
  buffet(b,relative(f,2.838,hall,-8.145))
}

function sideYard(b:Site,f:Frame){
  // Separate tensile roof and a play corner visible behind it in plan.
  const g=relative(f,16.504,hall,-5.974)
  for(const x of [-7.324,0,7.326])for(const t of [-5.277,5.277]){
    g.box(x,1.368,t,.118,3.634,.118,white)
    b.post(g.at(x,0,t),.09)
  }
  for(const side of [-1,1]){
    const a=(x:number,y:number,t:number)=>g.at(x+side*3.663,y,t)
    const crest0=a(0,4.604,-2.051),crest1=a(0,4.604,2.051)
    for(const i of [-1,1]){
      const p=a(i*3.663,3.188,-5.277),q=a(i*3.663,3.188,5.277)
      b.quad(p,q,crest1,crest0,tint(white,.928+i*.072))
      b.rod(p,crest0,.043,metal)
      b.rod(q,crest1,.043,metal)
      b.rod(p,q,.056,metal)
      const v=a(-i*3.663,3.188,i*5.277),w=a(i*3.663,3.188,i*5.277)
      b.triangle(v,w,i<0?crest0:crest1,white)
      g.box(side*3.663,3.089,i*5.277,7.329,.204,.087,white)
    }
    b.rod(crest0,crest1,.046,metal)
    for(const t of [-1.816,1.816])pendant(g,side*3.663,2.773,t,4.59,white)
  }
  for(const [i,x] of [10.978,13.712,16.591,19.446,22.379].entries()){
    for(let j=0;j<3;j++)patioTable(b,relative(f,x,hall,-2.215-j*3.259,.053*Math.cos(i+j)),(i+j)%3===0?1:0,i+j)
  }
  for(let i=0;i<3;i++)b.slab(f,16.5,hall*(i+1)/3,.274-i*.337,14.733,.339,.896,0xc7a67c,Mat.Stone)
  b.slab(f,16.5,hall,-5.96,14.744,10.792,.872,0xbeac95,Mat.Stone)
  const yard=relative(f,13.262,.891,-14.57)
  for(let i=0;i<3;i++)b.slab(f,13.26,hall+.43*(i+1)/3,-11.52-.334*i,8.469,.337,.667,brick,Mat.Brick)
  b.slab(yard,0,0,0,8.45,4.467,.821,0x429573,Mat.Grass)
  for(const i of [-1,0,1]){
    const x=-2.444+i*.661
    yard.box(x,.277,.499,.693,.551,.61,i?0x3a9bbd:0xde582b)
    b.solid(yard,x,.5,.691,.611)
    for(const t of [-1.07,1.07])yard.upright(1.55*i,.02,t,1.938,.072,i?0xecad1d:0xd95628,7)
  }
  for(const t of [-1.07,1.07])yard.box(0,1.958,t,3.27,.098,.115,0x2678af)
  for(const i of [-1,1]){
    for(const h of [-1,1])b.rod(yard.at(i*.815+h*.254,1.936,.134),yard.at(i*.815+h*.254,.52,.134),.013,metal,4)
    yard.box(i*.815,.493,.143,.563,.069,.326,i<0?0x299bad:0xe75532)
    b.solid(yard,i*.815,.132,.568,.327)
  }
  for(const i of [-1,1])yard.box(i*1.55,1.934,0,.129,.131,2.26,0x2987aa)
  b.rod(yard.at(-1.575,1.917,.134),yard.at(1.575,1.917,.134),.071,0x2987aa)
  for(const [x,t,y,w,a] of [[13.26,-16.749,.891,8.445,0],[17.441,-14.582,.891,4.401,1],
    [20.602,-11.286,hall,6.498,0],[23.831,-5.831,hall,10.879,1]]){
    const h=relative(f,x,y,t,a),count=Math.ceil(w/1.253)
    b.wall(h,0,0,w,.078)
    for(const j of [.123,1.027])h.box(0,j,0,w,.063,.069,wood,Mat.Wood)
    for(let i=0;i<=count*6;i++){
      const r=i%6===0
      h.box(w*(i/(count*6)-.5),.543,0,r?.069:.036,1.051,r?.067:.033,r?beam:rail)
    }
  }
  for(const x of [9.279,17.368]){
    yard.upright(x-13.262,0,-2,2.644,.061,metal)
    yard.upright(x-13.262,2.591,-2,.224,.139,cream,8,.148,Mat.Lamp)
    yard.upright(x-13.262,2.802,-2,.119,.192,metal,8,.012)
    b.post(yard.at(x-13.262,0,-2),.084)
  }
}

export function cabana(b:Site){
  const f=new Frame(b,E,1.256,S,m,n)
  b.paving(f,8.45,2.695,33.214,5.825,.049,0xa69d8d,Mat.Paver,.64)
  for(const [s,t,d,c,k] of [[18.914,3.097,-1,0x414648,875],[23.64,3.426,1,0xe1e1d9,966],[7.21,2.652,-1,0x979a9d,78]]){
    const [x,,z]=f.at(s,0,t)
    car(b,b.w,x,z,n*d,-m*d,c,k,.049)
    b.solid(f,s,t,1.691,k%3===0?3.8:4.41)
  }
  b.slab(f,.452,0,-1.211,17.26,2.474,.634,0xc58461,Mat.Paver)
  for(let i=0;i<3;i++)b.slab(f,.46,hall*(i+1)/3,-2.615-i*.334,17.272,.336,.797,floor,Mat.Stone)
  b.slab(f,.619,hall,-8.114,17.042,9.344,.992,floor,Mat.Stone)
  b.slab(f,8.285,hall,-2.058,1.713,3.324,.931,floor,Mat.Stone)
  for(const [i,x] of [-6.48,-4.286,-2.113,2.392,4.605,6.802].entries()){
    const tight=i===2||i===3
    const g=relative(f,x,0,tight?-.786:-1.057,.035*Math.sin(14.2*i))
    patioTable(b,g,i%2?0:1,i,tight)
    parasol(g,i%2?red:0xd05331,2.174,tight?.926:1.082,white)
  }
  entrance(b,f)
  pavilion(b,f)
  sideYard(b,f)
  for(const [i,s] of [-3.143,4.455,22.017].entries()){
    const p=f.at(s,0,1.326)
    const y=b.w.terrain.y(p[0],p[2])+.041
    palm(b,p[0],y,p[2],i===2?7.448:8.37+i*.952,507+i*11)
    b.post(p,.228)
    b.box(p[0],y+.016,p[2],.885,.078,.884,0x70674d,Mat.Earth,m,n)
  }
}

import { Frame, Mat, type V } from '../batch.ts'
import { relative } from './details.ts'
import { balcony, swings } from './timber.ts'
import { press, twisting, walker, wheels } from './fitness.ts'
import { marker } from './areiao-courts.ts'
import { letters } from './letters.ts'
import { atGround, type Site, tau } from './site.ts'

const stone=0xe2dbcb,blue=0x32698f,metal=0x424c50,wood=0x8b5832,gold=0xeab839
function play(b:Site,f:Frame){
  const top=1.426
  const g=relative(f,0,top,0)
  b.slab(g,-20.855,0,-7.35,9.85,24.94,1.352,0xf0daa7,Mat.Earth)
  for(const t of [-19.82,5.12]){
    g.box(-20.855,.048,t,9.931,.107,.139,stone)
    b.access.fence(g.at(-25.78,0,t),g.at(-15.931,0,t),.061)
  }
  for(const k of [-25.78,-15.93]){
    for(const [a,d] of k<-20?[[-19.82,5.12]]:[[-19.82,-17.482],[-15.31,-9.512],[-7.43,5.12]]){
      g.box(k,.094,(a+d)/2,.121,.218,d-a,stone)
      g.box(k,.82,(a+d)/2,.052,.051,d-a,metal)
      b.quad(g.at(k,.184,a),g.at(k,.184,d),g.at(k,.812,d),g.at(k,.812,a),metal,Mat.Net,d-a,.628)
      b.access.fence(g.at(k,0,a),g.at(k,0,d),.061)
      for(let i=0;i<=Math.ceil((d-a)/2);i++)g.upright(k,.131,a+(d-a)*i/Math.ceil((d-a)/2),.737,.025,metal)
    }
  }
  b.slab(f,-15.709,1.341,-8.471,.451,2.082,.342,stone)
  const north=relative(g,-21.38,0,-1.485,-1),south=relative(g,-21.11,0,-15.479,-1)
  balcony(b,north);balcony(b,south)
  swings(b,relative(g,-21.11,0,-15.479,2))
  for(const [s,t] of [[-21.4,-7.53],[-20.244,-7.53],[-22.585,-7.53]]){
    for(const k of [-1,1])g.upright(s,0,t+k*.76,1.228,.055,wood,8)
    b.rod(g.at(s,1.25,t-.76),g.at(s,1.25,t+.76),.048,wood,8)
    b.access.fence(g.at(s,0,t-.76),g.at(s,0,t+.76),.056)
  }
  for(const t of [1.8,-11.15,-18.69]){
    g.box(-16.304,.421,t,.401,.123,1.416,stone)
    for(const k of [-1,1])g.box(-16.304,.19,t+k*.489,.367,.396,.113,stone)
    b.solid(g,-16.304,t,.4,1.416)
  }
  marker(b,relative(g,-16.035,0,-6.839,1),'INFANTIL','BRINQUEDOS')
}

/** Agility pen beside the two smaller courts. Trace the slope along the fence
 * in short spans so that it stays in contact with the bank. */
function dogPark(b:Site,f:Frame){
  const ground=(s:number,t:number)=>atGround(f,b.w,s,t,.061)
  b.paving(f,-3.226,-78.136,9.17,17.721,.056,0xad975d,Mat.Earth,1)
  const edge=(s:number,t:number,u:number,v:number)=>{
    const l=Math.hypot(u-s,v-t),n=Math.ceil(l/1.776)
    const pt=(i:number)=>ground(s+(u-s)*i/n,t+(v-t)*i/n)
    for(let i=0;i<n;i++){
      const a=pt(i),d=pt(i+1)
      for(const h of [.066,1.16])b.rod(a.at(0,h),d.at(0,h),h>.5?.042:.026,stone)
      a.upright(0,-.06,0,1.271,.037,metal)
      b.quad(a.at(0,.064),d.at(0,.064),d.at(0,1.154),a.at(0,1.154),metal,Mat.Net,l/n,1.09)
    }
    pt(n).upright(0,-.067,0,1.278,.037,metal)
    b.access.fence(pt(0).at(0,0),pt(n).at(0,0),.042)
  }
  edge(-7.81,-87,-7.81,-69.27);edge(-7.81,-69.27,1.36,-69.27)
  edge(-7.81,-87,1.36,-87);edge(1.36,-87,1.36,-73.115);edge(1.36,-71.513,1.36,-69.27)
  marker(b,relative(ground(1.423,-73.621),0,0,0,1),'PARCÃO','PET PLAY')
  const red=0xb03734,mint=0x2d9d81
  // Slalom, two hurdles, a balance plank and a short open tunnel.
  for(let i=0;i<5;i++){
    const g=ground(-4.95+i*.99,-70.681)
    g.upright(0,0,0,.872,.052,i%2?gold:blue,8)
    g.upright(0,.811,0,.122,.056,stone,8)
    b.post(g.at(0,0),.054)
  }
  for(const t of [-74.133,-83.762]){
    const g=ground(-1.044,t)
    for(const k of [-1,1]){
      g.box(.607*k,.077,0,.116,.147,.811,blue)
      g.upright(.607*k,.095,0,.761,.041,gold,7)
    }
    b.rod(g.at(-.612,.435),g.at(.612,.435),.037,red,8)
    b.wall(g,0,0,1.23,.08)
  }
  const plank=ground(-.586,-79.927)
  plank.box(0,.315,0,.509,.1,3.112,mint,Mat.Wood)
  for(const k of [-1,1]){
    plank.box(0,.084,1.27*k,.39,.414,.165,gold)
    plank.box(0,.032,1.27*k,.568,.106,.362,blue)
  }
  b.solid(plank,0,0,.518,3.11)
  const pipe=ground(-4.21,-74.14)
  for(let j=0;j<16;j++){
    const p=(i:number,t:number)=>pipe.at(.391*Math.sin(i*tau/16),.39+.391*Math.cos(i*tau/16),t)
    b.quad(p(j,-.89),p(j+1,-.89),p(j+1,.89),p(j,.89),red,Mat.Canvas,.155,1.78)
    for(const k of [-.89,0,.89])b.rod(p(j,k),p(j+1,k),.027,0x883838)
  }
  b.solid(pipe,0,0,.816,1.78)
}

function exercise(b:Site,f:Frame){
  const on=(s:number,t:number,k=0)=>relative(atGround(f,b.w,s,t,.107),0,0,0,k)
  wheels(b,on(-24.86,-37.109,1));twisting(b,on(-21.559,-36.129))
  press(b,on(-18.43,-36.317,1));walker(b,on(-16.321,-36.219))
  wheels(b,on(-20.919,-39.105));walker(b,on(-17.758,-39.149,2))
  press(b,on(-14.118,-43.29));wheels(b,on(-14.168,-49.17,2))
  marker(b,on(-22.665,-40.409,2),'ACADEMIA','AO AR LIVRE')
  for(const t of [-43.039,-45.314,-47.528]){
    const g=on(-10.902,t)
    g.box(0,1.145,0,.216,2.498,.179,wood,Mat.Wood)
    g.box(0,2.346,0,.238,.073,.209,metal)
    g.box(.33,2.272,0,.536,.061,.076,metal)
    g.upright(.57,2.152,0,.121,.027,metal)
    g.upright(.57,2.137,0,.047,.129,0x798789,10,.051)
    g.box(.113,1.11,0,.051,.159,.124,0x909694)
    g.box(.152,1.11,0,.051,.077,.077,blue)
    g.box(.594,.016,0,.201,.019,.257,metal)
    for(let i=-2;i<=2;i++)g.box(.594,.029,i*.047,.18,.008,.012,0x959a9b)
    b.post(g.at(0,0),.135)
  }
  marker(b,on(-11.18,-48.951,1),'DUCHAS','SHOWERS')
}

export function leisure(b:Site,f:Frame){
  play(b,f);exercise(b,f);dogPark(b,f)
}

function snackBar(b:Site,f:Frame){
  const pearl=0xe9e5d6,teal=0x344d57
  for(const k of [-1,1])for(const j of [-1,1]){
    const s=k*5.054,t=j*4.935
    f.box(s,1.622,t,.192,3.37,.192,teal)
    b.post(f.at(s,0,t),.118)
    b.rod(f.at(s,2.482,t),f.at(s*.852,3.189,t),.069,teal,6)
  }
  f.box(0,1.586,-1.692,7.169,3.214,4.13,pearl,Mat.Plaster)
  for(const k of [-1,1]){
    f.box(3.234*k,1.586,1.878,.701,3.214,3.01,pearl,Mat.Plaster)
    f.box(1.948*k,3.11,4.273,1.26,.086,.15,pearl,Mat.Lamp)
  }
  f.box(0,.508,1.878,5.772,1.081,3.01,pearl,Mat.Plaster)
  f.box(0,2.893,1.878,5.772,.593,3.01,pearl,Mat.Plaster)
  b.solid(f,0,-.187,7.169,7.14)
  f.box(0,3.271,0,11.58,.194,11.318,teal,Mat.Metal)
  for(const k of [-1,1]){
    const roof=(s:number,t:number,y:number):V=>f.at(s,y,k*t)
    b.quad(roof(-5.84,5.664,3.348),roof(5.84,5.664,3.348),roof(5.84,0,3.917),roof(-5.84,0,3.917),
      0xc5ccd0,Mat.Metal,11.68,5.69)
    b.triangle(f.at(k*5.833,3.356,-5.662),f.at(k*5.833,3.356,5.662),f.at(k*5.833,3.91),pearl,Mat.Plaster)
    f.box(0,3.358,5.672*k,11.712,.291,.094,pearl)
    f.box(k*5.814,3.393,0,.126,.364,11.376,pearl)
    const wall=relative(f,k*3.6,0,0,k)
    for(const x of [-1.218,1.214]){
      wall.box(x,1.078,.013,1.078,2.166,.116,teal)
      wall.panel(x,1.024,.079,.94,2.028,metal,Mat.Garage)
      wall.box(x+.344,.96,.156,.132,.041,.061,stone)
      wall.box(x,2.553,.026,1.226,.393,.104,teal)
      wall.panel(x,2.551,.081,1.124,.319,0x7597a0,Mat.Grate)
    }
    letters(wall,'SANITÁRIOS',0,2.928,.064,1.861,.174,.021,teal)
  }
  f.box(0,3.948,0,11.714,.091,.177,teal)
  // Deep service hatch with cabinets, a cooler and a pair of pendant lights.
  f.box(0,1.111,.853,5.74,.191,.91,teal)
  for(const y of [1.625,2.087]){
    f.box(.728,y,.624,4.227,.052,.438,wood)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const s=-1.135+1.321*i+.179*j
      f.upright(s,y+.026,.626,.214,.078,[0xae7232,0x659695,0xf5ce77][i],7)
      f.upright(s,y+.24,.626,.028,.079,metal)
    }
  }
  f.box(-2.122,1.838,1.082,1.327,1.568,1.123,teal)
  f.panel(-2.122,1.796,1.649,1.14,1.048,0x66837e,Mat.ShopGlass)
  f.box(-2.122,2.433,1.654,1.119,.155,.027,stone,Mat.Lamp)
  for(const k of [-1,1]){
    f.upright(k*1.418,2.388,2.16,.228,.012,metal)
    f.upright(k*1.418,2.216,2.16,.172,.173,teal,9,.041)
    f.upright(k*1.418,2.198,2.16,.02,.142,pearl,9,.143,Mat.Lamp)
  }
  f.box(0,1.049,3.619,6.129,.113,.781,0x827e72,Mat.Stone)
  for(let i=0;i<4;i++){
    const s=1.396+.283*i
    f.upright(s,1.103,3.287,.329,.124,[0xbc6c33,0xf0b943,0xc6c160,0x923a51][i],9,.113)
    f.upright(s,1.43,3.287,.032,.121,pearl)
    f.upright(s,1.462,3.287,.044,.043,metal)
  }
  f.box(-1.697,1.212,3.447,.491,.22,.394,metal)
  f.box(-1.698,1.393,3.344,.387,.196,.092,teal)
  for(const s of [-2.877,-.949,.949,2.877])f.box(s,1.811,3.494,.065,1.476,.093,metal)
  f.box(0,2.856,3.471,5.912,.474,.129,teal)
  letters(f,'QUIOSQUE',0,2.86,3.546,2.172,.287,.022,pearl)
  b.wall(f,0,3.758,6.01,.49)
}

function parasol(b:Site,f:Frame,c:number){
  f.upright(0,.805,0,2.116,.042,metal,7)
  const rim=(i:number,d:number,h:number)=>f.at(d*Math.sin(i*tau/10),h,d*Math.cos(i*tau/10))
  for(let i=0;i<10;i++){
    const cloth=i%2?0xf2e8cf:c
    const u=rim(i,1.608,2.153),v=rim(i+1,1.608,2.153),p=f.at(0,2.834)
    b.triangle(p,u,v,cloth,Mat.Canvas,[.5,1,0,0,1,0])
    b.quad(u,v,rim(i+1,1.595,2.037),rim(i,1.595,2.037),cloth,Mat.Canvas)
    b.rod(f.at(0,2.78),u,.013,metal,4)
    b.rod(f.at(0,2.231),rim(i,.691,2.475),.013,metal,4)
  }
}

export function kiosk(b:Site,f:Frame){
  const y=1.299
  b.slab(f,-7.265,y,50.276,11.91,31.432,1.146,0xbebaae,Mat.Slab)
  snackBar(b,relative(f,-7.206,y,40.741))
  const terrace=relative(f,0,y,0)
  for(const [s,t] of [[-10.215,49.682],[-4.927,50.438],[-8.626,55.746],[-4.303,58.485]]){
    const set=relative(terrace,s,0,t)
    set.upright(0,0,0,.741,.119,metal,7)
    set.upright(0,.729,0,.082,.679,stone,16)
    parasol(b,set,t>52?0x288986:0xbb5f38)
    b.post(set.at(0,0),.631)
    for(let j=0;j<4;j++){
      const x=1.063*Math.sin(j*tau/4),z=1.063*Math.cos(j*tau/4)
      set.upright(x,0,z,.406,.116,metal)
      set.upright(x,.395,z,.091,.221,wood,9,.223,Mat.Wood)
      b.post(set.at(x,0,z),.21)
    }
  }
  const a=terrace.at(-13.148,0,34.63),d=terrace.at(-13.148,0,65.96)
  b.access.fence(a,d,.047)
  for(let j=0;j<=16;j++)terrace.upright(-13.15,0,34.63+j*1.958,1.012,.034,metal)
  for(const h of [.452,.991])b.rod(terrace.at(-13.15,h,34.63),terrace.at(-13.15,h,65.958),.034,metal)
  // A short, inclined landing connects the platform to the path from the south.
  const foot=(s:number)=>atGround(f,b.w,s,30.874,.111).at(0,0)
  b.deck(foot(-7.11),foot(-5.347),terrace.at(-5.347,0,34.562),terrace.at(-7.11,0,34.562),
    0xceb5a3,Mat.Paver)
  marker(b,relative(terrace,-8.19,0,35.021,2),'QUIOSQUE','AREIÃO')
  marker(b,relative(terrace,-12.157,0,60.155,1),'MIRANTE','SOLÁRIO')
}

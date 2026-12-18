import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import type { Site } from './site.ts'

const walnut=0x98512d, dark=0x332824, brass=0xcb974b
/** Bentwood chairs have a projecting rail behind the seat. */
function bentwood(b:Site,f:Frame){
  f.upright(0,.418,0,.043,.221,0xa4663e,10,.216,Mat.Wood)
  for(const d of [-1,1]){
    for(const u of [-1,1])b.rod(f.at(d*.127,.418,.128*u),f.at(d*.171,0,.185*u),.022,walnut,5,.017)
    b.rod(f.at(d*.136,.403,-.138),f.at(d*.196,.827,-.228),.024,walnut,6)
  }
  const p=(i:number,y:number)=>f.at(.211*Math.sin(i*.31),y+.034*Math.cos(i*.29),-.139-.115*Math.cos(i*.31))
  for(let i=-4;i<4;i++){
    b.quad(p(i,.742),p(i+1,.742),p(i+1,.846),p(i,.846),walnut,Mat.Wood,.21,.32)
    b.rod(p(i,.846),p(i+1,.846),.014,0xc38450,5)
  }
  b.post(f.at(0,0,-.015),.24)
}

export function bottle(f:Frame,s:number,y:number,t:number,c:number,h=.317){
  const r=h*.116
  f.upright(s,y,t,h*.611,r,c,7)
  f.upright(s,y+.275*h,t,h*.224,r*1.048,0xeedeb8,7)
  f.upright(s,y+.604*h,t,h*.124,r,c,7,r*.404)
  f.upright(s,y+.728*h,t,h*.257,r*.404,c,7)
  f.upright(s,y+.908*h,t,h*.092,r*.492,brass,7)
}

/** Table with cloth, place settings, glasses and two curved-back chairs. */
export function supper(b:Site,f:Frame,variant=0){
  const c=[0xa72a22,0xddc5a3,0xc63028,0xb92018][variant%4]
  f.upright(0,.03,0,.69,.043,dark)
  f.upright(0,.008,0,.034,.224,dark)
  f.box(0,.727,0,.869,.046,.833,walnut,Mat.Wood)
  const mat=variant%3===0?Mat.Linen:Mat.Plain
  f.box(0,.757,0,.898,.016,.869,c,mat)
  for(const d of [-1,1]){
    b.quad(f.at(-.03,.758,.432*d),f.at(-.03,.537,.454*d),f.at(.03,.537,.454*d),f.at(.03,.758,.432*d),c,mat,.061,.222)
    for(const j of [-1,1]){
      const k=.447*j,l=.432*d
      const near=f.at(k,.758,l),tip=f.at(k*1.075,.439,l*1.11)
      b.quad(near,tip,f.at(.029*j,.537,l*1.05),f.at(.029*j,.758,l),tint(c,.86+.072*j),mat,.251,.439)
      b.quad(f.at(k,.758,0),f.at(k*1.054,.529,0),tip,near,tint(c,.92-.14*d),mat,.225,.431)
    }
    const a=.274*d
    f.upright(.014,.767,a,.019,.128,0xf5efd7,11,.147)
    f.upright(.014,.786,a,.004,.108,0xded6c3,11)
    f.box(.011,.795,a,.086,.015,.194,variant%4===1?0xb14631:0xebe0bc)
    for(const j of [-1,1])f.box(.014+.178*j,.771,a,.016,.009,.196,0xbdc8bd)
    const u=d*.263
    f.upright(u,.769,a*.64,.078,.007,0xbcc8c0)
    f.upright(u,.845,a*.64,.071,.028,0x793533,7,.044)
    bentwood(b,relative(f,0,0,d*(.676+.023*Math.cos(variant*3+d)),d+1+d*.055))
  }
  if(variant%2) bottle(f,-.176,.766,0,0x26392b)
  f.upright(.068,.766,0,.065,.037,brass)
  f.upright(.068,.831,0,.04,.018,0xffd38e,5,.006,Mat.Lamp)
  b.solid(f,0,0,.899,.879)
}

export function pendant(f:Frame,s:number,h:number,t:number,top:number,color=dark){
  f.upright(s,h+.104,t,top-h-.087,.009,dark,5)
  f.upright(s,h+.083,t,.077,.057,brass,8,.036)
  f.upright(s,h,t,.119,.205,color,12,.054)
  f.upright(s,h-.021,t,.021,.19,0xffe4b2,12,.193,Mat.Lamp)
  f.upright(s,h-.059,t,.049,.041,0xffdc95,8,.068,Mat.Lamp)
}

/** Island of grasses in a projecting masonry planter. */
export function planter(b:Site,f:Frame,s:number,t:number,w:number,base=0,c=0x8c785e){
  f.box(s,base+.172,t,w,.344,.37,c,Mat.Stone)
  f.box(s,base+.352,t,w+.04,.044,.412,tint(c,1.23))
  f.box(s,base+.379,t,w-.075,.018,.321,0x523823,Mat.Earth)
  b.solid(f,s,t,w,.37)
  const count=Math.ceil((w-.144)/.19)
  for(let i=0;i<count;i++){
    const x=s-w*.5+.072+(i+.5)*(w-.144)/count
    for(let j=0;j<11;j++){
      const a=j*2.399+i*1.46,u=Math.sin(a),v=Math.cos(a)
      const h=.287+.19*Math.cos(i*3.15+j*5.34)+.218*Math.abs(u)
      const c=tint(j%3===0?0x92a93d:0x497233,.8+.24*Math.sin(i*2.3+j*4.32))
      const p=(r:number,y:number,k:number)=>f.at(x+u*r+v*k,base+.378+h*y,t+r*v-u*k)
      b.triangle(p(.014,0,-.022),p(.014,0,.022),p(.109,.83,.017),c)
      b.triangle(p(.014,0,-.022),p(.109,.83,.017),p(.109,.83,-.018),c)
      b.triangle(p(.109,.83,-.018),p(.109,.83,.017),p(.237,.941,0),tint(c,1.163))
    }
  }
}

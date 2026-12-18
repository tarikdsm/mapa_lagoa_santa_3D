import { Frame, Mat, tint, type V } from '../batch.ts'
import { relative, lantern } from './details.ts'
import { bottle, pendant, planter, supper } from './dining.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

// Local origin on the frontage on Rua Cecília Dolabela Portela. The lake
// is to the left as seen by a guest at the gate. Heights are relative to
// the lower dining room. The steps reconcile the sloping digital terrain.
export const donFrame=[-70.525,2.673,-1492.284,.6086818478,.7934143988] as const
export function cantinaPoint(s:number,t:number):V{
  const [x,,z,dx,dz]=donFrame
  return [x+s*dx+t*dz,0,z+s*dz-t*dx]
}
const pine=0x69422c,cedar=0x8b4929,dark=0x332721,steel=0x202322,gold=0xe0b671
const pearl=0xf6e8c9,cream=0xe9caa3,brick=0xaf633a,upper=.556
const portal=2.32

function flag(f:Frame,x:number,y:number,t:number,w:number){
  for(let i=-1;i<=1;i++){
    const color=[0x138558,0xffeee1,0xde2a35][i+1]
    const point=(j:number,q:number)=>f.at(x-w*j/3,y+w*(q+.045*Math.cos(2*j)),t+w*.082*Math.sin(j*2))
    f.b.quad(point(i-.5,-.331),point(i+.5,-.331),point(i+.5,.331),point(i-.5,.331),color,Mat.Neon)
  }
}

function nameplate(f:Frame){
  f.box(portal,2.711,.287,2.347,.708,.141,0x171917)
  for(const s of [1.617,3.023])f.upright(s,2.96,.27,.305,.017,steel)
  flag(f,portal,2.904,.391,.31)
  for(const i of [-1,1])f.box(portal+i*.613,2.844,.371,.76,.018,.016,gold,Mat.Neon)
  letters(f,'DON BIONDINI',portal,2.67,.363,1.982,.171,.017,0xf8eee0,0,.121,0,Mat.Neon)
  letters(f,'CANTINA ITALIANA',portal,2.491,.366,.99,.057,.012,gold,0,.14,0,Mat.Neon)
  for(const i of [-1,1])f.box(portal+i*.767,2.494,.371,.419,.012,.013,gold,Mat.Neon)
}

function front(b:Site,f:Frame){
  // Sandstone courses deliberately vary in length and relief.
  f.box(-3.93,1.319,-.162,7.68,3.691,.346,0x877354,Mat.Plaster)
  b.wall(f,-3.93,-.162,7.68,.346)
  for(let row=0;row<17;row++){
    let x=-7.739
    for(let i=0;x<-.123;i++){
      const step=Math.min(-.113-x,.31+.277*(Math.cos(i*45.642+row*4.07)+1))
      const color=tint(0xc0ad87,.953+.143*Math.sin(i*2.32+row*.771))
      f.box(x+step/2,.148+row*.181,.041,step-.009,.17,.077+Math.sin(i*17+row*1.226)*.016,color,Mat.Plaster)
      x+=step
    }
  }
  flag(f,-1.765,1.963,.157,.66)
  letters(f,'DON BIONDINI',-4.389,1.953,.15,4.247,.419,.07,0xe7edef,0,.114,0,Mat.Neon)
  letters(f,'CANTINA ITALIANA',-4.385,1.543,.139,2.127,.124,.051,0xe2d9bb,0,.116,0,Mat.Neon)
  planter(b,f,-3.898,.281,7.506,0,0xad9470)
  for(let i=0;i<6;i++){
    const s=-.853-1.217*i
    f.box(s,2.823,.246,.151,.057,.314,dark)
    f.upright(s,2.795,.367,.049,.075,0xf7f4e5,8,.069,Mat.Lamp)
  }
  for(const [s,w] of [[.661,1.389],[5.566,4.195]]){
    f.box(s,-.293,0,w,.676,.221,0x887a65)
    planter(b,f,s,.085,w)
    f.box(s,2.26,.08,w,.063,.063,steel)
    f.box(s,.519,.08,w,.052,.052,steel)
    const n=Math.ceil(w/1.59)
    for(let j=0;j<=n;j++)f.box(s-w/2+w*j/n,1.406,.08,.06,1.764,.064,steel)
    const p=(u:number,h:number)=>f.at(s+w*.5*u,h,.066)
    b.glass.quad(p(-1,.528),p(1,.528),p(1,2.247),p(-1,2.247),0x92b5af,Mat.Crystal)
  }
  for(const x of [1.367,3.47]){
    f.box(x,1.16,.04,.082,2.288,.081,steel)
    b.post(f.at(x,0),.056)
  }
  f.box(portal,2.262,.072,2.14,.071,.072,steel)
  nameplate(f)
  for(const i of [-1,1]){
    const s=portal+i*1.462,t=1.881
    const p=f.at(s,0,t)
    const y=b.w.terrain.y(p[0],p[2])-f.y
    f.box(s,y+.026,t,.295,.054,.295,0x303030)
    for(let j=0;j<3;j++)f.upright(s,y+.051+j*.169,t,.17,.139-.037*j,j===1?pearl:0xed550e,10,.102-.037*j)
    b.post(p,.132)
  }
}

// A hand-built relief of a canal, terraced houses and an arched bridge.
// No restaurant photograph or reproduction of the wall art is used.
function mural(f:Frame){
  f.box(0,1.774,0,6.48,2.357,.041,0x565883)
  for(let j=0;j<21;j++){
    const y=1.544+j*.065
    f.panel(0,y,.021,6.46,.066,tint(0xad7181,1.211-j*.028))
  }
  const pal=[0x994529,0xc47b4a,0xe3aa6d,0xe4c695,0x9e5732]
  for(let i=0;i<17;i++){
    const x=-3.032+i*.379, h=.827+.485*(1+Math.cos(i*1.836))
    f.box(x,1+h/2,.032,.369,h,.026,pal[(i*3)%5])
    f.box(x,h+1,.053,.398,.044,.029,dark)
    f.b.triangle(f.at(x-.209,h+1.017,.051),f.at(x+.192,h+1.017,.051),
      f.at(x+.074,h+1.168,.051),tint(0x833d2d,.823+.163*Math.cos(x)))
    f.box(x-.066,h+1.065,.046,.042,.156,.037,brick)
    f.box(x,1.064,.047,.342,.113,.045,tint(dark,1.36))
    for(let y=1.17;y<h+.918;y+=.263)for(const j of [-1,1]){
      f.box(x+j*.079,y,.051,.074,.173,.029,Math.sin(x*6+y*3)<.43?dark:gold)
    }
  }
  f.box(0,.832,.049,6.431,.465,.035,0x457e86)
  for(let i=0;i<61;i++){
    const x=Math.sin(i*4.12)*3
    f.box(x,.82+Math.sin(i*5.917)*.231,.073,.174+.113*Math.sin(i*6.1),.023,.008,tint(i%3?0x80adb0:gold,.78+.209*Math.cos(i)))
  }
  const at=(i:number,m:number)=>f.at(.279*i,1.12+.407*Math.cos(i*.276)+m,.089)
  for(let i=-6;i<6;i++){
    f.b.quad(at(i,0),at(i+1,0),at(i+1,.175),at(i,.175),cream)
    f.b.rod(at(i,.173),at(i+1,.173),.026,cedar)
    f.b.rod(at(i,.171),at(i,.325),.027,cream)
    f.b.rod(at(i,.321),at(i+1,.321),.024,cream)
  }
  f.box(0,.601,0,6.52,.083,.176,pine)
  for(const x of [-3.23,3.23])f.box(x,1.776,.04,.047,2.427,.081,gold)
  f.box(0,2.989,.046,6.519,.089,.172,pine)
  for(const x of [-2.4,-.8,.8,2.4]){
    f.box(x,3.011,.264,.031,.037,.438,dark)
    f.box(x,2.977,.492,.407,.061,.112,gold)
    f.box(x,2.939,.488,.355,.018,.091,pearl,Mat.Lamp)
  }
}

function service(b:Site,f:Frame){
  const g=relative(f,-2.72,upper,-16.69)
  g.box(0,1.813,0,9.96,3.89,.28,0xc4895e,Mat.Plaster)
  for(let i=0;i<4;i++){
    const x=-3.626+2.414*i
    g.box(x,1.812,.144,2.38,2.542,.152,0x3e3224,Mat.Wood)
    for(let j=0;j<3;j++){
      const s=1.284+j*.511
      g.box(x,s,.417,2.385,.056,.429,cedar,Mat.Wood)
      g.box(x,s+.043,.578,2.289,.012,.025,gold)
      for(let k=0;k<8;k++){
        const h=.273+.083*Math.abs(Math.sin(k*2.312+j+i))
        bottle(g,x-.93+k*.265,s+.028,.414,[0x23422f,0x4f2118,0x83501c,0x314333][(i+2*j+k)%4],h)
      }
    }
    g.box(x,2.841,.197,2.378,.19,.102,pine)
    g.box(x,2.722,.253,2.336,.04,.077,gold,Mat.Neon)
  }
  g.box(-.693,.533,2.4,8.402,1.056,.749,0xa16338,Mat.Wood)
  for(let i=0;i<38;i++)g.box(-4.723+i*.218,.557,2.786,.031,.966,.043,pine)
  g.box(-.693,1.064,2.4,8.612,.101,1.047,0x342c26,Mat.Marble)
  g.box(-.691,.181,2.917,8.297,.036,.039,gold)
  b.solid(g,-.693,2.4,8.509,1)
  for(const x of [-3.47,-1.31,.81,2.5]){
    bottle(g,x,1.116,2.443,0x462418)
    pendant(g,x,2.559,2.392,4.589,0x233027)
  }
  g.box(-2.334,1.307,2.592,.475,.364,.134,0x191a1c)
  g.panel(-2.334,1.307,2.664,.431,.299,0x65827f,Mat.Neon)
  const paint=relative(f,6.259,upper,-16.839)
  paint.box(0,1.902,-.121,7.895,4.211,.378,0xb46538,Mat.Plaster)
  mural(relative(paint,0,0,.119))
  for(const sign of [-1,1])lantern(paint,sign*3.49,2.253,.117,.105)
  f.box(1.19,1.475,-21.122,17.891,4.351,8.438,0xeece9a,Mat.Plaster)
  b.solid(f,1.19,-21.122,17.891,8.743)
}

function room(b:Site,f:Frame){
  // Accessible part of the cantina, plus a sealed service wing.
  b.slab(f,3.873,0,-2.624,12.482,5.248,.89,0xc09672,Mat.Stone)
  f.box(-5.048,1.231,-2.613,5.364,3.957,5.226,brick,Mat.Plaster)
  b.solid(f,-5.048,-2.613,5.364,5.226)
  const side=relative(f,-2.342,0,-2.585,1)
  for(const x of [-1.111,1.292]){
    side.box(x,1.733,.055,1.861,1.22,.156,cedar,Mat.Wood)
    side.panel(x,1.733,.138,1.745,1.11,0x39515d,Mat.ShopGlass)
    lantern(side,x,2.691,.055,.106)
  }
  for(let j=0;j<4;j++){
    const t=-5.246-j*.334,y=(j+1)*upper/4
    b.slab(f,1.189,y,t-.167,17.83,.334,1.489,0x9b6d4a,Mat.Wood)
    f.box(1.189,y-.038,t,17.855,.078,.034,gold)
  }
  b.slab(f,1.189,upper,-11.706,17.83,10.257,1.423,0xb98c62,Mat.Stone)
  // Retaining walls and screened gables.
  for(const side of [-1,1]){
    const x=side<0?-7.689:10.061
    const h=side<0?3.456:1.275
    f.box(x,(h-.866)*.5,-8.403,.218,h+.866,16.888,side<0?0xc29b73:0xba652f,Mat.Plaster)
    b.solid(f,x,-8.403,.218,16.888)
    f.box(x,1.275,-8.403,.265,.11,16.898,pine,Mat.Wood)
    for(let j=0;j<5;j++){
      const t=-.072-3.984*j
      f.box(x,2.223,t,.223,3.808,.22,pine,Mat.Wood)
      if(j!==4){
        const g=relative(f,x,0,t-1.992,-side)
        if(side<0)lantern(g,0,2.942,.131,.148)
        else b.glass.quad(g.at(-1.896,1.32),g.at(1.896,1.32),g.at(1.896,3.143),g.at(-1.896,3.143),0xa6b9b4,Mat.Crystal)
      }
    }
  }
  f.box(8.821,1.477,-.122,2.645,4.26,.229,0xa45729,Mat.Plaster)
  b.wall(f,8.82,-.122,2.665,.229)
  f.box(-5.061,1.788,-5.515,5.284,4.182,.626,0xe9aa70,Mat.Plaster)
  b.solid(f,-5.061,-5.515,5.284,.626)
  // Leave two aisles from the centre of the door, and a cross-aisle at the bar.
  for(const x of [-.412,4.527,6.562,8.628]){
    for(const [i,t] of [-1.394,-3.719].entries())supper(b,relative(f,x,0,t),i+Math.round(x+1))
  }
  for(const [i,x] of [-6.244,-4.227,-.52,4.712,6.746,8.782].entries()){
    for(const [j,t] of [-8.369,-11.244].entries())supper(b,relative(f,x,upper,t),i+j)
  }
  for(const x of [-6.3,-4.4,-.81,4.84,6.93,8.901])pendant(f,x,3.328,-9.822,5.015)
  service(b,f)
}

function cover(b:Site,f:Frame){
  // Half-hipped roof with exposed purlins, battens and an overhanging gutter.
  const p=(s:number,h:number,t:number)=>f.at(s,h,t)
  const peak=p(1.18,6.346,-8.71),end=p(1.18,6.346,-17.447)
  const a=p(-8.002,3.368,.698),c=p(10.423,3.368,.698)
  const d=p(10.423,3.877,-25.764),e=p(-8.002,3.877,-25.764)
  const lower=(v:V,h=.122):V=>[v[0],v[1]-h,v[2]]
  const roof=(x:V,y:V,z:V,w:V=y)=>{
    const length=Math.hypot(x[0]-y[0],x[2]-y[2])
    const h=Math.hypot(z[0]-x[0],z[2]-x[2])
    const local=(v:V)=>{
      const u=((v[0]-x[0])*(y[0]-x[0])+(v[2]-x[2])*(y[2]-x[2]))/length
      return [u,Math.sqrt(Math.max(0,(v[0]-x[0])**2+(v[2]-x[2])**2+(v[1]-x[1])**2-u*u))]
    }
    const tri=(a:V,d:V,c:V)=>{
      b.triangle(a,d,c,0xb66946,Mat.Ceramic,[...local(a),...local(d),...local(c)])
      b.triangle(lower(c),lower(d),lower(a),0xb16b46,Mat.Ceramic,[...local(c),...local(d),...local(a)])
    }
    tri(x,y,z)
    if(w!==y)tri(x,z,w)
    b.rod(z,y,.118,0xa64d30,8,.119,Mat.Ceramic)
    b.rod(lower(z,.181),lower(y,.181),.128,pine,5)
    b.quad(x,y,lower(y),lower(x),pine,Mat.Wood,length,.151)
    const at=(a:V,d:V,t:number):V=>[a[0]+t*(d[0]-a[0]),a[1]+t*(d[1]-a[1])-.169,a[2]+t*(d[2]-a[2])]
    const limit=w===y?z:w
    const n=Math.ceil(length/1.389)
    for(let j=1;j<n;j++)b.rod(at(x,y,j/n),at(limit,z,j/n),.052,0x593422,4)
    for(let j=0;j<Math.floor(h/1.42);j++){
      const u=1.36*j/h
      b.rod(at(x,limit,u),at(y,z,u),.061,pine,4)
    }
  }
  roof(a,c,peak)
  roof(c,d,end,peak)
  roof(d,e,end)
  roof(e,a,peak,end)
  b.rod(end,peak,.138,0x974426,8)
  f.box(1.18,3.212,.587,18.347,.188,.183,0x444644)
  f.box(1.18,3.181,-.023,18.127,.232,.195,pine,Mat.Wood)
  for(const s of [-7.71,0,5.435,10.145]){
    f.box(s,1.507,-.041,.166,3.352,.173,cedar,Mat.Wood)
    b.post(f.at(s,0,-.041),.127)
  }
  for(const t of [-5.92,-13.12,-18.524]){
    f.box(1.14,3.419,t,17.914,.191,.165,pine,Mat.Wood)
    for(const s of [-2.33,5.526]){
      f.box(s,1.85,t,.175,3.3,.18,pine,Mat.Wood)
      b.post(f.at(s,0,t),.126)
    }
  }
  for(const s of [-.6,2.854,5.943,8.692]){
    for(const t of [-1.53,-4.189])pendant(f,s,2.803,t,3.734,dark)
  }
  // Vertical returns close the gap between the gable ties and the sloping eaves.
  for(const s of [-7.713,10.092])b.quad(p(s,3.13,0),p(s,3.13,-25.313),p(s,3.802,-25.313),p(s,3.326,0),cedar,Mat.Wood,25.31,.4)
}

export function biondini(b:Site){
  const f=new Frame(b,...donFrame)
  room(b,f)
  const step=(x:number,t:number)=>{
    const p=f.at(x,0,t)
    return t===0?p:f.at(x,b.w.terrain.y(p[0],p[2])-f.y+.059,t)
  }
  const a=step(1.36,0),c=step(3.45,0),d=step(3.45,2.38),e=step(1.36,2.38)
  b.deck(a,c,d,e,0xb7a487,Mat.Paver)
  for(const [p,q] of [[a,e],[c,d]])b.quad(p,q,[q[0],q[1]-.64,q[2]],[p[0],p[1]-.64,p[2]],cream)
  front(b,f)
  cover(b,f)
}

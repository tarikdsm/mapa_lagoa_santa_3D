import { Batch, Frame, Mat, tint, type V } from './batch.ts'
import type { World, Building } from '../world/data.ts'
import { edges } from './houses.ts'
import { car, iron, ochre, paint, sign, strip, wire } from './furniture.ts'

const bone=0xede6d2,steel=0x233e35,greige=0x928e75,slate=0x455051

function front(b:Batch,w:World,e:Building){
  const a=edges(e.xy).find(p=>p.dx>.449 && p.dx<.51 && p.dz<-.83)!
  return new Frame(b,a.x,w.terrain.y(a.x,a.z),a.z,a.dx,a.dz)
}

function arch(f:Frame,s:number,low:number,h:number,r:number){
  const y=low+h-r
  const point=(t:number,rad:number,out:number)=>f.at(s+rad*Math.cos(t),y+rad*Math.sin(t),out)
  f.panel(s,(y+low)/2,.055,2*r,y-low,0x263736,Mat.Glass)
  for(let j=0;j<20;j++){
    const a=j*Math.PI/20,d=(j+1)*Math.PI/20
    f.b.triangle(f.at(s,y,.054),point(a,r,.054),point(d,r,.054),0x253734,Mat.Plain)
    f.b.quad(point(a,r,.118),point(d,r,.118),point(d,r+.087,.118),point(a,r+.087,.118),steel)
  }
  for(let t=-1;t<=1.01;t+=.25) {
    f.box(s+t*r,(y+low)/2,.112,.053,y-low,.067,steel)
    f.b.rod(f.at(s,y,.087),point((t+1)*Math.PI*.5,r,.092),.023,steel,4)
  }
  for(let t=low;t<y;t+=.385)f.box(s,t,.105,r*2,.038,.074,steel)
  f.box(s,y,.115,r*2,.054,.087,steel)
  for(const side of [-1,1])f.box(s+side*(r+.023),(y+low)/2,.107,.112,y-low,.126,steel)
  f.box(s,low-.064,.113,r*2+.27,.142,.27,greige)
}

function igreja(f:Frame,h:number) {
  const white=0xc4c998
  f.box(0,h-.134,.083,10.35,.266,.38,0x9ea27e,Mat.Plaster)
  f.box(0,h+.057,.166,10.51,.108,.31,bone)
  f.box(-1.43,h+.35,.04,6.56,.59,.28,white,Mat.Plaster)
  f.box(-1.43,h+.678,.07,6.7,.103,.34,0xede8d3)
  f.box(.0,.284,.048,10.22,.566,.134,0x877f65)
  for(const s of [-4.05,.56])arch(f,s,1.41,3.39,.47)
  arch(f,-1.758,1.356,3.91,1.35)
  f.box(2.642,2.99,.042,3.759,6.05,.217,greige,Mat.Plaster)
  f.panel(2.69,1.47,.192,2.533,2.947,steel,Mat.Garage)
  f.box(2.7,2.979,.364,2.94,.196,.761,0x7f7b63)
  for(const s of [2.236,3.248]){
    f.panel(s,4.093,.176,.94,.943,0x344641,Mat.Glass)
    f.box(s,4.217,.21,.047,1.03,.07,0x656254)
    f.box(s,4.216,.21,1.03,.07,.076,0x656254)
  }
  f.panel(-1.09,h-1.04,.17,6.217,.938,0x33517c,Mat.Sign,1,1,24)
  f.box(-1.09,h-.529,.142,6.389,.093,.158,bone)
  f.panel(3.024,5.317,.22,2.32,.563,0x344380,Mat.Sign,1,1,24)
  // Slender balustrades and a recessed two-leaf steel gate on the sloped lot.
  f.box(2.51,1.216,1.012,2.793,2.86,.132,steel,Mat.Garage)
  f.box(2.51,2.665,1.022,2.94,.081,.191,greige)
  for(const [center,width] of [[-2.01,6.09],[4.56,1.064]]){
    f.box(center,.424,1.031,width,1.31,.226,greige,Mat.Plaster)
    f.box(center,1.083,1.031,width,.102,.31,0xb0a886)
    for(let s=-width/2;s<=width/2;s+=.128){
      f.box(center+s,1.695,1.034,.03,1.173,.047,steel)
    }
    for(const t of [1.39,2.094])f.box(center,t,1.037,width,.044,.064,steel)
  }
  for(const s of [-4.94,1.033,3.945,4.961]){
    f.box(s,1.207,1.02,.215,2.883,.279,greige)
    f.box(s,2.68,1.02,.285,.117,.337,bone)
  }
  f.upright(.395,-.133,.936,6.269,.058,slate,6)
  f.b.rod(f.at(.395,6.05,.94),f.at(.398,6.68,.13),.047,slate,5)
  f.box(-1.126,1.018,1.162,.5,.47,.183,iron)
  f.panel(-1.125,1.06,1.263,.316,.241,0x585e54,Mat.Glass)
  f.box(-2.99,1.2,1.127,.63,.286,.149,0x324536)
  f.box(.73,1.15,1.146,.314,.444,.169,0x637275)
}

function shop(f:Frame,h:number) {
  const green=0x88b745,maroon=0xb43529,chrome=0x727876
  f.box(-2.66,h*.493,.058,2.714,h*.985,.167,0x888570,Mat.Plaster)
  f.box(.477,h*.66,.107,3.539,h*.681,.244,green,Mat.Plaster)
  f.box(3.124,h*.497,.078,1.794,h*.994,.191,0x51575a,Mat.Plaster)
  f.panel(.421,1.394,.281,3.711,2.845,0x213738,Mat.ShopGlass)
  f.panel(-2.71,1.449,.178,2.306,2.78,0x596558,Mat.Garage)
  f.panel(.46,4.82,.273,3.24,1.96,0x314844,Mat.Glass)
  for(const s of [-1.41,2.347])f.box(s,3.028,.35,.228,6.15,.715,green)
  f.box(.488,3.907,.405,3.648,.807,.489,green)
  f.panel(.49,4.638,.644,3.556,.74,chrome,Mat.Grate)
  f.box(.45,5.993,.634,3.711,.111,1.014,slate)
  f.box(.41,h+.101,0,7.38,.363,.387,greige)
  f.panel(.41,h+.619,.099,7.22,.797,slate,Mat.Net)
  f.box(.41,h+1.05,.089,7.44,.079,.077,slate)
  for(let i=0;i<4;i++){
    const a=i*.36,d=(i+1)*.36
    const point=(s:number,t:number)=>f.at(s,3.039+.34*Math.sin(1.52-t),.27+1.239*Math.sin(t))
    f.b.quad(point(-1.403,a),point(2.26,a),point(2.26,d),point(-1.403,d),0x338363)
  }
  f.box(.434,2.996,1.511,3.871,.223,.085,0x338363)
  f.panel(.444,2.95,1.568,3.691,.231,0x326e55,Mat.Sign,1,1,25)
  for(const s of [-1.413,2.3])f.upright(s,.177,1.491,2.752,.038,slate)
  // Outdoor display, shelves, coolers and painted parking spaces.
  for(const s of [-.89,-.121,1.748]){
    f.box(s,1.088,.614,.683,1.984,.631,s<0?maroon:0xdece9e)
    f.panel(s,1.057,.94,.609,1.738,0x2c3f42,Mat.Glass)
    for(let j=0;j<4;j++){
      f.box(s,.408+.397*j,.973,.67,.039,.072,bone)
      for(let k=-2;k<=2;k++)f.upright(s+k*.108,.426+j*.397,.964,.209,.047,[maroon,0x428049,ochre,paint][(k+2+j)%4],5,.041)
    }
  }
  f.box(-1.46,3.148,1.535,.066,6.184,.068,steel)
  for(let i=0;i<2;i++) f.box(-1.46,4.425+i*1.59,1.809,.094,.082,1.123,iron)
  const side=new Frame(f.b,...f.at(-1.46,0,2.314),f.dz,-f.dx)
  side.box(0,5.59,0,1.673,2.322,.144,0xe1d6bb)
  side.panel(0,5.536,.077,1.531,2.044,maroon,Mat.Sign,1,1,25)
  side.box(0,5.931,.116,1.266,.064,.017,0xd7aa61)
  side.box(0,3.351,0,.758,1.715,.134,0x244675)
  side.panel(0,3.874,.076,.717,.49,0x263b6b,Mat.Sign,1,1,28)
  side.panel(0,3.044,.076,.703,.816,0xa93925,Mat.Sign,1,1,25)
  side.box(0,.718,.17,.754,1.243,.345,0x37578b)
  side.panel(0,.83,.354,.701,.838,0x37578b,Mat.Sign,1,1,28)
  f.panel(-2.646,4.032,.214,1.941,.575,0x293e65,Mat.Sign,1,1,24)
}

function imobiliaria(f:Frame,h:number){
  const green=0x286749
  f.panel(-.14,1.587,.05,8.83,2.871,0x4b5450,Mat.ShopGlass)
  for(const x of [-4.376,-2.098,.773,4.21])f.box(x,1.572,.142,.203,3.021,.276,0xb4b4a6)
  f.box(-.034,3.294,.529,9.31,.469,1.234,green)
  f.panel(-.029,3.332,1.16,7.754,.431,green,Mat.Sign,1,1,26)
  f.b.rod(f.at(.17,4.131,.086),f.at(.17,4.131,.22),1.071,green,24,1.07,0,true)
  f.b.rod(f.at(.17,4.131,.22),f.at(.17,4.131,.259),.902,bone,24,.904,0,true)
  f.panel(.17,4.132,.266,1.399,.839,green,Mat.Sign,1,1,26)
  for(const x of [-4.612,4.603])f.box(x,1.636,.932,.251,3.273,.316,green)
  f.box(0,h+.124,.039,11.187,.224,.239,0xe7e2cf)
}

function takono(f:Frame,h:number){
  f.box(0,2.187,.069,10.68,4.373,.137,0x55504b)
  f.panel(-2.58,2.155,.189,4.844,4.084,0x393e3f,Mat.Garage)
  f.panel(2.43,2.102,.19,4.858,4.067,0x354549,Mat.ShopGlass)
  f.box(0,h-1.083,.219,11.82,1.457,.492,0xbd431d)
  f.panel(.0,h-1.017,.472,8.872,1.265,0xbd431d,Mat.Sign,1,1,27)
  f.box(.0,4.121,.485,11.675,.294,.904,0x373c3c)
  for(let j=0;j<7;j++)f.box(j*1.94-5.82,h-.92,.471,.027,1.471,.06,0xc65934)
}

export function botelho(b:Batch,w:World){
  const f=new Frame(b,-1940.31,0,1026.12,.472,-Math.sqrt(1-.472**2))
  const at=(s:number,t:number)=>f.at(s,0,-t)
  for(const a of w.buildings){
    if(a.source!==3&&a.name!=='Takono')continue
    const q=front(b,w,a),h=a.top-q.y
    if(a.uid==='ls-igreja')igreja(q,h)
    if(a.uid==='ls-distribuidora')shop(q,h)
    if(a.uid==='ls-imoveis')imobiliaria(q,h)
    if(a.name==='Takono')takono(q,h)
  }
  for(const side of [0,1]) {
    const x0=side?31.35:12,x1=side?42.33:20.52,depth=side?6.04:2.5
    const [x,,z]=at((x0+x1)/2,6.645+depth/2)
    strip(b,w,x,z,f.dx,f.dz,x1-x0,depth,side?0xaaa99e:0x666767,.177,side?Mat.Plaster:Mat.Blacktop,.5)
    for(let i=x0+.36;i<x1;i+=2.455){
      const [px,,pz]=at(i,6.645+depth/2)
      strip(b,w,px,pz,f.dx,f.dz,.094,depth-.05,ochre,.192,Mat.Stripe,.414)
    }
  }
  for(const [s,t,c] of [[33.03,9.65,0xdbddd9],[35.577,9.47,0x3a4144],[40.562,9.48,0xbdbbaf]]){
    const [x,,z]=at(s,t)
    car(b,w,x,z,f.dz,-f.dx,c,1,.18)
  }
  const [cx,,cz]=at(9.42,6.591)
  const cone=new Frame(b,cx,w.terrain.y(cx,cz)+.166,cz,f.dx,f.dz)
  cone.box(0,.042,0,.425,.076,.443,slate)
  for(let j=0;j<5;j++){
    const r=.18-.029*j
    cone.upright(0,.05+j*.127,0,.127,r,j%2?bone:0xe17736,9,r-.029)
  }
  const [x,,z]=at(21.711,8.278)
  const placa=new Frame(b,x,w.terrain.y(x,z),z,f.dz,-f.dx)
  sign(placa,29,0x24558a,1.68,.488,2.574)
  const [a,,d]=at(11.862,7.29)
  const pole=new Frame(b,a,w.terrain.y(a,d),d,f.dx,f.dz)
  pole.upright(0,0,0,8.85,.116,0x686e6a,7,.078,Mat.Plaster)
  pole.box(0,8.674,0,.189,.136,.764,iron)
  for(let j=0;j<3;j++){
    const src=pole.at(0,8.778,.255*(j-1))
    wire(b,src,pole.at(-6.2,9.631,24+.284*j),.623,.016)
    wire(b,pole.at(0,6.812+j*.169,0),pole.at(19,7.52+j*.157,.12),.573,.023)
  }
  for(let k=0;k<2;k++){
    const [a,,d]=at(27+k*16,-14.5)
    const booth=new Frame(b,a,w.terrain.y(a,d)+.134,d,-f.dx,-f.dz)
    if(!w.building(a,d)) {
      booth.upright(0,0,0,4.07,.077,iron)
      const c=tint(0x6d3529,1.11)
      booth.box(0,3.663,0,2.986,1.349,.18,c)
      booth.panel(0,3.663,.1,2.919,1.241,c,Mat.Sign,1,1,k?44:10)
    }
  }
}

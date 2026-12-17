import { Frame, Mat, type V } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { prism, type Pair } from './masonry.ts'
import { type Site } from './site.ts'
import { curtain, hotelBay, pot } from './tower.ts'
import { lagoonLobby } from './lagoon-lobby.ts'
import { lagoonRoof } from './lagoon-roof.ts'

// Street corner on Acadêmico Nilo Figueiredo. The facade is oblique to
// the avenue and the two long side walls follow the slope of Calasans.
export const prime=[-1584.9,16.264,181.1,-.32910253141,-.94429419347] as const
export function primePoint(s:number,t:number,y=0):V{
  const [x,h,z,u,v]=prime
  return [x+s*u+t*v,y+h,z+s*v-t*u]
}
const rose=0xc9b6aa,sand=0xdcd0be,black=0x252629,light=0xeee9d9
const roof=23.407,base=3.522,split=-.06,last=-11.609,rear=-31.621

function envelope(b:Site,f:Frame){
  const solid=(p:Pair[])=>b.access.exclude(p.map(([s,t])=>f.at(s,0,t)))
  // Keep the entrance genuinely hollow. Three sides of the base form the lobby.
  const block=(a:number,d:number,end:number)=>{
    const outer:Pair[]=[[a,0],[d,0],[d,end],[a,end]]
    prism(f,outer,-6.151,base,rose,Mat.Plaster,rose,Mat.Slab,true)
    solid(outer)
  }
  block(last,-9.782,-17.42)
  block(-1.589,split,-17.42)
  const back:Pair[]=[[last,-17.413],[split,-17.413],[split,rear],[last,rear]]
  prism(f,back,-6.149,base,sand,Mat.Plaster,sand,Mat.Slab,true);solid(back)
  f.box((last+split)/2,(base+roof)/2+.917,rear/2,split-last,roof-base+1.834,-rear,sand,Mat.Plaster)
  // Six levels under the roof deck and a stepped front respecting the corner.
  const outer:Pair[]=[[split,-.624],[5.432,-.624],[5.432,-2.372],[11.066,-2.372],
    [11.066,-4.257],[16.763,-4.257],[16.763,-6.248],[22.48,-6.248],[22.48,rear],[split,rear]]
  prism(f,outer,-6.209,roof-.142,rose,Mat.Plaster,0xbeb7ab,Mat.Slab,true)
  solid(outer)
  // Rear car park on the lower street. The aerial footprint is separate from
  // the six storeys, although the orbital height estimate spills over to it.
  const garage:Pair[]=[[-9.492,-31.458],[-11.967,-39.607],[11.241,-47.036],[14.28,-37.42],[-5.079,-31.426]]
  prism(f,garage,-7.206,.649,0xaeaaa1,Mat.Plaster,0xc3bfb3,Mat.Metal,true)
  solid(garage)
  for(let k=0;k<garage.length;k++){
    const p=garage[k],q=garage[(k+1)%garage.length]
    b.rod(f.at(p[0],.676,p[1]),f.at(q[0],.676,q[1]),.119,0x9a938a,4)
  }
  // Lake-facing and side windows have recesses, projecting sills and curtains.
  const east=relative(f,0,0,rear,2),north=relative(f,22.48,0,0,1),south=relative(f,last,0,0,-1)
  const pitch=(roof-base)/6
  for(let j=0;j<6;j++){
    const y=base+pitch*(j+.513)
    for(let i=0;i<9;i++)hotelBay(east,9.431-3.656*i,y,1.89,3+i+7*j)
    for(let i=0;i<7;i++)hotelBay(north,7.967+3.542*i,y,1.84,6+i+3*j)
    for(let i=0;i<8;i++)hotelBay(south,-3.21-3.666*i,y,1.872,22+i+7*j)
  }
  for(const s of [-10.966,.126,11.26,21.945])east.box(-s,10.344,.105,.274,25.613,.264,0xbda899)
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
    const x=8.784-i*3.763
    const y=-1.971+j*3.606
    const g=relative(east,x,y,0)
    g.box(0,.036,.074,3.227,1.843,.174,0x414343)
    for(let k=0;k<9;k++)g.box(0,.832-k*.196,.178,3.234,.031,.064,0x8c9088)
  }
  // The lift and plant project above the lodging floors to the south.
  const p=relative(f,-5.734,roof,0)
  p.box(0,1.888,-19.106,11.646,3.816,24.395,sand,Mat.Plaster)
  p.box(0,3.821,-19.106,11.841,.104,24.632,0x868079,Mat.Metal)
  p.box(-.637,4.902,-13.711,5.663,2.22,7.043,sand,Mat.Plaster)
  p.box(-.637,6.03,-13.711,5.831,.122,7.184,0x999587,Mat.Metal)
  for(const s of [-2.96,0,2.96]){
    p.upright(s,3.844,-28.198,1.404,1.233,0x7294a7,16,1.286,Mat.WaterTank)
    p.upright(s,5.227,-28.198,.278,1.309,0x4c6071,16,.845)
    for(let j=0;j<3;j++)p.box(s,4.023,-24.714+j*2.017,2.754,.127,1.874,0x435054,Mat.Solar)
    for(let j=0;j<2;j++)p.box(s,1.951,-2.496-j*1.98,2.826,.127,1.857,0x3e5056,Mat.Solar)
  }
}

function pilaster(f:Frame,s:number,t:number,width:number,h:number,col:number){
  const n=Math.max(1,Math.round(width/1.234)),m=Math.round(h/1.267)
  f.box(s,(h-.54)*.5,t,width,h+.54,.281,col,Mat.Plaster)
  for(let k=0;k<n;k++)f.box(s+width*(k/n-.5),h/2,t+.147,.018,h,.018,0x907e79)
  for(let k=0;k<=m;k++)f.box(s,h*k/m,t+.144,width,.015,.017,0x907e79)
}

function facade(b:Site,f:Frame){
  const entrance=-5.684,g=relative(f,entrance,0,.06)
  curtain(g,0,base,11.534,roof+1.898-base,8,12,0x257da9)
  for(const side of [-1,1])curtain(g,side*4.932,-.317,1.664,3.821,1,2)
  g.box(0,25.302,.08,11.673,.094,.328,black)
  g.box(0,3.435,1.086,4.908,.135,2.677,black)
  g.box(0,3.365,1.073,4.779,.082,2.594,0x9eaa8c,Mat.Glass)
  for(let j=-2;j<=2;j++){
    g.box(j*1.17,3.329,1.058,.064,.078,2.652,black)
    if(Math.abs(j)===2)b.rod(g.at(j*1.161,3.507,2.337),g.at(j*1.161,4.848,.092),.017,black,6)
  }
  for(const t of [.123,1.185,2.341])g.box(0,3.337,t,4.818,.092,.094,black)
  letters(g,'2425',4.948,2.881,.083,1.007,.264,.03,0xffffff)
  pilaster(f,2.693,-.61,5.483,25.34,0xcebcac)
  letters(f,'LAGOON PRIME HOTEL',2.622,18.395,-.419,11.969,.629,.129,0x403835,0,.115,Math.PI/2)
  const bays=[[8.26,-2.237],[13.935,-4.124],[19.591,-6.122]]
  for(const [i,[s,t]] of bays.entries()){
    const v=relative(f,s,0,t)
    pilaster(v,2.191,.031,1.227,23.995,i===1?0xb2857c:0xc7aa97)
    curtain(v,-.476,base,4.302,19.865,3,12,0x5c737e)
    v.box(-2.681,11.792,.091,.336,23.829,.418,0x805859,Mat.Plaster)
    curtain(v,.002,-1.271,5.522,4.788,5,3,0x506466)
    v.box(0,3.432,.449,5.616,.312,1.228,sand)
    v.box(0,2.936,.164,5.459,.851,.234,i===1?0x216865:0xae553a)
    letters(v,i===1?'COOPERATIVA':'CONSTRUÇÃO',0,2.948,.289,3.537,.297,.024,light)
  }
}

function plaza(b:Site,f:Frame){
  // Follow the avenue's own crossfall where the forecourt meets the walkway.
  const point=(i:number,curb:boolean)=>{
    const s=(i-12)*.483
    if(!curb)return f.at(s,.006,.029)
    const a=f.at(s,0,1.628-s*.296)
    a[1]=b.w.terrain.y(a[0],a[2])+.143
    return a
  }
  for(let i=-12;i<12;i++){
    const a=point(i,false),d=point(i+1,false),p=point(i+1,true),q=point(i,true)
    b.deck(a,d,p,q,i>=-4&&i<4?0xcfc9bb:0xc5b8a0,Mat.Paver,.484,2.4)
    b.quad([a[0],a[1]-.36,a[2]],[d[0],d[1]-.36,d[2]],d,a,0x99918b)
  }
  for(const side of [-1,1])pot(b,relative(f,-5.684+side*3.677,-.17,.417),.381,.749,14+side,0x313634)
  const g=relative(f,-8.973,-.16,2.72,-.395)
  g.box(0,.573,0,.648,1.177,.383,black)
  g.box(0,1.473,0,1.661,1.406,.265,0x1d2226)
  // Individually extruded wave bands in the small roadside sign.
  for(let j=0;j<4;j++)for(let i=0;i<28;i++){
    const p=(k:number)=>g.at((k-14)*.035,1.541+.116*j+.046*Math.sin((k-7)*.421),.161)
    b.rod(p(i),p(i+1),.033,[0x33a3a5,0x6eb1ae,0x8563a5,0x9970b8][j],6)
  }
  letters(g,'LAGOON',0,1.248,.168,1.22,.211,.021,light)
  letters(g,'PRIME HOTEL',0,1.02,.168,1.102,.099,.019,light)
  b.wall(g,0,0,1.593,.365)
}

export function lagoon(b:Site){
  const f=new Frame(b,...prime)
  envelope(b,f)
  facade(b,f)
  plaza(b,f)
  lagoonLobby(b,f)
  b.upstairs('lagoon',()=>lagoonRoof(b,relative(f,0,roof,0)))
  b.access.connect(
    {level:'',name:'Saguão',at:f.at(-3.195,0,-13.105),yaw:248.7,radius:2.73},
    {level:'lagoon',name:'Terraço Lagoon',at:f.at(1.719,roof,-14.191),yaw:2.5,radius:2.73})
}

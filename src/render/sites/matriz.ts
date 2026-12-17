import { Frame, Mat, type V } from '../batch.ts'
import { tower } from '../../world/roofs.ts'
import { cross, relative } from './details.ts'
import { dome, northHeight, sanctuary } from './dome.ts'
import { platform } from './plaza.ts'
import { type Pair } from './masonry.ts'
import { Site, tau } from './site.ts'
import { nave } from './santuario.ts'
import { shrub } from './garden.ts'
import { crossing } from './mamaca.ts'
import { letters } from './letters.ts'

const limestone=0xb9a999, facia=0xfff9e8, rim=0xcfc8ba, gilded=0xc99d54
const iron=0x54544b,plaque=0x394646

/** Stair, landing and stone walls. The square drops towards the southeast.
 * Counts and risers are a fit to the mesh, not measured construction details. */
function court(b:Site,f:Frame){
  const ring:Pair[]=[]
  for(let i=-24;i<=24;i++){
    const angle=i*Math.PI/48
    ring.push([-Math.sin(angle)*11.746,-Math.cos(angle)*11.939])
  }
  ring.push([-11.554,5.46],[-11.063,16.953],[13.583,16.953],[12.786,6.272])
  platform(b,f,ring,0,3.38,0xd9c8b9,Mat.Marble,0xa99785)
  b.slab(f,0,-.013,-16.923,11.83,16.094,2.325,0xb9ada3,Mat.Stone)
  // A separate retaining wall flanks each side of the main flight.
  for(const side of [-1,1]){
    const r=side===1?13.599:11.025
    const w=r-5.419
    b.slab(f,side*(5.414+.5*w),-.041,18.952,w,4.031,3.718,limestone,Mat.Stone)
    b.access.fence(f.at(side*5.41,0,17.144),f.at(side*5.41,0,21.04),.123)
    const a=f.at(5.534*side,.04,17.201),d=f.at(5.534*side,-1.985,21.044)
    b.rod(a,d,.063,iron,6)
    for(const h of [.522,.941])b.rod([a[0],a[1]+h,a[2]],[d[0],d[1]+h,d[2]],.037,iron,7)
    for(let i=0;i<=4;i++){
      f.upright(side*5.534,-2.08*i/4,17.201+i*.96,2.08*i/4+.939-.503*i,.033,iron)
    }
  }
  // The central treads are lower than the side platforms.
  for(let j=0;j<11;j++){
    const y=-(j+1)*.176
    b.slab(f,0,y,17.139+j*.339,10.846,.397,.351,0xb8ab99,Mat.Stone)
    f.box(0,y-.032,17.313+j*.339,10.849,.042,.053,0x58534d)
  }
  b.slab(f,0,-2.112,23.313,19.992,5.318,1.962,0xc0b5a4,Mat.Stone)
  for(let j=0;j<6;j++){
    const y=-2.112-(j+1)*.1615
    b.slab(f,0,y,26.154+j*.325,8.916,.379,.606,limestone,Mat.Marble)
    f.box(0,y-.037,26.33+j*.325,8.932,.055,.029,0x7c7062)
  }
  for(const side of [-1,1]){
    const r=side===1?13.382:10.95
    b.access.fence(f.at(side*10,0,20.713),f.at(side*10,0,25.908),.113)
    f.box(side*7.232,-2.778,25.994,5.474,1.367,.188,0x8b8276,Mat.Stone)
    f.box(side*7.247,-2.072,25.994,5.549,.072,.224,limestone)
    for(let j=0;j<6;j++){
      const x=side*(5.142+j*.771)
      shrub(b,f.at(x,-2.112,25.092),.561,.629,j+21)
    }
    // The gate is open in the simulation. The iron hoops span the side panels.
    const length=r-2.432
    f.box(side*(2.432+length/2),-1.91,21.42,length,.484,.219,limestone,Mat.Stone)
    f.panel(side*(2.432+length/2),-1.019,21.42,length,1.441,0xe5e4de,Mat.Grate)
    b.wall(f,side*(2.432+length/2),21.42,length,.111)
    const n=Math.ceil(length/.548)
    for(let j=0;j<n;j++){
      const s=side*(2.432+(j+.5)*length/n)
      for(let k=0;k<8;k++){
        const v=(i:number)=>f.at(s+Math.cos(i*Math.PI/8)*length/n/2,-.36+.268*Math.sin(i*Math.PI/8),21.421)
        b.rod(v(k),v(k+1),.015,0xdedcd5,4)
      }
    }
    for(const y of [-1.576,-.573,-.359])f.box(side*(2.432+length/2),y,21.419,length,.047,.044,0xebe8dc)
    for(let i=0;i<3;i++){
      const s=side*(2.432+i*length/2)
      f.upright(s,-2.112,21.414,2.165,.044,0xebebdf,7)
    }
    const p=relative(f,side*2.44,0,22.657,side)
    p.panel(0,-1.136,0,2.454,1.818,0xe3e4df,Mat.Grate)
    p.box(0,-.219,0,2.467,.076,.076,0xe3e4df)
    b.wall(p,0,0,2.432,.113)
    // A low stone wall follows the perimeter and leaves the stairs unobstructed.
    const a=f.at(side*r,.111,20.968),d=f.at(side*(side>0?12.419:11.514),.151,2.281)
    b.access.fence(a,d,.146)
    b.rod(a,d,.124,0xb9aea0,6)
    b.rod([a[0],1.044+a[1],a[2]],[d[0],d[1]+1.044,d[2]],.035,0xe9e8dc,6)
    for(let i=0;i<=42;i++){
      const u=i/42,x=a[0]+(d[0]-a[0])*u,z=a[2]+(d[2]-a[2])*u
      b.rod([x,f.y,z],[x,f.y+1.188,z],.025,0xe9e8dc,5)
    }
  }
  crossing(b,-243.318,-1625.946,.99748,-.07099,5.581,3.684)
}

function portal(b:Site,f:Frame){
  const t=15.746
  for(const [h,r] of [[2.621,4.76],[4.082,3.773],[5.38,2.712],[6.535,1.62]]){
    f.box(0,h,t,r*2,.088,.132,0xd6d4cb)
  }
  f.box(0,2.603,t,3.367,.174,.314,iron)
  f.box(0,3.196,t+.037,3.069,.547,.167,plaque)
  letters(f,'N. SRA. DA SAÚDE',0,3.201,t+.131,2.818,.222,.027,0xe6d8aa)
  for(const side of [-1,1]){
    f.box(side*1.511,1.311,t,.126,2.638,.285,iron)
    const p=relative(f,side*1.456,0,t-.716,side)
    p.box(0,1.312,0,1.424,2.571,.081,0x47616c,Mat.Glass)
    for(const u of [-1,1])p.box(u*.678,1.312,0,.061,2.617,.113,iron)
    for(const y of [.069,1.052,2.544])p.box(0,y,0,1.406,.076,.091,iron)
    p.upright(.461*side,.817,.097,.545,.027,gilded)
    b.wall(p,0,0,1.433,.097)
    for(const t of [16.549,14.65]){
      b.rod(f.at(side*6.244,.013,t),f.at(side*4.288,3.859,t),.346,0xf7f4e9,8,.171)
      b.post(f.at(side*6.24,0,t),.381)
    }
  }
  const canopy=f.at(1.638,3.972,16.907)
  b.box(...canopy,17.042,.236,4.784,0xf5f3e7,Mat.Plaster,f.dx,f.dz)
  f.box(1.638,4.067,19.281,17.118,.132,.128,0xd4ccbc)
  f.box(1.638,3.847,19.146,16.984,.054,.126,0xd7c4a9)
  for(const x of [-4.917,-2.163,.021,2.187,4.91,7.784]){
    f.upright(x,3.812,17.93,.048,.112,0xffe6c3,12,.119,Mat.Lamp)
  }
}

/** Triangular cross-section with three spreading buttresses, narrower above the canopy. */
function spire(b:Site,f:Frame){
  const {x,z,height:h}=tower
  const g=new Frame(b,x,f.y,z,f.dx,f.dz)
  const at=(u:number,v:number):V=>{
    const t=u*tau+.361,r=.061+1.148*(1-v)+2.198*Math.max(0,1-4.76*v)**2
    return g.at(Math.cos(t)*r,h*v,Math.sin(t)*r)
  }
  for(let i=0;i<3;i++){
    for(let j=0;j<26;j++){
      const u=(i+1)/3,v=j/26
      b.quad(at(i/3,v),at(u,v),at(u,(j+1)/26),at(i/3,(j+1)/26),facia,Mat.Plaster,1.864,1.011)
    }
    const a=at(i/3,0),p=at(i/3,.743)
    b.rod(p,at(i/3,.773),.195,iron,7,.231,Mat.Plain,true)
    b.access.fence(a,at((i+1)/3,0),.158)
  }
  g.upright(0,0,0,.163,3.126,rim,12)
  cross(g,0,h-.118,0,2.387,.086,0x937b50)
}

function north(b:Site,f:Frame){
  // The opposite end has a tall open projecting arch over a screen wall.
  const g=relative(f,0,0,-23.728,2)
  for(const side of [-1,1]){
    for(let k=0;k<2;k++){
      const w=k===0?3.264:2.102
      const p=relative(g,side*(.711+w/2),k*2.48,.138)
      const h=k===0?2.137:1.93
      p.panel(0,1.123,0,w,h,0x385765,Mat.Glass)
      for(let j=0;j<7;j++)p.box((j-3)*w/6.5,1.122,.056,.048,h,.096,0xb6c7c9)
      p.box(0,1.036,.049,w+.082,.069,.078,0xb6c7c9)
    }
    b.rod(g.at(6.32*side,-.836,1.109),g.at(4.894*side,3.068,1.109),.292,facia,7,.163)
    b.post(g.at(6.286*side,0,1.109),.297)
  }
  g.box(0,3.148,.106,1.548,6.369,.337,0xeae5d5,Mat.Plaster)
  for(let i=-8;i<=8;i++)for(let j=0;j<7;j++){
    const x=.49*i,y=5.212+j*.458
    if(northHeight(Math.abs(x)+.264)<y+.395)continue
    g.box(x,y,.142,.467,.444,.179,0xdcdaca)
    g.box(x,y,.249,.307,.285,.056,0x687b87)
    g.box(x,y,.284,.041,.283,.027,0xb6babb)
    g.box(x,y,.285,.311,.042,.029,0xb6babb)
  }
  g.box(0,4.92,.199,5.814,.153,.413,0xe4e3df)
  g.box(0,.155,.077,9.515,1.894,.211,rim,Mat.Plaster)
  for(const x of [-.387,.387]){
    b.rod(g.at(x,3.64,.306),g.at(x,3.64,.381),.317,0xffd999,22,.318,Mat.Lamp,true)
  }
  const at=(x:number)=>g.at(x,-.227,2.417)
  b.access.fence(at(-7.219),at(7.211),.08)
  g.box(0,-.29,2.421,14.369,.871,.143,limestone,Mat.Stone)
  g.panel(0,.664,2.414,14.361,1.36,0xe3ded1,Mat.Grate)
  g.box(0,1.261,2.415,14.421,.044,.061,0xe1dfce)
}

export function matriz(b:Site){
  const {x,y,z,dx,dz}=sanctuary
  const f=new Frame(b,x,y,z,dx,dz)
  court(b,f)
  portal(b,f)
  dome(b,f)
  nave(b,f)
  spire(b,f)
  north(b,f)
}

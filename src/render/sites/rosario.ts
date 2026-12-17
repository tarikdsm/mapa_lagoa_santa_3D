import { Frame, Mat, type V } from '../batch.ts'
import { arch, cross, globe, lantern, relative, roofPlane, sash } from './details.ts'
import { benches, chandelier, pulpit, retablo } from './retablo.ts'
import { Site } from './site.ts'
import { chapelYard } from './adro.ts'

const lime=0xfff8ec, blue=0x2468be, deep=0x174280, beading=0x92c8e1
const chalk=0xfff5d9, beam=0x8d6c50
const width=3.66, eave=5.633, crown=7.173
const dx=-4.8/Math.hypot(4.8,5.7),dz=-5.7/Math.hypot(4.8,5.7)
export const chapel={x:-486.171,z:-1452.497,y:22.687,dx,dz}
export function chapelPoint(s:number,t:number):V {
  return [chapel.x+dx*s+dz*t,chapel.y,chapel.z+dz*s-dx*t]
}

function front(b:Site,f:Frame){
  // The gate has a clear opening between two separate piers.
  const r=1.063,head=3.212
  const center=(r+width)/2
  f.box(0,(eave+head)/2,-.192,2*width,eave-head,.384,lime,Mat.Plaster)
  for(const side of [-1,1]){
    const s=side*center
    f.box(s,head/2,-.192,width-r,head,.384,lime,Mat.Plaster)
    b.wall(f,s,-.192,width-r,.384)
    f.box(side*(width-.145),eave*.46,.029,.316,eave*1.09,.124,blue,Mat.Plaster)
    f.box(side*(width-.145),eave-.029,.111,.437,.153,.301,deep)
    f.box(side*(r+.022),head*.5,.004,.185,head,.478,blue,Mat.Plaster)
    f.box(side*(r+.022),head*.5,-.394,.225,head,.111,deep)
    lantern(f,.916*s,2.385,.041,.111)
    // Recessed panels on two open door leaves.
    const p=relative(f,side*(r-.113),0,-.023,-side)
    p.box(-side*.515,1.585,0,1.03,3.164,.076,0x28549b)
    for(let i=0;i<2;i++)for(let j=0;j<4;j++)for(const face of [-1,1]){
      const v=-side*(.271+.488*i)
      p.box(v,.429+j*.762,face*.043,.417,.663,.039,blue)
      p.box(v,.429+j*.762,face*.059,.311,.543,.026,0x23549c)
      p.box(v,.432+j*.762,face*.073,.255,.487,.018,0x305fae)
    }
    p.upright(-side*.96,.951,.087,.227,.025,0xc69242,7)
    b.access.fence(p.at(0,0,0),p.at(-side,0,0),.059)
  }
  f.box(0,head,.009,2*r+.227,.162,.513,blue)
  f.box(0,head+.097,.078,2*r+.305,.064,.216,0x3882d0)
  for(const i of [-1,0,1]){
    sash(f,i*2.155,4.377,0,.911,1.542,blue,0x22508a,4,8)
    sash(relative(f,0,0,-.385,2),i*2.155,4.377,0,.911,1.542,beading,0x9dcbd6,4,8,true,0xffecd5)
  }
  // Four-lobed oculus above the three upper windows.
  for(const side of [-1,1])for(const vertical of [-1,1]){
    const x=side*.102,y=5.749+vertical*.098
    for(const [t,r,c] of [[.086,.197,blue],[.118,.139,0x201b23]]){
      b.rod(f.at(x,y,-.021),f.at(x,y,t),r,c,14,r,0,true)
    }
  }
  f.box(-1.369,1.758,.044,.304,.411,.061,0x2b403a)
  for(let i=0;i<6;i++)f.box(-1.369,1.645+i*.041,.079,i===5?.154:.221,.009,.013,0xcdb993)
  cross(f,0,crown,.26,1.288,.084,deep)
}

function roof(b:Site,f:Frame){
  for(const t of [-18.27,.002]){
    const point=(s:number,y:number)=>f.at(s,y,t)
    b.triangle(point(-width,eave-.004),point(width,eave-.004),point(0,crown+.004),lime,Mat.Plaster,
      [0,0,width*2,0,width,1.418])
  }
  for(const side of [-1,1]){
    const s=side*4.211
    roofPlane(f,0,crown,s,eave-.101,.624,-18.771,0xab6442,deep,0x917047,.15)
    const top=(x:number,t:number,d:number)=>f.at(s*x,crown-.118-(crown-eave+.101)*x-d,t)
    for(const t of [.627,-18.773]){
      b.quad(top(0,t,.045),top(1,t,.045),top(1,t,.212),top(0,t,.212),deep)
      b.rod(top(0,t,.038),top(1,t,.038),.06,blue,6)
    }
    for(let j=0;j<26;j++){
      const x=j/26
      b.rod(top(x,.57,-.102),top(x,.683,-.102),.084,0x6e4129,7,.092,0,true)
      b.rod(top(x,.683,-.102),top(x,.693,-.102),.061,0x38251b,7,.062,0,true)
    }
    for(let j=0;j<31;j++){
      const t=.27-j*.612
      b.rod(top(.848,t,.097),top(1,t,.108),.067,deep,4)
    }
    // Pitched timber ceiling. Interior boards end above the eave line.
    b.quad(f.at(0,6.739,-.278),f.at(s*.819,5.362,-.278),f.at(s*.819,5.362,-18.143),f.at(0,6.739,-18.143),
      0xe4bc92,Mat.Wood,3.71,17.866)
    f.box(side*3.37,5.347,-9.152,.189,.133,17.812,blue)
    for(const t of [-.532,-10.455,-16.871])b.rod(f.at(0,6.728,t),f.at(s*.81,5.343,t),.044,beam,4)
  }
  b.rod(f.at(0,crown,.668),f.at(0,crown,-18.842),.125,0x83482e,10,.123,0,true)
}

function sides(b:Site,f:Frame){
  // The stepped sacristies have their own eaves and a smaller tiled roof.
  for(const side of [-1,1]){
    const e=relative(f,side*(width-.151),0,-9.248,side)
    e.box(0,eave*.5,0,17.756,eave,.302,lime,Mat.Plaster)
    b.wall(e,0,0,17.756,.302)
    e.box(0,-.355,.008,17.779,.801,.354,blue,Mat.Plaster)
    e.box(0,.126,-.174,17.734,.251,.086,blue)
    const t0=side>0?-6.488:-7.526,t1=side>0?-18.034:-15.935
    const wing=relative(f,side*4.948,0,(t0+t1)/2,side)
    const span=t0-t1,h=side>0?3.3:3.132
    wing.box(0,h*.5,0,span,h,2.623,lime,Mat.Plaster)
    wing.box(0,-.156,0,span+.057,.483,2.663,blue)
    const l=6.251*side,m=3.595*side
    for(const t of [t0,t1]){
      b.triangle(f.at(m,h+.79,t),f.at(l,h-.012,t),f.at(m,h-.012,t),lime,Mat.Plaster,[0,.816,2.655,0,0,0])
      f.box(l,h*.5,t,.163,h+.128,.19,blue)
      b.access.fence(f.at(m,0,t),f.at(l,0,t),.09)
    }
    b.access.fence(f.at(l,0,t0),f.at(l,0,t1),.094)
    sash(wing,0,1.647,1.322,.859,1.17,blue,deep,3,5)
    roofPlane(f,side*3.517,h+.969,side*6.748,h+.022,t0+.364,t1-.447,0xc48755,deep,0xad7c57)
    f.box(side*4.865,1.187,t0+.043,1.139,2.407,.139,blue)
    f.box(side*4.865,1.161,t0+.121,.894,2.335,.087,0x235497)
    for(let j=-2;j<=2;j++)f.box(side*4.865+j*.168,1.152,t0+.175,.15,2.198,.031,0x2d64a4)
    for(const t of [-1.331,-5.566,-9.82,-13.991]){
      const x=side*3.285
      f.box(x,2.837,t,.112,.229,.249,0x996034)
      for(const k of [-1,1]){
        b.rod(f.at(x,2.786,t),f.at(side*3.124,2.811,t+k*.134),.022,0xc38840,6)
        globe(f,side*3.124,2.913,t+k*.134,.074)
      }
    }
    for(const t of [-12.204,-15.07]){
      sash(relative(f,side*3.361,0,t,-side),0,4.872,0,.755,.657,blue,beading,2,2,true,0xfff0c9)
      sash(relative(f,side*width,0,t,side),0,4.872,0,.755,.657,blue,deep,2,2)
    }
  }
  f.box(0,eave*.5,-18.158,width*2,eave,.245,lime,Mat.Plaster)
  b.wall(f,0,-18.158,2*width,.252)
}

function chancel(b:Site,f:Frame){
  const p=relative(f,0,0,-10.421)
  arch(p,0,3.022,.132,2.41,1.84,5.311,.288,lime,0x599ec7,.146)
  for(const s of [-1,1]){
    p.box(s*2.929,2.686,0,1.041,5.372,.302,lime,Mat.Plaster)
    p.box(s*2.477,1.509,0,.188,3.051,.404,0x5299c4)
    p.box(s*2.477,3.021,0,.298,.127,.448,chalk)
    p.box(s*2.477,1.509,.21,.048,2.932,.048,chalk)
    b.wall(p,s*2.929,0,1.031,.361)
    f.box(s*3.251,1.672,-13.388,.217,.189,5.756,0x4a8fb8)
    f.box(s*3.277,.919,-13.389,.12,1.367,5.716,0x665341)
    f.box(s*3.107,.998,-13.414,.218,.083,5.688,chalk)
    for(let i=0;i<43;i++){
      const t=-10.63-i*.13
      f.upright(s*3.094,.437,t,.512,.031,0xd7b879)
      f.upright(s*3.094,.463,t,.276,.052,chalk,6,.015)
      f.upright(s*3.094,.746,t,.045,.044,chalk)
    }
  }
  b.slab(f,0,.157,-10.905,4.996,.432,.164,0x733c22,Mat.Wood)
  b.slab(f,0,.32,-14.633,6.93,7.118,.331,0x955939,Mat.Wood)
  retablo(b,f)
}

export function rosario(b:Site){
  const f=new Frame(b,chapel.x,chapel.y,chapel.z,dx,dz)
  // Timber floor and plinth on the uphill side of a sloping intersection.
  f.box(0,-1.633,-9.136,7.402,2.176,18.294,0xe6dad0,Mat.Plaster)
  f.box(0,-.295,-9.095,7.427,.522,18.323,blue,Mat.Plaster)
  f.box(0,-.033,-9.109,7.33,.066,18.261,0x965d3b,Mat.Wood)
  // The floor does not extend outside walls. The kerb lies close to the NW corner.
  const p=(s:number,t:number)=>f.at(s,0,t)
  for(const [r,lo,hi] of [[3.38,-18.117,-.39],[1.075,-.39,.024]]){
    b.access.triangle(p(-r,lo),p(r,lo),p(r,hi))
    b.access.triangle(p(-r,lo),p(r,hi),p(-r,hi))
  }
  front(b,f);roof(b,f);sides(b,f)
  chancel(b,f);benches(b,f);pulpit(b,f)
  chandelier(b,f,-5.281,3.613,3.154)
  chandelier(b,f,-12.117,3.883,2.91)
  chapelYard(b,f)
}

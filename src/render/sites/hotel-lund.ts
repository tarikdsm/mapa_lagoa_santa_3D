import { Frame, Mat, type V } from '../batch.ts'
import { relative, sash } from './details.ts'
import { ground } from './daher.ts'
import { letters } from './letters.ts'
import { lundInterior } from './lund-interior.ts'
import type { Site } from './site.ts'

const E=-1616.95,S=440.75,dx=-.2465813611,dz=-.96912209363
const base=17.986,rise=3.958
const gold=0xf5b82f,onyx=0x242029,chrome=0xbab9b3,white=0xe8ebe4,slate=0x4a4b51
const wall=0x747982,coal=0x373a43,cream=0xe1dace,stone=0x796f68,red=0xad3028
const top=10.411
export function hotelPoint(s:number,t:number):V{
  return [E+dx*s+dz*t,0,S+dz*s-dx*t]
}
export function hotelFrame(b:Site){return new Frame(b,E,base,S,dx,dz)}

/** Both shops and the stairwell open onto this same tiled wall. */
export function porcelain(g:Frame,s:number,t:number,w:number,h:number,bottom=0){
  g.box(s,bottom+h/2,t-.129,w,h,.244,white,Mat.Plaster)
  g.panel(s,bottom+h/2,t,w,h,white,Mat.FloorTile,w*5.931,h*5.931)
  if(bottom===0){
    g.box(s,-.292,t-.127,w,1.285,.279,red,Mat.Brick)
    g.panel(s,.171,t+.018,w,.369,red,Mat.FloorTile,w*2.23,1.791)
  }
}

function entry(b:Site,g:Frame){
  // Left bay, visible beside the entrance in older photos. No current brand verified.
  g.box(6.122,1.343,-4.733,5.188,4.743,9.255,0xc8bfaf,Mat.Plaster)
  b.solid(g,6.122,-4.706,5.187,9.319)
  for(const [s,w] of [[8.258,.917],[3.574,.636],[1.222,1.019]]){
    porcelain(g,s,.045,w,3.204)
    b.wall(g,s,-.041,w,.24)
  }
  g.box(5.843,1.089,-.024,3.919,2.474,.087,slate)
  g.panel(5.842,1.098,.028,3.814,2.259,0x747479,Mat.Garage)
  g.box(5.849,2.696,-.031,3.984,.825,.111,0xe2dfd2,Mat.Aluminium)
  g.box(5.849,2.378,.039,3.984,.131,.042,red)
  porcelain(g,2.496,.045,1.583,1.026,2.199)
  g.box(2.496,2.694,.142,1.734,.80,.196,onyx)
  g.panel(2.496,2.693,.247,1.66,.77,gold,Mat.Neon)
  letters(g,'HOTEL',2.496,2.872,.257,1.437,.278,.027,onyx,0,.042)
  letters(g,'LUND',2.496,2.522,.257,1.212,.274,.027,onyx,0,.084)
  letters(g,'2563',2.489,2.244,.055,.467,.102,.02,0x9a7548)
  for(const x of [1.773,3.209]){
    g.box(x,1.096,.008,.069,2.176,.164,chrome)
    for(let j=0;j<7;j++)g.box(x,1.093,-.063-.043*j,.084+(j%2)*.041,2.169,.031,chrome)
    b.wall(g,x,-.119,.093,.401)
  }
  g.box(1.868,1.121,.035,.039,.42,.044,onyx)
  g.box(2.499,.027,-.028,1.434,.048,.268,stone,Mat.Stone)
  g.box(2.487,.024,-.568,1.027,.028,.596,onyx,Mat.Canvas)
}

function staircase(b:Site,g:Frame){
  const s=2.497,left=1.696,right=3.297,run=6.138,n=22,start=-1.166,end=start-run
  const tread=run/n
  b.slab(g,s,0,(start+.133)/2,right-left,.133-start,1.461,stone,Mat.Stone)
  for(let k=0;k<n;k++){
    const y=rise*(k+1)/n,t=start-(k+.5)*tread
    b.slab(g,s,y,t,right-left,tread+.0008,y+1.085,0x706866,Mat.Stone)
    g.box(s,y-.013,t+tread/2,1.594,.025,.022,0x99918b,Mat.Stone)
    for(const j of [-1,1])g.box(s+j*.751,y+.046,t,.127,.112,tread+.002,stone,Mat.Stone)
  }
  for(const j of [-1,1]){
    const x=s+j*.807
    g.box(x,2.539,-3.718,.112,6.506,7.281,cream)
    b.access.fence(g.at(x,0,-.093),g.at(x,0,end),.062)
    for(let i=0;i<4;i++)g.box(x-j*.077,2.518+i*.911,-.641-i*.199,.093,.051,.33,white,Mat.Lamp)
    const y=(k:number)=>rise*(k+1)/n+.847
    const bar=(k:number)=>g.at(x-j*.138,y(k),start-k*tread)
    b.rod(bar(0),bar(n-1),.033,0x31664c,8)
    for(const k of [1,6,11,16,21])b.rod(bar(k),g.at(x,y(k)-.075,start-k*tread),.018,slate)
  }
  for(let i=0;i<4;i++){
    g.box(s,rise+2.628,-1.211-i*1.741,.428,.098,.217,white,Mat.Lamp)
  }
  // The final step and the landing are contiguous, but the lower floor
  // can pass underneath the landing. Connect only across this opening.
  b.access.stair(g.at(left,rise,end),g.at(right,rise,end),'','piso-lund')
  b.wall(g,2.476,-7.957,1.69,.148)
  b.solid(g,2.692,-8.671,2.394,1.221)
}

function apron(b:Site,g:Frame){
  const x0=-15.47,L=24.193,n=54
  for(let i=0;i<n;i++){
    const s=x0+i*L/n,d=x0+(i+1)*L/n
    const p=(s:number,t:number):V=>{
      const edge=ground(b,g,s,2.29,.029)
      const pad=Math.min(-.068,ground(b,g,s,1.198,.198))
      const y=t<=.78?(-.087+(pad+.087)*(t+.121)/.901):pad+(edge-pad)*(t-.78)/1.51
      return g.at(s,y,t)
    }
    for(const [a,k] of [[-.121,.78],[.78,2.29]]){
      const front=s>.443&&s<3.111
      b.deck(p(s,a),p(d,a),p(d,k),p(s,k),front?0x9b8879:0x8e6d5e,Mat.Paver,L/n,k-a,s,a)
      for(const x of [i===0?s:undefined,i===n-1?d:undefined]){
        if(x!==undefined)b.quad(p(x,a),p(x,k),g.at(x,-1.1,k),g.at(x,-1.1,a),stone,Mat.Slab)
      }
    }
  }
}

function windowBay(b:Site,f:Frame,s:number,live:boolean){
  const w=1.72
  // Three strips of graphite cladding around the recessed sliding sash.
  f.box(s,rise+.629,-.069,w,1.258,.25,slate,Mat.Plaster)
  f.box(s,rise+2.815,-.069,w,.912,.25,slate,Mat.Plaster)
  const y=rise+1.808
  for(const i of [-1,1])f.box(s+i*.819,y,-.066,.091,1.14,.243,slate)
  for(const i of [-1,0,1])f.box(s+i*.773,y,.014,.039,1.156,.064,chrome)
  for(const a of [1.234,2.143,2.379])f.box(s,rise+a,.014,1.574,.038,.069,white)
  f.box(s,rise+1.223,.074,1.791,.063,.241,chrome)
  const a=f.at(s+.777,rise+1.244,.018),d=f.at(s-.777,rise+1.244,.018)
  b.glass.quad(a,d,f.at(s-.777,rise+2.359,.018),f.at(s+.777,rise+2.359,.018),0x97b2b9,Mat.Crystal)
  for(let j=0;j<(live?7:15);j++){
    const x=s+.812-j*.113
    f.box(x,rise+1.729,-.239,.129,1.684,.085+(j%2)*.061,0xe3e1d8,Mat.Canvas)
  }
  f.box(s,rise+2.577,-.216,1.935,.031,.037,chrome)
}

function flag(b:Site,f:Frame,s:number,mg:boolean){
  const root=f.at(s,top+.046,.828)
  b.rod(root,f.at(s,top+1.776,1.301),.022,white,7)
  const p=(a:number,v:number,k=0)=>f.at(s-a*1.063,top+1.72-.517*a-.665*v+.026*Math.sin(a*9),
    1.309+.069*Math.sin(a*11)+a*v*.106-.178*v+k)
  for(let i=0;i<16;i++){
    const a=i/16,d=(i+1)/16
    b.quad(p(a,0),p(d,0),p(d,1),p(a,1),mg?white:0x2c8546,Mat.Canvas)
    if(!mg&&i>0&&i<15){
      const y=(x:number)=>.414-.928*Math.abs(x-.5)
      b.quad(p(a,.5-y(a),.011),p(d,.5-y(d),.011),p(d,.5+y(d),.011),p(a,.5+y(a),.011),0xffcf31)
    }
    if(!mg&&i>4&&i<11){
      const y=(x:number)=>Math.sqrt(.19**2-(x-.5)**2)*1.041
      b.quad(p(a,.5-y(a),.018),p(d,.5-y(d),.018),p(d,.5+y(d),.018),p(a,.5+y(a),.018),0x1f4271)
    }
  }
  if(mg)b.triangle(p(.5,.186,.091),p(.696,.772,.097),p(.301,.772,.101),red)
}

function upper(b:Site,f:Frame){
  // Interior walls flank a real opening above the flight of stairs.
  for(const [s,l] of [[-5.987,5.454],[-.808,4.948],[5.987,5.447]]){
    f.box(s,3.535,-4.69,l,.711,9.391,cream,Mat.Plaster)
  }
  f.box(2.496,3.565,-.061,1.644,.827,.188,coal,Mat.Plaster)
  f.box(0,3.876,.016,17.421,.322,.157,coal)
  // The rooms are visible through the openings of the lower row.
  const bays=[-6.874,-.969,3.439,6.191]
  let edge=-8.709
  for(const s of bays){
    const end=s-.86
    f.box((edge+end)/2,rise+1.574,-.133,end-edge,3.185,.256,wall,Mat.Plaster)
    windowBay(b,f,s,s<0)
    edge=s+.86
  }
  f.box((edge+8.709)/2,rise+1.574,-.133,8.709-edge,3.185,.256,wall,Mat.Plaster)
  for(const i of [-1,1]){
    f.box(8.597*i,rise+1.549,-4.692,.231,3.133,9.381,wall,Mat.Plaster)
    f.box(8.651*i,5.348,-4.745,.076,3.299,9.445,wall,Mat.Plaster)
  }
  f.box(0,rise+1.549,-9.278,17.413,3.126,.216,wall,Mat.Plaster)
  f.box(0,6.989,-4.696,17.283,.283,9.291,wall,Mat.Plaster)
  f.box(0,8.737,-4.677,17.416,3.346,9.388,wall,Mat.Plaster)
  for(const s of bays){
    f.box(s,8.717,-.014,1.769,3.396,.157,slate)
    sash(f,s,8.969,.082,1.498,1.109,slate,white,2,1,false,0x5d6768)
    f.box(s,9.278,.194,1.53,.033,.044,white)
    f.box(s,8.974,-.027,.034,1.102,.478,chrome)
  }
  for(const i of [-1,1]){
    const side=relative(f,i*8.72,0,-4.712,i)
    for(const y of [5.824,8.941,11.841]){
      if(y>11&&i===1)continue
      for(const q of [-2.289,1.368])sash(side,q,y,.022,1.309,1.091,wall,chrome,2,1)
    }
  }
  f.box(0,top-.064,-4.162,17.798,.261,10.733,coal)
  f.box(.017,11.651,-4.822,16.941,2.597,9.031,slate,Mat.Plaster)
  for(const s of [-6.217,-3.679,-1.676,2.661,4.634]){
    sash(f,s,11.834,-.294,1.763,1.186,slate,white,3,2)
  }
  for(let j=0;j<=103;j++){
    const x=17.412*(j/103-.5)
    f.box(x,top+.552,1.072,j%17?.021:.074,1.084,.044,white)
  }
  for(const h of [.17,.889,1.098])f.box(0,top+h,1.072,17.501,.043,.061,white)
  f.box(-.821,top+.743,1.108,5.196,1.427,.097,gold)
  letters(f,'HOTEL',-.793,top+.932,1.164,3.773,.738,.063,onyx,0,.081)
  letters(f,'LUND',-1.534,top+.343,1.164,1.633,.347,.044,onyx,0,.122)
  f.box(7.836,7.484,.374,1.473,5.209,.201,coal)
  f.panel(7.836,7.484,.484,1.394,5.141,gold,Mat.Neon)
  for(const [i,c] of Array.from('HOTEL').entries())letters(f,c,7.844,9.537-i*.887,.496,.887,.836,.051,onyx)
  letters(f,'LUND',7.832,5.296,.493,1.206,.281,.039,onyx)
  flag(b,f,6.497,false);flag(b,f,-6.061,true)
  for(const x of [-8.317,-4.142,.02,4.211,8.324])f.box(x,12.926,-4.384,.133,.186,10.911,chrome)
  for(const j of [-1,1]){
    const a=f.at(-8.91,13.513,-4.482),d=f.at(8.91,13.513,-4.482)
    const z=-4.482+5.541*j
    b.quad(a,d,f.at(8.91,13.034,z),f.at(-8.91,13.034,z),0xa6a098,Mat.Metal,17.811,5.571)
    f.box(0,12.999,z,17.841,.145,.173,0xd5caba)
    f.box(0,12.937,z-.127,17.736,.06,.1,0x806652)
  }
  f.box(0,13.511,-4.481,17.917,.108,.182,chrome)
}

export function hotelLund(b:Site){
  const g=hotelFrame(b)
  upper(b,g)
  entry(b,g)
  staircase(b,g)
  apron(b,g)
  b.upstairs('piso-lund',()=>lundInterior(b,relative(g,0,rise,0)))
}

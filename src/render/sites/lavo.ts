import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { daher, ground, pane } from './daher.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const sea=0x12accf,aqua=0x20c5cd,navy=0x212661,violet=0x6151a7,lime=0xcde32c,sun=0xffbb04
const ivory=0xf0eee3,gray=0x858991,steel=0xb3babd,ink=0x1c2533,light=0xdcded8,white=0xfffdf4
const surface=46.386

/** Raised circular sign and two offset inscription plates, as in the July
 * photo. The drum and door outlines are integral parts of the logo. */
function sign(b:Site,f:Frame,r:number){
  const p=(x:number,y:number,t:number)=>f.at(r*x,r*y,r*t)
  b.rod(p(0,0,0),p(0,0,.153),r,navy,36,r,0,true)
  b.rod(p(0,0,.146),p(0,0,.171),r*.917,0x273888,36,r*.917,0,true)
  b.quad(p(.337,.182,.177),p(-.443,.246,.177),p(-.276,.784,.177),p(.487,.662,.177),aqua)
  b.quad(p(-.314,.637,.193),p(.452,.507,.193),p(.486,.658,.193),p(-.278,.783,.193),ivory)
  for(let i=-1;i<=1;i++){
    b.rod(p(.227+.073*i,.63-.009*i,.194),p(.227+.073*i,.63-.009*i,.207),.022*r,navy,7,.022*r,0,true)
  }
  for(const [x,y,rad] of [[-.038,.399,.177],[.39,.274,.189]]){
    b.rod(p(x,y,.191),p(x,y,.214),rad*r,white,17,rad*r,0,true)
    b.rod(p(x,y,.216),p(x,y,.235),(rad-.028)*r,ink,17,(rad-.028)*r,0,true)
    if(x>0)b.rod(p(x,y,.237),p(x,y,.243),r*.112,aqua,17,r*.112,0,true)
  }
  letters(f,'LAVÔ',.043*r,-.154*r,.217*r,1.445*r,.543*r,.035*r,lime,0,.011,.095,Mat.Neon,.048)
  f.box(-.788*r,.024*r,.234*r,.082*r,.343*r,.029*r,lime,Mat.Neon)
  f.box(-.784*r,-.253*r,.234*r,.082*r,.09*r,.029*r,lime,Mat.Neon)
}

function portico(b:Site,f:Frame){
  // The glass leaf slides behind the fixed leaf on the right.
  for(const i of [-1,1]){
    f.box(i*1.773,1.269,.032,.659,2.568,.153,i<0?aqua:sea,Mat.Plaster)
  }
  f.box(0,3.279,0,4.311,1.486,.213,sea,Mat.Aluminium)
  f.box(0,2.566,.068,2.91,.067,.183,steel,Mat.Aluminium)
  pane(b,f,-.75,.026,.016,1.421,2.518,steel)
  pane(b,f,-.597,.026,-.118,1.412,2.518,steel)
  f.box(.109,1.207,-.012,.029,.516,.028,steel,Mat.Aluminium)
  for(const y of [1.002,1.413])f.box(.109,y,-.058,.036,.031,.138,steel)
  // Purple blade with fluorescent vertical lettering and the blue entrance mat.
  const s=-1.102
  f.box(s,1.256,.081,.533,1.776,.042,violet)
  for(const y of [.374,2.142])b.rod(f.at(s,y,.06),f.at(s,y,.104),.266,violet,20,.266,0,true)
  for(const [j,c] of Array.from('LAVANDERIA').entries())letters(f,c,s,2.211-.213*j,.107,c==='I'?.045:.129,.152,.012,lime)
  b.rod(f.at(-.427,1.918,.081),f.at(-.427,1.918,.115),.412,navy,26,.412,0,true)
  letters(f,'LAVÔ',-.438,1.901,.117,.69,.219,.012,lime,0,.045,.113)
  for(let k=0;k<5;k++){
    const g=relative(f,-.737+.14*k,.076,.061)
    const h=.363+Math.sin(k*1.8)*.098
    b.rod(g.at(0,0,0),g.at(.074*(k-2),h,.009),.042,k%2?lime:sea,6,.062)
  }
  f.box(.744,.007,.54,1.393,.014,.767,0x244964,Mat.Linen)
  sign(b,relative(f,0,3.267,.121),.622)
  f.box(0,3.958,.971,4.372,.186,2.218,ivory,Mat.Plaster)
  for(const x of [-1.437,0,1.437])f.box(x,3.852,.869,.517,.062,.34,white,Mat.Lamp)
  f.box(0,4.202,1.992,4.357,.538,.155,light,Mat.Cladding)
}

/** Stacked front loaders with a deep drum, curved chrome ring, hinge,
 * controls and individual status indicators. No real prices are displayed. */
function machine(b:Site,f:Frame,j:number){
  f.box(0,0,-.371,.916,1.034,.847,ivory,Mat.Aluminium)
  f.box(0,.311,.063,.839,.196,.051,0x5f6670)
  f.panel(.112,.309,.097,.331,.109,ink)
  for(let k=0;k<5;k++)f.panel(.229-.055*k,.313,.103,.037,.048,k===j%5?lime:0x547987,Mat.Neon)
  for(let k=0;k<3;k++)f.box(-.099-k*.093,.299,.096,.058,.073,.027,k===2?sea:white)
  f.box(-.002,-.451,.064,.718,.065,.019,gray)
  const disk=(start:number,end:number,r:number,c:number,m:number=0)=>{
    b.rod(f.at(0,-.103,start),f.at(0,-.103,end),r,c,21,r,m,true)
  }
  disk(.051,.118,.302,ink)
  disk(.118,.157,.278,steel,Mat.Aluminium)
  disk(.157,.168,.237,0x2e3442)
  disk(.168,.173,.209,0x627887,Mat.MirrorGlass)
  for(let i=0;i<8;i++){
    const a=(i-2)*.26,s=.158*Math.cos(a+2.38),y=.151*Math.sin(a+2.38)-.103
    b.rod(f.at(s,y,.177),f.at(s,y,.184),.033,tint(j%2?sea:ivory,.57+i*.019),6,.019,0,true)
  }
  f.box(-.286,-.112,.118,.069,.167,.099,steel)
  f.box(.268,-.124,.163,.041,.146,.068,greyHandle)
  f.panel(.316,.422,.061,.162,.077,j%2?violet:sea)
}
const greyHandle=0x474e55

function furnishings(b:Site,f:Frame){
  f.box(1.583,.094,-3.509,.937,.188,3.889,navy)
  for(let k=0;k<4;k++){
    const t=-2.092-.943*k
    for(let i=0;i<2;i++)machine(b,relative(f,1.262,.709+i*1.046,t,-1),k*2+i)
  }
  f.box(1.571,2.523,-3.509,.983,.496,3.89,sea)
  const bank=relative(f,1.069,2.532,-3.509,-1)
  letters(bank,'LAVAR',1.005,0,0,1.201,.251,.019,white)
  letters(bank,'SECAR',-.927,0,0,1.153,.251,.019,white)
  b.solid(f,1.602,-3.51,1.077,3.86)
  // Folding bench with open cubbies and a terminal on the opposite wall.
  const bench=relative(f,-1.946,0,-3.674,1)
  bench.box(.337,.902,.375,2.768,.103,.784,ivory)
  bench.box(.337,.071,.336,2.722,.142,.675,navy)
  for(const k of [-1,0,1,2])bench.box(-.103+k*.894,.506,.344,.049,.841,.669,white)
  for(let i=0;i<=4;i++)bench.box(-.389,1.023+i*.067,.344,.484-i*.033,.069,.436,i%2===0?white:sea,Mat.Linen)
  const terminal=relative(bench,2.209,0,0)
  terminal.box(0,.967,.247,.757,1.934,.513,navy)
  terminal.box(0,1.449,.541,.653,.718,.106,ink)
  terminal.panel(0,1.453,.597,.548,.585,sea,Mat.Neon)
  for(let i=0;i<3;i++)terminal.panel(0,1.612-i*.156,.601,.386,.093,i===0?lime:white)
  terminal.box(0,.924,.559,.322,.178,.112,gray)
  terminal.panel(0,.967,.624,.249,.034,ink)
  terminal.box(0,.642,.59,.289,.061,.183,steel)
  b.solid(bench,.674,.35,3.684,.821)
  // Back wall and a short two-seat waiting area.
  f.box(0,1.622,-7.234,4.139,3.249,.131,violet)
  sign(b,relative(f,0,1.936,-7.104),.665)
  for(const s of [-.644,.644]){
    f.box(s,.456,-6.576,1.201,.12,.593,sea)
    f.box(s,.849,-6.85,1.201,.711,.106,navy)
    for(const k of [-.494,.494])f.box(s+k,.198,-6.569,.063,.409,.511,steel,Mat.Aluminium)
  }
  b.solid(f,0,-6.618,2.51,.681)
  for(const t of [-1.316,-3.799,-6.121]){
    f.box(0,2.994,t,1.497,.082,.433,steel)
    f.box(0,2.935,t,1.409,.047,.352,white,Mat.Lamp)
  }
}

export function lavo(b:Site){
  const f=relative(daher(b,surface),9.769,0,35.466,2)
  b.slab(f,0,0,-3.096,4.375,8.593,1.12,ivory,Mat.FloorTile)
  for(const i of [-1,1]){
    f.box(i*2.113,1.571,-3.671,.153,4.621,7.55,light,Mat.Plaster)
    f.box(i*2.024,2.331,-3.671,.037,.365,7.321,sea)
    f.box(i*2.025,2.122,-3.671,.036,.059,7.321,lime)
    b.access.fence(f.at(i*2.113,0,.05),f.at(i*2.113,0,-7.38),.08)
  }
  for(const s of [-1.804,1.804])b.wall(f,s,.047,.68,.153)
  b.wall(f,0,-7.221,4.327,.18)
  f.box(0,1.327,-7.385,4.389,4.591,.194,light,Mat.Plaster)
  f.box(0,3.695,-3.656,4.384,1.307,7.441,ivory,Mat.Plaster)
  f.box(0,4.375,-2.765,4.532,.138,9.493,0xcac9c2,Mat.Metal)
  portico(b,f)
  furnishings(b,f)
  // Kerb cut and blue outline. The rest of the footway slopes toward the avenue.
  const p=(s:number,t:number,o=0)=>{
    const k=(t-1.192)/(5.462-1.192)
    return f.at(s,ground(b,f,s,5.462,.088)*k+o,t)
  }
  for(const [a,d] of [[-2.169,-.16],[-.16,1.422],[1.422,2.177]]){
    const z=a===-.16?0xe3c78d:0xc7aa78
    b.deck(p(a,1.192),p(d,1.192),p(d,5.462),p(a,5.462),z,Mat.FloorTile,d-a,4.27,a,0)
    if(a!==-.16)for(const s of [a,d])b.quad(p(s,1.192),p(s,5.462),f.at(s,-.51,5.462),f.at(s,-.51,1.192),z,Mat.Plaster)
    if(a===-.16)for(const s of [a,d]){
      b.quad(p(s-.018,1.192,.009),p(s+.018,1.192,.009),p(s+.018,2.274,.009),p(s-.018,2.274,.009),blueLine,Mat.Stripe)
    }
  }
  letters(f,'03',1.764,2.227,.118,.286,.193,.019,sun)
}
const blueLine=0x245779

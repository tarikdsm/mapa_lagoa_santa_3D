import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { bottle } from './dining.ts'
import { oval } from './garden.ts'
import { cart, checkout, cooler, fruit, shelving } from './grocery.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const iron=0x211f1e,basalt=0x29282a,white=0xeee9d9,steel=0xa49e94
const crimson=0x9a1823,red=0xc72e30,wood=0xb26635,black=0x24252b

/** The café photograph shows bent tubular legs and wooden strips on
 * separate chair backs and seats. Stations are approximate. */
function cafe(b:Site,g:Frame,i:number){
  for(const k of [-1,1]){
    const f=relative(g,k*.619,0,k*.031,-k+i*.021)
    for(const d of [-1,1]){
      const a=d*.196
      b.rod(f.at(a,.016,-.223),f.at(a,.392,.19),.016,iron,5)
      b.rod(f.at(a,.014,.233),f.at(a,.423,-.164),.016,iron,5)
      b.rod(f.at(a,.413,-.159),f.at(a,.921,-.271),.016,iron,5)
      f.box(a,.403,0,.036,.043,.456,iron)
      g.box(0,.023,d*.31,.237,.045,.043,iron)
    }
    for(let k=0;k<5;k++)f.box(0,.437,-.171+k*.086,.433,.029,.073,wood,Mat.Veneer)
    for(let k=0;k<3;k++)f.box(0,.682+k*.094,-.219-k*.02,.421,.075,.026,wood,Mat.Veneer)
    b.post(f.at(0,0),.246)
    g.box(k*.236,.382,0,.039,.729,.039,iron)
    g.box(k*.236,.041,0,.054,.078,.656,iron)
  }
  g.box(0,.746,0,.817,.048,.826,basalt,Mat.Marble)
  b.solid(g,0,0,.825,.832)
  const flask=relative(g,-.056,.772,-.221)
  flask.upright(0,0,0,.237,.066,red,11,.064)
  flask.upright(0,.237,0,.064,.064,crimson,11,.053)
  flask.upright(0,.301,0,.018,.053,steel,11)
  flask.box(.217,.046,0,.117,.092,.098,black)
  flask.box(.217,.116,0,.103,.051,.026,white)
  if(i!==2){
    g.upright(.179,.774,.063,.014,.112,white,14,.13)
    oval(b,g.at(.18,.816,.061),.059,.044,.056,0xc88436,0,9,4,.157)
    bottle(g,-.237,.774,.122,0x522820,.25)
  }
}

function till(b:Site,f:Frame,n:number){
  f.box(0,.436,0,1.302,.872,1.379,black)
  f.box(0,.101,0,1.337,.182,1.397,iron)
  f.box(0,.884,0,1.361,.098,1.431,steel,Mat.Aluminium)
  f.box(0,.935,0,1.371,.038,1.416,black)
  f.box(.106,1.079,-.227,.078,.254,.086,black)
  f.box(.105,1.268,-.225,.488,.312,.079,iron)
  f.box(.441,1.056,-.257,.194,.194,.247,iron)
  f.box(.448,1.091,-.117,.163,.084,.042,0x489691,Mat.Neon)
  for(let j=0;j<2;j++){
    const x=-.301+.615*j
    f.box(x,.641,.697,.499,.213,.019,red)
    letters(f,'Florença',x,.655,.709,.417,.106,.005,white,0,.006,0,0,.077)
  }
  for(const x of [-.621,.618])f.box(x,1.469,.45,.036,1.076,.039,steel)
  f.box(0,1.992,.452,1.266,.048,.047,iron)
  f.box(0,1.783,.456,1.254,.382,.037,n%2?crimson:0x344261)
  for(let j=0;j<2;j++){
    const x=-.307+j*.613
    f.panel(x,1.784,.477,.581,.343,j===n%2?0xd7a23c:0x4a5f83,Mat.Packet)
    f.box(x,1.312,.319,.582,.236,.246,n%2?red:crimson,Mat.Packet)
    f.box(x,1.17,.316,.604,.05,.269,iron)
    f.box(x,1.057,.316,.594,.186,.258,0xc7a162,Mat.Packet)
  }
  f.box(0,2.761,0,.027,.571,.028,steel)
  for(const r of [0,2]){
    const plate=relative(f,0,2.49,0,r)
    plate.box(0,0,.016,.462,.414,.032,crimson)
    letters(plate,'CAIXA',0,.11,.036,.393,.077,.005,white)
    letters(plate,'0'+n,0,-.058,.036,.317,.197,.007,white)
  }
  b.solid(f,0,0,1.364,1.425)
}

function snack(b:Site,g:Frame){
  const steelPanel=(x:number,w:number,c=steel)=>{
    g.box(x,1.529,-6.228,w,3.05,.064,c,Mat.Aluminium)
  }
  steelPanel(-5.8,2.703,crimson)
  steelPanel(-1.511,5.829,steel)
  g.box(-5.877,.444,-5.827,2.411,.89,.679,steel,Mat.Aluminium)
  g.box(-5.878,.934,-5.768,2.463,.136,.932,black,Mat.Marble)
  g.box(-5.878,1.063,-5.803,1.548,.168,.633,iron)
  for(let j=0;j<5;j++)g.upright(-6.414+.274*j,1.148,-5.8,.011,.103,0x3b4144,9)
  // A stainless canopy flares out over the griddle, below the round duct.
  const hood=relative(g,-5.874,0,-5.742)
  hood.upright(0,2.531,0,.523,.193,steel,12,.191,Mat.Aluminium)
  for(const d of [-1,1]){
    const v=(x:number,z:number,k=0)=>hood.at(x*(k?.372:1.091),2.021+k*.568,z*(k?.232:.466))
    b.quad(v(-1,d),v(1,d),v(1,d,1),v(-1,d,1),steel,Mat.Aluminium)
    b.quad(v(d,-1),v(d,1),v(d,1,1),v(d,-1,1),steel,Mat.Aluminium)
  }
  hood.box(0,2.021,0,2.224,.132,.967,steel,Mat.Aluminium)
  hood.box(0,1.947,0,1.954,.027,.749,black,Mat.Grate)
  hood.box(0,2.598,0,.753,.063,.497,steel)
  g.box(-1.764,.448,-5.89,4.866,.892,.596,wood,Mat.Veneer)
  g.box(-1.764,.917,-5.835,4.928,.086,.756,black,Mat.Marble)
  for(let i=0;i<2;i++){
    g.box(-3.22,1.284+i*.627,-5.846,1.644,.615,.684,steel,Mat.Aluminium)
    g.box(-3.358,1.281+i*.627,-5.487,1.211,.473,.067,iron)
    g.panel(-3.358,1.266+i*.627,-5.451,1.076,.327,0x51362b,Mat.Glass)
    g.box(-3.345,1.488+i*.627,-5.375,1.033,.031,.062,steel)
  }
  for(let k=0;k<5;k++){
    const y=.982+.281*k
    g.box(-.771,y,-5.923,2.952,.043,.509,iron)
    for(let j=0;j<9;j++){
      const s=.497-.309*j
      bottle(g,s,y+.022,-5.801,[red,0x306b36,0xc08837,0x573832][(k+j)%4],.214)
    }
  }
  counter(b,relative(g,-4.507,0,-3.931),7.272,true)
  counter(b,relative(g,-8.546,0,-3.676,-1),1.287,false)
  counter(b,relative(g,-.439,0,-4.573,1),2.096,false)
}

function counter(b:Site,g:Frame,w:number,display:boolean){
  g.box(0,.443,0,w,.886,.781,wood,Mat.Veneer)
  for(let k=0;k<=w/.076;k++)g.box(k*.076-w/2,.408,.394,.009,.788,.011,0x854121)
  g.box(0,.049,0,w+.006,.098,.804,iron)
  g.box(0,.914,0,w+.026,.083,.871,basalt,Mat.Marble)
  b.solid(g,0,0,w+.026,.87)
  if(!display)return
  for(const x of [-2.41,.02,2.451]){
    for(const i of [-1,1])g.box(x+i*1.172,1.261,.272,.037,.624,.043,steel,Mat.Aluminium)
    const p=(s:number,h:number)=>g.at(s+x,h,.268)
    b.glass.quad(p(-1.166,.958),p(1.166,.958),p(1.166,1.568),p(-1.166,1.568),0x89aeba,Mat.Crystal)
    for(const y of [1.272,1.587]){
      g.box(x,y,.262,2.372,.029,.042,steel,Mat.Aluminium)
      g.box(x,y-.019,.233,2.207,.017,.026,white,Mat.Lamp)
      b.glass.quad(p(-1.17,y),p(1.17,y),g.at(x+1.17,y,-.28),g.at(x-1.17,y,-.28),0xc5d8d7,Mat.Crystal)
    }
    for(let j=0;j<2;j++){
      const h=.978+j*.314
      g.box(x,h,-.029,2.259,.046,.509,steel,Mat.Aluminium)
      if(x===.02)for(let i=0;i<12;i++){
        const s=x-.968+.176*i
        for(const t of [-.177,-.017,.139]){
          oval(b,g.at(s,h+.063,t),.087,.057,.059,tint(0xc78134,1+.078*Math.sin(8*i+t)),0,8,4,.194,i+15)
          g.box(s,h+.114,t,.082,.009,.009,0xf2c273)
        }
      }else for(let i=0;i<5;i++){
        const s=x-.872+.436*i,cake=(j+i+Number(x>0))%2?0x64331f:0xebb646
        g.upright(s,h+.021,0,.129,.171,cake,12)
        g.upright(s,h+.083,0,.014,.175,white,12)
        g.upright(s,h+.15,0,.025,.175,cake===0x64331f?0x371d12:white,12,.171)
        for(let k=-1;k<=1;k++)g.upright(s+k*.077,h+.163,0,.042,.026,red,5,.011)
      }
    }
  }
}

export function florencaShop(b:Site,g:Frame){
  for(const [i,x] of [-17.308,-14.472,-11.635,-8.799].entries())till(b,relative(g,x,0,-.932),i+1)
  g.box(-13.083,1.768,-4.799,8.204,1.493,.155,0xe8e4d6)
  for(const x of [-16.281,-13.491,-10.817]){
    g.box(x,1.851,-4.692,1.711,1.036,.065,black)
    g.panel(x,1.849,-4.656,1.639,.976,0x322828)
    g.panel(x,2.181,-4.65,1.627,.291,crimson)
    letters(g,'Florença',x,2.196,-4.644,1.106,.181,.012,white,0,.014,0,0,.071)
    for(let i=0;i<4;i++)for(const d of [-1,1])g.panel(x+.39*d,1.917-i*.121,-4.652,d<0?.536:.632,.028,steel)
  }
  for(const [i,x] of [-16.19,-13.584,-10.811].entries())cafe(b,relative(g,x,0,-3.954),i+1)
  cooler(b,relative(g,-17.633,0,-3.319,1),3,black)
  snack(b,g)
  for(const [s,n] of [[4.036,5],[9.974,7],[15.831,5]])cooler(b,relative(g,s,0,-16.913),n,crimson)
  for(let i=0;i<4;i++)shelving(b,relative(g,3.844+i*4.114,0,-11.294,1),7.16,23+i,false)
  for(let i=0;i<2;i++)fruit(b,relative(g,3.894+3.432*i,0,-3.107),2+i)
  for(let i=0;i<3;i++)checkout(b,relative(g,9.97+i*2.832,0,-2.272),i+5,black,crimson)
  for(let i=0;i<4;i++)cart(b,relative(g,17.916,0,-1.126-i*1.041),red)
}

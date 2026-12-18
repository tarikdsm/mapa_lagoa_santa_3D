import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { oval } from './garden.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const honey=0xb97542,oak=0xb08351,dark=0x302521,linen=0xf3ecde,gray=0xbfbdb4
const edge=0x794427,night=0x0c1220,metal=0xaaa590,chair=0x836047

/** Buffet published by the shop on 25 September 2026. Width, height and
 * depth in metres, with three doors, four drawers and splayed feet. */
function buffet(b:Site,f:Frame){
  f.box(0,.488,-.007,1.757,.603,.339,dark,Mat.Veneer)
  for(const i of [-1,1])for(const j of [-1,1]){
    b.rod(f.at(i*.818,0,j*.129),f.at(i*.738,.184,j*.119),.023,honey,5,.047,Mat.Veneer,true)
  }
  for(const y of [.162,.807])f.box(0,y,0,1.80,.026,.39,honey,Mat.Veneer)
  for(let i=0;i<3;i++)f.box(.666-i*.444,.485,.177,.437,.593,.028,honey,Mat.Veneer)
  for(let i=0;i<4;i++){
    f.box(-.666,.262+i*.15,.178,.437,.14,.028,honey,Mat.Veneer)
    f.box(-.666,.319+i*.15,.193,.418,.012,.003,edge)
  }
  b.solid(f,0,0,1.8,.39)
  for(const i of [-1,1]){
    const s=-.617+i*.086
    f.upright(s,.821,.016,.14,.041,0x886345,10,.071,Mat.Bronze)
    for(let j=0;j<6;j++){
      const x=s+.061*Math.cos(j*4),z=.02+.056*Math.sin(j*4)
      oval(b,f.at(x,1.015+.021*(j%3),z),.057,.094,.049,0x517637,Mat.Leaves,7,4,.28,i+j)
    }
  }
}

/** 2.57 m display with a glass cabinet on the viewer's left, as in the
 * branch's June video. The illuminated shelves sit behind the glass. */
function panel(b:Site,f:Frame,c:number,casework:boolean){
  f.box(0,1.09,-.064,2.57,2.168,.128,c,Mat.Veneer)
  f.box(0,.065,.141,2.455,.119,.417,dark)
  const w=casework?2.119:2.57,x=(w-2.57)/2
  f.box(x,.344,.155,w,.442,.458,tint(c,.59),Mat.Veneer)
  f.box(x,.571,.159,w,.037,.465,c,Mat.Veneer)
  f.box(x+w*.257,.342,.396,w*.476,.384,.026,c,Mat.Veneer)
  for(let i=0;i<25;i++){
    f.box(x+w*(.031+i*.0189),.342,.415,.022,.383,.017,tint(c,.74))
  }
  for(const y of [.157,.354])f.box(x-w*.24,y,.167,w*.48,.029,.411,c,Mat.Veneer)
  f.box(x,1.312,.079,1.671,.947,.099,night)
  f.panel(x,1.312,.131,1.63,.901,0x1b2430,Mat.Display)
  if(casework){
    const p=(s:number,y:number)=>f.at(x+s,1.347+y,.138)
    for(const sign of [-1,1]){
      for(const dy of [0,.073]){
        b.rod(p(sign*.055,.098-dy),p(sign*.109,.036-dy),.004,metal,5)
        b.rod(p(sign*.109,.036-dy),p(0,-.06-dy),.004,metal,5)
        b.rod(p(0,.044-dy),p(sign*.055,.098-dy),.004,metal,5)
      }
    }
    letters(f,'MAVAULAR',x,1.112,.138,.655,.069,.003,0xbcc4ca,0,.133)
  }
  for(let i=-2;i<=2;i++){
    const g=relative(f,x+i*.175,.598,.253,-.097*i)
    g.box(0,0,0,.129,.009,.169,i===0?0xe3e8de:0xb4c2c7)
    g.box(0,.006,.014,.103,.004,.062,0x758b9a)
  }
  if(casework){
    for(const s of [.853,1.265])f.box(s,1.143,.152,.039,2.057,.43,c,Mat.Veneer)
    for(let i=0;i<5;i++){
      const y=.13+i*.411
      f.box(1.059,y,.179,.416,.026,.377,c,Mat.Veneer)
      f.box(1.059,y+.035,.052,.362,.023,.059,0xffae47,Mat.Neon)
      f.upright(1.059,y+.014,.209,.014,.061,metal,10,.061,Mat.Bronze)
      f.upright(1.059,y+.028,.209,.091,.009,metal)
      b.glass.rod(f.at(1.059,y+.121,.209),f.at(1.059,y+.246,.209),.029,0xe0ebf0,11,.064,Mat.Crystal)
    }
    b.glass.quad(f.at(1.253,.13,.372),f.at(.864,.13,.372),f.at(.864,2.147,.372),f.at(1.253,2.147,.372),0xb1c1cf,Mat.Crystal)
    f.box(1.059,2.155,.159,.443,.036,.432,c,Mat.Veneer)
    for(const t of [.063,.195,.326])f.box(.829,1.363,t,.009,1.517,.013,0xffbf65,Mat.Neon)
  }
  b.solid(f,0,.134,2.57,.523)
}

function dining(b:Site,f:Frame,c:number){
  for(const i of [-1,1])for(const j of [-1,1])f.box(i*.731,.373,j*.368,.083,.746,.064,c,Mat.Veneer)
  f.box(0,.755,0,1.753,.067,.97,c,Mat.Veneer)
  f.box(0,.794,0,1.74,.013,.961,linen,Mat.Marble)
  for(const i of [-1,1])for(const x of [-.611,0,.611]){
    const g=relative(f,x,0,i*.702,i===1?2:0)
    for(const s of [-1,1])for(const t of [-1,1])g.box(s*.17,.212,t*.177,.041,.426,.04,chair)
    g.box(0,.448,0,.481,.093,.48,linen,Mat.Canvas)
    g.box(0,.723,-.214,.466,.551,.083,linen,Mat.Canvas)
    for(const z of [-.265,-.164])for(const y of [.69,.859])g.box(0,y,z,.438,.006,.01,gray)
    g.box(0,.789,-.26,.006,.39,.016,gray)
  }
  b.solid(f,0,0,1.831,1.943)
}

export function mattress(b:Site,f:Frame,w:number,h:number,c:number){
  f.box(0,h/2,0,w,h,.262,c,Mat.Linen)
  for(const i of [-1,1]){
    f.box(i*w*.5,h*.5,.114,.017,h,.041,gray)
    f.box(0,h*.5+i*(h*.5-.023),.114,w,.024,.044,linen)
  }
  for(const x of [-.3,0,.3])for(const y of [.21,.397,.594,.772]){
    b.rod(f.at(w*x,h*y,.131),f.at(w*x,h*y,.139),.013,tint(c,.717),6,.009)
  }
  f.panel(.21*w,.67*h,.14,.39,.23,linen)
  f.panel(.21*w,.69*h,.142,.32,.079,0x3d4c72)
  f.panel(.21*w,.64*h,.142,.292,.019,0xa38b68)
  b.solid(f,0,0,w,.298)
}

function couch(b:Site,f:Frame,c:number){
  for(const i of [-1,1]){
    for(const j of [-1,1])f.box(i*1.097,.061,j*.397,.091,.122,.096,dark)
    f.box(i*1.146,.372,0,.238,.557,1.01,c,Mat.Canvas)
    f.box(i*1.141,.666,0,.241,.055,1.01,tint(c,1.05),Mat.Canvas)
  }
  f.box(0,.213,0,2.071,.224,.916,tint(c,.862),Mat.Canvas)
  f.box(0,.533,-.451,2.187,.862,.153,c,Mat.Canvas)
  for(const i of [-1,0,1]){
    f.box(i*.677,.395,.139,.661,.184,.738,c,Mat.Canvas)
    f.box(i*.677,.709,-.306,.666,.533,.204,c,Mat.Canvas)
    oval(b,f.at(i*.677,.957,-.304),.337,.123,.139,c,Mat.Canvas,10,6)
    f.box(i*.677,.39,.511,.652,.009,.01,tint(c,.735))
  }
  b.solid(f,0,0,2.54,1.015)
}

/** Three wall displays around a group of white chairs, following the store's
 * own footage. Distances between sets and the rest of the plan are inferred. */
export function showroom(b:Site,f:Frame){
  const partition=0x868985
  f.box(.922,1.411,-8.42,.144,2.848,5.816,partition,Mat.Plaster)
  b.solid(f,.922,-8.42,.144,5.816)
  f.box(.922,2.459,-5.507,.155,.461,.024,honey,Mat.Veneer)
  buffet(b,relative(f,3.876,0,-7.287))
  dining(b,relative(f,3.867,0,-9.027,2),honey)
  panel(b,relative(f,3.874,0,-12.171),honey,false)
  for(const [j,t] of [-9.784,-7.017].entries()){
    panel(b,relative(f,1.001,0,t,1),honey,j===0)
    panel(b,relative(f,-11.927,0,t,1),j===0?0xb68d56:0xe1d6bb,j===1)
  }
  panel(b,relative(f,7.505,0,-12.171),0xc4894f,true)
  panel(b,relative(f,10.394,0,-12.16),0x755138,false)
  couch(b,relative(f,8.838,0,-8.032,2),0xaea598)
  couch(b,relative(f,8.746,0,-5.623),0x72808b)
  f.box(8.816,.012,-9.683,3.143,.018,2.69,0xb5a188,Mat.Linen)
  for(const x of [-8.84,-5.694,4.091,8.669]){
    const c=x<0?oak:honey
    dining(b,relative(f,x,0,-2.626),c)
  }
  for(const [i,x] of [-9.005,-5.47,-2.171].entries()){
    buffet(b,relative(f,x,0,-11.761))
    if(i!==2)couch(b,relative(f,x,0,-7.619,i*.754-.287),i?0xaba69e:0x59665b)
  }
  for(let j=0;j<3;j++){
    for(const i of [-1,1]){
      const g=relative(f,i*11.588,0,-2.019-j*1.031,-i)
      mattress(b,g,.918,1.909,j%2?0x48535b:0xdfd5c3)
    }
  }
}

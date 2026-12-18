import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { hotelFrame, porcelain } from './hotel-lund.ts'
import { letters } from './letters.ts'
import { pharmacyShelf } from './pharmacy.ts'
import type { Site } from './site.ts'

const brand=0xce372c,red=0xb8241c,ruby=0xa32b2c,yellow=0xffb71e,orange=0xee641c
const bone=0xebeadc,metal=0xa09f96,black=0x241e27,white=0xf6f3ec,ivory=0xdad8ca

/** Paired bent arms form the mark from the shop sign. */
function logo(b:Site,g:Frame,r:number){
  // Upper orange and lower amber halves of the tilted cross. A second
  // ribbon rolls back over each short arm.
  for(const i of [-1,1]){
    const p=(x:number,y:number,k=0)=>g.at(x*r*i,y*r*i,.018+k)
    const root=p(.741,.154)
    const wing=[[.999,-.251],[.999,.271],[.965,.346],[.883,.383],[.311,.383],
      [.057,.397],[-.109,.448],[-.229,.578],[-.31,.786],[-.367,.862]]
    for(let j=0;j<=17;j++){
      const t=j/17
      wing.push([-.374+.277*t+.977*t*t,.849-1.32*t-.586*t*t+.771*t*t*t])
    }
    wing.push([.954,-.322],[.995,-.276],wing[0])
    for(let j=1;j<wing.length;j++){
      const [x,y]=wing[j-1],[a,d]=wing[j]
      b.triangle(root,p(x,y),p(a,d),i>0?0xf6791e:0xfa9e13,Mat.Neon)
    }
    const roll=[[.39,.419],[.39,.869],[.356,.95],[.264,.987],[-.242,.987],[-.324,.946],[-.312,.827],
      [-.243,.683],[-.104,.553],[.068,.471],[.279,.426],[.39,.419]]
    for(let j=1;j<roll.length;j++){
      const [x,y]=roll[j-1],[a,d]=roll[j]
      b.triangle(p(.101,.774,.004),p(x,y,.004),p(a,d,.004),i>0?orange:yellow,Mat.Neon)
    }
  }
}

function brandPanel(b:Site,g:Frame,len:number,h:number){
  const x=len*.402
  logo(b,relative(g,x,0,.011),h*.438)
  letters(g,'FarMelhor',-.095*len,.003,.037,len*.773,h*.639,.026,white,0,.002,0,Mat.Neon,.144)
  letters(g,'DROGARIAS',len*.183,h*.412,.032,len*.242,h*.133,.017,bone,0,.064)
}

function marquee(b:Site,g:Frame){
  g.box(-3.468,3.228,.742,24.32,.184,2.305,ivory,Mat.Cladding)
  g.box(-3.468,3.928,1.779,24.389,1.711,.223,brand,Mat.Aluminium)
  g.box(-3.468,4.781,1.784,24.438,.061,.24,white)
  g.box(-3.468,3.098,1.787,24.412,.069,.219,white)
  for(const [s,len] of [[-12.031,5.47],[-3.746,7.38],[5.006,5.55]]){
    brandPanel(b,relative(g,s,3.948,1.896),len,len===7.38?1.276:.984)
  }
  for(let j=0;j<10;j++){
    const s=7.986-2.567*j,light=j===2?2.491:s
    const a=g.at(s,4.776,1.801),d=g.at(s,5.059,2.744)
    b.rod(a,d,.032,metal,7)
    g.box(s,5.06,2.703,.429,.188,.237,metal)
    g.box(s,5.012,2.557,.37,.096,.052,white,Mat.Lamp)
    g.box(light,3.092,1.001,.347,.105,1.187,metal)
    for(const k of [-1,1])g.box(light+k*.071,3.038,1.003,.046,.06,1.139,white,Mat.Lamp)
  }
}

function portal(b:Site,f:Frame){
  porcelain(f,.071,.021,1.278,3.118)
  porcelain(f,-3.551,.021,.713,3.118)
  porcelain(f,-8.118,.021,2.237,3.118)
  for(const [s,z] of [[.071,1.278],[-3.551,.713],[-8.118,2.237]])b.wall(f,s,-.067,z,.26)
  for(const [s,w] of [[-1.874,2.655],[-5.457,3.126]]){
    porcelain(f,s,.031,w,1.014,2.175)
    f.box(s,2.224,.007,w,.201,.302,metal,Mat.Garage)
    for(const x of [-1,1])f.box(s+x*w*.499,1.123,-.109,.061,2.263,.15,metal)
  }
  f.box(-3.782,2.769,.129,8.414,.757,.159,red,Mat.Aluminium)
  brandPanel(b,relative(f,-3.862,2.738,.214),3.681,.65)
  f.box(-5.461,.474,.014,3.017,.932,.137,ruby)
  for(let j=0;j<22;j++)f.box(-4.003-.139*j,.595,.099,.028,.677,.066,0x784136)
  b.wall(f,-5.461,.019,3.146,.163)
  for(const s of [-3.572,.199]){
    f.box(s,1.205,.044,.359,.463,.019,yellow)
    b.rod(f.at(s,1.259,.056),f.at(s,1.259,.071),.157,red,20,.157,0,true)
    b.rod(f.at(s,1.259,.072),f.at(s,1.259,.081),.125,yellow,20,.125,0,true)
    letters(f,'E',s,1.259,.088,.106,.164,.009,black)
    f.panel(s,1.023,.059,.233,.017,ruby)
  }
  f.box(-1.755,.01,-.167,1.261,.021,.604,black)
  f.box(-1.746,.031,.074,2.59,.039,.203,metal)
  for(const [i,x] of [-2.987,-.755].entries()){
    const sign=relative(f,x,0,-.016,i?.117:-.037)
    sign.box(0,.688,0,.414,1.321,.068,white)
    sign.box(0,.032,0,.457,.064,.286,metal)
    sign.panel(0,1.098,.036,.404,.459,red)
    sign.panel(0,.489,.038,.391,.591,i?red:ivory)
    for(let k=0;k<4;k++)sign.panel(0,.577-.034*k,.043,.264,.016,i?white:ruby)
    sign.panel(0,.719,.044,.267,.083,yellow)
    b.solid(sign,0,0,.461,.291)
  }
}

function cashier(b:Site,f:Frame){
  f.box(0,.512,0,6.312,1.024,.611,white)
  f.box(0,.136,.016,6.327,.263,.616,red)
  f.box(0,1.022,0,6.434,.073,.694,ivory,Mat.Marble)
  f.box(0,.861,.319,6.277,.089,.071,ruby)
  logo(b,relative(f,0,.577,.327),.182)
  for(const x of [-2.114,.633,2.132]){
    f.box(x,1.189,.028,.099,.392,.071,black)
    f.box(x,1.387,.028,.521,.319,.086,black)
    f.box(x+.52,1.124,.191,.164,.129,.236,metal)
    f.panel(x+.52,1.13,.311,.136,.073,0x407584,Mat.Neon)
  }
  b.solid(f,0,0,6.433,.702)
}

function hall(b:Site,f:Frame){
  b.slab(f,-3.791,0,-4.59,10.83,9.258,1.747,0xd8d3c7,Mat.FloorTile)
  f.box(-3.772,3.193,-4.473,10.845,.184,9.287,bone,Mat.Cladding)
  for(const s of [-9.098,1.498]){
    f.box(s,1.113,-4.534,.206,4.347,9.236,white,Mat.Plaster)
    b.access.fence(f.at(s,0,0),f.at(s,0,-9.146),.11)
  }
  f.box(-3.784,1.265,-9.165,10.873,4.291,.167,white)
  b.wall(f,-3.784,-9.165,10.823,.17)
  const shelf=(g:Frame,k:number,l:number,n:number)=>pharmacyShelf(b,g,k,l,n,0x254a42,white,0x48736b,yellow)
  for(const [i,s] of [-8.572,.964].entries()){
    const g=relative(f,s,0,-4.658,i===0?1:-1)
    shelf(g,i+1,6.719,6)
    g.box(0,2.397,.024,6.849,.429,.36,red)
    letters(g,i===0?'CUIDADOS':'HIGIENE',0,2.402,.219,2.244,.257,.018,white)
  }
  for(const [i,s] of [-5.754,-3.175].entries())shelf(relative(f,s,0,-3.296,1),i+4,3.438,4)
  shelf(relative(f,-3.789,0,-8.568),6,8.206,6)
  f.box(-3.812,2.407,-8.414,8.182,.47,.309,red)
  letters(f,'FARMÁCIA',-3.762,2.397,-8.253,2.701,.317,.026,white)
  cashier(b,relative(f,-3.489,0,-6.774))
  const ice=relative(f,-5.532,0,-.649)
  ice.box(0,.512,0,1.928,1.023,.751,ruby)
  ice.box(0,1.009,0,1.941,.092,.766,white)
  ice.box(0,1.061,0,1.857,.035,.627,0x608084,Mat.MirrorGlass)
  b.solid(ice,0,0,1.954,.819)
  for(const x of [-7.407,-4.273,-1.144])for(let j=0;j<5;j++){
    const t=-.925-j*1.842
    f.box(x,3.047,t,1.332,.069,.418,metal)
    f.box(x,2.986,t,1.291,.06,.348,white,Mat.Lamp)
  }
}

function office(b:Site,f:Frame){
  f.box(-12.317,1.436,-2.659,6.206,5.876,5.166,0xbdb9ad,Mat.Plaster)
  f.box(-12.317,4.231,-2.454,6.381,.129,5.312,0x898681,Mat.Metal)
  f.box(-12.061,4.452,-.001,6.858,.57,.263,0x52555a,Mat.Plaster)
  porcelain(f,-12.291,.036,6.253,3.114)
  b.solid(f,-12.311,-2.677,6.251,5.523)
  for(let i=0;i<4;i++){
    const x=-10.717-i*.934
    f.box(x,1.451,.056,.889,1.836,.038,metal)
    f.panel(x,1.444,.079,.812,1.736,0x837465,Mat.Garage)
    for(let j=0;j<3;j++)f.box(x-.244+j*.242,1.437,.109,.023,1.621,.036,ivory)
  }
  f.box(-12.144,2.797,.103,3.819,.447,.076,yellow)
  f.box(-10.536,2.797,.143,.602,.447,.017,red)
  letters(f,'P. Boca do Rancho',-12.427,2.776,.156,2.874,.235,.009,ruby,0,.034)
  f.box(-12.212,-.709,-.029,6.412,1.41,.371,ruby)
  f.box(-12.115,4.038,-5.178,6.57,.783,.196,metal)
}

export function farmelhor(b:Site){
  const f=hotelFrame(b)
  marquee(b,f)
  portal(b,f)
  hall(b,f)
  office(b,f)
}

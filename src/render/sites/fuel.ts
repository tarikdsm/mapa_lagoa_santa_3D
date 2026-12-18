import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const milk=0xf4f2e7,black=0x191d20,dark=0x323940,grey=0x708084,aluminium=0xb9c5c7
const red=0xc82f16,yellow=0xf5ba21

type Finish={caseColor:number,band:number,plate:number,ink:number}

/** Hoses lie outside the housing. The parked nozzles point into their sockets. */
function hose(f:Frame,s:number,side:number,color:number){
  const start=s+side*.12
  const path=[
    [start,1.926,.048],[start+side*.062,1.807,.084],[s+side*.297,1.255,.196],
    [s+side*.306,.636,.254],[s+side*.262,.382,.295],[s+side*.175,.286,.317],
    [s+side*.065,.253,.323],[s-side*.03,.285,.354],[s-side*.082,.401,.38],
    [s-side*.079,.541,.391],[s,.762,.395],[s,.882,.386]
  ]
  for(let j=1;j<path.length;j++){
    const [x,y,z]=path[j-1],[u,v,w]=path[j]
    f.b.rod(f.at(x,y,z),f.at(u,v,w),.018,black,6)
  }
  f.box(s,1.016,.265,.103,.354,.062,black)
  f.b.rod(f.at(s,.833,.39),f.at(s,.898,.383),.024,aluminium,7)
  f.b.rod(f.at(s,.873,.385),f.at(s,1.05,.38),.028,black,7)
  f.b.rod(f.at(s,1.032,.38),f.at(s,1.11,.285),.046,color,7,.036,0,true)
  f.box(s,1.098,.332,.065,.079,.12,color)
  f.box(s,.982,.317,.017,.148,.018,color)
  f.box(s,.918,.349,.022,.019,.074,color)
  f.box(s,1.266,.246,.116,.064,.015,color)
}

function display(f:Frame,finish:Finish){
  f.box(0,1.426,.241,.565,.734,.08,dark)
  f.box(0,1.544,.285,.496,.362,.016,aluminium,Mat.Aluminium)
  for(let i=0;i<3;i++){
    const y=1.657-i*.11
    f.box(-.059,y,.298,.326,.092,.012,0x354244)
    f.panel(-.061,y,.306,.279,.069,0x9bb5a7,Mat.Neon)
    for(let k=0;k<4;k++){
      const a=.018-k*.049
      f.panel(a,y,.308,.032,.054,0x334349)
      f.panel(a,y,.31,.019,.041,0xa7c2b6)
    }
    f.panel(.15,y,.298,.088,.042,0x546465)
  }
  f.box(-.079,1.234,.292,.191,.197,.022,grey)
  for(let a=0;a<3;a++)for(let j=0;j<4;j++){
    f.panel(-.137+a*.057,1.297-j*.043,.305,.038,.025,j===3?[red,yellow,0x3fd596][a]:milk)
  }
  f.box(.144,1.231,.292,.172,.092,.017,black)
  f.panel(.144,1.242,.302,.113,.012,grey)
  f.panel(0,.547,.246,.821,.114,finish.band)
  f.panel(0,.268,.246,.861,.027,finish.band)
  f.box(0,1.856,.191,1.211,.051,.141,0xdff9ee,Mat.Neon)
  f.panel(0,2.087,.277,.799,.026,finish.ink)
  for(const side of [-1,1]){
    hose(f,side*.392,side,side<0?finish.band:yellow)
    hose(f,side*.566,side,side>0?0x259357:red)
  }
}

/** This frame runs transversally to the forecourt, along the wide side of the
 * dispenser, with zero at the plinth. No actual price or reading is implied. */
export function dispenser(f:Frame,finish:Finish){
  f.box(0,.072,0,1.484,.144,.532,black)
  f.box(0,.482,0,1.402,.722,.476,finish.caseColor,Mat.Aluminium)
  f.box(0,1.34,0,1.345,.99,.468,aluminium,Mat.Aluminium)
  f.box(0,.878,0,1.429,.067,.489,dark)
  for(const side of [-1,1])f.box(side*.709,1.398,0,.08,1.085,.521,finish.plate)
  f.box(0,2.039,0,1.701,.319,.548,finish.plate)
  f.box(0,2.202,0,1.725,.043,.57,grey,Mat.Aluminium)
  f.box(0,1.903,0,1.705,.042,.551,finish.band)
  display(f,finish);display(relative(f,0,0,0,2),finish)
}

export function extinguisher(f:Frame,s:number,t:number){
  f.upright(s,.016,t,.107,.129,dark,10,.094)
  f.upright(s,.092,t,.522,.091,red,12)
  f.upright(s,.612,t,.045,.09,red,12,.048)
  f.upright(s,.339,t,.158,.093,milk,12)
  f.upright(s,.369,t,.073,.094,red,12)
  f.upright(s,.647,t,.064,.039,dark,8)
  f.box(s+.046,.717,t,.157,.021,.045,dark)
  f.b.rod(f.at(s-.009,.681,t),f.at(s-.127,.639,t),.015,black)
  f.b.rod(f.at(s-.127,.639,t),f.at(s-.115,.307,t),.013,black)
  f.b.rod(f.at(s-.115,.327,t),f.at(s-.112,.205,t),.022,dark,7,.033)
}

export function bollard(b:Site,f:Frame,s:number,t:number,y:number,color:number,h=.882){
  f.upright(s,y,t,.054,.155,grey,9)
  f.upright(s,y+.037,t,h,.071,color,9)
  f.upright(s,y+h+.036,t,.029,.071,color,9,.046)
  for(const offset of [.166,.281])f.upright(s,y+h-offset,t,.06,.074,milk,9)
  b.post(f.at(s,0,t),.079)
}

export function bayNumber(f:Frame,n:number,plate:number){
  f.box(0,2.662,0,.402,.401,.039,plate)
  letters(f,String(n),0,2.665,.023,.168,.254,.009,milk)
}

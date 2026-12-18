import { sanctuaryPoint } from '../render/sites/dome.ts'
import { parishPoint } from '../render/sites/sebastiao.ts'
import { socorroPoint } from '../render/sites/socorro.ts'
import { gatePoint } from '../render/sites/socorro-yard.ts'
import { chapelPoint } from '../render/sites/rosario.ts'
import { gardenPoint } from '../render/sites/necropolis.ts'
import { archaeologyPoint } from '../render/sites/caale.ts'
import { jetPoint } from '../render/sites/ppsma.ts'
import { marketPoint } from '../render/sites/mercadao.ts'
import { trail, type Locator, type Station } from './walk.ts'
import { fairPlan } from '../world/fair.ts'
import type { World } from '../world/data.ts'
import { rad } from '../world/geo.ts'

export const metric:Locator=(x,north)=>[x,0,-north]

function feira(w:World){
  const {point}=fairPlan(w),p:Station[]=[]
  // True road bearing, plus a few slow turns to look at the tables.
  const look=new Map([
    [5,[0,-1]],[12.5,[2,-3]],[17.5,[41,-11]],[25,[0,-5]],[35,[-3,-2]],
    [45,[-52,-11]],[52.5,[-28,-6]],[60,[0,-2]],[70,[0,-4]],[80,[26,-7]],
    [90,[-21,-6]],[102.5,[-4,-2]],[107.5,[42,-10]],[115,[10,-4]],[125,[0,-1]],
    [130,[12,-3]],[135,[-51,-10]],[145,[-13,-7]],[150,[0,-3]],[157.5,[6,-4]],
    [165,[58,-13]],[172.5,[3,-5]],[177.5,[-49,-15]],[185,[-5,-4]],
    [197.5,[25,-6]],[210,[3,-1]],[222.5,[-37,-11]],[230,[3,-4]],[237.5,[23,-2]]
  ])
  for(let d=5;d<=237.5;d+=2.5){
    const {x,z,dx,dz}=point(d)
    const aim=look.get(d)
    if(aim)p.push([x,-z,Math.atan2(dx,-dz)/rad+aim[0],aim[1]])
    else p.push([x,-z])
  }
  return trail('feira','Feira Lagoa Artesanta',metric,p,{pace:1.73,radius:.86})
}

/** Local walk coordinates are tied to the same frames as the architecture.
 * Gaze stations mark the facade, transition inside and individual exhibits. */
export function visits(w:World){
  return [
    trail('rosario','Capela do Rosário',chapelPoint,[
      [-9.83,20.022,154,9],[-8.94,18.484],[-5.12,10.628,154,12],
      [-2.892,6,154.7,14],[-1.188,3.193,158.9,6],[-.2,1.575,174,1],
      [0,.72,180,0],[0,-2.87,180,5.8],[0,-6.734,180,11],[0,-9.811,180,1.75],
      [0,-12.412,180,15.67]
    ],{pace:1.28,radius:.361}),
    trail('matriz','Matriz · cúpula e altar',sanctuaryPoint,[
      [0,37,181,13.9],[0,28,180,16.5],[0,21,180,11.1],[0,17,180,2.2],
      [0,13,180,.16],[0,10,180,8],[0,6,185,24],[0,1.43,184,72],
      [0,-.64,180,81.9],[0,-3.25,174,38],[0,-5.99,179,9.5],[0,-7.913,180,13]
    ],{pace:1.29}),
    trail('sebastiao','São Sebastião · Várzea',parishPoint,[
      [-15.15,11.58,130.8,16.3],[-9.78,10.778,139.7,19.7],[-5.231,8.754,151.9,17],
      [-1.167,5.47,165.4,6.3],[0,3.162,180,-8.1],[0,1.136,180,-4],[0,-1.88,180,9],
      [0,-6.71,174.2,19.8],[0,-10.8,183,9.4],[0,-13.386,180,12.1],[0,-14.158],
      [-1.577,-14.158,163.2,12.3],[-3.859,-14.158,122,10],[-5.633,-14.158,71.1,7.1],
      [-5.711,-11.319,25,3.6],[-5.719,-8.069,-21,12.7],[-5.719,-6.694,-44.9,19.3],[-5.719,-5.066,-86.3,25]
    ],{pace:1.336,radius:.262}),
    trail('socorro','Capela do Perpétuo Socorro',socorroPoint,[
      [6.858,12.589,205,20.7],[2.197,15.413,188,17.6],[...gatePoint(0,2.94),194,12.01],
      [...gatePoint(0,1.45),217,5.3],[...gatePoint(0,-1.245),219,7.5],[...gatePoint(0,-3.641),168,18],
      [-4.251,9.513,155.4,22.3],[-.282,4.54,173,10.4],[0,2.3,180,-5.6],[0,-1.513,180,5.72],
      [0,-4.65,180,11.2],[0,-7.03,177,23],[0,-9.834,180,11.8],[0,-10.601,184,9.5],
      [-2.194,-10.601,152.81,9.51],[-4.58,-10.496,114,8.9],[-5.33,-10.41,89,6]
    ],{pace:1.276,radius:.326}),
    trail('lund','Praça Dr. Lund',metric,[
      [-274,1559,-11,4],[-279.355,1575.483,10,9],[-275.51,1591.18,28,2],
      [-269.28,1598.9,33,-6],[-269.15,1611,45,10],[-269,1624,38,11.5]
    ],{pace:1.69}),
    trail('tumulo','Jardim de Peter Lund',gardenPoint,[
      [0,5.45,180,6],[0,.15,180,4],[0,-6.6,180,-1.8],[0,-13.931,180,-3.8],[0,-16,175,-6],
      [2.35,-16,218,-9],[2.35,-18.48,276,-8],[2.35,-21.36,277,-3],[-2.32,-21.36,244,-8],
      [-2.32,-24.3,301,-11],[-5.61,-24.3,351,-3],[-6.83,-24.3,14,-5.81]
    ],{pace:1.26,radius:.31}),
    trail('caale','CAALE · acervo',archaeologyPoint,[
      [-.227,9.71,203,3.5],[-.227,4.61,202,3.6],[-.227,1.858,184,.1],[-.227,.36,180,-3.36],
      [-.198,-3.811,186,-13],[-.17,-5.45,251,-24.5],[-.15,-6.963,235,-18],
      [-2.261,-7.293,229,-13],[-2.514,-7.872,266,-5.74],[-4.447,-7.795,222,-10],
      [-5.517,-7.3,176,-9.53],[-6.055,-7.18,182,-8.64],[-6.116,-4.216,210,-19.44]
    ],{pace:.985,radius:.24}),
    feira(w),
    trail('mercadao','Mercadão · bancas e arte',marketPoint,[
      [0,18,180,6.73],[0,8,180,12.5],[0,3.21,180,6.4],[0,-2,180,2.1],[0,-9.64,164,-3],
      [0,-19.39,211.4,-4],[0,-27.29,185,3],[0,-31.22,176,9],[0,-37.93,198,2.6],
      [0,-43.097,161,1.7],[0,-52.236,166,-5.64],[0,-62.27,192,-1]
    ],{pace:1.65}),
    trail('ppsma','Boeing 737 · embarque',jetPoint,[
      [4.48,-10,21,10.4],[4.48,-7.533,.91,15.3],[4.48,-4.776,0,12.1],
      [4.48,-2.233,0,1.23],[4.48,0,51,-8.341],[5.713,0,90,-12.4],
      [9.841,0,90,-5.441],[12.924,0,67,-13.6],[15.891,0,90,-3.54],
      [18.881,0,131,-12.7],[20.346,0,181,-10.344],[21.892,0,270,-6.211]
    ],{pace:1.17,radius:.307})
  ]
}

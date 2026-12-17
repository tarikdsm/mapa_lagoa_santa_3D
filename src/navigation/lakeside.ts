import { iateWalk } from '../render/sites/iate.ts'
import { towerPoint } from '../render/sites/uaiffel.ts'
import { hortoPoint } from '../render/sites/horto.ts'
import { felipePoint } from '../render/sites/felipe.ts'
import { picnicPoint } from '../render/sites/picnic.ts'
import { exercisePoint } from '../render/sites/recanto.ts'
import { spaPoint } from '../render/sites/esuites.ts'
import { primePoint } from '../render/sites/lagoon.ts'
import { transPoint } from '../render/sites/atlantica.ts'
import { metric } from './visits.ts'
import { trail, type Station } from './walk.ts'

function picnic(s:number,t:number,play=false,angle?:number,pitch?:number):Station{
  const [x,,z]=picnicPoint(s,t,play)
  return [x,-z,angle,pitch]
}

export function waterside(){
  const port:Station[]=iateWalk.slice(0,-1).map(([x,,z],j)=>
    [x,-z,[281,276,266,253,237,254,274,285][j],[6,1,0,-2,-3,-6,-4,-5][j]])
  return [
    trail('iate','Iate Clube · até o píer',metric,[
      [335.41,-142.21,281,2],...port,
      [252.4,-127.923,312,-3.7],[222.4,-119.263,278,-6.5],[201.4,-113.197,215,-1.1],
      [194.04,-111.073,107,1.35]
    ],{pace:1.816}),
    trail('felipe','Felipe Rodrigues · até o píer',felipePoint,[
      [-1.481,-31,-8,2],[-7.665,13.477,-3,-.8],[-7.011,23.12,79,-2],
      [0,29.31,180,-2.6],[5.66,34.29,202,-4.9],[5.359,44.08,302,-3.5],
      [0,46.774,-10,-6],[-.374,58.35,3,-3],[1.442,81.937,28,-3.75],[2.32,93.37,91,-2]
    ],{pace:1.946}),
    trail('girassol','Parque Girassol',hortoPoint,[
      [0,10.68,180,3],[0,2.1,180,9],[0,-2.79,180,-1],[0,-10.52,211,-6],
      [0,-17.9,255,-7],[-8.78,-16.61,280,-4],[-12.375,-18.455,226,-4],
      [-14.728,-20.9,183,-7],[-14.728,-24.544,231,-4],[-18.58,-26.925,196,-3],
      [-16.52,-30.155,109,2],[-9.898,-30.155,-26,-7]
    ],{radius:.28,pace:1.53}),
    trail('uaiffel','UAIffel · até o terraço',towerPoint,[
      [-27,0,90,18],[-14,0,90,33],[-5,0,90,35],[0,0,90,24],[5,0,92,16],[10,0,132,-4],
      [10,-11,212,1],[4.924,-11,191,9],[4.924,-16,180,16],[4.924,-19.86,113,2],
      [9.04,-19.86,64,0],[15.12,-19.86,14,-3.4],[23.507,-19.86,-49,14.3]
    ],{pace:1.421,radius:.372}),
    trail('piquenique','Piquenique · passarela',metric,[
      picnic(-6.739,3.554,false,29,4),picnic(-5.372,-2.774,false,28,-6),
      picnic(-2.671,-2.491),picnic(-1.604,0,false,29,1),picnic(1.615,0,false,59,3),picnic(2.654,-2.767),
      [-1194.279,363.215,41,-6],[-1187.235,372.48,88,-6],[-1182.954,378.511,49,-3],
      [-1183.999,390.128,26,-3],[-1180.37,398.691,41,2],[-1178.659,398.232],
      picnic(3.616,5.893,true,14,8),picnic(3.616,0,true,51,-1),
      picnic(0,0,true,108,-11),picnic(0,4.66,true,174,-18)
    ],{radius:.269,pace:1.493}),
    trail('academia','Olhos d’Água · academia',exercisePoint,[
      [-8.325,-.55,77,0],[-1.01,0,86,-6],[1.746,.443,52,-7],[1.885,3.16,11,-3],
      [2.113,5.776,39,-3],[4.361,6.268,21,-4],[4.953,8.18,-12,-2],[3.67,12.622,-8,-5],
      [3.22,15.63,1,-9]
    ],{site:'olhos',pace:1.296,radius:.24}),
    trail('esuites','eSuites · da rua à piscina',spaPoint,[
      [0,-60,0,9.12],[0,-48,0,13.8],[0,-38,0,1],[0,-34,-11,6.4],
      [0,-29,7,6.31],[0,-23.84,0,-11],[0,-21.91,0,-18],[0,-15,0,-11],
      [0,-10.81,-5,-4],[-3.55,-8.786,2,-4],[-3.596,-5.054,22,-7.1],[-3.538,2.11,41,-10.5],
      [-4.4,3.146,33,-9],[-3.621,5.762,12,-6],[-3.531,8.56,41,-4],[-.238,8.965,53,-7],
      [2.52,9.267,37,-6],[2.626,13.586,-11,-4.24]
    ],{pace:1.573,radius:.278}),
    trail('lagoon','Lagoon Prime · cobertura',primePoint,[
      [1.719,-14.191,67,-4],[6.842,-13.192,96,-4],[7.892,-14.8,145,-5],
      [7.883,-19.397,152,-7],[8.05,-20.687,122,-6.32],[8.096,-21.872,97,-5.43],
      [13.949,-21.871,51,-4.71],[14.123,-18.74,39.24,-9.6],[14.197,-9.468,89,-8.41],
      [17.756,-8.535,179.44,-8.82]
    ],{level:'lagoon',radius:.276}),
    trail('atlantica','Transamerica · cascata',transPoint,[
      [1.107,-7.79,178,-6],[-2.048,-8.2,153,-5],[-2.178,-12.8,105,-7],
      [-2.178,-16.545,69,-4],[-2.347,-20.039,134,-6],[-5.85,-20.082,157,-6],
      [-8.271,-20.118,144,-6.5]
    ],{level:'atlantica',pace:1.134,radius:.322})
  ]
}

import type { Frame } from '../batch.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const iron=0x364147,ivory=0xefece1

/** Simplified text of the 46 × 90 cm wayfinding panels, with the raised
 * yellow strip to the viewer's left as specified by the city. */
export function marker(b:Site,f:Frame,label:string,sub:string,title='AREIÃO'){
  f.box(0,.395,0,.46,1.01,.071,iron)
  f.box(.14,.365,.004,.18,.73,.092,0xeeb729)
  f.box(-.09,.882,.036,.244,.009,.013,ivory)
  letters(f,title,.139,.366,.055,.546,.079,.011,iron,0,.04,-Math.PI/2)
  letters(f,label,-.089,.756,.039,.233,.051,.008,ivory,0,.06)
  letters(f,sub,-.089,.664,.039,.232,.033,.006,ivory,0,.045)
  for(const [i,h] of [.031,.048,.066,.05,.031].entries())f.box(-.05-i*.021,.123+h/2,.039,.016,h,.009,ivory)
  f.box(-.091,.101,.04,.144,.011,.012,ivory)
  b.wall(f,0,0,.46,.087)
}

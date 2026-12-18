import { Frame, type V } from '../batch.ts'
import { bowl } from './ninho-bowl.ts'
import { street } from './ninho-street.ts'
import { relative } from './details.ts'
import { rise, terraces } from './ninho-stands.ts'
import { entrance } from './ninho-entry.ts'
import { yard } from './ninho-yard.ts'
import type { Site } from './site.ts'

const x=534.065,z=-2097.006,dx=.7815759772185669,dz=-.6238100607034501
export const plazaHeight=32.38
export function skatePoint(s:number,t:number):V{
  return [x+s*dx+t*dz,plazaHeight,z+s*dz-t*dx]
}

export function ninho(b:Site){
  const f=new Frame(b,x,plazaHeight,z,dx,dz)
  bowl(b,f)
  street(b,relative(f,0,rise,0))
  terraces(b,f)
  entrance(b,f)
  yard(b,f)
}

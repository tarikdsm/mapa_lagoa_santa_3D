import { Frame, type V } from '../batch.ts'
import { concourseRoof } from './terminal-roof.ts'
import { kiosks, benches } from './terminal-shops.ts'
import { forecourt } from './terminal-yard.ts'
import { relative } from './details.ts'
import { lapinha } from './bus.ts'
import type { Site } from './site.ts'

const dx=Math.sqrt(1-.146**2),dz=-.146
export const platformHeight=42.283
export function stationPoint(s:number,t:number):V{
  return [-1047.43+s*dx+t*dz,platformHeight,-1480.57+s*dz-t*dx]
}

export function terminal(b:Site){
  const f=new Frame(b,...stationPoint(0,0),dx,dz)
  forecourt(b,f)
  concourseRoof(b,f)
  kiosks(b,f)
  benches(b,f)
  lapinha(b,relative(f,11.676,-.2,-9.493,2))
}

import type { World } from '../world/data.ts'
import type { Batch } from './batch.ts'
import { botelho } from './botelho.ts'
import { temples } from './heritage.ts'

export function landmarks(b:Batch,w:World){
  botelho(b,w)
  temples(b,w)
}

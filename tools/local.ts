import { readFile } from 'node:fs/promises'
import { loadWorld } from '../src/world/data.ts'

export function localWorld() {
  return loadWorld(async path=>{
    const b=await readFile('public/'+path)
    return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer
  })
}

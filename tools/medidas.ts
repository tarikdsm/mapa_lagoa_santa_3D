import { mkdirSync, writeFileSync } from 'node:fs'
import { localWorld } from './local.ts'
import { cityViews } from './views.ts'
import { walkTracks } from './tracks.ts'
import { measureBuilding } from '../src/world/metrics.ts'

const world=await localWorld()
const lines=['identificador,comprimento_m,largura_m,perimetro_externo_m,azimute_longo_graus,telhado_m2,volume_modelo_m3,altura_media_m']
for(const b of world.buildings){
  const a=measureBuilding(world.terrain,b)
  const bearing=world.coords.trueBearing(b.x,b.z,a.bearing)%180
  const row=[a.length,a.width,a.perimeter,bearing,a.cover,a.cubic,a.meanHeight]
  if(!row.every(Number.isFinite)||a.cubic<=0||!/^[a-zA-Z0-9][a-zA-Z0-9_:-]*$/.test(b.uid))throw Error(b.uid)
  lines.push([b.uid,...row.map(v=>v.toFixed(3))].join(','))
}
mkdirSync('output/GIS',{recursive:true})
writeFileSync('output/GIS/volumes.csv',lines.join('\n')+'\n')
writeFileSync('output/GIS/vistas.json',JSON.stringify(cityViews(world),null,2)+'\n')
const tracks=walkTracks(world)
writeFileSync('output/GIS/caminhadas.json',JSON.stringify({
  epsg:world.meta.epsg,origin:world.meta.origin,axes:['east','up','south'],units:'m',tracks
})+'\n')
console.log(tracks.length,'caminhadas e',tracks.reduce((n,t)=>n+t.info.frames,0),'poses')
console.log(world.buildings.length,'volumes integrados')

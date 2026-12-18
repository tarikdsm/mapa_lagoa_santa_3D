import { mkdirSync, writeFileSync } from 'node:fs'
import { localWorld } from './local.ts'
import { cityViews } from './views.ts'
import { walkTracks } from './tracks.ts'
import { measureBuilding } from '../src/world/metrics.ts'
import { frontage, facadeView, activities } from '../src/world/frontage.ts'
import { Survey } from '../src/world/survey.ts'
import { site } from '../src/navigation/links.ts'
import { postInfo } from '../src/world/lighting.ts'
import { StreetKit } from '../src/render/streets.ts'

const world=await localWorld()
const lines=['identificador,comprimento_m,largura_m,perimetro_externo_m,azimute_longo_graus,telhado_m2,volume_modelo_m3,altura_media_m,fundacao_m,topo_ref_m,solo_alto_m']
for(const b of world.buildings){
  const a=measureBuilding(world.terrain,b)
  const bearing=world.coords.trueBearing(b.x,b.z,a.bearing)%180
  const y=world.meta.origin[2]
  const row=[a.length,a.width,a.perimeter,bearing,a.cover,a.cubic,a.meanHeight,b.base+y,b.top+y,b.highGround!+y]
  if(!row.every(Number.isFinite)||a.cubic<=0||!/^[a-zA-Z0-9][a-zA-Z0-9_:-]*$/.test(b.uid))throw Error(b.uid)
  lines.push([b.uid,...row.map(v=>v.toFixed(3))].join(','))
}
mkdirSync('output/GIS',{recursive:true})
writeFileSync('output/GIS/volumes.csv',lines.join('\n')+'\n')
const survey=new Survey(world),fronts=[],streets=new StreetKit(world)
const posts=survey.lighting.fixtures.map(p=>postInfo(world,p))
writeFileSync('output/GIS/postes.json',JSON.stringify(posts)+'\n')
console.log(posts.length,'postes do cenário, incluindo',posts.filter(p=>p.records).length,'ajustados pelo cadastro de iluminação')
for(const b of world.buildings){
  const f=frontage(world,b)
  if(!f)continue
  const v=facadeView(survey,b,1.6,streets.poles)
  const i=f.edge*2,j=(i+2)%b.xy.length
  fronts.push({id:b.uid,a:[b.xy[i],b.xy[i+1]],b:[b.xy[j],b.xy[j+1]],
    road:f.road,street:f.street?.name??'',width:f.width,depth:f.depth,bearing:f.bearing,
    use:f.activity?activities[f.activity]:'',
    view:v&&{...v,y:survey.floor(v.x,v.z)+1.72,bearing:world.coords.trueBearing(v.x,v.z,v.yaw)},
    link:v?site+'?fachada='+encodeURIComponent(b.uid):''})
}
writeFileSync('output/GIS/frentes.json',JSON.stringify(fronts)+'\n')
console.log(fronts.length,'faces estimadas e',fronts.filter(f=>f.view).length,'vistas de rua')
writeFileSync('output/GIS/vistas.json',JSON.stringify(cityViews(world),null,2)+'\n')
const tracks=walkTracks(world)
writeFileSync('output/GIS/caminhadas.json',JSON.stringify({
  epsg:world.meta.epsg,origin:world.meta.origin,axes:['east','up','south'],units:'m',tracks
})+'\n')
console.log(tracks.length,'caminhadas e',tracks.reduce((n,t)=>n+t.info.frames,0),'poses')
console.log(world.buildings.length,'volumes integrados')

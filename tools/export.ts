/** Bake the same surfaces as the navigator as one layered glTF 2.0 file.
 * Optional --compacto drops street dressing and kerbs, preserving base geometry.
 * Optional --setores additionally writes sector and landmark GLBs for streaming. */
import { mkdirSync,writeFileSync } from 'node:fs'
import { localWorld } from './local.ts'
import { makeImages } from './glb-textures.ts'
import { GLB, LAKE, TREE } from './glb.ts'
import { type World } from '../src/world/data.ts'
import { type XZ } from '../src/world/geo.ts'
import { Batch, type V } from '../src/render/batch.ts'
import { sectors, type Sector } from '../src/render/city.ts'
import { house,dress } from '../src/render/houses.ts'
import { leisure,pavement,terrain,water } from '../src/render/surface.ts'
import { place, StreetKit } from '../src/render/streets.ts'
import { streetPole } from '../src/render/furniture.ts'
import { streetLighting } from '../src/world/lighting.ts'
import { landmarks } from '../src/render/landmarks.ts'
import { sites } from '../src/render/sites/index.ts'
import { guide } from '../src/navigation/guide.ts'
import { cityViews } from './views.ts'
import { walkTracks } from './tracks.ts'

const compact=process.argv.includes('--compacto')
const split=process.argv.includes('--setores')
const dir='output/GLB'
mkdirSync(dir,{recursive:true})
if(split)mkdirSync(dir+'/setores',{recursive:true})

function crown(b:Batch,w:World,i:number){
  const {x,z,height:h,seed}=w.tree(i)
  const y=Math.max(w.terrain.y(x,z),i<0?sites(w).access.height(x,z):-Infinity)+h*.48-.055
  const species=seed%3
  const height=h*(species===1?1.034:1.255),width=height*(.75+seed%383/1070)
  const color=seed%2?0xeee8df:0xffffff
  // Crossed billboard pairs and the third, overhead plate keep the canopy legible
  // in both a street view and an overhead editor, without a camera-facing shader.
  for(const col of [0,1,3]){
    const a=seed*.226+col*Math.PI*.5,dx=Math.cos(a),dz=Math.sin(a)
    const pt=(s:number,t:number):V=>col===3?
      [x+s*dx*width+t*dz*width,y+h*.207,z+s*dz*width-t*dx*width]:
      [x+dx*s*width,y+t*height,z+dz*s*width]
    b.quad(pt(-.5,-.5),pt(.5,-.5),pt(.5,.5),pt(-.5,.5),color,TREE,.989/4,.989/3,(col+.0055)/4,(2-species+.0055)/3)
  }
}

const keyAreas=[[-1938,1021,164],[-261,-1615,136],[-485,-1452,84],[140,-1576,132],[-1087,49,85]]
function nearLandmark(p:XZ) {
  return keyAreas.some(([x,z,r])=>Math.hypot(p.x-x,p.z-z)<r)
}
const [w,images]=await Promise.all([localWorld(),makeImages()])
const cameras=cityViews(w)
const tracks=walkTracks(w)
for(const {x,z} of sites(w).models)if(!nearLandmark({x,z}))keyAreas.push([x,z,98])
const kit=compact?undefined:new StreetKit(w)
const posts=kit?streetLighting(w).fixtures:[]
const doc=new GLB(images,w)
const items=[]
const suffix=compact?'-compacto':''

function exportSector(t:Sector,n:number){
  const id='LS-'+String(n+1).padStart(3,'0')
  const {x,z,width,depth,buildings,paving,canopy,zones}=t
  const label=' · '+id
  const extras={id,x,z,width,depth,buildings:buildings.length}
  const local=split?new GLB(images,w):undefined
  const add=(layer:string,b:Batch,mat?:number)=>{
    doc.add(layer,layer+label,b,mat,extras)
    local?.add(layer,layer+label,b,mat,extras)
  }
  let b=new Batch()
  terrain(b,w,x,z,x+width,z+depth,w.meta.step)
  add('Terreno',b)
  b=new Batch()
  for(const chunk of paving)if(chunk.kind!==6)pavement(b,w,chunk)
  for(const shape of zones)leisure(b,w,shape)
  add('Pavimento',b)
  if(!compact){
    b=new Batch()
    for(const chunk of paving)if(chunk.kind===6)pavement(b,w,chunk)
    add('Guias',b)
  }
  b=new Batch()
  for(const building of buildings)house(b,building)
  add('Edificações',b)
  b=new Batch()
  for(const i of canopy)crown(b,w,i)
  add('Vegetação',b,TREE)
  if(kit){
    b=new Batch()
    for(const building of buildings)if(building.front?.activity||nearLandmark(building)){
      dress(b,w,building,false);dress(b,w,building,true)
    }
    add('Fachadas próximas',b)
    b=new Batch()
    const groups=[{name:'Postes ajustados',batch:new Batch(),count:0},{name:'Postes estimados',batch:new Batch(),count:0}]
    for(const p of kit.items.near(x+width/2,z+depth/2,Math.max(width,depth)/2)){
      if(p.x<x||p.x>=x+width||p.z<z||p.z>=z+depth)continue
      if(p.car){
        doc.parked(p.car,id)
        local?.parked(p.car,id)
      }else if(p.post){
        const g=groups[p.post.records?0:1]
        g.count++
        streetPole(place(g.batch,w,p.post),p.post,!nearLandmark(p))
      }else if(nearLandmark(p))p.draw(b)
    }
    for(const g of groups)if(g.count){
      const info={id,posts:g.count}
      doc.add(g.name,g.name+label,g.batch,undefined,info)
      local?.add(g.name,g.name+label,g.batch,undefined,info)
    }
    add('Mobiliário dos destaques',b)
  }
  if(local)local.save(dir+'/setores/'+id+suffix+'.glb')
  return extras
}

for(const [n,t] of sectors(w,1024).entries())items.push(exportSector(t,n))
const shared=split?new GLB(images,w):undefined
const special=new Batch()
landmarks(special,w)
for(const model of [doc,shared]){
  if(!model)continue
  model.add('Marcos locais','Centro e MG-010',special)
  for(const site of sites(w).models){
    model.add('Marcos locais',site.label,site,undefined,{key:site.key,...guide[site.key]})
    if(site.glass.count)model.add('Marcos locais',site.label+' · vidros',site.glass,undefined,{parent:site.key})
    if(site.pool.count)model.add('Marcos locais',site.label+' · piscina',site.pool,undefined,{parent:site.key})
  }
  for(const v of cameras)model.view(v.name,v.eye,v.rotation,v.fov*Math.PI/180,{
    id:v.id,key:v.key,order:v.order,link:v.link,source:v.source,access:v.access,mode:v.mode
  })
  model.walks(tracks)
  for(const l of w.lakes){
    const b=new Batch()
    water(b,l)
    model.add('Hidrografia',l.name||l.id,b,LAKE,{id:l.id,altitude:l.level+w.meta.origin[2]})
  }
}
shared?.save(dir+'/setores/agua-e-marcos'+suffix+'.glb')
const stats=doc.save(dir+'/Lagoa-Santa'+suffix+'.glb')
writeFileSync(dir+'/cena'+suffix+'.json',JSON.stringify({
  ...w.meta,model:stats,axes:['east','up','south'],units:'m',sectors:items,
  detailCirclesXZRadius:compact?[]:keyAreas,split,cameras,walks:tracks.map(t=>t.info),
  lights:{posts:posts.length,adjusted:posts.filter(p=>p.records).length,records:posts.reduce((n,p)=>n+p.records,0)},
  parking:{cars:kit?.parked.cars.length??0,group:'Carros de rua',source:'procedural'},
  source:'https://github.com/tarikdsm/mapa_lagoa_santa_3D'
},null,2)+'\n')

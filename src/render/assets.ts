import { CanvasTexture, DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, Texture } from 'three'
import type { FileSource } from '../world/data.ts'
import { exhibits } from './exhibits.ts'
import { nationalFlag } from './flag-art.ts'
import { fascia, symbols, signHeight, signStart } from './lettering.ts'
import { crownParts, Crowns } from './crowns.ts'

declare global {
  interface Window { __lagoa?:Record<string,string> }
}

export function fileReader(base:string):FileSource {
  return async path=>{
    const embedded=window.__lagoa?.[path]
    if(embedded!==undefined){
      const raw=atob(embedded), out=new Uint8Array(raw.length)
      for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i)
      return out.buffer
    }
    const response=await fetch(new URL(path,base))
    if(!response.ok) throw Error('Falha ao abrir '+path+' ('+response.status+')')
    return response.arrayBuffer()
  }
}

export async function picture(read:FileSource,path:string) {
  const bytes=await read(path)
  const url=URL.createObjectURL(new Blob([bytes],{type:path.endsWith('jpg')?'image/jpeg':'image/webp'}))
  const img=new Image()
  try{
    img.src=url
    await img.decode()
    return img
  } finally { URL.revokeObjectURL(url) }
}

/** Stay within the active WebGL limits without cropping the geographic rectangle. */
export function fitRaster(img:HTMLImageElement|HTMLCanvasElement,limit=Infinity) {
  const scale=limit/Math.max(img.width,img.height)
  if(scale>=1)return img
  const c=document.createElement('canvas')
  c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
  const g=c.getContext('2d')!
  g.imageSmoothingQuality='high'
  g.drawImage(img,0,0,c.width,c.height)
  return c
}

export function texture(img:HTMLImageElement,mip=true,limit=Infinity){
  const t=new Texture(fitRaster(img,limit))
  t.generateMipmaps=mip
  t.minFilter=mip?LinearMipmapLinearFilter:LinearFilter
  t.magFilter=LinearFilter
  t.anisotropy=4
  t.needsUpdate=true
  return t
}

const shops=[
  ['PÃO & PROSA','PADARIA   •   CAFÉ'],['MINEIRINHA','MERCEARIA'],['DROGARIA','CUIDAR BEM'],['OFICINA','MECÂNICA GERAL'],
  ['PONTO CERTO','MATERIAIS DE CONSTRUÇÃO'],['CASA VERDE','PLANTAS & JARDIM'],['SABOR DE MINAS','ALMOÇO • MARMITEX'],
  ['HORTIFRUTI','DO CAMPO'],['LAVANDERIA','LAGOAS'],['CAFÉ DA TARDE','PÃO DE QUEIJO'],['AUTO CENTER','PNEUS E SERVIÇOS'],
  ['ESTAÇÃO','BARBEARIA'],['PAPELARIA','LÁPIS DE COR'],['MERCADINHO','HORTIFRUTI • BEBIDAS'],['DA VILA','CHOPERIA & GRILL'],
  ['AÇAÍ','SORVETES   •   SUCOS'],['DENTAL','ODONTOLOGIA'],['MIX','DEPÓSITO DE BEBIDAS'],['FERRAGENS','ELÉTRICA E HIDRÁULICA'],
  ['ÓTICA','CENTRAL'],['LAGOA PET','BANHO E TOSA'],['RESTAURANTE','COMIDA CASEIRA'],['VITRINE','MODA FEMININA'],
  ['BOM SABOR','LANCHONETE'],['IGREJA UNIDA','LAGOA SANTA  •  MINAS GERAIS'],['DISTRIBUIDORA','DO PAULINHO'],
  ['LAGOA SANTA','IMÓVEIS'],['TAKONO','FERRAGENS'],['TEMOS GELO','BEBIDAS GELADAS'],['R. Francisco Botelho','LAGOA SANTA'],
  ['Av. Getúlio Vargas','ORLA DA LAGOA'],['LAGOA SANTA','MINAS GERAIS'],
  ['PARE',''],['MG-010','CENTRO   ↑'],['CICLOVIA','COMPARTILHE A VIA'],['30','km/h'],
  ['PRAÇA FELIPE RODRIGUES','MARCO ZERO'],['LAGOA CENTRAL','LAGOA SANTA  •  MG'],['OLHOS D’ÁGUA','LAGOA SANTA'],['NILO FIGUEIREDO','MG-010'],
  ['13',''],['31',''],['HOTEL','HOSPEDAGEM'],['IGREJA','MATRIZ'],['PÃO TOTAL','PADARIA'],['ORLA','6 km'],['TÁXI',''],['ÔNIBUS',''],
  ['IATE CLUBE','CLUBE NÁUTICO JOÁ'],['PRAÇA DR. LUND','LAGOA SANTA • MG'],['SOBRADO DE MAMACA',''],['E. M. DR. LUND','']
]

export function lettering(limit=Infinity){
  const canvas=document.createElement('canvas')
  canvas.width=2048; canvas.height=signHeight
  const c=canvas.getContext('2d')!
  c.fillStyle='#ffffff'
  c.textAlign='center';c.textBaseline='middle'
  if(shops.length!==signStart)throw Error('Confira o deslocamento das placas')
  for(let i=0;i<shops.length+symbols.length;i++){
    const [title,line]=i<shops.length?shops[i]:fascia[symbols[i-signStart]]
    const x=256+i%4*512,y=Math.floor(i/4)*160
    c.font='900 '+(line?77:100)+'px Arial, sans-serif'
    c.fillText(title,x,y+(line?60:84),464)
    if(line){
      c.font='bold 35px Arial, sans-serif'
      c.fillText(line,x,y+121,444)
    }
  }
  nationalFlag(c)
  const t=new CanvasTexture(fitRaster(canvas,limit) as HTMLCanvasElement)
  t.anisotropy=8
  return t
}

const groundNames=['asphalt_02','asphalt_05','grass_ground','sparse_grass','concrete_pavers','concrete_pavement_02',
                   'clay_roof_tiles_02','ceramic_roof_01','grey_plaster_03','clay_block_wall','cracked_red_ground','palm_tree_bark','cerca_viva']
async function surfaces(read:FileSource) {
  const bytes=512*512*4
  const layers=new Uint8Array(bytes*groundNames.length)
  const c=document.createElement('canvas')
  c.width=c.height=512
  const ctx=c.getContext('2d',{willReadFrequently:true})!
  await Promise.all(groundNames.map(async (n,i)=>{
    const p=await picture(read,'arte/'+n+'.webp')
    ctx.drawImage(p,0,0)
    layers.set(ctx.getImageData(0,0,512,512).data,i*bytes)
  }))
  const tex=new DataArrayTexture(layers,512,512,groundNames.length)
  tex.magFilter=LinearFilter;tex.minFilter=LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.wrapS=tex.wrapT=RepeatWrapping
  tex.needsUpdate=true;tex.anisotropy=4
  return tex
}

export async function assets(read:FileSource,limit=Infinity) {
  const tex=(img:HTMLImageElement)=>texture(img,true,limit)
  const [tiles,sky,dusk,base,sat,far,trees,mural,gallery,parts,ramos]=await Promise.all([
    surfaces(read),picture(read,'arte/dia.webp'),picture(read,'arte/tarde.webp'),picture(read,'data/solo.webp'),
    picture(read,'data/cbers.webp'),picture(read,'data/horizonte.webp'),picture(read,'arte/copas.webp'),
    picture(read,'arte/abobada.webp'),picture(read,'arte/galeria.webp'),
    read('arte/arvores.bin.gz').then(crownParts),picture(read,'arte/ramos.webp')])
  const branches=tex(ramos)
  branches.flipY=false
  branches.anisotropy=2
  const day=tex(sky),evening=tex(dusk)
  day.wrapS=evening.wrapS=RepeatWrapping
  return {tiles,day,evening,crowns:new Crowns(parts),branches,land:tex(base),sat:tex(sat),far:tex(far),trees:tex(trees),
          sign:lettering(limit),mural:tex(mural),gallery:tex(gallery),exhibit:exhibits()}
}
export type Assets=Awaited<ReturnType<typeof assets>>

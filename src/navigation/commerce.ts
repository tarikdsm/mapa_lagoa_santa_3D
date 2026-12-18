import { type XZ } from '../world/geo.ts'
import type { FileSource } from '../world/data.ts'
import { normalize, type Place } from './places.ts'

export type Business = XZ & {
  id:string;nome:string;ramo:string;endereco?:string;origem:string
  nivel:'modelo'|'complexo'|'referência'|'cruzado'|'aproximado'
  assunto_guia?:string;imagens?:Picture[]
  roteiro?:string;guia?:string;apelidos?:string[];link?:string;bandeira?:string;vinculo?:string
}
export type Catalogue={edicao:string;anp:string;fotos:Record<string,string>;locais:Business[]}

export type Picture={
  assunto:'conjunto'|'exterior'|'interior'|'produto'|'aerea'
  tipo:'foto'|'publicacao'|'video'|'galeria'|'passeio'|'aerea'
  data?:string;fonte:string;detalhe:string
}

const monthIndex=(s:string)=>Number(s.slice(0,4))*12+Number(s.slice(5,7))
/** Compare the displayed photo month to the catalogue edition. A dated
 * video, upload folder or article alone cannot make a façade recent. */
export function recentPhoto(pic:Picture,edition:string){
  if(!pic.data||pic.tipo!=='foto'||pic.assunto==='produto'||pic.assunto==='aerea')return false
  const age=monthIndex(edition)-monthIndex(pic.data)
  return age>=0&&age<24
}

export function hasPhoto(b:Business,source:string,edition:string){
  if(source==='foto')return !!b.guia
  const images=b.imagens??[]
  if(source==='visual')return !!b.guia||images.length>0
  if(source==='recente')return images.some(p=>recentPhoto(p,edition))
  if(source==='fachada')return images.some(p=>(p.assunto==='exterior'||p.assunto==='conjunto')&&recentPhoto(p,edition))
  return true
}

export const sectors=[
  ['todos','Todos os ramos',''],
  ['comida','Restaurantes e lanches','restaurante|lanchonete|alimentação'],
  ['bares','Bares','bar|vida noturna'],
  ['mercados','Mercados e atacarejos','mercado|hortifrúti|atacarejo|conveniência|empório|feira|distribuidora'],
  ['postos','Postos de combustível','posto'],
  ['cafes','Cafés, padarias e sorvetes','café|padaria|sorveteria'],
  ['lojas','Lojas e centros comerciais','loja|moda|centro comercial|informática'],
  ['casa','Casa e construção','casa e construção|vidraçaria'],
  ['veiculos','Veículos e oficinas','veículos|automotivo|autopeças|oficina|lava-jato|autoescola'],
  ['farmacias','Farmácias','farmácia'],
  ['hoteis','Hotéis e hospedagens','hotel|hospedagem'],
  ['beleza','Beleza e bem-estar','salão|barbearia|spa|tatuagem'],
  ['esporte','Esporte e lazer','academia|esporte|parque aquático|eventos|teatro|cinema|boliche'],
  ['servicos','Pets, bancos e serviços','pet|banco|gráfica|lavanderia']
] as const
export const categories=new Map(sectors.slice(1).flatMap(([id,_,values])=>values.split('|').map(v=>[v,id] as const)))
export const sources=[['tudo','Todas as fichas'],['3d','Modelo 3D próprio'],
  ['visual','Com imagem'],['recente','Foto em 24 meses'],['fachada','Fachada em 24 meses'],['foto','Foto municipal']] as const

function aliases(b:Business){
  const extra:Record<string,string>={
    mercados:'mercado supermercado mercearia',postos:'posto gasolina combustível abastecimento',
    comida:'comida alimentação restaurante lanche',bares:'bar cerveja',hoteis:'hotel pousada hospedagem',
    farmacias:'drogaria farmácia',lojas:'loja compras',veiculos:'auto oficina carro',cafes:'comida café'
  }
  const kind=categories.get(b.ramo)??''
  return [b.endereco??'',b.ramo,kind,extra[kind]??'',b.bandeira??'',b.guia??'',...b.apelidos??[]]
}

export type Shop=Place & {business:Business}
export const modelFirst=(p:Shop)=>p.business.nivel==='modelo'?0:p.business.guia?1:p.business.nivel==='referência'?2:3

export type ShopPin={a:number;b:number;place:Shop;shops:Shop[]}
/** Preserve every visible listing, even when a market has several counters at
 * the very same coordinate. The first result anchors the group's pin. */
export function shopPins(points:Shop[],left:number,top:number,s:number,width:number,height:number){
  const pins:ShopPin[]=[]
  for(const place of points){
    const a=left+place.view.x*s,b=top+place.view.z*s
    if(a<0||a>width||b<0||b>height)continue
    let best:ShopPin|undefined,distance=28*28
    for(const pin of pins){
      const d=(a-pin.a)**2+(b-pin.b)**2
      if(d<distance){best=pin;distance=d}
    }
    if(best)best.shops.push(place)
    else pins.push({a,b,place,shops:[place]})
  }
  return pins
}

export class Directory {
  readonly byCode=new Map<string,Shop>()
  readonly entries:Shop[]
  constructor(readonly data:Catalogue){
    this.entries=data.locais.map(b=>{
      const other=aliases(b)
      const shop:Shop={
        business:b,name:b.nome,topic:[b.ramo,b.endereco||'Posição aproximada'].join(' · '),
        aliases:other,key:normalize([b.nome,...other].join(' ')),
        view:{mode:'orbit',x:b.x,z:b.z,yaw:22,pitch:-48,distance:b.nivel==='aproximado'?151:94}
      }
      this.byCode.set(b.id,shop)
      return shop
    })
  }
  /** Each branch remains independently searchable. Avoid changing the ordinary
   * landmark results and use aliases to retire old names from earlier maps. */
  merge(places:Place[]){
    const taken=new Set(this.entries.flatMap(p=>[p.name,...p.business.apelidos??[]]).map(normalize))
    const keep=places.filter(p=>p.id||!taken.has(normalize(p.name))||p.topic==='Bairro'||p.topic==='Rua ou avenida')
    for(const p of this.entries){
      if(!p.business.roteiro)keep.push(p)
    }
    places.splice(0,places.length,...keep)
  }
  /** Distance to the reference point in metres. No relationship to parcel
   * ownership or the doorway of the nearest mesh is implied. */
  nearby(origin:XZ,radius:number){
    return this.entries.map(shop=>({shop,meters:Math.hypot(shop.view.x-origin.x,shop.view.z-origin.z)}))
      .filter(hit=>hit.meters<=radius).sort((a,b)=>a.meters-b.meters)
  }
  browse(query:string,sector:string,source:string,origin:XZ){
    const terms=normalize(query).split(' ').filter(s=>!['','da','do','de','das','dos','av','r'].includes(s))
    const q=normalize(query)
    const distance=(s:Shop)=>Math.hypot(s.view.x-origin.x,s.view.z-origin.z)
    return this.entries.filter(p=>{
      const b=p.business
      return (sector==='todos'||categories.get(b.ramo)===sector)&&
        hasPhoto(b,source,this.data.edicao)&&(source!=='3d'||b.nivel==='modelo')&&
        terms.every(t=>p.key!.includes(t))
    }).map(p=>{
      const title=normalize(p.name)
      const rank=q&&title===q?-3:q&&title.startsWith(q)?-2:modelFirst(p)
      return {p,rank,d:distance(p)}
    }).sort((a,b)=>a.rank-b.rank||a.d-b.d).map(v=>v.p)
  }
}

export async function loadDirectory(read:FileSource){
  const bytes=await read('data/comercio.json')
  return new Directory(JSON.parse(new TextDecoder().decode(bytes)) as Catalogue)
}

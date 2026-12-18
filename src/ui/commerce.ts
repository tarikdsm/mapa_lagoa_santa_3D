import './commerce.css'
import { sectors, sources, type Directory, type Business, type Picture } from '../navigation/commerce.ts'
import { guide } from '../navigation/guide.ts'
import { button, esc, heading } from './inspect.ts'
import { icon } from './icons.ts'

const anp='https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/dados-cadastrais-dos-revendedores-varejistas-de-combustiveis-automotivos'
const status:Record<Business['nivel'],string>={
  modelo:'Modelo 3D',complexo:'No Mercadão',referência:'Endereço de referência',
  cruzado:'Cadastro cruzado',aproximado:'Área aproximada'
}
const hint:Record<Business['nivel'],string>={
  modelo:'O passeio usa um modelo próprio. Medidas e detalhes sem levantamento são estimados.',
  complexo:'O guia municipal associa esta ficha ao Mercadão. A posição da banca dentro do complexo não foi confirmada.',
  referência:'O endereço orienta a busca. A posição da entrada e a aparência atual precisam de conferência.',
  cruzado:'Há um nome próximo no cadastro comercial do IBGE de 2022. A entrada e o funcionamento atual ainda precisam de confirmação.',
  aproximado:'O ponto indica a região do cadastro. A loja pode ter mudado, fechado ou funcionar sem fachada.'
}
const link=(href:string,label:string,img='external')=>href.startsWith('https://')?
  `<a class="secondary" target="_blank" rel="noopener noreferrer" href="${esc(href)}">${icon(img,16)}${label}</a>`:''
const option=(values:readonly (readonly string[])[],current:string)=>values.map(([k,label])=>
  `<option value="${k}" ${k===current?'selected':''}>${label}</option>`).join('')

export function switchSearch(shops:boolean){
  return `<div class="segmented shop-tabs"><button data-act="city-list" class="${shops?'':'active'}" aria-pressed="${!shops}">Cidade</button>
    <button data-act="shop-list" class="${shops?'active':''}" aria-pressed="${shops}">${icon('market',16)} Comércio</button></div>`
}

export function filters(group:string,kind:string){
  return `<div class="shop-filter"><select id="shop-group" aria-label="Ramo do comércio">${option(sectors,group)}</select>
    <select id="shop-kind" aria-label="Tipo de referência">${option(sources,kind)}</select></div>`
}

const months='jan fev mar abr mai jun jul ago set out nov dez'.split(' ')
const subjects={exterior:'Fachada',interior:'Interior',conjunto:'Fachada e interior',aerea:'Vista aérea',produto:'Produto'}
const media={foto:'Foto',publicacao:'Publicação',galeria:'Galeria',video:'Vídeo',passeio:'Tour virtual',aerea:'Ortofoto'}
const dateLabel=(s?:string)=>s?months[Number(s.slice(5,7))-1]+' '+s.slice(0,4):'sem data'
const caption=(p:Picture)=>media[p.tipo]+' · '+dateLabel(p.data)

export function shopBadge(b:Business){
  const image=b.imagens?.[0]
  const note=image?caption(image):b.guia?'Foto · sem data':''
  return `<span class="shop-level ${b.nivel==='modelo'?'custom':''}">${status[b.nivel]}${note?' · '+esc(note):''}</span>`
}

function visualSources(b:Business,guidePhoto:string|undefined){
  const items=(b.imagens??[]).map(p=>`<li>
      ${link(p.fonte,esc(caption(p)),p.tipo==='foto'?'camera':'external')}
      <p><strong>${subjects[p.assunto]}</strong> · ${esc(p.detalhe)}</p>
    </li>`)
  if(guidePhoto)items.push(`<li>
      ${link(guidePhoto,'Foto do guia · sem data','camera')}
      <p>Guia municipal ${esc(b.guia!)} · ${esc(b.assunto_guia??'imagem')}</p>
    </li>`)
  if(!items.length)return ''
  const photo=b.imagens?.some(p=>p.tipo==='foto')
  const help=photo?'O mês é o da foto indicado pela fonte. Em galerias, a imagem de capa pode mudar.':'A data de captura das fotos não foi confirmada.'
  return `<details class="shop-refs"><summary>${items.length>1?items.length+' referências visuais':'Referência visual'}</summary>
    <ul>${items.join('')}</ul><small>${help}</small></details>`
}

export function shopDetails(b:Business,dir:Directory){
  const chapter=b.roteiro&&guide[b.roteiro]
  const stop=chapter?chapter.stops[0]:b.nivel==='complexo'?'mercadao':''
  const url=b.link||(chapter?chapter.source:'')
  const photo=b.guia&&dir.data.fotos[b.guia]
  const query=encodeURIComponent([b.nome,b.endereco,'Lagoa Santa MG'].filter(Boolean).join(', '))
  const meta=b.origem==='ANP'?'ANP · cadastro de '+dir.data.anp.split('-').reverse().join('/'):b.origem.startsWith('Overture')?
    b.origem+' · edição '+dir.data.edicao.split('.')[0]:b.origem
  return `<section class="shop-info">
    ${heading(esc(b.nome))}
    <div class="shop-kind">${icon('market',16)} ${esc(b.ramo)} ${shopBadge(b)}</div>
    ${b.endereco?`<p class="shop-road">${esc(b.endereco)}</p>`:''}
    ${b.bandeira?`<p>Bandeira na ANP · ${esc(b.bandeira)}<br>Vínculo de ${esc(b.vinculo??'')}</p>`:''}
    <p>${hint[b.nivel]}</p>
    ${stop?`<button class="shop-visit" data-act="stop-at:${esc(stop)}">${icon('walk',18)}${chapter?'Abrir roteiro 3D':'Conhecer o Mercadão'}</button>`:''}
    ${visualSources(b,photo)}
    <div class="shop-links">
      ${url&&!b.imagens?.some(p=>p.fonte===url)?link(url,'Referência'):''}
      ${b.origem==='ANP'?link(anp,'Cadastro ANP'):''}
      ${link('https://www.google.com/maps/search/?api=1&query='+query,'Google Maps','pin')}
      ${button('shop-copy:'+b.id,'share','Copiar link')}
    </div>
    <small>${esc(meta)}</small>
    <div class="row action">${button('shop-list','back','Comércios')}${button('shop-locate:'+b.id,'map','Localizar')}</div>
  </section>`
}

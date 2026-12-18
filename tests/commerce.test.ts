import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { localWorld } from '../tools/local.ts'
import { categories, Directory, loadDirectory, recentPhoto, sectors, shopPins, type Catalogue, type Picture } from '../src/navigation/commerce.ts'
import { featured, Index } from '../src/navigation/places.ts'
import { guide } from '../src/navigation/guide.ts'

const w=await localWorld()
const data:Catalogue=JSON.parse(await readFile(new URL('../public/data/comercio.json',import.meta.url),'utf8'))
const dir=new Directory(data)
const origin={x:0,z:0}
const find=(q='',group='todos',kind='tudo')=>dir.browse(q,group,kind,origin)
const ids=(q:string)=>find(q).map(p=>p.business.id).sort()

test('cada referência tem origem, código estável, categoria e posição dentro da área',()=>{
  assert.equal(dir.entries.length,dir.byCode.size)
  assert.ok(dir.entries.length>=700)
  for(const {business:b} of dir.entries){
    assert.match(b.id,/^[a-z0-9]+$/)
    assert.ok(categories.has(b.ramo),b.ramo)
    assert.ok(Math.abs(b.x)<w.meta.width/2&&Math.abs(b.z)<w.meta.depth/2,b.nome)
    assert.ok(b.origem)
    assert.doesNotMatch(b.nome+' '+(b.endereco??''),/@|https?:|(?:\d[\s()/.-]*){8}/i)
    if(b.link)assert.equal(new URL(b.link).protocol,'https:')
    if(b.guia)assert.equal(new URL(data.fotos[b.guia]).hostname,'turismo.lagoasanta.mg.gov.br')
    assert.equal(!!b.roteiro,b.nivel==='modelo')
    if(b.roteiro){
      const entry=featured.find(p=>p.id===guide[b.roteiro!].stops[0])
      assert.ok(entry,b.nome)
      assert.ok(Math.hypot(entry.view.x-b.x,entry.view.z-b.z)<150,b.nome)
    }
    if(b.nivel==='aproximado')assert.doesNotMatch(b.endereco??'',/,\s*\d/)
    if(b.ramo==='posto')assert.ok(b.bandeira&&b.vinculo)
  }
  const all=sectors.slice(1).flatMap(([key])=>find('',key))
  assert.deepEqual(new Set(all),new Set(dir.entries))
  assert.equal(all.length,dir.entries.length)
  assert.deepEqual(new Set(find('','todos','foto').map(p=>p.business.guia)),new Set(Object.keys(data.fotos)))
  assert.equal(find('','todos','3d').length,dir.entries.filter(p=>p.business.roteiro).length)
})

test('filtros combinam endereço, filial, fonte, apelido e nome antigo',()=>{
  assert.deepEqual(ids('Supermercados BH'),['bhbelavista','bhvarzea'])
  assert.deepEqual(ids('BH 355 Varzea'),['bhvarzea'])
  assert.deepEqual(ids('Apoio Mineiro'),['martminas'])
  assert.deepEqual(ids('João Daher 770'),['aedccb55','anp1260805','atual','entrefarma'])
  assert.deepEqual(ids('João Daher 770 loja 03'),['aedccb55'])
  assert.deepEqual(ids('João Daher 770 loja 04'),['entrefarma'])
  assert.deepEqual(ids('Nilo Figueiredo 2563'),['7e11e6bc','anp1260806','e70c491b'])
  assert.equal(dir.byCode.get('anp1260806')?.business.roteiro,'rancho')
  assert.equal(dir.byCode.get('7e11e6bc')?.business.roteiro,'farmelhor')
  assert.equal(dir.byCode.get('e70c491b')?.business.roteiro,'hotellund')
  for(const [n,key] of [['2551','florenca'],['2525','brasilcacau'],['2515','lagoacolchoes'],
    ['2503','boticarionilo'],['2501','raphas'],['2493','amigoecia']]){
    const matches=find('Nilo Figueiredo '+n,'todos','3d')
    assert.equal(matches.length,1,n)
    assert.equal(matches[0].business.roteiro,key)
  }
  assert.deepEqual(ids('João Daher 755'),['renata'])
  assert.equal(dir.byCode.get('aedccb55')?.business.roteiro,'lavo')
  assert.equal(dir.byCode.get('anp1260805')?.business.roteiro,'rubao')
  assert.deepEqual(ids('Carrefour Bairro'),['supernossonilo'])
  assert.deepEqual(ids('Av. Getulio Vargas 58'),['meubhar'])
  assert.ok(find('Gasolina','postos').length>=8)
  assert.ok(find('T026','bares','foto').some(p=>p.business.id==='meubhar'))
  assert.deepEqual(find('T026','mercados','foto'),[])
})

test('a busca geral conserva ruas, GPS e roteiros e evita nomes de lojas já substituídos',()=>{
  const index=new Index(w)
  dir.merge(index.places)
  assert.equal(index.search('Carrefour')[0].business?.id,'supernossonilo')
  assert.equal(index.search('Apoio Mineiro')[0].id,'martminas')
  assert.equal(index.search('Meu Bhar Orla')[0].id,'meubhar')
  assert.equal(index.search('Getúlio Vargas')[0].name,'Avenida Getúlio Vargas')
  assert.ok(index.search('Barão do Rio Branco').some(p=>p.topic==='Rua ou avenida'))
  assert.equal(index.search('-19.651771, -43.907768')[0].topic,'Coordenadas GPS')
  assert.deepEqual(index.search(''),featured)
})

test('o mapa preserva cada resultado ao agrupar por distância visual e separar por zoom',()=>{
  const all=find()
  const pins=shopPins(all,475,300,.1,950,600)
  const items=pins.flatMap(p=>p.shops)
  assert.equal(items.length,all.length)
  assert.deepEqual(new Set(items),new Set(all))
  assert.ok(pins.length<all.length)
  const market=dir.byCode.get('mercadao')!
  const close=shopPins(all,120-market.view.x*4,120-market.view.z*4,4,240,240)
  const stalls=close.find(p=>p.shops.includes(market))!.shops
  assert.ok(stalls.length>=16)
  assert.ok(all.filter(p=>p.business.nivel==='complexo').every(p=>stalls.includes(p)))
  assert.deepEqual(shopPins(all,-9000,-9000,1,100,100),[])
})

test('a API local conserva as distâncias e todas as fichas na mesma posição',async()=>{
  const local=await loadDirectory(async path=>{
    assert.equal(path,'data/comercio.json')
    return new Uint8Array(await readFile(new URL('../public/'+path,import.meta.url))).buffer
  })
  const mercado=local.byCode.get('mercadao')!.view
  assert.ok(local.nearby(mercado,0).length>=16)
  const origin=local.byCode.get('meubhar')!.view
  const hits=local.nearby(origin,20)
  assert.ok(hits.some(h=>h.shop.business.id==='cabana'))
  assert.equal(hits[0].meters,0)
  assert.ok(hits.every((h,i)=>h.meters<=20&&(!i||h.meters>=hits[i-1].meters)))
  assert.deepEqual(local.nearby(origin,-1),[])
})

test('mês de captura, publicação e vídeo têm significados distintos',()=>{
  const photo:Picture={assunto:'exterior',tipo:'foto',data:'2025-01',fonte:'https://example.org/',detalhe:'teste'}
  const ref='2026-12-16.0'
  assert.ok(recentPhoto(photo,ref))
  for(const data of ['2024-12','2027-01','',undefined])assert.equal(recentPhoto({...photo,data},ref),false)
  assert.ok(recentPhoto({...photo,data:'2026-12'},ref))
  assert.ok(recentPhoto({...photo,data:'2024-05'},'2026-04-30'))
  assert.equal(recentPhoto({...photo,data:'2024-04'},'2026-04-30'),false)
  for(const tipo of ['publicacao','video','galeria','passeio','aerea'] as const){
    assert.equal(recentPhoto({...photo,tipo},ref),false)
  }
  assert.equal(recentPhoto({...photo,assunto:'produto'},ref),false)
  const local=new Directory({...data,locais:[{...data.locais[0],imagens:[{...photo,assunto:'interior'}]}]})
  assert.equal(local.browse('','todos','recente',origin).length,1)
  assert.equal(local.browse('','todos','fachada',origin).length,0)
})

test('referências visuais têm assunto, fonte e filtros sem duplicar a ficha',()=>{
  const visual=find('','todos','visual'),recent=find('','todos','recente'),outside=find('','todos','fachada')
  const ids=new Set<string>()
  for(const {business:b} of dir.entries){
    if(b.guia)assert.ok(b.assunto_guia,b.id)
    const pics=b.imagens??[]
    if(b.roteiro)assert.ok(b.guia||pics.length,b.id)
    if(b.guia||pics.length)ids.add(b.id)
    const keys=new Set<string>()
    for(const p of pics){
      assert.equal(new URL(p.fonte).protocol,'https:')
      assert.ok(p.detalhe)
      if(p.data)assert.match(p.data,/^20\d\d-(0[1-9]|1[0-2])$/)
      else assert.ok(['galeria','passeio','aerea'].includes(p.tipo))
      keys.add([p.assunto,p.tipo,p.data,p.fonte].join('|'))
    }
    assert.equal(keys.size,pics.length,b.id)
  }
  assert.equal(visual.length,ids.size)
  assert.deepEqual(new Set(visual.map(p=>p.business.id)),ids)
  assert.ok(recent.length>=11&&recent.every(p=>visual.includes(p)))
  assert.ok(outside.every(p=>recent.includes(p)))
  assert.ok(find('Conde Dolabela 1711','mercados','fachada').some(p=>p.business.id==='supernossovarzea'))
  assert.ok(!find('Renata','todos','recente').some(p=>p.business.id==='renata'))
  assert.ok(!find('Don Biondini','todos','fachada').some(p=>p.business.id==='donbiondini'))
})

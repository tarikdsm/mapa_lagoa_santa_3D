"""Publish a map of business references. This is never a source of building names.

Independent listings preserve the source point (rounded), without attaching it
to a property. A reviewed record can override a location or start a 3D visit.
See public/LICENCAS.txt and docs/comercio.md.
"""
from collections import Counter, defaultdict
import json
import math
import re

from comercio import DATE, address, in_city, table
from geo import CACHE, HW, HD, OUT
from frentes import plain

# Keep categories associated with establishments open to the public. Omit
# personal and professional listings, private addresses and contact details.
KINDS = {
    'restaurante','lanchonete','bar','café','sorveteria','padaria','alimentação',
    'mercado','loja','empório','hortifrúti','atacarejo','conveniência','moda',
    'casa e construção','centro comercial','farmácia','banco','pet','autopeças',
    'automotivo','oficina','veículos','academia','hotel','hospedagem','vida noturna',
    'lavanderia','feira'
}
ADDITIONAL = {'printing_service':'gráfica','food_beverage_distributor':'distribuidora',
              'computer_repair':'informática','it_service_and_computer_repair':'informática',
              'driving_school':'autoescola','glass_and_mirror_sales_service':'vidraçaria',
              'car_wash':'lava-jato','bowling_alley':'boliche','movie_theater':'cinema',
              'barber':'barbearia','beauty_salon':'salão','nail_salon':'salão',
              'hair_salon':'salão','spa':'spa','tattoo_and_piercing':'tatuagem',
              'music_venue':'eventos','event_venue':'eventos','theatre_venue':'teatro',
              'martial_arts_club':'academia','sport_or_fitness_facility':'esporte',
              'water_park':'parque aquático','tennis_court':'esporte'}
CORRECTIONS = {'011d039f':'casa e construção','44a5ac83':'loja','89ee6e5f':'bar'}
# Conflicting or unsafe pins remain on the local queue for checking.
HOLD = {'81b7a53e','fa4c535c','32474526','d2cbcc35','d3399e4c','8091aeb7',
        'f0c5332c','e7e77c5c','a8a70fe6','d27bc0ad','3014c989','09365912',
        'c13f5014','23d02991','07785d07','2ccfea39','0d1b526e','8b7ca00f',
        'n12740118659','n2621385016','n2621385018','604e040a','b780652c','fd8a70c4'}
CONTACT = re.compile(r'@|(?:https?://|www\.)|(?:\d[\s()./-]*){8}|\b(?:CPF|WHATS(?:APP)?|TEL|ZAP)\b',re.I)
PERSONAL = re.compile(r'\b(?:CASA\s+\d|APTO|APARTAMENTO|KITNET|RESIDENCIA|QUARTO|PARTICULAR|CONDOMINIO|CHALE|SITIO|ALUGUEL|FAZENDA|AIRBNB)\b')
GENERIC = {'BAR','FECHADO','LOJA','LAGOA SANTA','LAGOA SANTA MG','CENTRO','BELA VISTA',
           'MINAS GERAIS','RESTAURANTE','MERCADO','LANCHONETE','CASA','SEM NOME','NONE'}
NEARBY = {'nome e número','nome próximo'}

def tidy(s):
    return ' '.join(s.split()).strip(' _,;')

def spatial(value,limit,step):
    return min(limit-1,max(1-limit,round(value/step)*step))

def category(p):
    return CORRECTIONS.get(p['id'][:8]) or ADDITIONAL.get(p['categoria']) or p['ramo']

def safe_label(p,guide=False):
    """Never copy a telephone or handle from the provider's name field."""
    name=tidy(p['nome'])
    key=plain(name)
    if (not 2<=len(name)<=65 or key in GENERIC or PERSONAL.search(key) or
            CONTACT.search(name) or name[0] in '=+-' or not re.search('[A-Z]',key)):
        return ''
    if p['cruzamento'] in ('outra cidade','fechado','endereço divergente') or not in_city(p['x'],p['z']):
        return ''
    if not p['endereco'] and p['fonte']!='OSM' and p['cruzamento'] not in NEARBY:
        return ''
    if (p['confianca'] is not None and p['confianca']<.55 and p['cruzamento'] not in NEARBY
        and not guide and not (p['cruzamento']=='só número' and p['desvio_m']<30)):
        return ''
    if category(p) in ('salão','barbearia','tatuagem','spa','esporte','eventos') and not (
            p['cruzamento'] in NEARBY or re.search(
            r'SALAO|BARBER|BARBEAR|CABELEIR|STUDIO|ESTUDIO|TATTOO|SPA |CLUB|ARENA|ESPACO|HAIR|ACADEMIA|BEAUTY|BELEZA|ESMALTERIA|ESTETICA|NAILS',key)):
        return ''
    return name

def candidate(p,photo=None):
    code=p['id'] if p['fonte']=='OSM' else p['id'].split('-')[0]
    kind=category(p)
    name=safe_label(p,bool(photo))
    if not name or code in HOLD or (kind not in KINDS and kind not in ADDITIONAL.values()):
        return
    good=p['cruzamento'] in NEARBY and p['desvio_m']<=36
    step=5 if good else 25
    src='OpenStreetMap' if p['fonte']=='OSM' else 'Overture · '+p['fonte']
    item=dict(id=code,nome=name,ramo=kind,x=spatial(p['x'],HW,step),z=spatial(p['z'],HD,step),
              origem=src,nivel='cruzado' if good else 'aproximado')
    # Retain only the street of a public storefront. Unverified records
    # never get a house number, unit, postal code or contact field.
    key,num=address(p['endereco'])
    road=tidy(re.split(r'\s*[,:;]|\s+\d',p['endereco'])[0])
    if (num and key and 4<len(road)<48 and not CONTACT.search(road) and not PERSONAL.search(plain(road))
            and re.match(r'^(AV|R\.|RUA |R |PRA[CÇ]A |P[CÇ]A|ALAMEDA |ROD|TRAVESSA |BECO )',road,re.I)):
        item['endereco']=road+(f', {num}' if p['cruzamento']=='nome e número' and good else '')
    if photo:
        item['guia']=photo['codigo']
    return item

def is_repeat(a,b):
    if plain(a['nome'])!=plain(b['nome']):
        return False
    aa=address(a.get('endereco',''))
    ab=address(b.get('endereco',''))
    if aa[1] and ab[1] and aa!=ab:
        return False
    return math.hypot(a['x']-b['x'],a['z']-b['z'])<=38

def reviewed(source,anp):
    p=dict(id=source['codigo'],nome=source['nome'],ramo=source['ramo'],x=int(source['x']),
           z=int(source['z']),endereco=source['endereco'],nivel='referência',origem='Pesquisa local')
    if source['referencia']=='ANP':
        f=anp[p['id'][3:]]
        p.update(origem='ANP',bandeira=f['bandeira'],vinculo=f['vinculo'])
    elif source['referencia']:
        assert source['referencia'].startswith('https://')
        p['link']=source['referencia']
    if source['roteiro']:
        p.update(nivel='modelo',roteiro=source['roteiro'])
    if source['guia']:
        p['guia']=source['guia']
    if source['outras_buscas']:
        p['apelidos']=source['outras_buscas'].split('|')
    assert in_city(p['x'],p['z'])
    return p

def add_pictures(shops):
    """One record per image source. A business listing date is never an
    image date. Keep a dated publication distinct from a photo timestamp."""
    items={p['id']:p for p in shops}
    seen=set()
    for r in table('imagens.csv'):
        code=r['codigo']
        assert code in items, f'Imagem sem loja: {code}'
        when,kind,url,scope=r['data'],r['tipo'],r['fonte'],r['assunto']
        assert url.startswith('https://') and ' ' not in url, url
        assert scope in ('conjunto','exterior','interior','produto','aerea'), r
        assert kind in ('foto','publicacao','video','galeria','passeio','aerea'), r
        if when:
            assert re.fullmatch(r'20[0-9]{2}-(0[1-9]|1[0-2])',when) and when<=DATE[:7],r
        else:
            assert kind in ('galeria','passeio','aerea'),r
        key=(code,scope,when,kind,url)
        assert key not in seen, key
        seen.add(key)
        assert r['detalhe'] and len(r['detalhe'])<=155,r
        item=dict(assunto=scope,tipo=kind,fonte=url,detalhe=r['detalhe'])
        if when:
            item['data']=when
        items[code].setdefault('imagens',[]).append(item)
    for shop in shops:
        if 'roteiro' in shop:
            assert shop.get('imagens') or shop.get('guia'),shop['id']
        if 'imagens' in shop:
            shop['imagens'].sort(key=lambda p:p.get('data',''),reverse=True)
    print(len(seen),'referências visuais em',sum('imagens' in p for p in shops),'fichas')



def build(points):
    selected=table('selecionados.csv')
    photos={r['codigo']:r for r in table('gastronomia.csv')}
    fuel={r['codigo']:r for r in table('postos.csv')}
    links={r['id_overture']:photos[r['codigo']] for r in table('guia-locais.csv')}
    skip={uid for p in selected for uid in p['substitui'].split()}
    seen={p['id'] if p['fonte']=='OSM' else p['id'][:8] for p in points}
    assert len(seen)==len(points) and not ((set(links)|skip)-seen), (set(links)|skip)-seen
    rows=[reviewed(r,fuel) for r in selected]
    names=defaultdict(list)
    for item in rows:
        names[plain(item['nome'])].append(item)
    for p in sorted(points,key=lambda r:(r['id'][:8] not in links,r['cruzamento'] not in NEARBY,
                                          -(r['confianca'] or 0),r['id'])):
        short=p['id'][:8]
        if p['id'] in skip or short in skip:
            continue
        if short in links and 5<=int(links[short]['codigo'][1:])<=20:
            continue
        item=candidate(p,links.get(short))
        if not item:
            continue
        group=names[plain(item['nome'])]
        if any(is_repeat(a,item) for a in group):
            continue
        group.append(item)
        rows.append(item)
    # Guide references identify the complex, never a guessed stall inside it.
    market=next(r for r in rows if r['id']=='mercadao')
    for i in range(5,21):
        code=f'T{i:03}'
        f=photos[code]
        if f['alerta_guia']:
            continue
        rows.append(dict(id=code.lower(),nome=f['nome'],ramo='mercado' if i==15 else
                         'bar' if i in (6,10,12,17,18) else 'café' if i==11 else 'alimentação',
                         endereco='Mercadão Internacional',x=market['x'],z=market['z'],
                         origem='Guia municipal',nivel='complexo',guia=code))
    assert len(rows)==len({p['id'] for p in rows})
    assert all(not CONTACT.search(p['nome']) and in_city(p['x'],p['z']) for p in rows)
    assert all(not photos[p['guia']]['alerta_guia'] for p in rows if 'guia' in p)
    add_pictures(rows)
    for p in rows:
        if 'guia' in p:
            p['assunto_guia']=photos[p['guia']]['imagem']
    used={code:photos[code]['referencia'] for code in sorted({p['guia'] for p in rows if 'guia' in p})}
    rows.sort(key=lambda x:(plain(x['nome']),x['id']))
    file=OUT/'comercio.json'
    header=dict(edicao=DATE,anp='2026-12-18',licencas='LICENCAS.txt',fotos=used)
    with file.open('w',encoding='utf-8',newline='\n') as f:
        f.write(json.dumps(header,ensure_ascii=False,indent=2)[:-2]+',\n  "locais": [\n    ')
        f.write(',\n    '.join(json.dumps(p,ensure_ascii=False,separators=(',',':')) for p in rows))
        f.write('\n  ]\n}\n')
    print(len(rows),'locais',len(used),'links de imagem',Counter(p['nivel'] for p in rows))
    print('Fotos pendentes',set(r['codigo'] for r in links.values())-set(used))
    print(Counter(p['ramo'] for p in rows))

if __name__=='__main__':
    build(json.loads((CACHE/'comercio.json').read_text(encoding='utf-8')))

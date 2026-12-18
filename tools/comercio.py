"""Build a local review queue from public places, without collecting contact details.

Candidates never become signs automatically. Only reviewed landmarks, links and
aggregate counts are delivered with the city. The detailed working queue remains
in .cache so an imprecise listing cannot put a brand on someone's home.
"""
from collections import Counter, defaultdict
import csv
from difflib import SequenceMatcher
from functools import lru_cache
import io
import json
import math
from pathlib import Path
import re
from zipfile import ZipFile

import duckdb
from shapely.geometry import shape

from amostras import CNEFE
from frentes import plain, street_key, group
from geo import CACHE, HW, HD, xyz, local
from obter import ANP, fetch, places

DIR = Path('dados/comercio')
DATE = '2026-12-16.0'
CATEGORIES = {
    'gas_station': 'posto', 'fueling_station': 'posto',
    'restaurant': 'restaurante', 'fast_food_restaurant': 'lanchonete',
    'casual_eatery': 'lanchonete', 'food_truck_stand': 'lanchonete',
    'bar': 'bar', 'brewery': 'bar', 'alcoholic_beverage_venue': 'bar',
    'coffee_shop': 'café', 'cafe': 'café', 'smoothie_juice_bar': 'lanchonete',
    'food_and_beverage_store': 'empório', 'convenience_store': 'conveniência',
    'warehouse_club_store': 'atacarejo', 'grocery_store': 'mercado',
    'supermarket': 'mercado', 'bakery': 'padaria', 'ice_cream_shop': 'sorveteria',
    'pharmacy_and_drug_store': 'farmácia', 'shopping_mall': 'centro comercial',
    'bank_or_credit_union': 'banco', 'auto_dealer': 'veículos',
    'vehicle_parts_store': 'autopeças', 'auto_repair': 'oficina',
    'automotive_service': 'automotivo', 'vehicle_service': 'automotivo',
    'personal_or_beauty_service': 'beleza', 'wellness_service': 'bem-estar',
    'animal_and_pet_store': 'pet', 'animal_or_pet_service': 'pet',
    'gym': 'academia', 'fitness_studio': 'academia', 'hotel': 'hotel',
    'real_estate_service': 'imobiliária', 'fashion_and_apparel_store': 'moda',
    'hardware_home_and_garden_store': 'casa e construção',
    'travel_service': 'viagem', 'dance_club': 'vida noturna',
    'laundry_service': 'lavanderia', 'dental_clinic': 'odontologia',
    'pharmacy': 'farmácia', 'pub': 'bar', 'fuel': 'posto', 'ice_cream': 'sorveteria',
    'fast_food': 'lanchonete', 'greengrocer': 'hortifrúti', 'bank': 'banco'
}
FAMILIES = {
    'food_and_drink': 'alimentação', 'shopping': 'loja',
    'lifestyle_services': 'serviços', 'services_and_business': 'serviços',
    'lodging': 'hospedagem', 'health_care': 'saúde',
    'arts_and_entertainment': 'lazer', 'sports_and_recreation': 'esporte'
}

OSM_AMENITIES = {'pharmacy','restaurant','bar','fast_food','cafe','biergarten',
                 'ice_cream','fuel','bank','bicycle_rental','pub','car_wash','marketplace'}
IGNORE_WORDS = frozenset(('RESTAURANTE BAR LANCHONETE MERCADO SUPERMERCADO HOTEL '
                         'LAGOA SANTA PIZZARIA LOJA POSTO COMERCIO DE DA DO E '
                         'DOS DAS MG LTDA BRASIL ORLA').split())


def in_city(x, z):
    return -HW <= x < HW and -HD <= z < HD


@lru_cache(maxsize=32768)
def tokens(label):
    words = re.findall('[A-Z0-9]+', plain(label))
    return tuple(w for w in words if w not in IGNORE_WORDS and len(w)>1)


def street(text):
    words = street_key(text).split()
    # These titles vary across the three data providers.
    no_titles = {'R','AV','AVD','AVEN','RUA','AVENIDA','AC','ACDO','ACAD','ACADEMICO',
                 'PREF','PREFEITO','CORONEL','CEL','DR','DOUTOR','PROFESSOR','PROF',
                 'CONDE','PROFESSORA','PCA','PRACA'}
    return ' '.join(x for x in words if x not in no_titles).replace(
        'DOLABELLA','DOLABELA').replace('FIGUEREDO','FIGUEIREDO')


def address(text):
    # A postal code, an apartment or a phone number is not a street number.
    clean = re.split(r'\b(?:LOJA|APTO|SALA|BLOCO|KM|ANDAR|CONJUNTO|CEP)\b', plain(text))[0]
    match = re.search(r'(?:,|\s)\s*(?:N[O.]?\s*)?(\d{1,2}[.]\d{3}|\d{1,5})(?:\b|[A-Z]\b)', clean)
    if match:
        return street(clean[:match.start()]), int(match[1].replace('.',''))
    return '', 0


def reference_points():
    """Only use CNEFE business records, even for the address lookup."""
    by_address, by_term = defaultdict(list), defaultdict(list)
    items = []
    with ZipFile(fetch(CNEFE, 'cnefe.zip')) as z:
        with io.TextIOWrapper(z.open(z.namelist()[0]), encoding='utf-8-sig') as raw:
            for r in csv.DictReader(raw, delimiter=';'):
                if r['COD_ESPECIE'] != '6' or not group(r):
                    continue
                x,z = xyz(*[float(r[k].replace(',','.')) for k in ('LONGITUDE','LATITUDE')])
                if not in_city(x,z):
                    continue
                label = r['DSC_ESTABELECIMENTO']
                num = int(r['NUM_ENDERECO'] or 0)
                key = street(r['NOM_SEGLOGR'])
                item = (x,z,tokens(label),key,num)
                if key and 0 < num < 50000:
                    by_address[key,num].append(item)
                for token in set(item[2]):
                    if len(token) >= 4:
                        by_term[token].append(item)
                items.append(item)
    return by_address,by_term,len(items)


def overture_places():
    places()
    db = duckdb.connect()
    try:
        db.execute("LOAD spatial")
        rows = db.execute("""
            SELECT id,ST_X(geometry),ST_Y(geometry),names."primary",
                   basic_category,taxonomy."primary",taxonomy.hierarchy[1],
                   addresses[1].freeform,addresses[1].locality,operating_status,
                   sources[1].dataset,round(confidence,3)
            FROM '.cache/places.parquet' ORDER BY id
        """).fetchall()
    finally:
        db.close()
    for uid,lon,lat,name,cat,typ,family,addr,city,status,source,confidence in rows:
        x,z = xyz(lon,lat)
        if not in_city(x,z):
            continue
        kind = CATEGORIES.get(typ) or CATEGORIES.get(cat) or FAMILIES.get(family)
        yield dict(id=uid,nome=name or '',ramo=kind or '',x=x,z=z,endereco=addr or '',
                   fonte=source,cidade=city or '',situacao=status or '',
                   confianca=confidence,grupo=family or '',categoria=typ or cat or '')


def osm_places():
    for uid, tags, geom in json.loads((CACHE/'osm.json').read_bytes()):
        amenity = tags.get('amenity')
        shop = tags.get('shop')
        hotel = tags.get('tourism') in ('hotel','motel','hostel','guest_house')
        office = tags.get('office') not in (None,'government','association','ngo')
        if not tags.get('name') or not (shop or office or hotel or amenity in OSM_AMENITIES):
            continue
        p = local(shape(geom)).centroid
        if not in_city(p.x,p.y):
            continue
        key = shop or amenity or tags.get('tourism') or tags.get('office')
        kind = CATEGORIES.get(key) or ('loja' if shop else 'serviços')
        yield dict(id=uid,nome=tags['name'],ramo=kind,x=p.x,z=p.y,endereco='',
                   fonte='OSM',cidade='',situacao='',confianca=None,grupo='',categoria=key)


def distance(p, record):
    return math.hypot(p['x']-record[0], p['z']-record[1])


def review(p, addresses, names):
    """Return a lead, never an authorization to draw a sign."""
    if plain(p['cidade']).strip() not in ('', 'LAGOA SANTA'):
        return 'outra cidade',None
    if p['situacao'] in ('permanently_closed','temporarily_closed'):
        return 'fechado',None
    if not p['ramo']:
        return 'classificar',None
    key,num = address(p['endereco'])
    same = addresses.get((key,num), ())
    words = tokens(p['nome'])
    candidates = {r for word in words if len(word)>=4 for r in names.get(word, ())}
    def similar(r):
        if not set(words).intersection(r[2]):
            return False
        a,b = ' '.join(words),' '.join(r[2])
        return (SequenceMatcher(None,a,b).ratio() >= .77 or
                (min(len(a),len(b)) >= 5 and (a in b or b in a)))
    matched = [r for r in candidates if similar(r)]
    both = [r for r in same if r in matched]
    if both or same:
        r = min(both or same,key=lambda a:distance(p,a))
        if distance(p,r)>80:
            return 'endereço divergente',r
        return ('nome e número' if both else 'só número'),r
    nearby = [r for r in matched if distance(p,r)<=55]
    if nearby:
        return 'nome próximo',min(nearby,key=lambda a:(distance(p,a),a))
    return 'a verificar',None

def compare(points, by_address, by_term):
    # Keep branches and food courts separate. Repeated labels at the same
    # address can still be pins kilometres apart, which needs manual review.
    by_name = defaultdict(list)
    for p in points:
        check,r = review(p,by_address,by_term)
        p['cruzamento'] = check
        if r:
            p.update(desvio_m=round(distance(p,r),1),x_ref=round(r[0],1),z_ref=round(r[1],1))
        p['x'],p['z'] = round(p['x'],1),round(p['z'],1)
        label = ' '.join(tokens(p['nome']))
        if len(label)>=4:
            by_name[label].append(p)
    for group_ in by_name.values():
        for a in group_:
            for b in group_:
                if a is b:
                    continue
                addr=address(a['endereco'])
                if (math.hypot(a['x']-b['x'],a['z']-b['z'])<70 or
                    (addr[1] and addr==address(b['endereco']))):
                    a.setdefault('conferir_duplicata',[]).append(b['id'])


def table(name):
    with (DIR/name).open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))


def stats(rows,key):
    return dict(sorted(Counter(r[key] or 'sem informação' for r in rows).items()))


def latest_fuel():
    """Write an independent snapshot for comparison. Never replace reviewed data."""
    from datetime import date
    stem = 'anp-'+date.today().isoformat()
    rows = []
    with fetch(ANP,stem+'.csv').open(encoding='utf-8-sig') as fd:
        for r in csv.DictReader(fd,delimiter=';'):
            if r['UF']=='MG' and r['MUNICIPIO']=='LAGOA SANTA':
                rows.append([r['CODIGOISIMP'],r['RAZAOSOCIAL'],' '.join(r['ENDERECO'].split()),
                             r['BAIRRO'],r['BANDEIRA'],r['DATAVINCULACAO']])
    if not rows:
        raise ValueError('Nenhum posto na consulta da ANP para Lagoa Santa, MG.')
    with (CACHE/(stem+'-ls.csv')).open('w',encoding='utf8',newline='') as fd:
        writer=csv.writer(fd,delimiter=';',lineterminator='\n')
        writer.writerow(['codigo','operador','endereco','bairro','bandeira','vinculo'])
        writer.writerows(sorted(rows))
    print(len(rows),'registros em',fd.name)


def build():
    a,b,n = reference_points()
    ov = list(overture_places())
    osm = list(osm_places())
    points = ov+osm
    compare(points,a,b)
    guide = table('gastronomia.csv')
    fuel = table('postos.csv')
    report = {
        'overture': {'edicao':DATE, 'registros':len(ov),'fontes':stats(ov,'fonte'),
                     'grupos':stats(ov,'grupo')},
        'osm':len(osm),'referencias_cnefe':n,
        'cruzamento':stats(points,'cruzamento'),
        'rever_repeticoes':sum('conferir_duplicata' in p for p in points),
        'guia':{'registros':len(guide),'imagens':stats(guide,'imagem'),
                'ressalvas':sum(bool(r['alerta_guia']) for r in guide)},
        'anp':{'edicao':'2026-12-18','municipio':len(fuel),'bandeiras':stats(fuel,'bandeira')}
    }
    assert len({r['id'] for r in points})==len(points)
    assert len({r['codigo'] for r in guide+fuel})==len(guide)+len(fuel)
    assert all(r['referencia'].startswith('https://turismo.lagoasanta.mg.gov.br/') for r in guide)
    assert len(points)==sum(report['cruzamento'].values())
    (CACHE/'comercio.json').write_text(json.dumps(points,ensure_ascii=False),encoding='utf8')
    (DIR/'cobertura.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(report['cruzamento'])


if __name__=='__main__':
    import argparse
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--anp',action='store_true',help='Extrair a lista atual de postos para comparação.')
    if cli.parse_args().anp:
        latest_fuel()
    else:
        build()

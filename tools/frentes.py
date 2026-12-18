"""Estimate street-facing walls and the type of ground-floor frontage.

Work in the game's X,Z plane in metres. Only anonymous wall indices, road
indices and broad storefront classes leave this stage. No address text,
personal names, house numbers, identifier or individual point is exported.
"""
import csv
import io
import re
from collections import Counter, defaultdict
from functools import lru_cache
from unicodedata import normalize
from zipfile import ZipFile

import numpy as np
import shapely as sh

from amostras import CNEFE
from geo import HW, HD, xyz
from obter import fetch
from vias import PATH, road_line


def dot(a, b):
    return np.einsum('ij,ij->i', a, b)


def magnitude(v):
    return np.hypot(v[:, 0], v[:, 1])


def road_ends(lines, at):
    first = sh.line_interpolate_point(lines, np.maximum(0, at - 2.6))
    last = sh.line_interpolate_point(lines, at + 2.6)
    delta = sh.get_coordinates(last)-sh.get_coordinates(first)
    return delta / np.maximum(.01, magnitude(delta))[:, None]


def exposed(blockers, edge, facing, foot, width):
    """Clear access to the near shoulder, including a pedestrian's width.
    Test the centre line and two edges. Thin offset along the normal keeps
    the rays outside the wall even at an oblique angle.
    """
    delta = foot - edge
    distance = magnitude(delta)
    unit = delta / np.maximum(distance[:, None], .01)
    horizon = foot - unit * np.minimum(width*.5, distance-.15)[:, None]
    side = np.stack((facing[:, 1], -facing[:, 0]), axis=1)
    clear = np.ones(len(edge), dtype=bool)
    for offset in (0, -.36, .36):
        ids = np.flatnonzero(clear)
        if not len(ids):
            break
        move = side[ids]*offset
        start = edge[ids]+facing[ids]*.022+move
        end = horizon[ids]+move
        collision, _ = blockers.query(sh.linestrings(np.stack((start, end), axis=1)), predicate='intersects')
        clear[ids[collision]] = False
    return clear


def walls(buildings, streets, lakes):
    """Pairs of an edge and reachable street. Geometric screen only.
    The clockwise rotation of a positive XZ ring points outside its shell.
    """
    polygons = [sh.Polygon(np.array(b[0]).reshape(-1,2)*.1,
                  [np.array(h).reshape(-1,2)*.1 for h in b[9]]) for b in buildings]
    xy, ids = sh.get_coordinates(sh.get_exterior_ring(polygons), return_index=True)
    starts = np.flatnonzero(ids[:-1] == ids[1:])
    num = starts - np.searchsorted(ids, ids[starts])
    delta = xy[starts+1]-xy[starts]
    lengths = magnitude(delta)
    valid = lengths >= 2.5
    lengths, starts, num = lengths[valid], starts[valid], num[valid]
    centre = (xy[starts]+xy[starts+1])*.5
    along = delta[valid]/lengths[:,None]
    normal = np.stack((along[:,1], -along[:,0]), axis=1)
    normal[~sh.is_ccw(sh.get_exterior_ring(polygons))[ids[starts]]] *= -1
    roads = np.array([road_line(r) if r[1]<PATH else None for r in streets])
    return (polygons, roads, sh.STRtree(polygons + list(lakes)),
            dict(owner=ids[starts], number=num, centre=centre, normal=normal, tangent=along, length=lengths))


def approaches(faces, roads, streets, blockers):
    centre, normal, along = faces['centre'], faces['normal'], faces['tangent']
    lengths, num, ids = faces['length'], faces['number'], faces['owner']
    wall, road = sh.STRtree(roads).query(sh.points(centre), predicate='dwithin', distance=49.)
    lines = roads[road]
    depth = np.array([r[2] for r in streets])[road]
    at = sh.line_locate_point(lines, sh.points(centre[wall]))
    foot = sh.get_coordinates(sh.line_interpolate_point(lines, at))
    link = foot-centre[wall]
    dist = magnitude(link)
    facing = dot(normal[wall], link)/np.maximum(dist,.001)
    parallel = np.abs(dot(along[wall], road_ends(lines, at)))
    gap = dist-depth*.5
    ok = (facing>.54)&(parallel>.39)&(gap>-.12)&(gap<42)
    # Discard intervals occupied by houses, intervening wings or water.
    ok[ok] = exposed(blockers, centre[wall[ok]], normal[wall[ok]], foot[ok], depth[ok])
    # Prefer a broad, nearly parallel face to a narrow wall at the corner.
    unnamed = np.array([not r[5] for r in streets])[road]
    quality = gap + (1-facing)*13 + (1-parallel)*8 - np.minimum(lengths[wall], 16)*.39 + unnamed*3
    it = np.flatnonzero(ok)
    w = wall[it]
    order = np.lexsort((road[it], num[w], quality[it], ids[w]))
    w, it = w[order], it[order]
    return dict(owner=ids[w], wall=w, number=num[w], street=road[it], score=quality[it],
                centre=centre[w], normal=normal[w], tangent=along[w], length=lengths[w],
                foot=foot[it], gap=gap[it], parallel=parallel[it], facing=facing[it])

# The terse codes are shared with the client and the offline GIS exporter.
# The first word of a trade name never appears in the result.
PURPOSE = {
    'bakery': r'PADARIA|PANIFICADORA|PAES|CONFEITARIA',
    'market': r'SUPERMERCADO|MERCEARIA|SACOLAO|HORTIFRUTI|MINIMERCADO|ARMAZEM|MERCADO|ACOGUE',
    'meal': r'RESTAURANTE|CHURRASCARIA|PIZZARIA|CANTINA|MARMITEX|SELF SERVICE',
    'snack': r'CAFETERIA|CAFE|LANCHONETE|SORVETERIA|SORVETE|ACAI|PASTELARIA|HAMBURGUERIA',
    'bar': r'BAR|BOTECO|CHOPERIA|PUB',
    'pharmacy': r'FARMACIA|DROGARIA',
    'repair': r'OFICINA|MECANICA|BORRACHARIA|AUTO PECAS|AUTOPECAS|FUNILARIA|SERRALHERIA|LAVA JATO',
    'beauty': r'BARBEARIA|SALAO|CABELEIREIRO|CABELEIREIRA|BELEZA|ESTETICA|MANICURE',
    'pet': r'PET SHOP|PETSHOP|VETERINARIA|VETERINARIO|PET|RACOES',
    'fitness': r'ACADEMIA|CROSSFIT|PILATES',
    'building': r'CONSTRUCAO|FERRAGENS|TINTAS|MATERIAIS ELETRICOS|VIDRACARIA',
    'fashion': r'ROUPAS|CONFECCAO|MODA|MODAS|BOUTIQUE|CALCADOS',
    'books': r'LIVRARIA|PAPELARIA',
    'office': r'ESCRITORIO|IMOBILIARIA|CONTABILIDADE|ADVOCACIA|ENGENHARIA',
    'shop': r'LOJA|LOJAS|COMERCIO|DISTRIBUIDORA|BAZAR|OTICA|FLORICULTURA'
}
TERMS = {k:re.compile(r'\b(?:'+v+r')\b') for k,v in PURPOSE.items()}
IGNORE = re.compile(r'\b(?:VAGO|VAGA|FECHAD[AO]|SEM USO|ABANDONAD[AO]|DESATIVAD[AO]|LOTE|TERRENO|QUADRA|ESTACIONAMENTO|OBRA|CONSTRUINDO)\b')


def plain(text):
    return normalize('NFKD', text.upper()).encode('ascii', 'ignore').decode('ascii')


@lru_cache(maxsize=4096)
def street_key(text):
    # Ignore street types and prepositions, but keep given names and numerals.
    clean = re.sub(r'[^A-Z0-9 ]', ' ', plain(text.split('·')[0]))
    tokens = clean.split()
    if tokens and tokens[0] in ('RUA','AV','AVENIDA','PRACA','ALAMEDA','RODOVIA','ESTRADA','BECO','TRAVESSA'):
        tokens = tokens[1:]
    return ' '.join(w for w in tokens if w not in ('DE','DA','DO','DAS','DOS','E'))


def group(item):
    if item['NV_GEO_COORD']!='1':
        return ''
    purpose = item['COD_ESPECIE']
    if purpose=='1':
        return 'home'
    if purpose in ('4','5','8'):
        return {'4':'school','5':'health','8':'worship'}[purpose]
    if purpose!='6':
        return ''
    text = plain(item['DSC_ESTABELECIMENTO'])
    if IGNORE.search(text):
        return ''
    for key,test in TERMS.items():
        if test.search(text):
            return key
    if item['NOM_COMP_ELEM1']=='LOJA':
        return 'shop'
    return 'unknown'


def samples():
    data=[]
    with ZipFile(fetch(CNEFE, 'cnefe.zip')) as z:
        with io.TextIOWrapper(z.open(z.namelist()[0]), encoding='utf-8-sig') as raw:
            for record in csv.DictReader(raw, delimiter=';'):
                kind = group(record)
                if not kind:
                    continue
                lng = float(record['LONGITUDE'].replace(',', '.'))
                lat = float(record['LATITUDE'].replace(',', '.'))
                name = street_key(' '.join(record[k] for k in ('NOM_TIPO_SEGLOGR','NOM_TITULO_SEGLOGR','NOM_SEGLOGR')))
                if name:
                    data.append((lng,lat,name,kind))
    lon,lat,names,kinds=zip(*data)
    x,z = xyz(np.asarray(lon), np.asarray(lat))
    inside = (np.abs(x)<HW)&(np.abs(z)<HD)
    return np.column_stack([x,z])[inside], np.asarray(names)[inside], np.asarray(kinds)[inside]

def associate(a, streets, names, evidence):
    """Match a censused point against exposed facades on the same side of
    the named street. Keep ties unresolved. Distances refer to wall segments
    rather than the centres of bounding boxes or city blocks.
    """
    points, address, kind = evidence
    width = a['length']*.5
    start = a['centre']-width[:,None]*a['tangent']
    end = a['centre']+width[:,None]*a['tangent']
    lines = sh.linestrings(np.stack([start,end],axis=1))
    sample, wall = sh.STRtree(lines).query(sh.points(points),predicate='dwithin',distance=15)
    keys = np.asarray([street_key(names[r[5]]) for r in streets])
    same = address[sample]==keys[a['street'][wall]]
    sample, wall = sample[same],wall[same]
    axis = a['foot'][wall]-a['centre'][wall]
    axis /= magnitude(axis)[:,None]
    v = points[sample]-a['centre'][wall]
    lateral = np.abs(dot(v,a['tangent'][wall]))
    depth = dot(v,a['normal'][wall])
    side = dot(a['foot'][wall]-points[sample],axis)
    miss = np.maximum(0,lateral-width[wall])
    eligible = (side>1.12)&(depth> -3.7)&(depth<13.5)&(miss<3.4)&(a['facing'][wall]>.65)
    score = miss*1.5 + np.abs(depth)*.48 + .5*np.maximum(0,-depth-1.35)
    score += .32*lateral/width[wall]+(1-a['parallel'][wall])*2.51
    ok = np.flatnonzero(eligible)
    rank = ok[np.lexsort((wall[ok],score[ok],sample[ok]))]
    seen=defaultdict(dict)
    for n in rank:
        j = wall[n]
        seen[sample[n]].setdefault(a['owner'][j], n)
    chosen=[]
    for i, hits in seen.items():
        top = list(hits.values())
        j = top[0]
        margin = score[top[1]]-score[j] if len(top)>1 else np.inf
        if margin<1.38 or miss[j]>1.08 or score[j]>5.28:
            continue
        chosen.append((wall[j],str(kind[i]),float(score[j]),int(i)))
    return chosen

def stable(a, streets, names, evidence, core):
    """Eight 2 m perturbations around each observation. An alternative
    building in any direction vetoes the match, even if the rest agree.
    """
    points, street, use = evidence
    hits = np.zeros(len(use), dtype=np.int8)
    candidate = np.full(len(use), -1, dtype=int)
    for wall, _, _, sample in core:
        candidate[sample] = wall
    for step in range(8):
        angle = step*np.pi/4
        offset = 2*np.array([np.cos(angle),np.sin(angle)])
        trial = associate(a, streets, names, (points+offset,street,use))
        for j, _, _, i in trial:
            k = candidate[i]
            if k<0:
                continue
            if a['owner'][j]!=a['owner'][k]:
                candidate[i] = -1
            elif a['number'][j]==a['number'][k]:
                hits[i] += 1
    return [(k,tag,cost) for k,tag,cost,i in core if candidate[i]>=0 and hits[i]>=6]

def free_depth(faces, polygons, streets, roads, lakes):
    """Clear rectangular volume for lintels, balconies and awnings.
    The column includes the complete span of the storefront. Protect the
    carriageway even where no connecting pavement has been inferred.
    """
    drive = [r.buffer(s[2]*.5, quad_segs=3) for s,r in zip(streets,roads) if r is not None]
    obstacles = sh.STRtree(polygons+list(lakes)+drive)
    centre, normal = faces['centre'], faces['normal']
    tangent, length = faces['tangent'], faces['length']
    width = np.minimum(7.25, .478*length)[:,None]
    left, right = centre-width*tangent, centre+width*tangent
    usable = np.zeros(len(length))
    active = np.arange(len(length))
    for d in (.16,.36,.59,.86,1.27,1.84,3.6,7.2,12):
        lo, hi = left[active], right[active]
        n = normal[active]
        rectangles = sh.polygons(np.stack([lo+.012*n,hi+.012*n,hi+n*d,lo+n*d],axis=1))
        collisions, _ = obstacles.query(rectangles, predicate='intersects')
        active = np.delete(active, np.unique(collisions))
        usable[active] = d
    return usable

def choose(buildings, faces, reach, a, stable_points, raw):
    """Prefer reachable public fronts to side walls. Behind other buildings
    keep a door towards the yard, but do not claim a street connection.
    """
    owner, wall = a['owner'], a['wall']
    street = a['street']
    votes = defaultdict(Counter)
    uses = defaultdict(set)
    businesses = {int(owner[k]) for k,tag,_,_ in raw if tag!='home'}
    for k, tag, cost in stable_points:
        i = int(owner[k])
        if tag not in ('home','unknown'):
            uses[int(wall[k])].add(tag)
        votes[i][int(wall[k])] += (1 if tag=='home' else 2)/(1+cost*.23)
    # Short or blocked faces are less attractive. A building's front has
    # one wall index even if its road consists of multiple OSM segments.
    cost = a['score'] + np.maximum(0, .87-reach[wall])*2.4
    for j in range(len(wall)):
        suggestion = votes.get(int(owner[j]))
        if suggestion:
            cost[j] -= min(13, max(0, 7*suggestion[int(wall[j])]))
    eligible = np.flatnonzero(reach[wall]>.12)
    order = eligible[np.lexsort((street[eligible], wall[eligible], cost[eligible], owner[eligible]))]
    chosen, first = np.unique(owner[order], return_index=True)
    # Long, open wall of an interior courtyard. No garage or sidewalk claims.
    width = faces['length']
    courtyard = np.minimum(reach,7.2)+.33*np.minimum(width,14)
    by_yard = np.lexsort((faces['number'], -courtyard, faces['owner']))
    inside, initial = np.unique(faces['owner'][by_yard], return_index=True)
    front = np.full(len(buildings), -1, dtype=np.int64)
    front[inside] = by_yard[initial]
    via = np.full(len(buildings), -1, dtype=np.int64)
    front[chosen] = wall[order[first]]
    via[chosen] = street[order[first]]
    public = Counter()
    result=[]
    corrected=0
    for i,b in enumerate(buildings):
        j, r = front[i], via[i]
        if j<0 or reach[j]<.12:
            result.append([-1,-1,0])
            continue
        row=[int(faces['number'][j]), int(r), round(100*reach[j])]
        # Keep named and explicitly mapped uses intact. Avoid inventing a
        # ground-floor shop by extrapolating a census point on a rear wall.
        if b[5] not in (0,3) and not b[7] and b[2] in (0,1,2,3) and r>=0 and i in votes and votes[i][int(j)]:
            tags=uses[int(j)]
            tag=next(iter(tags)) if len(tags)==1 else ''
            if len(tags)>1 and not tags.intersection(('health','school','worship')):
                tag='mixed'
            if tag:
                row.append(tag)
                public[tag]+=1
                if b[2]!=1:
                    b[2] = 4 if tag=='worship' else 5 if tag in ('school','health') else 2
            elif b[2]==2 and i not in businesses:
                b[2]=0
                corrected+=1
        result.append(row)
    print('Frentes', len(chosen), 'com uso', sum(public.values()), public, 'lojas procedurais retiradas', corrected)
    return result

def estimate(buildings, features, lakes):
    streets, names = features['roads'], features['names']
    water = [sh.Polygon(np.array(l['xy']).reshape(-1,2)*.1,
                         [np.array(h).reshape(-1,2)*.1 for h in l['holes']]) for l in lakes]
    polygons, roads, blockers, faces = walls(buildings, streets, water)
    depth = free_depth(faces, polygons, streets, roads, water)
    a = approaches(faces, roads, streets, blockers)
    evidence = samples()
    matches = associate(a, streets, names, evidence)
    reliable = stable(a, streets, names, evidence, matches)
    return choose(buildings, faces, depth, a, reliable, matches)

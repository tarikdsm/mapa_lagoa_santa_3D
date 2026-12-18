"""Bake a compact, reproducible city. No household records or photographs in geometry."""
from __future__ import annotations

from collections import Counter
import gzip
import json
import math
import random

import numpy as np
import shapely as sh
from PIL import Image

from amostras import footprints
from geo import (CACHE, OUT, E, N, W, D, HW, HD, ZERO, STEP, LONLAT, parts, decimetres, save)
from terreno import relief, textures, trees, HORIZON, FARSTEP
from cobertura import surface_cover
from vias import collect, road_line, PATH
from lacunas import INFERRED, separate, recover, hotel_uses, overlaps
from frentes import estimate as frontages
from luzes import street_lights

DATASETS = ['OpenStreetMap', 'Google Open Buildings', 'Microsoft ML Buildings', 'complemento local estimado', INFERRED]
HEIGHTS = ['pavimentos/altura informados', 'Open Buildings Temporal', 'estimativa procedural']
STYLES = ['casa','edifício','comércio','galpão','igreja','institucional','hotel','cobertura']


def remove_conflicts(poly, index, blockers):
    hits = index.query(poly, predicate='intersects')
    if not len(hits):
        return poly
    result = poly.difference(sh.union_all(blockers[hits]))
    if result.is_empty or result.area < max(10, poly.area*.4):
        return None
    p = max(parts(result), key=lambda g: g.area, default=None)
    if p is None or p.area < 10:
        return None
    return p.simplify(.27)


def classify(kind, name, area, height, score, rng):
    if kind in ('church', 'cathedral', 'chapel', 'religious') or 'igreja' in (name or '').lower():
        return 4
    if kind in ('civic','hospital','school','university','government','kindergarten'):
        return 5
    if kind in ('roof','carport'):
        return 7
    if kind == 'hotel' or 'hotel' in (name or '').lower():
        return 6
    if (area > 540 and height < 11.5 and score < .4) or kind in ('industrial','hangar','warehouse'):
        return 3
    if height > 9.65 or kind == 'apartments':
        return 1
    if kind in ('retail','commercial','office','supermarket') or (area>37 and rng.random() < min(.96, score*2.8)):
        return 2
    return 0


def city_blocks(polys, info, samples, roads, lakes, zones, rgb):
    masks = [r.buffer(.30, quad_segs=2) for r in roads]
    masks += [w.buffer(.45, quad_segs=2) for w,*_ in lakes]
    masks += [sh.Polygon(np.array(r).reshape(-1, 2)*.1).buffer(0) for t,_,r in zones if t in ('pitch',)]
    masks = np.asarray(masks, dtype=object)
    check = sh.STRtree(masks)
    centres, heights, support = samples['centres'], samples['heights'], samples['support']
    business = samples['business']
    buildings, geometries = [], []
    flags = Counter()
    for j, (poly, row) in enumerate(zip(polys, info)):
        uid, given, kind, name, source, confidence = row
        x, z = centres[j]
        p = remove_conflicts(poly, check, masks)
        if p is None:
            flags['conflito'] += 1
            continue
        if p != poly:
            flags['recortados'] += 1
        p = sh.set_precision(p, .1)
        if not isinstance(p, sh.Polygon) or p.area < 10:
            flags['geometria'] += 1
            continue
        # Keep decimetre coordinates but restore floating precision for subsequent buffers.
        p = sh.orient_polygons(sh.set_precision(p, 0.))
        rng = random.Random(uid)
        source_id = DATASETS.index(source)
        area = p.area
        score = float(business[int((z+HD)//16), int((x+HW)//16)])
        y = float(heights[j])
        origin = 1
        if given and 2 < given < 130:
            y, origin = float(given), 0
        elif y < 2.1:
            y, origin = 3.1+rng.random()*.9, 2
            if area > 330:
                y += 2.1
            elif area > 98 and rng.random() < .31:
                y += 2.8
        if y < 2.82:
            y = 2.82
            flags['altura_mínima'] += 1
        # Avoid turning little outbuildings under the edge of a high-rise raster into towers.
        if origin==1 and y>10 and area<42 and support[j]<.68:
            y, origin = 3.6, 2
            flags['correção_pequenos'] += 1
        use = classify(kind, name, area, y, score, rng)
        i, k = int((x+HW)//2), int((z+HD)//2)
        patch = rgb[max(0,k-1):k+2,max(0,i-1):i+2]
        r,g,b = patch.mean(axis=(0,1))
        # Approximate roof material by the colour of the registered orbital sample.
        clay = r - g > 14 and r > b*1.095
        roof = (0 if clay else (1 if r+g+b>475 else 2))
        if use in (0,4) and not clay and r<126 and rng.random()<.29:
            roof = 0
        ring = decimetres(p.exterior)[:-2]
        if len(ring)<6:
            continue
        holes = [decimetres(inner)[:-2] for inner in p.interiors if sh.Polygon(inner).area > 6]
        buildings.append([ring, round(y*10), use, roof, origin, source_id, int(rng.random()*65536),
                          name or '', uid, holes])
        geometries.append(p)
    print('Edifícios', len(buildings),flags,Counter(b[4] for b in buildings),Counter(b[2] for b in buildings))
    return buildings, geometries, flags


def local_details(buildings, geometries, masks, lakes):
    """Small estimated street fronts for the gap in the MG-010 footprint coverage.

    Establishment names are attested at the intersection in CNEFE 2022.
    These placements are design estimates along the public OSM road bearing.
    """
    dx, dz = .472, -math.sqrt(1-.472**2)
    def at(a, b):
        return (-1940.31 + dx*a-dz*b, 1026.12 + dz*a+dx*b)
    shop = next(b for b in buildings if b[8]=='e4369ec9-e090-46b9-90a5-b30fcdb0eed2')
    shop[7] = 'Takono'
    obstacles=np.array([*geometries,*masks,*(p for p,*_ in lakes)],dtype=object)
    check=sh.STRtree(obstacles)
    for name, uid, kind, height, corners in [
        ('Igreja Unida','ls-igreja',4,6.7,[(1.7,8.45),(11.9,8.45),(11.9,20),(7.6,20),(7.6,16),(1.7,14.3)]),
        ('Distribuidora do Paulinho','ls-distribuidora',2,6.9,[(12,9.1),(20.1,9.1),(20.1,21.6),(12,21.6)]),
        ('Lagoa Santa Imóveis','ls-imoveis',2,5.1,[(31.4,12.7),(42.4,12.7),(42.4,20.6),(31.4,20.6)]),
    ]:
        p=sh.orient_polygons(sh.Polygon([at(s,t) for s,t in corners]))
        p=remove_conflicts(p,check,obstacles)
        assert p is not None
        p=sh.orient_polygons(sh.set_precision(sh.set_precision(p,.1),0.))
        buildings.append([decimetres(p.exterior)[:-2],int(round(height*10)),kind,2,2,3,
                          17000+len(buildings),name,uid,[]])
        geometries.append(p)


def counts(entries, idx, labels):
    c = Counter(b[idx] for b in entries)
    return {name:c[i] for i,name in enumerate(labels)}


def build():
    features, masks, lakes = collect()
    polys, info = footprints()
    s = np.load(CACHE/'amostras.npz')
    assert len(polys) == len(s['heights'])
    _, shores = relief(lakes, features)
    rgb = textures(s)
    buildings, valid, flags = city_blocks(polys, info, s, masks, lakes, features['zones'], rgb)
    flags.update(separate(buildings, valid, info))
    local_details(buildings, valid, masks, lakes)
    extra = [sh.Polygon(np.array(r).reshape(-1,2)*.1).buffer(.4) for name,_,r in features['zones']
             if name in ('pitch','swimming_pool') and len(r)>=6]
    # The loop partly follows existing streets. Do not double-count road lengths.
    extra.append(sh.LineString(np.asarray(features['olhos']).reshape(-1,2)/10).buffer(2.14))
    protected = [*extra, *masks, *(p for p,*_ in lakes)]
    flags['inferidos por presença'] = recover(buildings, valid, protected, s['trees'], rgb, DATASETS.index(INFERRED))
    # Precision snapping can move a new vertex slightly outside its initial envelope.
    flags.update(separate(buildings, valid, info))
    hotel_uses(buildings, valid, features['points'])
    overlaps(valid)
    n_trees = trees(s, valid, masks, lakes,extra)
    lakes_out = [dict(id=uid, name=title, level=y, xy=decimetres(p.exterior)[:-2],
                      holes=[decimetres(h)[:-2] for h in p.interiors], area=round(p.area))
                 for p, title, uid, y in shores]
    length = [road_line(r).length for r in features['roads']]
    mapped=[(n,r) for n,r in zip(length,features['roads']) if r[0]>0]
    fronts = frontages(buildings, features, lakes_out)
    lights, total = street_lights(features, verbose=True)
    flags['pontos IP no recorte'] = total
    flags['pontos IP associados a vias'] = sum(r[3] for r in lights)
    flags['bases de iluminação candidatas'] = len(lights)
    flags['frentes com via'] = sum(r[1]>=0 for r in fronts)
    flags['frentes com ramo estimado'] = sum(len(r)==4 for r in fronts)
    metric = dict(roads=len(length), km=round(sum(length)/1000,2),
                  osmSections=len(mapped), osmKm=round(sum(n for n,_ in mapped)/1000,2),
                  drivableKm=round(sum(n for n,r in zip(length,features['roads']) if r[1]<PATH)/1000,2),
                  streetNames=len([n for n in features['names'] if n]),
                  buildings=len(buildings), trees=n_trees, water=len(lakes_out),
                  byFootprint=counts(buildings,5,DATASETS), byHeight=counts(buildings,4,HEIGHTS),
                  byUse=counts(buildings,2,STYLES), processing=dict(flags))
    meta = dict(format=1, name="Lagoa Santa • MG", epsg=32723, origin=[E,N,ZERO], limits=LONLAT,
                width=W, depth=D, step=STEP, horizon=HORIZON, farStep=FARSTEP, coverStep=4, stats=metric)
    save(OUT/'manifesto.json', meta)
    world = {**features,'buildings':buildings,'lakes':lakes_out,'fronts':fronts,'lights':lights}
    surface_cover(world, s, rgb)
    payload = json.dumps(world, separators=(',',':'), ensure_ascii=False, allow_nan=False).encode()
    (OUT/'cidade.json.gz').write_bytes(gzip.compress(payload, compresslevel=9, mtime=0))
    print('Estatísticas',metric)


if __name__ == '__main__':
    build()

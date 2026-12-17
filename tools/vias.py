"""OSM features into compact metre-based geometry. Road widths are inferred unless tagged."""
from __future__ import annotations
import re
from collections import Counter
import numpy as np
import shapely as sh
from shapely.geometry import shape, Polygon
from geo import CACHE, CLIP, local, parts, decimetres, load
from olhos import loop as olhos_loop

# Index into the road material table shared by the simulation and renderer.
MAIN = 0
AVENUE = 1
LOCAL = 2
ACCESS = 3
DIRT = 4
PATH = 5
CYCLE = 6
RUNWAY = 7
TAXI = 8
STYLES = {
    'motorway':(MAIN, 9.3), 'trunk':(MAIN, 8.9), 'primary':(MAIN, 8.6),
    'secondary':(AVENUE, 8.2), 'tertiary':(AVENUE, 7.8), 'unclassified':(LOCAL, 6.9),
    'residential':(LOCAL, 6.6), 'living_street':(LOCAL,5.5), 'service':(ACCESS,4.5),
    'road':(LOCAL,6.4), 'track':(DIRT,3.7), 'footway':(PATH,1.85), 'path':(PATH,1.45),
    'steps':(PATH,1.8), 'pedestrian':(PATH,3.5), 'cycleway':(CYCLE,2.4),
    'runway':(RUNWAY,30), 'taxiway':(TAXI,14)
}


def number(text):
    try:
        return float(str(text).split(';')[0].strip().removesuffix('m').replace(',', '.'))
    except (ValueError, TypeError):
        return 0


def roadspec(tags):
    road = tags.get('highway', tags.get('aeroway', ''))
    link = road.endswith('_link')
    if road.removesuffix('_link') not in STYLES or tags.get('area') == 'yes':
        return
    kind, width = STYLES[road.removesuffix('_link')]
    if tags.get('tunnel') in ('yes','building_passage'):
        return
    lanes = min(6, int(number(tags.get('lanes'))))
    one = tags.get('oneway') in ('yes','1','true','-1') or tags.get('junction') == 'roundabout'
    if kind == MAIN and one:
        width = 7.2
    if one and kind in (AVENUE, LOCAL):
        width = 5.6
    if link:
        width = 5.3
    if lanes and kind <= ACCESS:
        width = max(width if lanes > 1 else 4.4, 3.35 * lanes + .35)
    if tags.get('surface') in ('dirt','earth','gravel','ground','unpaved','sand','fine_gravel') and kind <= DIRT:
        kind = DIRT
    if 'width' in tags:
        w = number(tags['width'])
        if 1 <= w <= 52:
            width = w
    if road in ('cycleway','footway','path') and tags.get('bicycle') == 'designated':
        kind = CYCLE
    return (kind, round(width,1), (lanes or (2 if width>6.2 else 1)) if kind<=LOCAL else 1, one)


def smooth(line):
    """Cubic transition through every survey node. Limit perpendicular drift to 45 cm."""
    pts = np.asarray(line.coords)
    if len(pts) < 3:
        return line
    delta = np.diff(pts, axis=0)
    size = np.linalg.norm(delta, axis=1)
    if size.min() < .01:
        return line
    unit = delta / size[:,None]
    controls = np.vstack([unit[0], (unit[:-1]+unit[1:])*.5, unit[-1]])
    if line.is_ring:
        controls[0]=controls[-1]=(unit[0]+unit[-1])*.5
    result = [pts[0]]
    for i,l in enumerate(size):
        if l > 2.5:
            d0, d1 = controls[i]-unit[i], controls[i+1]-unit[i]
            if max(d0@d0,d1@d1) > .00015:
                for t in np.linspace(0, 1, min(12, max(3, int(l/3)))+1)[1:-1]:
                    d = (d0*(1-t)-d1*t)*t*(1-t)*l
                    result.append(pts[i]+t*delta[i]+d*min(1,.45/max(.001,np.linalg.norm(d))))
        result.append(pts[i+1])
    curve=sh.LineString(result)
    return curve if curve.is_simple or not line.is_simple else line


def promenade(roads):
    # Ordered road sections around the central lagoon. Negative IDs reverse traversal.
    order = [237668689,30598456,756296005,-181367240,181367241,9510042,756296022,181362913,
             -237668687,-237668688,237668685,740568636,756295993,756295979,181362914,
             1031847297,-738092207,-237668692]
    by_id={r[0]:r for r in roads}
    xy=[]
    for oid in order:
        p=road_line(by_id[abs(oid)])
        if oid<0:
            p=p.reverse()
        if xy:
            assert sh.Point(xy[-1]).distance(sh.Point(p.coords[0])) < 11, oid
        xy.extend(p.coords)
    area=sh.Polygon(xy).buffer(0)
    path=area.buffer(-5.05,quad_segs=6).simplify(.12)
    promenade=area.buffer(-6.99,quad_segs=6).simplify(.12)
    # Long curve divided at regular distances for culling and height sampling.
    ring=sh.orient_polygons(path).exterior
    walk=sh.orient_polygons(promenade).exterior
    return ring,walk


def collect(refine_lakes=True):
    roads, road_masks, lakes, districts, points, zones, names = [], [], [], [], [], [], []
    marked = set()
    for id_, tags, geom in load(CACHE/'osm.json'):
        g = local(shape(geom))
        if not g.intersects(CLIP):
            continue
        if not g.is_valid:
            g = sh.make_valid(g)
        label = tags.get('name') or tags.get('ref') or ''
        if g.geom_type == 'LineString' and (spec := roadspec(tags)):
            kind, width, lanes, one = spec
            for seg in parts(g.intersection(CLIP), 'LineString'):
                if seg.length < 1:
                    continue
                if tags.get('oneway') == '-1':
                    seg = seg.reverse()
                seg = smooth(seg)
                flags = (int(one) | int(tags.get('junction')=='roundabout')*2 |
                         int(tags.get('bridge')=='yes')*4 | int(tags.get('sidewalk')=='no')*8)
                name = label
                if tags.get('ref') == 'MG-010' and name != 'MG-010':
                    name = name + ' · MG-010'
                if name not in names:
                    names.append(name)
                entry=[int(id_[1:]),kind,width,lanes,flags,names.index(name),decimetres(seg)]
                roads.append(entry)
                road_masks.append(road_line(entry).buffer(width/2,quad_segs=4))
            continue
        if not isinstance(g, sh.Point):
            if tags.get('natural') == 'water' or tags.get('waterway') == 'riverbank' or tags.get('landuse') in ('reservoir','basin'):
                if isinstance(g, sh.LineString) and g.is_ring:
                    g = Polygon(g)
                for p in parts(g.intersection(CLIP)):
                    if p.area > 65:
                        lakes.append((p.simplify(.38), label, id_))
                continue
            category = tags.get('leisure',tags.get('landuse',tags.get('amenity','')))
            if category in ('pitch','park','playground','parking','cemetery','recreation_ground','square','garden','swimming_pool'):
                for p in parts(g.intersection(CLIP)):
                    if 18 < p.area < 200000:
                        zones.append([category, label, decimetres(p.simplify(.4).exterior)[:-2]])
        c = g.intersection(CLIP).representative_point()
        x, z = round(c.x,1), round(c.y,1)
        if tags.get('place') in ('neighbourhood','suburb','quarter','village','locality','city','town') and label:
            districts.append([label,x,z])
        if isinstance(g, sh.Point) and tags.get('highway') in ('crossing','traffic_signals','bus_stop','stop'):
            points.append([tags['highway'],x,z,label])
        elif isinstance(g, sh.Point) and tags.get('natural') == 'tree':
            points.append(['tree',x,z,''])
        elif isinstance(g, sh.Point) and tags.get('power') == 'pole':
            points.append(['pole',x,z,''])
        elif label and any(k in tags for k in ('amenity','tourism','historic','shop','leisure','sport','man_made','aeroway')):
            key = (label, round(x/30), round(z/30))
            if key not in marked and not re.match(r'^\d+$',label):
                category = next(tags[k] for k in ('amenity','tourism','historic','shop','leisure','sport','man_made','aeroway') if k in tags)
                points.append([category,x,z,label])
                marked.add(key)
    # A relation may already contain the member way. Keep a single surface for each lake.
    cleaned = []
    for p, title, id_ in sorted(lakes, key=lambda k: -k[0].area):
        if any(l.contains(p.representative_point()) for l, *_ in cleaned):
            continue
        cleaned.append((p, title, id_))
    bike,walk=promenade(roads)
    olhos=olhos_loop(roads)
    print('Olhos d’Água · caminhada',round(olhos.length,1))
    print('Orla',round(bike.length,1),round(walk.length,1))
    for i,(ring,kind,title,width) in enumerate([(bike,CYCLE,'Ciclovia da orla',2.0),(walk,PATH,'Calçadão da orla',1.82)]):
        names.append(title)
        points_ring=np.asarray(ring.coords)
        for index in range(0,len(points_ring)-1,24):
            part=sh.LineString(points_ring[index:index+25])
            entry=[-1-i,kind,width,1,16,len(names)-1,decimetres(part)]
            roads.append(entry)
            road_masks.append(road_line(entry).buffer(width/2,quad_segs=4))
    if refine_lakes:
        from margens import refine
        cleaned = refine(cleaned,road_masks)
    print('Vias',len(roads),Counter(r[1] for r in roads), 'nomes',len(names))
    print('Águas',[(title, id_, round(shp.area)) for shp,title,id_ in cleaned[:7]])
    print('Outros',len(zones),len(points),len(districts))
    return dict(roads=roads, names=names, districts=districts, points=points, zones=zones,
                circuit=decimetres(bike), olhos=decimetres(olhos)), road_masks, cleaned


def road_line(a):
    return sh.LineString(np.array(a[6]).reshape((-1,2)) * .1)


if __name__=='__main__':
    collect()

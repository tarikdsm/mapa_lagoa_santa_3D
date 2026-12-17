"""Keep a small local map excerpt plus its public IDs. No OSM account data."""
from collections import Counter
import json
import osmium
from geo import CACHE, LONLAT, save

KEYS = ('highway', 'aeroway', 'natural', 'water', 'place', 'landuse', 'leisure', 'tourism',
        'amenity', 'sport', 'man_made', 'bridge', 'historic', 'barrier', 'building', 'power',
        'office', 'shop', 'waterway', 'public_transport', 'junction', 'railway')
EXTRA = ('name', 'alt_name', 'ref', 'surface', 'sidewalk', 'cycleway', 'height', 'width',
         'lanes', 'lanes:forward', 'lanes:backward', 'building:levels', 'oneway', 'layer',
         'maxspeed', 'lit', 'access', 'tunnel', 'service', 'area', 'traffic_calming', 'leaf_type')
west, south, east, north = LONLAT


def inside(p):
    return (p.valid() and west-.006 < p.lon < east+.006 and south-.006 < p.lat < north+.006)


def extract():
    records = []
    factory = osmium.geom.GeoJSONFactory()
    source = (osmium.FileProcessor(str(CACHE / 'sudeste.osm.pbf')).with_locations()
              .with_areas(osmium.filter.KeyFilter('natural', 'water', 'landuse', 'leisure', 'amenity'))
              .with_filter(osmium.filter.KeyFilter(*KEYS)))
    for ob in source:
        try:
            if ob.is_node():
                if not inside(ob.location):
                    continue
                geometry = {'type': 'Point', 'coordinates': [ob.lon, ob.lat]}
            elif ob.is_way():
                if len(ob.nodes) < 2:
                    continue
                if not inside(ob.nodes[0].location) and not inside(ob.nodes[-1].location):
                    if len(ob.nodes) < 15 or not any(inside(nd.location) for nd in ob.nodes):
                        continue
                geometry = json.loads(factory.create_linestring(ob.nodes))
                if ob.is_closed() and not ob.tags.get('highway') and not ob.tags.get('barrier'):
                    geometry = {'type': 'Polygon', 'coordinates': [geometry['coordinates']]}
            elif ob.is_area() and not ob.from_way():
                outer = next(iter(ob.outer_rings()), None)
                if outer is None or not inside(outer[0].location):
                    continue
                geometry = json.loads(factory.create_multipolygon(ob))
            else:
                continue
        except (osmium.InvalidLocationError, RuntimeError):
            continue
        tags = {k: v for k, v in ob.tags if k in KEYS + EXTRA}
        code = 'r' + str(ob.orig_id()) if ob.is_area() else ob.type_str() + str(ob.id)
        records.append([code, tags, geometry])
    records.sort(key=lambda a: a[0])
    print('OSM', len(records), Counter(o[2]['type'] for o in records))
    save(CACHE / 'osm.json', records)


if __name__ == '__main__':
    extract()

"""Package a small, attributed sequence of public CC BY-SA 360° panoramas."""
from geo import CACHE, LONLAT, HW, HD, OUT, xyz, load, save
from obter import fetch
from urllib.parse import urlencode

URL = 'https://api.panoramax.xyz/api/search?'
# Limit to the original selection, so newly added photos are not downloaded on a rebuild.
SERIES = {'af695585-c6e1-4692-980b-4df175c0b346', 'c0b1f0ba-1c96-4804-8335-dca7bf1ec2dd'}


def build():
    data = load(fetch(URL+urlencode({'bbox': ','.join(str(v) for v in LONLAT), 'limit': 500}), 'panoview.json'))
    dest = OUT / '360'
    dest.mkdir(exist_ok=True)
    records = []
    for p in data['features']:
        details = p['properties']
        x, z = xyz(*p['geometry']['coordinates'])
        if (p['collection'] not in SERIES or details['license'] != 'CC-BY-SA-4.0'
                or abs(x) > HW or abs(z) > HD or details['pers:interior_orientation']['field_of_view'] != 360):
            continue
        url = p['assets']['sd']['href']
        name = p['id'] + '.jpg'
        target = dest / name
        assert url.startswith("https://panoramax.openstreetmap.fr/derivates/") and target.parent == dest
        if not target.exists():
            b = fetch(url, name).read_bytes()
            assert b.startswith(b'\xff\xd8') and len(b) > 30000
            target.write_bytes(b)
        # The contributor's GoPro has its optical centre facing the left side
        # of the car in both sequences. The driving axis is near u=0.740.
        records.append(dict(id=p['id'], x=round(x, 2), z=round(z, 2), opticalOffset=86.4,
                            yaw=details['view:azimuth'], author=details['geovisio:producer'],
                            date=details['datetime'][:10], license=details['license'],
                            collection=p['collection'], source=url))
    # Stay on one carriageway for the outbound leg and reverse for the return.
    records.sort(key=lambda r: (r['yaw']>230, -r['z'] if r['yaw']>230 else r['z']))
    print('Fotos', len(records))
    save(dest / 'index.json', records)


if __name__ == '__main__':
    build()

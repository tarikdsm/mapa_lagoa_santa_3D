"""Place street lights on the modeled kerbs using the municipal inventory.
No map image, street address or lighting asset identifier is stored in the game.
"""
from collections import Counter
import hashlib
import re
from subprocess import check_output
from unicodedata import normalize

import numpy as np
import shapely as sh

from geo import HW, HD, xyz
from obter import fetch
from vias import PATH, road_line

SOURCE = 'https://www.lagoasanta.mg.gov.br/attachments/article/10487/ANEXO%207%20-%20Resumo%20cadastro%20IP%20L%20Sta%2004-2024.pdf'
SHA = 'aa95352abff07696440b85674b9d74affd76fd7cf753bc5e1416cf2cd47a6361'


def inventory(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA:
        raise ValueError('Esperado o anexo da iluminação de abril de 2024.')
    raw = check_output(['pdftotext', '-layout', '-enc', 'UTF-8', str(path), '-']).decode('utf8')
    # Numeric text in the source mixes periods, commas, omitted decimal
    # separators, a leading zero, and unsigned magnitudes in the SW quadrant.
    pattern = re.compile(r'\s*(\d+)\s+\d+\s+(?:6\s+)?-?\s*(19|15)([\d.,]+)[,.\s]+-?\s*0?43([\d.,]+)\s+(.*)')
    coords, ids = [], set()
    for line in raw.splitlines():
        m = pattern.fullmatch(line)
        if not m:
            continue
        row, degrees, lat, lon, street = m.groups()
        ids.add(int(row))
        lat, lon = [re.sub(r'\D', '', s) for s in (lat, lon)]
        if degrees != '19' or not lat or not lon:
            continue
        x, z = xyz(float('-43.'+lon), float('-19.'+lat))
        if abs(x) < HW and abs(z) < HD:
            coords.append((x,z,street))
    missing=set(range(1,17051))-ids
    if missing:
        raise ValueError(f'Falha na extração da tabela de iluminação. Linhas {sorted(missing)[:12]}')
    return coords

def label(name):
    s = normalize('NFD', name.casefold()).encode('ascii', 'ignore').decode()
    return ' '.join(t for t in re.findall(r'[a-z0-9]+', s)
                    if t not in {'avenida','rua','alameda','travessa','rodovia','av','praca','de','do','da','dos','das','r'})


def street_lights(features, verbose=False):
    """Return road, station in dm, bank and source count. Score the curb,
    not the axis, so the near side of a divided avenue wins. Reject points
    beyond kerb distance, inside parks/squares, or without an eligible road."""
    rows = inventory(fetch(SOURCE,'ip2024.pdf'))
    roads = features['roads']
    indices = np.array([i for i,r in enumerate(roads) if r[1]<PATH])
    lines = np.array([road_line(roads[i]) for i in indices])
    names = [label(features['names'][r[5]].split(' · ')[0]) for r in roads]
    titles = [' '+label(name)+' ' for _,_,name in rows]
    points = sh.points([p[:2] for p in rows])
    a, b = sh.STRtree(lines).query(points,predicate='dwithin',distance=12.)
    ix = indices[b]
    w = np.array([r[2] for r in roads])[ix]*.5
    street = lines[b]
    s = sh.line_locate_point(street, points[a])
    foot = sh.line_interpolate_point(street, s)
    before = sh.line_interpolate_point(street, np.maximum(0.,s-.045))
    after = sh.line_interpolate_point(street, s+.045)
    # Signed lateral displacement in the game's X,Z frame.
    dx, dz = (sh.get_coordinates(after)-sh.get_coordinates(before)).T
    length = np.maximum(np.hypot(dx,dz),1e-7)
    x, z = (sh.get_coordinates(points[a])-sh.get_coordinates(foot)).T
    cross = (z*dx-x*dz)/length
    along = np.abs(x*dx+z*dz)/length
    shift = np.hypot(np.abs(cross)-w-.55,along)
    named = np.array([bool(names[i]) and (' '+names[i]+' ') in titles[j] for i,j in zip(ix,a)])
    kind = np.array([r[1] for r in roads])[ix]
    score = shift + .43*along + (kind>=3)*1.45 - 3.15*named
    candidates = (shift<=5.4)&(along<3.7)&(w>=1.18)&(np.abs(cross)<w+5.0)
    groups = {}
    used = set()
    for k in np.lexsort((ix,score)):
        if not candidates[k] or a[k] in used:
            continue
        used.add(a[k])
        groups.setdefault(int(ix[k]),[]).append((float(s[k]),float(cross[k])))

    results, clustered, reassigned = [], 0, 0
    for i, values in sorted(groups.items()):
        bank = {-1:[],1:[]}
        for at, side in sorted(values):
            # A point very close to the axis has an unreliable side. Prefer a
            # consistent row of lamps, but retain evidence of alternating banks.
            if abs(side)<1.1:
                votes = [np.sign(t) for station,t in values if abs(station-at)<87 and abs(t)>1.4]
                if len(votes)>=2 and abs(sum(votes))>.74*len(votes):
                    reassigned += int(side*sum(votes)<0)
                    side = sum(votes)
            sign = 1 if side>=0 else -1
            buckets = bank[sign]
            if not buckets or at-buckets[-1][0]>4.15:
                buckets.append([])
            buckets[-1].append(at)

        for sign, buckets in bank.items():
            for group in buckets:
                station = round(10*np.median(group))
                results.append([i,station,sign,len(group)])
                clustered += int(len(group)>1)
    if verbose:
        print('no recorte',len(rows),'associados',len(used),'bases',len(results),
              'grupos múltiplos',clustered,'lado por vizinhança',reassigned)
        print('luzes por base',Counter(r[-1] for r in results))
    return results, len(rows)

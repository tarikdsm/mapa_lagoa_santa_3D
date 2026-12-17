"""Conservative recovery of missing volumes from Open Buildings Temporal.

Every extra outline is identified separately. Its geometry comes from a
probability field, never from the shape of a supposed house on a vacant lot.
"""
from collections import Counter
import numpy as np
import rasterio as rio
from rasterio.features import shapes
import shapely as sh
from shapely.geometry import shape
from scipy import ndimage as ndi

from geo import CACHE, HW, HD, CLIP, parts, decimetres
from terreno import mask

INFERRED = 'Open Buildings Temporal • polígono inferido'


def separate(buildings, polys, info):
    """Remove genuine overlaps before the roof and collision meshes are built."""
    confidence = {r[0]: r[-1] for r in info}
    def priority(index):
        b = buildings[index]
        return (b[5] not in (0,3), -(confidence.get(b[8]) or .50), -polys[index].area, b[8])
    ix = sh.STRtree(polys)
    done, removed = set(), set()
    stats = Counter()
    for j in sorted(range(len(polys)), key=priority):
        shape_ = polys[j]
        rivals = [polys[k] for k in ix.query(shape_, predicate='intersects')
                  if k in done and shape_.intersection(polys[k]).area > .00001]
        if rivals:
            mask_ = sh.union_all(rivals).buffer(.103, quad_segs=2)
            g = shape_.difference(mask_)
            p = max(parts(sh.set_precision(g,.1)),key=lambda a:a.area,default=None)
            if p is None or p.area < 10:
                removed.add(j)
                stats['duplicado'] += 1
                continue
            p = sh.orient_polygons(sh.set_precision(p,0.))
            polys[j] = p
            buildings[j][0] = decimetres(p.exterior)[:-2]
            buildings[j][9] = [decimetres(h)[:-2] for h in p.interiors]
            stats['sobreposições corrigidas'] += 1
        done.add(j)
    for j in sorted(removed,reverse=True):
        del polys[j], buildings[j]
    return stats


def recover(buildings, polys, protected, foliage, rgb, dataset_index):
    temporal = np.load(CACHE/'temporal.npy',mmap_mode='r')
    height, probability = temporal
    bans = [*polys, *protected]
    index = sh.STRtree(bans)
    footprint = mask(((p,1) for p in bans), res=1)
    available = ndi.maximum_filter(footprint, size=5) == 0
    potential = available & (probability >= .41) & (height >= 2.55)
    interior = ndi.maximum_filter(footprint,size=11) == 0
    labels, n = ndi.label(potential)
    dims = ndi.find_objects(labels)
    count = np.bincount(labels.ravel())
    recovered, areas = [], []
    for i in np.flatnonzero(count[1:] >= 51)+1:
        j,k = dims[i-1]
        m = labels[j,k] == i
        a = j.start-HD
        b = k.start-HW
        if min(j.stop-j.start,k.stop-k.start) < 5:
            continue
        high = m & (probability[j,k] >= .666)
        if high.sum() < max(22, count[i]*.31) or (high & interior[j,k]).sum() < 16:
            continue
        y = np.percentile(height[j,k][high],70)
        if (foliage[j,k][m]>max(4.5,y*.95)).mean()>.53:
            continue
        affine = rio.Affine(1.,0,b,0,1.,a)
        obs = next(shapes(m.astype('uint8'),mask=m,transform=affine))[0]
        shape_ = shape(obs).buffer(0)
        rect = shape_.minimum_rotated_rectangle
        if rect.area < 55 or rect.area > 3.*shape_.area:
            continue
        if shape_.area/rect.area>.729:
            p = rect.buffer(-.34,join_style='mitre')
        else:
            p = shape_.buffer(.71,quad_segs=2).buffer(-.91,quad_segs=2).simplify(1.36)
        p = p.intersection(CLIP)
        hits = index.query(p, predicate='intersects')
        if len(hits):
            p = p.difference(sh.union_all([bans[j] for j in hits]).buffer(.48,quad_segs=2))
        p = max(parts(sh.set_precision(p,.1)), key=lambda v:v.area,default=None)
        if p is None or p.area<45 or p.area<shape_.area*.6 or p.minimum_clearance<.088:
            continue
        if any(p.intersects(v) for v in recovered):
            continue
        p = sh.orient_polygons(sh.set_precision(p,0.))
        x,z=p.representative_point().coords[0]
        j0,k0=int((z+HD)/2),int((x+HW)/2)
        sample=rgb[max(j0-1,0):j0+2,max(k0-1,0):k0+2].mean((0,1))
        r,g,blue=sample
        roof=0 if r-g>16 and r>blue*1.1 else (1 if sample.sum()>425 else 2)
        kind=3 if p.area>600 and y<20 else int(y>9.7)
        uid=f'obt2023-{j.start}-{k.start}-{i}'
        buildings.append([decimetres(p.exterior)[:-2],round(max(2.82,y)*10),kind,roof,1,
                          dataset_index,(int(i)*23423)%65536,'',uid,
                          [decimetres(h)[:-2] for h in p.interiors]])
        polys.append(p)
        recovered.append(p)
        areas.append(p.area)
    print('Coberturas recuperadas da presença orbital',len(recovered),round(sum(areas)),'m²')
    return len(recovered)


def hotel_uses(buildings,polys,points):
    """OSM point in polygon, with 2 m tolerance for entrance tags."""
    index=sh.STRtree(polys)
    for kind,x,z,name in points:
        if kind!='hotel' or not name:
            continue
        p=sh.Point(x,z)
        i=index.nearest(p)
        row=buildings[i]
        if p.distance(polys[i])<2 and not row[7]:
            row[2]=6
            row[7]=name


def overlaps(polys):
    arr=np.asarray(polys)
    i,j=sh.STRtree(arr).query(arr,predicate='intersects')
    k=i<j
    diff=sh.area(sh.intersection(arr[i[k]],arr[j[k]]))
    print('Sobreposição total',round(diff.sum(),4),'m², maior',round(diff.max(initial=0),4))
    assert diff.sum()<.02, 'Sobreposição de coberturas'

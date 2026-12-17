"""Sample independent satellite products on the same grid. No online dependencies at runtime."""
from __future__ import annotations
import csv
from collections import Counter
import io
from zipfile import ZipFile

import duckdb
import numpy as np
import rasterio as rio
from rasterio.warp import reproject, Resampling
from scipy import ndimage
import shapely as sh
from geo import CACHE, CLIP, E, N, HW, HD, W, D, local, xyz, parts
from obter import fetch

CNEFE = ('https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/'
         'Censo_Demografico_2022/Arquivos_CNEFE/CSV/Municipio/31_MG/3137601_LAGOA_SANTA.zip')


def aff(res=1):
    return rio.Affine(res, 0, E-HW, 0, -res, N+HD)


def mosaic(files, bands, res, dtype, offset=(0, 0), method=Resampling.bilinear):
    dst = np.zeros((bands, D//res, W//res), dtype=dtype)
    for f in sorted(files):
        with rio.open(f) as src:
            temp = np.zeros_like(dst)
            reproject(rio.band(src, list(range(1, bands+1))), temp,
                      dst_transform=rio.Affine.translation(*offset)*aff(res), dst_crs='EPSG:32723',
                      resampling=method, num_threads=4)
            # The temporal tiles have overlaps masked with nodata.
            if bands == 2:
                use = temp[1] > dst[1]
                dst[:, use] = temp[:, use]
            else:
                np.maximum(dst, temp, out=dst)
    return dst


def footprints():
    con = duckdb.connect()
    con.execute('INSTALL spatial; LOAD spatial;')
    raw = con.execute("""
        SELECT id, ST_AsWKB(geometry), coalesce(height, num_floors * 3.15), class,
               names.primary, sources[1].dataset, sources[1].confidence
        FROM '.cache/buildings-raw.parquet' ORDER BY id
        """).fetchall()
    con.close()
    geo = local(sh.from_wkb([v[1] for v in raw]))
    interior = sh.covered_by(geo, CLIP)
    valid = sh.intersects(geo, CLIP) & (sh.area(geo) >= 11) & sh.is_valid(geo)
    polygons, info = [], []
    for i in np.flatnonzero(valid):
        g = geo[i] if interior[i] else sh.intersection(geo[i], CLIP)
        for j, p in enumerate(parts(g)):
            if p.area < 11:
                continue
            b = raw[i]
            polygons.append(p)
            info.append((b[0]+(':parte'+str(j) if j else ''), *b[2:]))
    polygons = sh.orient_polygons(sh.simplify(polygons, 0.28))
    print('Contornos', len(info), 'no interior', int(interior.sum()), Counter(b[4] for b in info))
    return polygons, info


def census():
    # Only retain equivalent-use counts and positions during the aggregation.
    points = []
    with ZipFile(fetch(CNEFE, 'cnefe.zip')) as z:
        with io.TextIOWrapper(z.open(z.namelist()[0]), encoding='utf-8-sig') as raw:
            for item in csv.DictReader(raw, delimiter=';'):
                if item['NV_GEO_COORD'] == '1' and item['COD_ESPECIE'] in ('4', '5', '6', '8'):
                    points.append((float(item['LONGITUDE'].replace(',', '.')),
                                   float(item['LATITUDE'].replace(',', '.')),
                                   int(item['COD_ESPECIE'])))
    lon, lat, kind = np.array(points).T
    x, z = xyz(lon, lat)
    density, _, _ = np.histogram2d(z, x, bins=[D//16, W//16], range=[[-HD, HD], [-HW, HW]])
    return ndimage.gaussian_filter(density.astype(np.float32), 1.5, mode='constant')


def sample_heights(polygons, values):
    """Robust p70 of non-empty building-height samples within each roof."""
    centres = sh.get_coordinates(sh.point_on_surface(polygons))
    samples = np.zeros(len(polygons), dtype=np.float32)
    support = np.zeros(len(polygons), dtype=np.float32)
    for j, (p, box) in enumerate(zip(polygons, sh.bounds(polygons))):
        x0, y0, x1, y1 = np.floor(box+[HW, HD, HW, HD]).astype(int)
        # Subsample unusually large hangars and warehouses, in the same coordinate frame.
        step = max(1, int(np.sqrt((x1-x0)*(y1-y0))/45))
        v = values[:, y0:y1+1:step, x0:x1+1:step]
        mask = sh.contains_xy(p, x0-HW+.5 + step*np.arange(v.shape[2])[None, :],
                              y0-HD+.5 + step*np.arange(v.shape[1])[:, None])
        hit = mask & (v[1] >= 0.32) & (v[0] >= 2.1)
        support[j] = hit.sum() / max(1, mask.sum())
        if support[j] >= .125 and hit.sum() >= 4:
            a = v[0][hit]
            n = int(.70*(len(a)-1))
            samples[j] = np.partition(a, n)[n]
    print('Altura com suporte', np.count_nonzero(samples),
          np.round(np.percentile(samples[samples>0], [1,25,50,75,95,99,100]), 2))
    return samples, support, centres


def align(polys, sat, canopy, ob):
    """Compare object masks to evaluate residual co-registration. Diagnostic only."""
    from rasterio.features import rasterize
    from scipy.signal import fftconvolve
    b = rasterize(((p, 1) for p in polys), (D//2, W//2),
                  transform=rio.Affine(2, 0, -HW, 0, 2, -HD), dtype=np.float32)
    for key, v in [('CBERS', sat[0].astype('f4')), ('CHM', -canopy[::2, ::2].astype('f4')),
                   ('OB', ob[1, ::2, ::2])]:
        v = v - ndimage.gaussian_filter(v, 8)
        corr = fftconvolve(v, b[::-1, ::-1], mode='same')
        r = corr[D//4-24:D//4+25, W//4-24:W//4+25]
        j, i = np.unravel_index(np.argmax(r), r.shape)
        print(key, 'Amostra (dE, dN)', (i-24)*2, (24-j)*2, 'correlação 0 e pico', r[24, 24], r[j, i])


def prepare():
    polys, info = footprints()
    # Best translation relative to the footprint mask in 5 × 4 subregions.
    # No displacement applied to the geodetic coordinates of the actual buildings.
    sat = mosaic([CACHE/'inpe.tif'], 3, 2, 'uint8', offset=(3., 6.35))
    trees = mosaic(CACHE.glob('trees?.tif'), 1, 1, 'uint8')[0]
    temporal = mosaic(CACHE.glob('ob-*.tif'), 2, 1, 'float32', offset=(1.55, 2.45))
    np.save(CACHE/'temporal.npy',temporal)
    align(polys, sat, trees, temporal)
    samples, support, centres = sample_heights(polys, temporal)
    np.savez(CACHE/'amostras.npz', sat=sat, trees=trees, heights=samples, support=support,
             centres=centres, business=census())
    print('Ocupação', int(np.count_nonzero(trees>3)), np.percentile(trees, [50,75,90,95,99]))
    print('CBERS', np.percentile(sat, [.1,1,25,50,75,99,99.8], axis=(1, 2)))


if __name__ == '__main__':
    prepare()

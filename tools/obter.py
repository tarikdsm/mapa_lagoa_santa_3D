"""Download only public inputs for the Lagoa Santa cutout. Run from the project root."""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

import certifi
import duckdb
import rasterio as rio
from rasterio.enums import Resampling
from rasterio.warp import transform_bounds
from rasterio.windows import from_bounds, transform, Window
import requests

CACHE = Path(".cache")
CACHE.mkdir(exist_ok=True)
SUD = 'https://download.geofabrik.de/south-america/brazil/sudeste/sudeste-261216.osm.pbf'
DEM = 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_S20_00_W044_00_DEM/Copernicus_DSM_COG_10_S20_00_W044_00_DEM.tif'
GEDTM = ('https://opentopography.s3.sdsc.edu/raster/GEDTM30/GEDTM30_be/'
         'gedtm_rf_m_30m_s_20060101_20151231_go_epsg.4326.3855_v1.2.tif')
INPE = 'https://data.inpe.br/bdc/data/CB4A-WPM-PCA-FUSED/v001/200/138/2026/7/CBERS4A_WPM_PCA_RGB321_20260723_200_138.tif'
WPM = ('https://data.inpe.br/bdc/data/CB4A-WPM-L4-DN/2026_07/CBERS_4A_WPM_RAW_2026_07_23.12_41_31_ETC2/'
       '200_138_0/4_BC_UTM_WGS84/CBERS_4A_WPM_20260723_200_138_L4_BAND')
CHM = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/'
OB = 'https://storage.googleapis.com/open-buildings-temporal-data/v1/'
STAC = 'https://stac.overturemaps.org/2026-12-16.0/buildings/building/'
STAC_PLACES = 'https://stac.overturemaps.org/2026-12-16.0/places/place/'
ANP = ('https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/arquivos/'
       'arquivos-dados-cadastrais-dos-revendedores-varejistas-de-combustiveis-automotivos/'
       'dados-cadastrais-revendedores-varejistas-combustiveis-automoveis.csv')
# Margin for reprojection, matching and lighting. All corners are in WGS 84 / UTM 23S.
ENVELOPE = (611600, 7824600, 621300, 7830800)


def fetch(url: str, name: str):
    path = CACHE / name
    if not path.exists():
        print('GET', url, flush=True)
        tmp = path.with_suffix(path.suffix + ".tmp")
        with requests.get(url, stream=True, timeout=(20, 120)) as response, tmp.open("wb") as output:
            response.raise_for_status()
            for piece in response.iter_content(chunk_size=1024 * 1024):
                output.write(piece)
        tmp.replace(path)
    return path


def crop_cog(url, name, bands, bounds=ENVELOPE, crs="EPSG:32723", factor=1):
    """Read a window of a cloud optimized GeoTIFF, not a whole scene."""
    path = CACHE / name
    if path.exists():
        return
    print('Window', name, flush=True)
    with rio.Env(CURL_CA_BUNDLE=certifi.where(), GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',
                 GDAL_HTTP_TIMEOUT='90', GDAL_HTTP_MAX_RETRY='3', GDAL_HTTP_RETRY_DELAY='2'):
        with rio.open(url) as src:
            b = transform_bounds(crs, src.crs, *bounds)
            win = from_bounds(*b, src.transform).round_offsets().round_lengths()
            if not rio.windows.intersect(win, Window(0, 0, src.width, src.height)):
                return
            win = win.intersection(Window(0, 0, src.width, src.height))
            shape = (len(bands), int(win.height / factor), int(win.width / factor))
            print(' ', name, shape, flush=True)
            data = src.read(bands, window=win, out_shape=shape, resampling=Resampling.nearest)
            aff = transform(win, src.transform) * rio.Affine.scale(win.width / shape[2], win.height / shape[1])
            tmp = path.with_suffix('.tmp')
            with rio.open(tmp, 'w', driver='GTiff', width=shape[2], height=shape[1], dtype=data.dtype,
                          count=shape[0], transform=aff, crs=src.crs, nodata=src.nodata, tiled=True,
                          compress='deflate', predictor=3 if data.dtype.kind == 'f' else 2) as out:
                out.write(data)
            tmp.replace(path)
            print('OK', name, path.stat().st_size, flush=True)


def multispectral():
    for band in (3, 4):
        crop_cog(f'{WPM}{band}.tif', f'inpe-b{band}.tif', [1])


def heights():
    # The Google Research regional manifest contains the public, unsigned GCS paths.
    m = json.loads(fetch(OB + 'manifests/01_EPSG_32723_2023_06_30.json', 'ob-manifest.json').read_bytes())
    assert m['bands'][1]['id'] == 'building_height' and m['bands'][2]['id'] == 'building_presence'
    for src in m['tilesets'][0]['sources']:
        aff = src['affineTransform']
        x, y = aff['translateX'], aff['translateY']
        w = aff['scaleX'] * src['dimensions']['width']
        h = -aff['scaleY'] * src['dimensions']['height']
        if x < ENVELOPE[2] and x+w > ENVELOPE[0] and y > ENVELOPE[1] and y-h < ENVELOPE[3]:
            url = m['uriPrefix'].replace('gs://', 'https://storage.googleapis.com/') + src['uris'][0]
            crop_cog(url, 'ob-' + url.split('/')[-1], [2, 3], factor=2)


def trees():
    # Zoom 10 quadkeys around the city. Raster values in metres, not species or trunk locations.
    for q in (1, 3):
        crop_cog(CHM + f'211022201{q}.tif', f'trees{q}.tif', [1],
                 (-43.945, -19.671, -43.835, -19.600), "EPSG:4326")


def overture(item_url, metadata, output):
    path = CACHE / output
    if path.exists():
        return
    item = json.loads(fetch(item_url, metadata).read_bytes())
    west, south, east, north = item['bbox']
    if not (west < -43.96 and east > -43.84 and south < -19.70 and north > -19.59):
        raise ValueError('Confira o recorte da partição da Overture.')
    db = duckdb.connect()
    db.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial;")
    url = item['assets']['aws']['href']
    assert url.startswith("https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/") and "'" not in url
    db.execute(f"""COPY (SELECT * FROM read_parquet('{url}')
                     WHERE bbox.xmin<-43.84 AND bbox.xmax>-43.96 AND bbox.ymin<-19.59 AND bbox.ymax>-19.70)
                     TO '{path.with_suffix(".tmp").as_posix()}' (FORMAT PARQUET,COMPRESSION ZSTD)""")
    db.close()
    path.with_suffix('.tmp').replace(path)


def buildings():
    overture(STAC + '00088/00088.json', 'ov88.json', 'buildings-raw.parquet')


def places():
    # Only tile 00004 in this release intersects the entire study area.
    overture(STAC_PLACES + '00004/00004.json', 'place-00004.json', 'places.parquet')


def osm():
    path = fetch(SUD, 'sudeste.osm.pbf')
    with path.open('rb') as fd:
        md5 = hashlib.file_digest(fd, 'md5').hexdigest()
    # This checksum detects interrupted transfers of the dated Geofabrik extract.
    if md5 != '4762436724c9a71edb4a2c155973e825':
        raise ValueError('Arquivo PBF incompleto. Confira o extrato e o checksum do Geofabrik.')


if __name__ == "__main__":
    steps = {'heights': heights, 'trees': trees, 'buildings': buildings, 'places': places,
             'sat': lambda: crop_cog(INPE, 'inpe.tif', [1, 2, 3]), 'nir': multispectral,
             'sat-far': lambda: crop_cog(INPE, 'inpe-regional.tif', [1, 2, 3],
                                          (605248,7816512,627648,7838912), factor=4),
             'dem': lambda: fetch(DEM, 'dem.tif'), 'osm': osm,
             'dtm': lambda: crop_cog(GEDTM, 'gedtm.tif', [1], (604900,7816000,628000,7839400))}
    for key in sys.argv[1:] or steps:
        print(key, flush=True)
        steps[key]()

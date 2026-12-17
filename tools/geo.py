"""Coordinates common to every offline production step. UTM 23S in metres."""
from pathlib import Path
import json

import numpy as np
import pyproj
from shapely import transform
from shapely.geometry import box

CACHE = Path(".cache")
OUT = Path("public/data")
OUT.mkdir(exist_ok=True, parents=True)
E, N = 616448, 7827712
ZERO = 738.0
W, D = 8960, 5376
HW, HD = W // 2, D // 2
STEP = 8
BBOX = (E - HW, N - HD, E + HW, N + HD)
CLIP = box(-HW, -HD, HW, HD)
TO_GRID = pyproj.Transformer.from_crs(4326, 32723, always_xy=True)
TO_GPS = pyproj.Transformer.from_crs(32723, 4326, always_xy=True)
LONLAT = TO_GPS.transform_bounds(*BBOX)


def xyz(lon, lat):
    e, n = TO_GRID.transform(lon, lat)
    return e - E, N - n


def local(shape):
    return transform(shape, xyz, interleaved=False)


def gps(shape):
    def back(x, z):
        return TO_GPS.transform(x+E, N-z)
    return transform(shape, back, interleaved=False)


def binary(name, values):
    np.ascontiguousarray(values).tofile(OUT / name)


def save(path, data):
    path.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False, allow_nan=False) + '\n',
                    encoding='utf-8')


def load(path):
    return json.loads(path.read_bytes())


def parts(geometry, kind='Polygon'):
    if geometry.is_empty:
        return
    if geometry.geom_type == kind:
        yield geometry
    elif hasattr(geometry, 'geoms'):
        for piece in geometry.geoms:
            yield from parts(piece, kind)


def decimetres(line):
    return np.rint(np.array(line.coords) * 10).astype(int).flatten().tolist()


def terrain_y(a, x, z):
    """Barycentric interpolation along the same NW–SE diagonal as the viewer."""
    u = np.clip((x+HW)/STEP, 0, W/STEP-1e-7)
    v = np.clip((z+HD)/STEP, 0, D/STEP-1e-7)
    i, j = u.astype(int), v.astype(int)
    u, v = u-i, v-j
    return (a[j, i]*(1-np.maximum(u, v)) + a[j+1, i+1]*np.minimum(u, v)
            + a[j, i+1]*np.maximum(0, u-v) + a[j+1, i]*np.maximum(0, v-u))

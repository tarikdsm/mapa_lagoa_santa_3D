"""Process relief, neighbouring hills, shoreline and surface colours for the game."""
import numpy as np
from scipy import ndimage as ndi
from shapely.geometry import Point
from rasterio.features import rasterize
import rasterio as rio
from PIL import Image

from geo import CACHE, OUT, W, D, E, N, HW, HD, ZERO, STEP, TO_GPS, binary
from regularizar import carriageways, corridor, banks, seal_water
from vias import RUNWAY
from pavimento import topo_axis
from patrimonio import (praca_lund, praca_felipe, mercadao, estadio, fluminense,
                        ninho, rodoviaria, orla_gastronomica, posto_preferido, posto_rubao,
                        boca_do_rancho)

# The outer hills only provide a horizon. The playable cutout has its own eight-metre grid.
HORIZON = 11200
FARSTEP = 50


class Elevation:
    def __init__(self, name):
        with rio.open(CACHE/name) as ds:
            self.inv = ~ds.transform
            self.grid = ds.read(1)
        self.grid = ndi.spline_filter(self.grid, order=3, output=np.float32)

    def sample(self, x, z):
        lon, lat = TO_GPS.transform(E+x, N-z)
        col, row = self.inv * (lon, lat)
        return ndi.map_coordinates(self.grid, [row-.5, col-.5], order=3, mode='nearest',
                                   prefilter=False) - ZERO


def relief(lakes, features):
    dem = Elevation('dem.tif')
    terrain = Elevation('gedtm.tif')
    x, z = np.meshgrid(np.arange(-HORIZON, HORIZON+1, FARSTEP), np.arange(-HORIZON, HORIZON+1, FARSTEP))
    distant = dem.sample(x, z)
    binary('serras.bin', np.round(distant*10).astype('<i2'))
    x, z = np.meshgrid(np.arange(-HW, HW+1, STEP), np.arange(-HD, HD+1, STEP))
    # Bare-earth model for the interactive area. DSM only beyond it and as a check.
    y = terrain.sample(x, z)
    difference = dem.sample(x,z)-y
    print('DSM menos MDT (m)', np.percentile(difference,[5,50,95]).round(2))
    # Suppress isolated residuals without levelling neighbourhood hills.
    y = ndi.gaussian_filter(y, sigma=1.15, mode='nearest')
    natural = y.copy()
    bank_distance = np.full(y.shape,np.inf)
    carriageways(y, features['roads'], topo_axis())
    for r in features['roads']:
        if r[1] == RUNWAY:
            corridor(y,x,z,r[6],18,43,57,False)
    shores = []
    for lake, title, id_ in sorted(lakes, key=lambda k: -k[0].area):
        minx, minz, maxx, maxz = lake.bounds
        i0, j0 = max(0, int((minx+HW)/STEP)-24), max(0, int((minz+HD)/STEP)-24)
        i1, j1 = int((maxx+HW)/STEP)+25, int((maxz+HD)/STEP)+25
        grid = y[j0:j1, i0:i1]
        affine = rio.Affine(STEP, 0, i0*STEP-HW-STEP*.5, 0, STEP, j0*STEP-HD-STEP*.5)
        inside = rasterize([(lake, 1)], out_shape=grid.shape, transform=affine, all_touched=True).astype(bool)
        if not np.any(inside):
            continue
        level = float(np.median(natural[j0:j1, i0:i1][inside]))
        central = lake.contains(Point(-595, -268))
        if central:
            level, title = 0., 'Lagoa Central'
        level = round(level, 2)
        result = banks(grid,x[j0:j1, i0:i1],z[j0:j1, i0:i1],lake,level,bank_distance[j0:j1,i0:i1],
                       (features['circuit'],y) if central else None)
        if central:
            cycle = result
        shores.append((lake, title, id_, level))
    praca_lund(y, x, z)
    praca_felipe(y, x, z)
    mercadao(y, x, z)
    estadio(y, x, z)
    fluminense(y, x, z)
    ninho(y, x, z)
    rodoviaria(y, x, z)
    seal_water(y, shores, cycle)
    orla_gastronomica(y, x, z)
    posto_preferido(y, x, z)
    posto_rubao(y, x, z)
    boca_do_rancho(y, x, z)
    y = np.rint(y * 100).clip(-32767,32767).astype('<i2')
    binary('relevo.bin', y)
    print('Cotas', float(y.min()/100+ZERO), float(y.max()/100+ZERO), 'água', len(shores))
    return y.astype(float) / 100, shores


def mask(items, res=2, dtype='uint8', fill=0):
    return rasterize(items, out_shape=(D//res, W//res), transform=rio.Affine(res, 0, -HW, 0, res, -HD),
                     dtype=dtype, fill=fill)


def stretch(sat):
    low = np.array([20, 28, 43], dtype='f4')[:, None, None]
    scale = np.array([124, 81, 73], dtype='f4')[:, None, None]
    return np.clip((sat.astype('f4')-low) / scale, .005, 1)**.69


def orbital_rgb(samples):
    """Display colours from the registered INPE fusion, also used to tint roofs."""
    rgb = stretch(samples['sat'])
    rgb[0] *= 1.025
    rgb = np.moveaxis(np.clip(rgb*245, 0, 255), 0, 2)
    return rgb


def textures(samples):
    rgb = orbital_rgb(samples)
    Image.fromarray(rgb.astype('uint8')).save(OUT/'cbers.webp', quality=83, method=4)
    with rio.open(CACHE/'inpe-regional.tif') as src:
        # Register to the same +3.00 E, +6.35 N sampling offset as orbital_rgb.
        # Pixel rows increase southwards. The origin of the map stays fixed.
        assert src.crs.to_epsg()==32723 and src.shape==(2800,2800)
        outside = stretch(ndi.shift(src.read(),(0,6.35/8,-3/8),order=1,mode='nearest'))
        outside = np.moveaxis(outside*207,0,2)+np.array([14,25,8],dtype='f4')
        Image.fromarray(outside.astype('uint8')).save(OUT/'horizonte.webp',quality=87,method=4)
    return rgb


def trees(samples, roofs, roads, lakes, extra):
    """Non-maximum suppression on the measured canopy-height surface, then road/building setbacks."""
    canopy = samples['trees'].astype('f4')
    # Subtle deterministic tie breaker on plateaus.
    rng = np.random.default_rng(391304)
    blurred = ndi.gaussian_filter(canopy, 1.15)
    blurred += rng.random(blurred.shape, dtype=np.float32)*.33
    candidates = (blurred >= 2.8) & (blurred == ndi.maximum_filter(blurred, size=9))
    j, i = np.nonzero(candidates)
    # Remove a separate buffer around every trunk to leave the footpath open.
    protected = [p.buffer(1.35, quad_segs=2) for p in roofs]
    protected += [p.buffer(1.35, quad_segs=2) for p in roads]
    protected += [p.buffer(1.5, quad_segs=2) for p, *_ in lakes]
    protected += extra
    assert not any(p.is_empty for p in protected), 'Verifique os afastamentos das árvores'
    ban = mask(((p, 1) for p in protected), res=1)
    keep = (ban[j,i]==0) & (i>1) & (j>1) & (i<W-1) & (j<D-1)
    j, i = j[keep], i[keep]
    h = np.minimum(32, np.maximum(canopy[j,i], blurred[j,i]))
    out = np.empty((len(i),4),dtype='<u2')
    out[:,0], out[:,1] = i*2+1, j*2+1
    out[:,2] = np.rint(h*10)
    out[:,3] = rng.integers(0,65536,len(h),dtype=np.uint16)
    binary('copas.bin',out)
    print('Árvores',len(out),'de',len(keep))
    return len(out)

"""Bake surface blend weights and calibrated terrain colours for the 3D scene.

The two 8 m WPM bands are digital numbers, not surface reflectances. Use
scene-relative contrast only. No botanical or cadastral classifications.
"""
import gzip
import json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from shapely.geometry import Polygon

from amostras import mosaic
from geo import CACHE, D, OUT, W
from terreno import mask, orbital_rgb
from vias import DIRT, road_line


def ramp(a, low, high):
    x = np.clip((a-low)/(high-low), 0, 1)
    return x*x*(3-2*x)


def spectral_contrast():
    # Six subregions of band 3 against the registered PCA red channel gave
    # the same correlation peak at -2 m E, -2 m N. Keep B3 and B4 together.
    red, nir = (mosaic([CACHE/f'inpe-b{i}.tif'], 1, 2, 'float32', offset=(1., 4.35))[0] for i in (3, 4))
    valid = (nir > 0) & (red > 0)
    if valid.mean() < .995:
        raise ValueError('Verifique a cobertura CBERS-4A nas bandas 3 e 4.')
    contrast = np.divide(nir-red, nir+red, out=np.zeros_like(red), where=valid)
    # A few isolated no-data cells in the source should inherit their neighbours.
    if not valid.all():
        numerator = ndi.gaussian_filter(contrast, 3)
        support = ndi.gaussian_filter(valid.astype('f4'), 3)
        contrast[~valid] = numerator[~valid]/np.maximum(.01, support[~valid])
    return contrast


def shapes(world):
    def ring(a):
        return np.array(a).reshape((-1, 2))*.1

    roof = mask(((Polygon(ring(b[0]), [ring(h) for h in b[9]]), 1) for b in world['buildings']), dtype='float32')
    water = mask(((Polygon(ring(l['xy']), [ring(h) for h in l['holes']]), 1) for l in world['lakes']))
    parks = mask(((Polygon(ring(a)), 1 if kind == 'parking' else 2)
                  for kind, _, a in world['zones'] if kind in ('parking', 'park', 'pitch', 'recreation_ground')))
    roads = mask(((road_line(r).buffer(r[2]*.5, quad_segs=3), 2 if r[1] == DIRT else 1) for r in world['roads']))
    return roof, water, parks, roads


def weights(world, rgb, canopy):
    roof, water, parks, roads = shapes(world)
    contrast = spectral_contrast()
    # The illumination of a dry lawn and a parking apron can be very similar.
    # Separate them using NIR contrast, local red excess, crown height and
    # surrounding buildings. Mapped footprints and roads have priority.
    warm = ramp(rgb[:, :, 0]-rgb[:, :, 2], 19., 78.)
    density = ramp(ndi.gaussian_filter(roof, 5), .012, .34)
    apron = np.clip(ndi.gaussian_filter(roof, 1.2)*1.7, 0, 1)
    built = np.maximum(apron, density*.79)
    leaves = ramp(contrast, .035, .335)
    # Some grass remains visible on the open, seasonally dry slopes.
    turf = np.maximum(leaves, (1-built)*(.17+.39*ramp(contrast, .01, .23))*(1-warm))
    turf = np.maximum(turf, canopy*.92)
    turf *= (1-.48*apron)*(1-.34*warm)
    turf = np.where(parks == 2, np.maximum(turf, .55*(1-warm)), turf)
    clay = np.maximum(warm*(1-.56*density), .74*(1-built))
    clay *= 1-ramp(rgb.mean(axis=2), 190., 239.)*(1-warm)
    force = (roof > 0) | (roads == 1) | (parks == 1)
    turf[force | (roads == 2) | (water > 0)] = 0
    clay[force | (water > 0)] = 0
    clay[roads == 2] = 1
    earth = clay*(1-turf)
    shade = np.clip(ndi.gaussian_filter(roof, .94)*1.14 + ndi.gaussian_filter(canopy, 1.1)*.51, 0, 1)
    return turf, earth, shade, water


def pack(turf, earth, water):
    # The runtime grid stores two 4-bit weights in a single byte per 4 m cell.
    # Use the remainder for the mineral paved surface, including at boundaries.
    def quantize(v):
        return np.rint(v.reshape(D//4, 2, W//4, 2).mean(axis=(1, 3))*15).astype('u1')

    g = quantize(turf)
    e = np.minimum(quantize(earth), 15-g)
    assert np.max(g+e) <= 15
    packed = (g << 4) | e
    packed[water.reshape(D//4, 2, W//4, 2).sum(axis=(1, 3)) >= 2] = 255
    raw = packed.tobytes()
    stream = gzip.compress(raw, compresslevel=9, mtime=0)
    (OUT/'cobertura.bin.gz').write_bytes(stream)
    print('Cobertura', g.shape, len(stream), 'bytes', 'pesos médios', round(float(g.mean()/15), 3),
          round(float(e.mean()/15), 3), flush=True)


def surface_cover(world, samples, rgb):
    height = samples['trees'].reshape(D//2, 2, W//2, 2).max(axis=(1, 3)).astype('f4')
    canopy = ramp(height, .85, 7.5)
    turf, earth, shade, water = weights(world, rgb, canopy)
    pack(turf, earth, water)
    # Keep the 2 m orbital light and soil variation at distance, while avoiding
    # double edges of the baked roofs and vegetation under the live shadows.
    grass = np.array([102, 119, 56], dtype='f4')
    earth_colour = np.array([152, 101, 64], dtype='f4')
    paved = np.array([151, 145, 133], dtype='f4')
    target = paved + turf[..., None]*(grass-paved) + earth[..., None]*(earth_colour-paved)
    light = np.clip((rgb.mean(axis=2)-115)*.27, -24, 26)
    target += light[..., None]
    target += canopy[..., None] * np.array([-14, -3, -2], dtype='f4')
    palette = .76*target + .24*rgb
    palette[water > 0] = [121, 125, 90]
    palette *= (1-.32*shade)[..., None]
    Image.fromarray(np.clip(palette, 0, 255).astype('u1')).save(OUT/'solo.webp', quality=87, method=4)


if __name__ == '__main__':
    city = json.loads(gzip.decompress((OUT/'cidade.json.gz').read_bytes()))
    source = np.load(CACHE/'amostras.npz')
    surface_cover(city, source, orbital_rgb(source))

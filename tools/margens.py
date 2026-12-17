"""Refine two lake outlines against the registered 2 m CBERS-4A samples.

The OSM polygons are spatial priors. Neither changing water level nor the
vegetation obscuring it can be inferred from this single optical scene.
"""
from __future__ import annotations
import numpy as np
from scipy import ndimage as ndi
import shapely as sh
from geo import CACHE, HW, HD

CENTRAL = 'w8602407'
OLHOS = 'w30072224'


def rgb_at(sat, xz):
    # Sample coordinates at pixel centres. First bands of the aligned RGB array.
    coords = [(xz[..., 1]+HD)/2-.5, (xz[..., 0]+HW)/2-.5]
    return np.stack([ndi.map_coordinates(b, coords, order=1, output=float) for b in sat],axis=-1)


def samples(poly, dist=2.5):
    edge = poly.exterior
    n = round(edge.length/dist)
    pts = sh.get_coordinates(sh.line_interpolate_point(edge, np.arange(n)*edge.length/n))
    smooth = ndi.gaussian_filter1d(pts, 1.91, mode='wrap', axis=0)
    delta = np.roll(smooth, -1, axis=0)-np.roll(smooth, 1, axis=0)
    norm = np.column_stack([-delta[:, 1], delta[:, 0]])/np.linalg.norm(delta, axis=1)[:, None]
    if edge.is_ccw:
        norm = -norm
    return pts, smooth, norm


def signature(sat, poly):
    # Distinct spectra of shallow green water at Central and brown water at Olhos.
    a, b, c, d = poly.bounds
    xx, zz = np.meshgrid(np.arange(a,c,6), np.arange(b,d,6))
    inside = sh.contains_xy(poly.buffer(-18), xx, zz)
    pixels = sat[:, ((zz[inside]+HD)//2).astype(int), ((xx[inside]+HW)//2).astype(int)].T.astype(float)
    pixels = pixels[np.linalg.norm(pixels-np.median(pixels,axis=0),axis=1)<4.89]
    return pixels.mean(0), np.linalg.inv(np.cov(pixels.T)+np.diag([.76,.54,.39]))


def fit(poly, uid, sat, roads=None):
    main = uid==CENTRAL
    pts,base,normal = samples(poly)
    n = len(pts)
    span = 7 if main else 18
    off = np.arange(-span-10,span+11,dtype=float)
    xy = base[:,None,:]+normal[:,None,:]*off[None,:,None]
    mu, inverse = signature(sat,poly)
    rgb = rgb_at(sat, xy)
    err = rgb-mu
    # The interior of Central changes hue over the last 10–20 m. Locate the
    # external transition, avoiding a false second line at its turbidity band.
    spectral = np.sqrt((err*(err@inverse)).sum(axis=2))
    score = np.tanh((spectral-(10.6 if main else 4.45))/(5 if main else 2.3))
    score = ndi.gaussian_filter1d(score, .84, axis=0, mode='wrap')
    # A land pixel well inside or water well outside is counter-evidence.
    energy = np.cumsum(score,axis=1)-score*.5
    offsets = off[10:-10]
    gradient = np.linalg.norm(rgb[:,13:-7]-rgb[:,7:-13],axis=2)
    price = energy[:,10:-10]-.93*np.tanh(gradient/11)
    price += (offsets[None,:]/(3.74 if main else 7.64))**2
    if roads is not None:
        corridor = sh.STRtree(roads)
        q = sh.points(xy[:,10:-10].reshape(-1,2))
        _, dist = corridor.query_nearest(q,return_distance=True,all_matches=False)
        # Preserve the street and walkway clearance near the narrowest banks.
        price += np.maximum(0,1.9-dist.reshape(price.shape))**2*4
    # Periodic shortest path over offsets along the ring. Repeat one lap so the
    # best offset at the cut is informed by neighbourhoods on both sides.
    penalty = .95*(offsets[None,:]-offsets[:,None])**2
    costs = np.zeros_like(offsets)
    prior = np.empty((n,len(offsets)),dtype=np.int16)
    for i in range(2*n):
        totals = penalty + costs[None,:]
        prior[i%n] = np.argmin(totals,axis=1)
        costs = price[i%n]+totals.min(axis=1)
        costs -= costs.min()
    j = costs.argmin()
    result = np.zeros(n)
    for i in reversed(range(n)):
        result[i] = offsets[j]
        j = prior[i,j]
    # Keep the shore at the original position where the colour is ambiguous.
    side = np.mean(score[:,-6:],axis=1)-np.mean(score[:,:6],axis=1)
    confidence = np.clip((side+.22)/1.44,.15,1.)
    adjust = result*confidence
    if main:
        # Match the landings and the small cove at the literary picnic area.
        for x,z,r in [(267,133,56),(69,-1470,39),(-1156,-378,14),(-1181,-355,8)]:
            adjust *= np.clip((np.hypot(base[:,0]-x,base[:,1]-z)-r)/24,0,1)
    adjust = ndi.gaussian_filter1d(adjust,1.43,mode='wrap')
    adjusted = base + normal*adjust[:,None]
    # Sample *again in metres*, not by the index of each original transect.
    # Close normals can converge near sharp corners and create a spurious cusp.
    edge = sh.LinearRing(adjusted)
    pts = sh.get_coordinates(sh.line_interpolate_point(edge, np.arange(0,edge.length,1.)))
    narrow = ndi.gaussian_filter1d(pts,3.2,axis=0,mode='wrap')
    broad = ndi.gaussian_filter1d(pts,7.4,axis=0,mode='wrap')
    alpha = np.zeros(len(pts))+.049
    if not main:
        # North-west canopy obscures the inlet. Avoid outlining individual crowns.
        cover = np.exp(-((pts[:,0]+2297)/22)**2-((pts[:,1]-362)/23)**2)
        wide = ndi.gaussian_filter1d(pts,17.,axis=0,mode='wrap')
        broad += (wide-broad)*cover[:,None]
        alpha += .91*np.clip((-2185-pts[:,0])/45,0,1)*np.clip((397-pts[:,1])/18,0,1)
        alpha += .61*np.clip((530-pts[:,1])/45,0,1)*np.clip((pts[:,0]+2240)/41,0,1)
    adjusted = narrow+(broad-narrow)*alpha[:,None]
    out = sh.Polygon(adjusted)
    if not out.is_valid:
        out = sh.buffer(out,0)
    assert out.geom_type=='Polygon',uid
    out = sh.set_precision(out.simplify(.195,preserve_topology=True),.1)
    assert out.is_valid and not out.interiors and .86<out.area/poly.area<1.14,uid
    return out


def refine(waters, masks):
    with np.load(CACHE/'amostras.npz') as raw:
        sat = raw['sat']
    return [(fit(p,uid,sat,masks) if uid in (CENTRAL,OLHOS) else p,t,uid) for p,t,uid in waters]


if __name__=='__main__':
    from vias import collect
    _, roads, polygons = collect(refine_lakes=False)
    for (old, _, key),(new, label, _) in zip(polygons,refine(polygons,roads)):
        if key not in (CENTRAL,OLHOS):
            continue
        delta = sh.distance(sh.points(samples(new)[0]),old.exterior)
        print(key,label,round(old.area),round(new.area),round(new.length),len(new.exterior.coords)-1,
              'deslocamentos m',np.round(np.percentile(delta,[25,50,90,99,100]),2),
              'diferença simétrica m²',round(sh.symmetric_difference(old,new).area))

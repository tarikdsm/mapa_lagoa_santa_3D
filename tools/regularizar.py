"""Constrained grade adjustment of metre-space terrain. All input axes stay fixed."""
import numpy as np
import shapely as sh
from scipy import ndimage as ndi
from scipy.sparse import coo_array
from scipy.spatial import cKDTree
from geo import HW, HD, STEP, W, D, terrain_y
from vias import DIRT

COLS = W//STEP + 1
ROWS = D//STEP + 1


def smoothstep(a, b, d):
    x = np.clip((d-a)/(b-a), 0., 1.)
    return x*x*(3-2*x)


def stations(xy, spacing=2.8):
    p = np.array(xy).reshape((-1, 2))*.1
    distance = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    s = np.linspace(0, distance[-1], max(2, int(distance[-1]/spacing)+1))
    return np.column_stack([np.interp(s, distance, a) for a in p.T])


def barycentric(x, z):
    """Linear observation matrix for a set of points on the NW–SE triangulation."""
    u = np.clip((x+HW)/STEP, 0, COLS-1-1e-7)
    v = np.clip((z+HD)/STEP, 0, ROWS-1-1e-7)
    i, j = u.astype('i4'), v.astype('i4')
    k = i+j*COLS
    u, v = u-i, v-j
    a = np.maximum(u,v)
    b = np.minimum(u,v)
    c = np.column_stack([k, k+np.where(u>v,1,COLS), k+COLS+1])
    weights = np.column_stack([1-a, a-b, b])
    return coo_array((weights.ravel(), (np.repeat(np.arange(k.size, dtype='i4'), 3), c.ravel())),
                     shape=(k.size, ROWS*COLS)).tocsr()


def road_sections(roads, hike=None):
    axes, normals, limits, starts = [], [], [], []
    for _, kind, width, _, _, _, xy in roads:
        if kind > DIRT:
            continue
        p = stations(xy)
        starts.append(len(p))
        v = np.gradient(p, axis=0)
        # Column 2 is width in metres. Column 3 counts lanes. Only xy is in dm.
        half_width = np.clip(width*.5, 1.65, 6.5)
        t = half_width/np.maximum(np.hypot(*v.T), 1.e-6)
        axes.append(p)
        normals.append(np.column_stack([v[:,1]*t,-v[:,0]*t]))
        limits.append(np.full(len(p), .035 if kind == DIRT else .02))
    if hike is not None:
        # Protect the footpath from a steep embankment at either end.
        # Match the pre-earthwork longitudinal slope over the whole path.
        p = stations(sh.get_coordinates(hike)*10, 1.7)
        v = np.gradient(p, axis=0)
        t = .91/np.maximum(np.hypot(*v.T), 1.e-6)
        axes.append(p)
        normals.append(np.column_stack([v[:,1]*t,-v[:,0]*t]))
        limits.append(np.full(len(p), .065))
        starts.append(len(p))
    return np.vstack(axes), np.vstack(normals), np.concatenate(limits), np.cumsum(starts)[:-1]


def carriageways(y, roads, hike=None):
    """Fit the transverse fall of streets and tracks, retaining the original long profile.

    Each observed section contributes the two half widths and an axis anchor. At an
    intersection the same terrain vertices receive observations from all directions.
    This provides a single continuous surface for the viewer, roads, and exports.
    """
    p, u, limit, starts = road_sections(roads, hike)
    a, c, b = (barycentric(*(p+k*u).T) for k in (-1.,0.,1.))
    ids = np.unique(np.concatenate([m.indices for m in (a,c,b)]))
    a, c, b = (m[:,ids] for m in (a,c,b))
    g = y.flat[ids].astype(float)
    width = np.hypot(*u.T)
    old = (b-a)@g/(2*width)
    # Soft modelling targets in either direction, never field observations.
    preferred = np.clip(old, -limit, limit)*width
    left, right = c-a, b-c
    # Quadratic objective in height *differences*. L2 position prior bounds cut and
    # fill. Diagonally preconditioned Richardson steps solve the sparse local system.
    # Retain the longitudinal slope between successive stations on each road.
    # No derivative is allowed to join unrelated ends of different roads.
    earth = limit > .02
    pairs = np.ones(len(p)-1, dtype=bool)
    pairs[starts-1] = False
    along = (c[1:]-c[:-1])[pairs]
    strength = np.where(limit[:-1][pairs]>.04, 8., np.where(earth[:-1][pairs], 2.7, .86))
    normal = (left.T@left + right.T@right +
              c.T@c.multiply(np.where(earth,.20,.34)[:,None]) +
              along.T@along.multiply(strength[:,None])).tocsr()
    rhs = left.T@(preferred-left@g) + right.T@(preferred-right@g)
    # Unpaved hillside tracks have no kerb. Allow a wider cut and fill
    # envelope only where it cannot move a paved road or driveway.
    rural = np.ones_like(g,dtype=bool)
    for m in (a,c,b):
        rural[m[~earth].indices] = False
    anchor = np.where(rural,.019,.087)
    cap = np.where(rural,3.85,2.2)
    inv = 1/(anchor + np.asarray(abs(normal).sum(axis=1)).ravel())
    delta = np.zeros_like(g)
    for _ in range(225):
        delta += inv*(rhs-normal@delta-anchor*delta)
        np.clip(delta,-cap,cap,out=delta)
    # Avoid extreme notches on very steep banks. Fade small residual steps into yards.
    d = np.zeros_like(y,dtype=float)
    d.flat[ids] = delta
    fade = .26*ndi.gaussian_filter(d, .76)
    fade.flat[ids] = 0
    d += fade
    y += d
    after = (b-a)@y.flat[ids]/(2*width)
    p = [50,90,99]
    print('Queda transversal das vias, p50/90/99 (%)',
          np.percentile(abs(old)*100,p).round(2), '→', np.percentile(abs(after)*100,p).round(2),
          'desvio absoluto do eixo, p95 (m)', round(np.percentile(abs(c@delta),95),3))


def corridor(y, x, z, xy, inner, outer, sigma, closed, level=None, shore=None, source=None):
    """Blend a longitudinal grade into the terrain around the orla or runway."""
    path = stations(xy, 1.)
    if closed:
        path = path[:-1]
    profile = terrain_y(y if source is None else source, *path.T)
    if level is not None:
        # Dry cycling/walking route. Unconstrained DEM pixels close to the edge
        # can contain water, tree returns and roofs, or even drop below the lake.
        profile = np.maximum(profile, level+.88)
    mode = 'wrap' if closed else 'nearest'
    reference = ndi.gaussian_filter1d(profile, sigma, mode=mode)
    if closed:
        # Bound concentrated residual spikes to a nominal 5% long grade before
        # blending. This is a modelling assumption only for the cycle route.
        for _ in range(95):
            reference = np.minimum(reference,
                                   .05+np.minimum(np.roll(reference,1),np.roll(reference,-1)))
        reference = ndi.gaussian_filter1d(reference, 12, mode='wrap')
    use = ((x>=path[:,0].min()-outer)&(x<=path[:,0].max()+outer)&
           (z>=path[:,1].min()-outer)&(z<=path[:,1].max()+outer))
    dist, j = cKDTree(path).query(np.column_stack((x[use], z[use])))
    blend = 1-smoothstep(inner,outer,dist)
    height = reference[j]
    if shore is not None:
        # Keep a sloping strip of bank down to the exact water polygon.
        blend *= smoothstep(2,12,shore[use])
    y[use] += blend*(height-y[use])
    return path, reference


def banks(grid, x, z, lake, level, previous, circuit=None):
    """Use signed distance to the vector edge instead of a raster staircase."""
    samples = sh.points(x.ravel(), z.ravel())
    d = sh.distance(sh.boundary(lake), samples).reshape(x.shape)
    d[sh.contains_xy(lake, x, z)] *= -1
    restore = grid.copy()
    alpha = smoothstep(7, 72, d)
    lower = level+np.minimum(.068*d,.8)-.055
    lower = np.maximum(lower, level-.65)
    h = np.maximum(grid,lower)
    # A lower bound that smoothly vanishes outside the shore zone.
    grid[:] = grid+(h-grid)*(1-smoothstep(38,125,d))
    target = level+np.clip(.082*d,-.65,1.48)-.055
    grid[:] = (1-alpha)*target+alpha*grid
    result = None
    if circuit is not None:
        # Use the same global NW–SE mesh for the corridor sample. The caller
        # supplies a local array and a view into the still-live global terrain.
        xy, full = circuit
        path, h = corridor(grid,x,z,xy,11,43,34,True,level,d,source=full)
        dist = sh.distance(lake, sh.points(path))
        target = np.minimum(h, level+np.maximum(.34,.099*dist))
        result = (path, ndi.gaussian_filter1d(target, 12, mode='wrap'))
    # Underwater cells are a numerical support for the polygon, not bathymetry.
    np.minimum(grid,level-.055,out=grid,where=d<=0)
    grid[:] += (restore-grid)*smoothstep(0,30,d-previous+15)
    np.minimum(previous,d,out=previous)
    return result


def intercepts(ring):
    """Vertices of a draped polygon after splitting at every triangle boundary."""
    p = np.rint(sh.get_coordinates(ring)*10)*.1
    out = []
    for a,b in zip(p,p[1:]):
        t = [0]
        for u,v in [(a[0],b[0]),(a[1],b[1]),(a[0]-a[1],b[0]-b[1])]:
            first = np.floor(min(u,v)/STEP)+1
            if abs(v-u)>1.e-7:
                t.extend((np.arange(first,np.ceil(max(u,v)/STEP))*STEP-u)/(v-u))
        out.append(a+np.reshape(t,(-1,1))*(b-a))
    return np.vstack(out)


def seal_water(y, shores, cycle):
    """Fit shore elevations and the cycle route jointly, then guarantee an unbroken water plane."""
    p, levels = [], []
    for lake, _, _, level in shores:
        for ring in (lake.exterior, *lake.interiors):
            xy = intercepts(ring)
            p.append(xy)
            levels.extend([level]*len(xy))
        i,j,k,l = lake.bounds
        xx,zz = np.meshgrid(np.arange(np.ceil(i/STEP),np.floor(k/STEP)+1)*STEP,
                            np.arange(np.ceil(j/STEP),np.floor(l/STEP)+1)*STEP)
        ix = sh.contains_xy(lake,xx,zz)
        idx = ((zz[ix]+HD)//STEP*COLS+(xx[ix]+HW)//STEP).astype(int)
        y.flat[idx] = np.minimum(y.flat[idx],level-.035)
    xy = np.vstack(p)
    shore = barycentric(*xy.T)
    path, grade = cycle
    track = barycentric(*path.T)
    # Restrict the solver to the narrow border around the lakes.
    ids = np.union1d(shore.indices, track.indices)
    shore, track = shore[:,ids], track[:,ids]
    base = y.flat[ids].astype(float)
    fitted = base.copy()
    limit = np.array(levels)-.028
    inv = 1/(.045+np.asarray(shore.sum(axis=0)+track.sum(axis=0)).ravel())
    for _ in range(35):
        fitted += inv*(shore.T@(limit-shore@fitted)+track.T@(grade-track@fitted)+.045*(base-fitted))
    # Avoid introduced dry islands. Shoreline intercepts and interior terrain
    # vertices are the complete set of extrema of the linear faces on a lake.
    for lake, _, _, level in shores:
        mask = sh.contains_xy(lake,(ids%COLS)*STEP-HW,(ids//COLS)*STEP-HD)
        fitted[mask] = np.minimum(fitted[mask],level-.028)
    excess = np.maximum(0.,shore@fitted-limit-.013)
    lower = np.zeros_like(fitted)
    np.maximum.at(lower,shore.indices,np.repeat(excess, np.diff(shore.indptr)))
    y.flat[ids] = fitted-lower
    print('Erro máximo à borda da água, cm',round(np.max(shore@y.flat[ids]-levels)*100,1))

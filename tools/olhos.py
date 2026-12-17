"""Closed pedestrian alignment at Lagoa Olhos d'Água, in local metres."""
import shapely as sh
from shapely.ops import substring
from scipy.ndimage import gaussian_filter1d
import numpy as np


def loop(roads):
    by_id = {r[0]:np.array(r[6]).reshape(-1,2)/10 for r in roads}

    def route(*ids):
        pairs = np.vstack([by_id[i] if i>0 else by_id[-i][::-1] for i in ids])
        return sh.remove_repeated_points(sh.LineString(pairs))

    # The dam, mapped walkways, and the wooded track are kept on their own
    # axes. Along the street, estimate the walking strip on the lake side.
    west = route(1018654413)
    west = substring(west,3.45,west.length-7.51)
    avenue = route(30072216,756065665,-756065666,667427848).offset_curve(-6.43)
    end = avenue.project(sh.Point(west.coords[-1]))
    avenue = substring(avenue,end,avenue.length-3.7)
    trail = route(808090435)
    trail = substring(trail,6.897,trail.length-8.391)
    east = route(-756065639,-723247895).offset_curve(-5.85)
    east = substring(east,4.04,east.length-2.678)
    north = route(1018654412)
    north = substring(north,6.26,north.length-14.69)
    forest = [(-2240.88,358.433),(-2251.63,356.99),(-2288.714,342.758),(-2322.155,333.983),(-2338.628,330.671),
              (-2362.618,332.904),(-2397.632,339.992),(-2426.17,345.566)]
    alignment = sh.LineString([*west.coords,*avenue.coords,(-2294.431,926.157),*trail.coords,
                               (-2042.063,625.27),*east.coords,*north.coords,
                               *forest, west.coords[0]])
    s = np.arange(0,alignment.length,1.2)
    path = sh.get_coordinates(sh.line_interpolate_point(alignment,s))
    path = gaussian_filter1d(path,2.41,axis=0,mode='wrap')
    ring = sh.LinearRing(np.round(path,1))
    assert ring.is_simple
    return ring.simplify(.1)

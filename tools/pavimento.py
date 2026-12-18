"""Conforming road meshes. Overlay every road face on the actual terrain triangles.

The packed stream is independent of Three.js. It stores only planar topology.
An identical barycentric lookup reconstructs the 3D coordinates at run time or in the exporter.
"""
from collections import Counter
import gzip
import json
from pathlib import Path
import struct
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import shapely as sh

from geo import W, D, HW, HD, OUT, STEP
from vias import PATH, ACCESS, CYCLE, RUNWAY, TAXI, DIRT

TILE = 256
# Material IDs: 0 asphalt, 1 pavement, 2 earth, 3 walk, 4 cycle lane, 5 runway, 6 curb walls.
EDGE = 6
EMPTY = sh.Polygon()


def terrain_cells():
    c = np.arange(0, TILE, STEP)
    a,b = np.meshgrid(c,c)
    offset = np.stack((a.flatten(), b.flatten()),axis=1)[:, None, None, :]
    # Clockwise in XZ, so geometric normals point up in XYZ.
    delta = np.array([[[0,0],[0,1],[1,1]],[[0,0],[1,1],[1,0]]])*STEP
    return sh.polygons((offset+delta).reshape((-1,3,2)))


CELLS = terrain_cells()


def cut(g):
    """Intersecting both terrain half-cells prevents coplanar fighting and buried hills."""
    if g.is_empty or g.area < .002:
        return
    sh.prepare(g)
    cells = CELLS[sh.intersects(g, CELLS)]
    whole = sh.covers(g, cells)
    border = sh.intersection(cells[~whole], g)
    chunks = sh.get_parts(sh.constrained_delaunay_triangles(border))
    tri = np.concatenate([cells[whole], chunks])
    if not len(tri):
        return
    coords = sh.get_coordinates(tri).reshape(-1,4,2)[:,:3]
    v = np.rint(coords*100).astype(np.int32)
    a,b = v[:,1]-v[:,0],v[:,2]-v[:,0]
    signed = a[:,0]*b[:,1]-a[:,1]*b[:,0]
    v[signed>0] = v[signed>0,::-1]
    return v[signed!=0]


def sides(sidewalk):
    if sidewalk.is_empty:
        return
    # Do not extrude artificial walls at the edge of a sector.
    g = sh.segmentize(sh.boundary(sidewalk), 2.0)
    # A MultiLineString is a single object to get_coordinates. Split every ring
    # before pairing vertices so kerbs never connect two different blocks.
    arr, geom = sh.get_coordinates(sh.get_parts(g), return_index=True)
    a,b = arr[:-1],arr[1:]
    same_border = np.any(((a==0) & (b==0)) | ((a==TILE)&(b==TILE)),axis=1)
    ok = (geom[:-1]==geom[1:]) & ~same_border & np.any(a!=b,axis=1)
    assert np.all(np.linalg.norm(a[ok]-b[ok],axis=1)<2.02)
    return np.rint(np.stack((a[ok],b[ok]),axis=1)*100).astype(np.int32)


def encode(ix,iz,kind,tri):
    if tri is None or len(tri)==0:
        return b''
    assert tri.min()>=0 and tri.max()<=TILE*100
    flat=tri.reshape(-1,2)
    xy=(flat[:,1]<<16)+flat[:,0]
    points, indices=np.unique(xy,return_inverse=True)
    assert len(points)<65536 and len(tri)<65536
    return (struct.pack('<HHHHH',ix,iz,kind,len(points),len(tri))+
            points.astype('<u4').tobytes()+indices.astype('<u2').tobytes())


def floriano():
    """Marechal Floriano Peixoto. Local metres from the fountain towards NE.

    Four one-way axes with inferred widths leave angular, disconnected verges.
    Tie the bitumen to the rounded island and two raised crossings visible on
    municipal sheet 7829/615. Keep OSM's network and the outer shop fronts.
    """
    dx, dz = .848, -(1-.848**2)**.5
    def plan(coords):
        return sh.Polygon([(-516.66+dx*s+dz*t, -1640.77+dz*s-dx*t) for s,t in coords])

    apron = plan([(-38.16,-8.54),(-16.79,11.71),(23.8,12.87),(34.13,1.11),
                  (31.81,-2.04),(29.29,-4.95),(26.59,-7.38),(21.42,-7.92),
                  (5.22,-8.18),(-21.74,-8.67)])
    island = plan([(-24.66,-1.65),(-24.47,-.64),(-24.06,.45),(-23.23,1.58),
                   (-22.1,2.64),(-20.35,3.55),(-18.87,4.06),(-16.77,4.38),
                   (14.93,6.04),(16.75,5.99),(18.35,5.66),(20.23,5.08),
                   (22.01,3.97),(23.19,3.04),(23.97,2.06),(24.44,.68),
                   (24.77,-1.06),(24.62,-2.31),(24.16,-3.32),(23.22,-4.1),
                   (21.98,-5.33),(20.92,-5.89),(19.92,-6.17),(18.01,-6.39),
                   (-14.89,-6.58),(-18.59,-6.27),(-21.53,-5.5),(-23.14,-4.49),
                   (-24.31,-3.17),(-24.57,-2.41)])
    north = plan([(-9,4),(-5.6,4),(-5.6,15.7),(-9,15.7)])
    east = sh.Polygon([(-496.42,-1652.35),(-486,-1652.68),
                       (-486,-1649.28),(-496.42,-1648.95)])
    foot = sh.union_all([island,north,east],grid_size=.01)
    assert sh.covers(apron,island)
    return apron,foot


def rodoviaria():
    """João Cândido Dias de Avelar terminal, sheet 7829/615. Asphalt
    under the central raised platform. The latter has its own walk mesh."""
    def plan(coords):
        return sh.Polygon([(-1047.43+.98928459*s-.146*t,
                            -1480.57-.146*s-.98928459*t) for s,t in coords])

    yard = plan([(-13.68,21.74), (-8.3,25.65), (6.8,35.98), (18.94,42.3),
                 (12.84,50.33), (18.12,53.02), (24.46,44.95), (29.17,40.9),
                 (31.51,36.21), (34.37,25.11), (37.4,10.53), (39.18,-6.5),
                 (38.58,-13.75), (36.32,-19.26), (33.11,-22.93), (28.72,-26.23),
                 (15.74,-33.5), (8.6,-37.01), (4.21,-39), (1.1,-39.84),
                 (-5.43,-39.29), (-7.96,-34.58), (-3.71,-33.2), (-9.72,-21.31),
                 (-11.29,-16.04), (-12.65,-3.08), (-13.44,9.11)])
    west = plan([(-34.51,18.72), (-32.76,20.18), (11.5,45.86), (15.2,41.3),
                 (-6.51,28.47), (-9.8,24.71), (-11.1,21.32), (-11.72,17.83),
                 (-11.71,-16.34), (-10.93,-20.26), (-8.88,-24.54), (-4.2,-33.6),
                 (-5.2,-33.48), (-24.94,-2.45), (-34.74,12.85), (-35.06,16.92)])
    # Keep Rua Aquiles de Lisboa open up to the exit bend. Four perpendicular
    # stalls are cut into the west pavement just south of the palms.
    layby = plan([(-33.09,8.1), (-25.89,-3.57), (-16.17,-4.63), (-16.07,6.46),
                  (-19.15,6.95), (-23.63,7.02), (-27.36,10.27), (-32.74,10.44)])
    refuge = plan([(17,-23.08), (17.75,3.16), (18.02,5.21), (18.91,7.41),
                   (20.71,9.61), (24.63,12.82), (26.26,10.56), (23.03,7.47),
                   (21.51,5.22), (20.95,2.83), (20.97,-22.59), (20.43,-23.65),
                   (19.6,-24.24), (18.14,-24.16), (17.47,-23.72)])
    east = plan([(36.36,25.48), (42.05,22.92), (46.2,-15.74), (40.02,-21.58),
                 (32.84,-23.18), (36.12,-17.39), (37.71,-11.47), (37.93,-4),
                 (37.32,3.7), (35.86,11.72), (34.17,19.64)])
    assert all(p.is_valid for p in [yard, west, refuge, east])
    layout = json.loads(Path('src/world/terminal-plan.json').read_text(encoding='utf-8'))
    x, z, r, d = layout['parking']
    # Overlap the two polygons on the curb before union. A shared decimal
    # edge may otherwise leave a sliver of asphalt at a passenger door.
    deck = plan(layout['platform']).union(plan([(x-.04,z), (r,z), (r,d), (x-.04,d)]))
    # The 7 cm curb lip hides the centimetre rounding at the road boundary.
    assert yard.covers(deck)
    return (yard.union(layby), sh.union_all([west.difference(layby), refuge, east], grid_size=.01),
            deck.buffer(.016, join_style='mitre'))


def topo_axis():
    """Estimated single track between LGT-025 and the ridge. Match the
    camera's quadratic bends. Keep it separate from the OSM street network."""
    source=Path(__file__).resolve().parents[1]/'src/world/topo-plan.json'
    coords=np.array(json.loads(source.read_text(encoding='utf-8')))
    centres=[coords[0]]
    for a,b,c in zip(coords,coords[1:],coords[2:]):
        u,v=np.linalg.norm(a-b),np.linalg.norm(c-b)
        r=min(5.5,.364*min(u,v))
        for t in np.linspace(0,1,9):
            centres.append(b+(a-b)*(1-t)**2*r/u+(c-b)*t*t*r/v)
    centres.append(coords[-1])
    return sh.LineString(centres)


def topo_do_mundo():
    line=topo_axis()
    q=np.arange(0,line.length,1.55)
    q=np.append(q,line.length)
    p=sh.get_coordinates(sh.line_interpolate_point(line,q))
    d=np.gradient(p,axis=0)
    n=d[:,::-1]*[-1,1]/np.linalg.norm(d,axis=1)[:,None]
    def edge(phase):
        w=.895+.102*np.cos(.097*q)+.069*np.sin(q*.41+phase)+.049*np.cos(q*1.3+phase)
        return n*w[:,None]
    return sh.Polygon(np.vstack([p+edge(.6),(p-edge(2.1))[::-1]]))


def build(roads, masks, lakes, olhos):
    path=sh.LineString(np.asarray(olhos).reshape(-1,2)/10).buffer(1.173,quad_segs=5)
    material, shapes = [3,2], [path,topo_do_mundo()]
    for r, outline in zip(roads,masks):
        _,kind,width,_,flags,_,_=r
        if kind<=ACCESS:
            if kind<=2 and not flags & 8:
                material.append(1)
                shapes.append(outline.buffer(1.7 if kind<=1 else 1.22,quad_segs=3))
            material.append(0)
        else:
            material.append({DIRT:2,PATH:3,CYCLE:4,RUNWAY:5,TAXI:5}[kind])
        # The municipal inspection shows a paved path in the wooded section.
        if r[0] in (808090435,756065639):
            outline=sh.difference(outline,path)
        shapes.append(outline)
    for p,*_ in lakes:
        material.append(7)
        shapes.append(p)
    shapes,material=np.array(shapes),np.array(material)
    index=sh.STRtree(shapes)
    yard, border, deck=rodoviaria()
    # Praça da Bíblia, PRJ-EXE-URB-LGS-PDB, Rev 02. The outer lawn band
    # and walkway occupy the last 5 m beyond the R23.6533 garden. Extend
    # the roundabout inwards to the kerb. Keep the OSM approach axes.
    centre=sh.Point(615485-616448,7827712-7829315)
    island=centre.buffer(28.6533,quad_segs=48)
    # Cut only the planted beds. The sloped garden kerb in the landmark
    # overlaps the concrete by a few cm to cover the 1 cm mesh quantisation.
    paths=sh.union_all([sh.LineString([(centre.x-23,centre.y-23*d),
                                      (centre.x+23,centre.y+23*d)]).buffer(.772)
                        for d in (-1,1)])
    beds=centre.buffer(27.1,quad_segs=64).difference(centre.buffer(4.96,quad_segs=32)).difference(paths)
    custom=[floriano(), (yard, border), (centre.buffer(35.25,quad_segs=48),island)]
    def sector(pair):
        ix,iz=pair
        x,z=ix*TILE-HW,iz*TILE-HD
        box=sh.box(x-4,z-4,x+TILE+4,z+TILE+4)
        idx=index.query(box, predicate='intersects')
        if not np.any(material[idx] < 7):
            return b'',Counter()
        items=sh.intersection(shapes[idx],box)
        m=material[idx]
        frame=sh.box(x,z,x+TILE,z+TILE)
        def patch(k):
            group=items[m==k]
            if not len(group):
                return EMPTY
            geom=sh.union_all(group,grid_size=.01)
            if k in (0,1):
                # A small fillet on re-entrant corners, leaving the mapped centrelines intact.
                geom=geom.buffer(.42,quad_segs=3).buffer(-.42,quad_segs=3)
            g=geom.simplify(.075)
            for apron,foot in custom:
                if k not in (0,1) or not (sh.intersects(box,foot) or sh.intersects(box,apron)):
                    continue
                if k==0:
                    g=sh.difference(sh.union(g,apron,grid_size=.01),foot,grid_size=.01)
                else:
                    g=sh.union(g,foot,grid_size=.01)
            if k in (0,1) and sh.intersects(box,deck):
                g=sh.difference(g,deck,grid_size=.01)
            if k==1 and sh.intersects(box,beds):
                g=sh.difference(g,beds,grid_size=.01)
            return g
        occupied=patch(7)
        buf=bytearray()
        stats=Counter()
        for kind in (5,0,2,4,3,1):
            if not np.any(m==kind):
                continue
            p=patch(kind)
            g=sh.difference(p,occupied,grid_size=.01)
            occupied=sh.union(occupied,p,grid_size=.01)
            g=sh.intersection(g,frame,grid_size=.01)
            if g.is_empty or g.area<.01:
                continue
            g=sh.transform(g,lambda coords:coords-[x,z])
            clipped=cut(g)
            buf.extend(encode(ix,iz,kind,clipped))
            if clipped is not None:
                stats[kind]+=len(clipped)
            if kind==1:
                walls=sides(g)
                buf.extend(encode(ix,iz,EDGE,walls))
                stats[EDGE]+=len(walls) if walls is not None else 0
        return bytes(buf),stats
    chunks=[(i,j) for j in range(D//TILE) for i in range(W//TILE)]
    stats=Counter()
    stream=bytearray()
    with ThreadPoolExecutor(4) as pool:
        for payload,count in pool.map(sector,chunks):
            stream.extend(payload)
            stats+=count
    compressed=gzip.compress(stream,compresslevel=7,mtime=0)
    print('Pavimento',stats,len(stream),len(compressed))
    (OUT/'pavimento.bin.gz').write_bytes(compressed)


if __name__=='__main__':
    from vias import collect
    world, masks, lakes=collect()
    build(world['roads'],masks,lakes,world['olhos'])

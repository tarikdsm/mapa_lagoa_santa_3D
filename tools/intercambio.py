"""Open GIS exports from the portable city. No raw download or external service needed."""
from pathlib import Path
import csv
import gzip
import json
import subprocess
import numpy as np
import pyogrio
import pyogrio.raw
import rasterio as rio
import shapely as sh
from PIL import Image
from geo import OUT, E, N, ZERO, W, D, HW, HD, STEP, TO_GPS, terrain_y, load, save

DEST = Path('output/GIS')
DEST.mkdir(parents=True, exist_ok=True)
FILE = DEST/'Lagoa-Santa.gpkg'
META = load(OUT/'manifesto.json')
CITY = json.loads(gzip.decompress((OUT/'cidade.json.gz').read_bytes()))
H = np.fromfile(OUT/'relevo.bin','<i2').reshape((1+D//STEP,1+W//STEP)).astype(float)/100
H += ZERO
ORIGIN = 'https://github.com/tarikdsm/mapa_lagoa_santa_3D'
BASE = '© OpenStreetMap contributors, Overture Maps Foundation, Google Research, Microsoft, IBGE · ODbL 1.0'
DTM = 'GEDTM30 · OpenLandMap / OpenTopography · CC BY 4.0 · interpolado e condicionado'
TYPES = ['casa','edifício','comércio','galpão','igreja','instituição','hotel','cobertura']
ROAD = ['principal','avenida','local','acesso','terra','passeio','ciclovia','pista','taxiamento']
SHAPES = ['OpenStreetMap','Google Open Buildings','Microsoft ML Buildings','complemento local estimado',
          'Open Buildings Temporal · polígono estimado']
HEIGHTS = ['altura ou andares informados', 'Open Buildings Temporal', 'estimativa procedural']
SUMMARY = {}


def xy(seq):
    return np.asarray(seq, dtype=np.float64).reshape((-1,2))*.1


def utm(x,z):
    return x+E, N-z


def layer(name, kind, shapes, attrib, credit=BASE, geojson=False):
    features = np.asarray(shapes,dtype=object)
    data = [np.asarray(field) for field in attrib.values()]
    assert all(len(col)==len(features) for col in data)
    assert np.all(sh.is_valid(features)), name
    features = sh.transform(features,utm,interleaved=False)
    if kind=='Polygon':
        features = sh.orient_polygons(features)
    options = dict(fields=list(attrib),field_data=data,geometry_type=kind,layer=name)
    pyogrio.raw.write(FILE,sh.to_wkb(features),**options,driver='GPKG',crs='EPSG:32723',
                      layer_metadata={'CREDIT':credit,'PROJECT':ORIGIN})
    info = pyogrio.read_info(FILE,layer=name)
    assert info['features']==len(shapes) and info['crs']=='EPSG:32723'
    SUMMARY[name] = dict(count=len(features),source=credit)
    print('Camada',name,len(features))
    if geojson:
        gps = sh.transform(features,TO_GPS.transform,interleaved=False)
        destination = DEST/(name+'.geojson')
        pyogrio.raw.write(destination,sh.to_wkb(gps),**options,driver='GeoJSON',crs='EPSG:4326',
                          layer_options={'RFC7946':'YES','COORDINATE_PRECISION':'8','DESCRIPTION':credit})
        assert pyogrio.read_info(destination)['features']==len(features)


def frontage(roofs):
    # Use the wall endpoints before orienting polygon rings for other formats.
    # Road indices are local to the source city, OSM IDs can have many parts.
    faces = load(DEST/'frentes.json')
    if not faces:
        return {}
    by_id = {f['id']: f for f in faces}
    assert len(by_id)==len(faces)
    rows = [by_id.get(b[8],{}) for b in roofs]
    segments = sh.linestrings([[f['a'],f['b']] for f in faces])
    assert np.allclose(sh.length(segments),[f['width'] for f in faces],rtol=0,atol=1e-6)
    credit = BASE+' · Associação espacial estimada com o CNEFE 2022. Atividade e acesso atuais não confirmados.'
    def common(items):
        return {
            'frente_m':[round(f.get('width',np.nan),3) for f in items],
            'azimute_frente_graus':[round(f.get('bearing',np.nan),3) for f in items],
            'via_frente':[f.get('street','') for f in items],
            'atividade_provavel_2022':[f.get('use','') for f in items],
            'visitar_frente':[f.get('link','') for f in items],
        }
    def pose(field,offset=0,mul=1):
        return [round(offset+mul*f.get('view',{}).get(field,np.nan),4) for f in faces]
    layer('frentes','LineString',segments,{
        'identificador':[f['id'] for f in faces],
        'orientada_para':['rua' if f['road']>=0 else 'pátio' for f in faces],
        'espaco_livre_m':[f['depth'] for f in faces],
        'camera_E':pose('x',E), 'camera_N':pose('z',N,-1),'camera_H':pose('y',ZERO),
        'azimute_camera':pose('bearing'),'inclinacao':pose('pitch'),'campo_vertical':pose('fov'),
        **common(faces)
    },credit=credit,geojson=True)
    _,_,_,cols=pyogrio.raw.read(FILE,layer='frentes',
        columns=['frente_m','azimute_frente_graus','atividade_provavel_2022'],read_geometry=False)
    assert np.allclose(cols[0],sh.length(segments),atol=.00051,rtol=0)
    assert np.all((cols[1]>=0)&(cols[1]<=360))
    assert list(cols[2])==[f['use'] for f in faces]
    return common(rows)


def commerce():
    guide=load(OUT/'comercio.json')
    shops=guide['locais']
    credit=('Overture Maps Places '+guide['edicao']+' · Meta, Microsoft, Uberall, Foursquare, '
            'AllThePlaces · © OpenStreetMap contributors · IBGE · ANP · Prefeitura de Lagoa Santa · '
            'seleção local estimada. Consulte public/LICENCAS.txt e docs/comercio.md.')
    fields={key:[s.get(key,'') for s in shops] for key in
            ('id','nome','ramo','endereco','origem','nivel','roteiro','guia','assunto_guia','link','bandeira','vinculo')}
    fields['foto_guia']=[guide['fotos'].get(s.get('guia'),'') for s in shops]
    fields['mapa']=[f"https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio={s['id']}" for s in shops]
    # A point represents the listing. It must not acquire the nearest building's
    # identifier or a guessed height. Several stalls can use the same point.
    layer('comercio','Point',[sh.Point(s['x'],s['z']) for s in shops],fields,credit,geojson=True)
    _,_,geometry,values=pyogrio.raw.read(FILE,layer='comercio',columns=['id'])
    assert list(values[0])==fields['id']
    projected=sh.get_coordinates(sh.from_wkb(geometry))
    assert np.allclose(projected,[utm(s['x'],s['z']) for s in shops],rtol=0,atol=.001)
    rows=load(DEST/'comercio.geojson')['features']
    assert [f['properties']['id'] for f in rows]==fields['id']
    assert np.allclose([f['geometry']['coordinates'] for f in rows],
                       [TO_GPS.transform(*xy) for xy in projected],rtol=0,atol=1e-7)
    # Municipal pictures have no verified capture date. A separate feature
    # preserves each attribution even when several shops share one position.
    photos=[]
    for shop in shops:
        images=list(shop.get('imagens',[]))
        if 'guia' in shop:
            images.append(dict(assunto=shop['assunto_guia'],tipo='guia',
                               fonte=guide['fotos'][shop['guia']],detalhe='Guia municipal '+shop['guia']))
        for i,pic in enumerate(images):
            photos.append((shop,dict(id=f"{shop['id']}-{i+1}",codigo_loja=shop['id'],nome=shop['nome'],
                                     tipo=pic['tipo'],assunto=pic['assunto'],mes=pic.get('data',''),
                                     detalhe=pic['detalhe'],fonte=pic['fonte'])))
    attrs={k:[row[k] for _,row in photos] for k in photos[0][1]}
    coords=[sh.Point(shop['x'],shop['z']) for shop,_ in photos]
    layer('imagens_comercio','Point',coords,attrs,credit,geojson=True)
    _,_,geom,vals=pyogrio.raw.read(FILE,layer='imagens_comercio')
    assert np.allclose(sh.get_coordinates(sh.from_wkb(geom)),
                       [utm(s['x'],s['z']) for s,_ in photos],rtol=0,atol=.001)
    for col,expected in zip(vals,attrs.values(),strict=True):
        assert list(col)==expected
    copies=load(DEST/'imagens_comercio.geojson')['features']
    assert len(copies)==len(set(attrs['id']))==len(photos)
    for feature,(shop,row) in zip(copies,photos,strict=True):
        assert feature['properties']==row
        assert np.allclose(feature['geometry']['coordinates'],
                           TO_GPS.transform(*utm(shop['x'],shop['z'])),rtol=0,atol=1e-7)


def vectors():
    roofs = CITY['buildings']
    measurements = {}
    if Path('node_modules/tsx').is_dir():
        subprocess.run(['node','--import','tsx','tools/medidas.ts'],check=True)
        with (DEST/'volumes.csv').open('r',encoding='utf8') as file:
            entries = list(csv.DictReader(file))
        assert [b[8] for b in roofs]==[r['identificador'] for r in entries]
        measurements = {k:[float(r[k]) for r in entries] for k in entries[0] if k!='identificador'}
        measurements.update(frontage(roofs))
        posts = load(DEST/'postes.json')
        layer('postes','Point',[sh.Point(v['x'],v['z']) for v in posts],{
            'origem':[v['source'] for v in posts], 'registros_ip':[v['records'] for v in posts],
            'via':[v['road'] for v in posts], 'cota_base_m':[round(v['y']+ZERO,3) for v in posts],
            'altura_m':[v['height'] for v in posts], 'altura_luz_m':[round(v['armHeight'],2) for v in posts],
            'alcance_m':[v['reach'] for v in posts], 'azimute_braco':[round(v['bearing'],3) for v in posts],
            'bracos':[2 if v['dual'] else 1 for v in posts]
        },credit=BASE+' · Prefeitura de Lagoa Santa, cadastro IP de abril de 2024 · representação virtual estimada',geojson=True)
        views = load(DEST/'vistas.json')
        layer('vistas','Point',[sh.Point(p['focusXZ']) for p in views],{
            'id':[v['id'] for v in views], 'nome':[v['name'] for v in views],
            'marco':[v['key'] for v in views], 'roteiro':[v['order'] for v in views],
            'modo':[v['mode'] for v in views], 'azimute_camera':[v['trueHeading'] for v in views],
            'inclinacao':[v['pitch'] for v in views], 'campo_vertical':[v['fov'] for v in views],
            'camera_E':[v['eye'][0]+E for v in views],'camera_N':[N-v['eye'][2] for v in views],
            'camera_H':[v['eye'][1]+ZERO for v in views],
            'acesso':[v['access'] for v in views], 'visitar':[v['link'] for v in views],
            'fonte':[v['source'] for v in views],
        },credit='Lagoa Santa em 3D · enquadramentos do modelo',geojson=True)
        walks=load(DEST/'caminhadas.json')
        assert walks['origin']==META['origin'] and walks['epsg']==META['epsg']
        tracks=walks['tracks']
        paths=[sh.LineString(np.asarray(t['path']).reshape(-1,2)) for t in tracks]
        labels=[t['info'] for t in tracks]
        assert np.allclose(sh.length(paths),[v['length'] for v in labels],atol=.0001,rtol=0)
        for t in tracks:
            n=t['info']['frames']
            assert n==len(t['floors'])==len(t['metres'])
            assert len(t['rotations'])==n*4 and len(t['eyes'])==n*3
            assert np.all(np.diff(t['metres'])>0)
        layer('caminhadas','LineString',paths,{
            'id':[v['id'] for v in labels], 'nome':[v['name'] for v in labels],
            'marco':[v['key'] for v in labels], 'nivel':[v['level'] for v in labels],
            'clipe_glb':[v['clip'] for v in labels], 'duracao_s':[v['seconds'] for v in labels],
            'comprimento_m':np.round(sh.length(paths),3),
            'piso_min_m':[round(min(t['floors'])+ZERO,3) for t in tracks],
            'piso_max_m':[round(max(t['floors'])+ZERO,3) for t in tracks],
            'visitar':[v['link'] for v in labels]
        },credit='Lagoa Santa em 3D · trajetos virtuais para a cena, inclusive interiores estimados',geojson=True)
    else:
        print('Execute npm ci antes para incluir também os volumes calculados com o telhado 3D.')
    shapes = [sh.Polygon(xy(a[0]),[xy(r) for r in a[9]]) for a in roofs]
    bounds = sh.bounds(shapes)
    x,z = (bounds[:,0]+bounds[:,2])*.5,(bounds[:,1]+bounds[:,3])*.5
    h = np.array([a[1]/10 for a in roofs])
    terrain = terrain_y(H,x,z)
    coords,ids = sh.get_coordinates(sh.get_exterior_ring(shapes),return_index=True)
    y = terrain_y(H,*coords.T)
    low,high = np.full(len(h),np.inf),np.full(len(h),-np.inf)
    np.minimum.at(low,ids,y);np.maximum.at(high,ids,y)
    layer('edificacoes','Polygon',shapes,{
        'identificador':[a[8] for a in roofs], 'nome':[a[7] for a in roofs],
        'uso_estimado':[TYPES[a[2]] for a in roofs], 'fonte_contorno':[SHAPES[a[5]] for a in roofs],
        'fonte_altura':[HEIGHTS[a[4]] for a in roofs], 'altura_ref_m':h,
        'area_planta_m2':np.round(sh.area(shapes),2), 'solo_centro_m':terrain.round(3),
        'fundacao_m':(low-.7).round(3), 'topo_ref_m':np.maximum(terrain+h,high+2.18).round(3),
        'acabamento':[['telha','chapa','laje'][a[3]] for a in roofs], **measurements
    },geojson=True)
    roads = CITY['roads']
    shapes = [sh.LineString(xy(r[6])) for r in roads]
    layer('vias','LineString',shapes,{
        'osm_way':[max(0,r[0]) for r in roads], 'tipo':[ROAD[r[1]] for r in roads],
        'nome':[CITY['names'][r[5]] for r in roads], 'largura_modelo_m':[r[2] for r in roads],
        'faixas_modelo':[r[3] for r in roads], 'unico':[int(bool(r[4]&1)) for r in roads],
        'rotatoria':[int(bool(r[4]&2)) for r in roads], 'ponte_osm':[int(bool(r[4]&4)) for r in roads],
        'inferido':[int(r[0]<0) for r in roads], 'comprimento_m':np.round(sh.length(shapes),3)
    },geojson=True)
    _,_,_,cols = pyogrio.raw.read(FILE,layer='vias',columns=['largura_modelo_m'],read_geometry=False)
    assert np.allclose(cols[0],[r[2] for r in roads])
    assert np.median(cols[0])>5 and max(cols[0])>=30
    assert abs(sh.length(shapes).sum()/1000-META['stats']['km'])<.01
    lakes = CITY['lakes']
    shapes = [sh.Polygon(xy(f['xy']),[xy(r) for r in f['holes']]) for f in lakes]
    layer('lagoas','Polygon',shapes,{
        'osm':[r['id'] for r in lakes], 'nome':[r['name'] for r in lakes],
        'area_origem_m2':[r['area'] for r in lakes],
        'superficie_m':[r['level']+ZERO for r in lakes]
    },geojson=True)
    points = CITY['points']+[['bairro',x,z,n] for n,x,z in CITY['districts']]
    layer('lugares','Point',[sh.Point(x,z) for _,x,z,_ in points],{
        'nome':[n for _,_,_,n in points],'categoria':[k for k,_,_,_ in points]
    },geojson=True)
    commerce()
    loop=sh.LineString(xy(CITY['circuit']))
    trail=sh.LineString(xy(CITY['olhos']))
    layer('circuito','LineString',[loop,trail],
          {'nome':['Lagoa Central · ciclovia estimada da orla','Olhos d’Água · pista estimada de caminhada'],
           'comprimento_m':[loop.length,trail.length]},geojson=True)
    trees = np.fromfile(OUT/'copas.bin','<u2').reshape((-1,4))
    tx,tz = trees[:,0]*.5-HW,trees[:,1]*.5-HD
    layer('copas','Point',sh.points(tx,tz),{
        'cota_m':terrain_y(H,tx,tz).round(3),'altura_copa_m':trees[:,2]/10,'semente':trees[:,3].astype('i4')
    },'Meta e WRI · Global Canopy Height v2 · CC BY 4.0 · máximos locais estimados')


def contours():
    """March the same two triangles as the GPU. Avoid spurious branches on exact plateaus."""
    z,x=np.indices(H.shape,dtype=float)
    p=np.column_stack(((x.ravel()*STEP-HW),(z.ravel()*STEP-HD)))
    start=np.arange(H.size,dtype='i4').reshape(H.shape)[:-1,:-1].ravel()
    q=H.shape[1]
    faces=np.vstack((np.column_stack([start,start+1,start+q+1]),np.column_stack([start,start+q,start+q+1])))
    h=H.ravel()
    order=np.argsort(h[faces],axis=1)
    lo,mid,hi=np.take_along_axis(faces,order,axis=1).T
    shapes,cotas=[],[]
    for level in np.arange(np.ceil(H.min()/5)*5,H.max(),5):
        # Evaluate 0.1 mm above each exact level to disambiguate coincident vertices.
        t=level+.0001
        selected=(h[lo]<t)&(h[hi]>t)
        a,m,b=lo[selected],mid[selected],hi[selected]
        def cross(i,j):
            r=((t-h[i])/(h[j]-h[i]))[:,None]
            return p[i]+(p[j]-p[i])*r
        v=cross(a,b)
        k=h[m]<t
        u=cross(np.where(k,m,a),np.where(k,b,m))
        lines=np.stack([u,v],axis=1).round(6)
        lines=lines[np.any(lines[:,0]!=lines[:,1],axis=1)]
        if len(lines)==0:
            continue
        joined=sh.line_merge(sh.multilinestrings(sh.linestrings(lines)))
        for part in sh.get_parts(joined):
            if part.length>.025:
                shapes.append(part)
                cotas.append(level)
    layer('curvas_5m','LineString',shapes,{'cota_m':cotas,'mestra_20m':[int(n%20==0) for n in cotas]},DTM)


def cover_raster():
    step = META['coverStep']
    packed = np.frombuffer(gzip.decompress((OUT/'cobertura.bin.gz').read_bytes()), 'u1').reshape(D//step, W//step)
    valid = packed != 255
    green, earth = packed >> 4, packed & 15
    assert np.all((green+earth)[valid] <= 15)
    data = np.stack([green, earth, 15-green-earth])
    data[:, ~valid] = 255
    dest = DEST/'Cobertura-4m.tif'
    names = ['Vegetação', 'Terra exposta', 'Piso construído']
    sources = 'INPE · CBERS-4A WPM RGB, B3, B4 · 2026-07-23 · CHMv2 Meta e WRI · CC BY 4.0 · '+BASE
    with rio.open(dest,'w',driver='GTiff',width=packed.shape[1],height=packed.shape[0],count=3,nodata=255,
                  dtype='uint8',crs='EPSG:32723',transform=rio.Affine(step,0,E-HW,0,-step,N+HD),
                  tiled=True,compress='DEFLATE',predictor=2,photometric='MINISBLACK') as out:
        out.write(data)
        for i, name in enumerate(names, 1):
            out.set_band_description(i, name+' · peso visual em 15 partes')
        out.update_tags(CREDIT=sources,PROJECT=ORIGIN,UNIT='peso / 15')
    with rio.open(dest) as src:
        assert src.xy(0,0) == (E-HW+step/2,N+HD-step/2)
        assert src.xy(src.height-1,src.width-1) == (E+HW-step/2,N-HD+step/2)
        assert src.nodata == 255 and np.array_equal(data,src.read())
    SUMMARY['cobertura'] = dict(file=dest.name,step=step,epsg=32723,bands=names,nodata=255,
         units='Divida cada banda por 15 para obter o peso visual. A soma dos três pesos é 1.',
         note='Mistura estimada para renderização. O infravermelho de origem tem pixels de 8 m.',
         source=sources)
    print('Pesos de cobertura conferidos',int(valid.sum()),'células em terra')


def rasters():
    cover_raster()
    # Transform refers to pixel corners. The actual samples include both map edges.
    transform=rio.Affine(STEP,0,E-HW-STEP*.5,0,-STEP,N+HD+STEP*.5)
    dest=DEST/'Relevo-8m.tif'
    with rio.open(dest,'w',driver='GTiff',width=H.shape[1],height=H.shape[0],count=1,
                  dtype='float32',crs='EPSG:32723',transform=transform,tiled=True,
                  compress='DEFLATE',predictor=3) as out:
        out.write(H.astype('f4'),1)
        out.update_tags(AREA_OR_POINT='Point',CREDIT=DTM,PROJECT=ORIGIN,UNIT='m')
        out.set_band_description(1,'Altitude aproximada no modelo (m)')
    with rio.open(dest) as src:
        assert src.xy(0,0)==(E-HW,N+HD)
        assert src.xy(H.shape[0]-1,H.shape[1]-1)==(E+HW,N-HD)
        assert np.max(np.abs(src.read(1)-H))<.00004
    rgb = np.asarray(Image.open(OUT/'cbers.webp').convert('RGB'))
    with rio.open(DEST/'CBERS-4A-2m.tif','w',driver='GTiff',width=rgb.shape[1],height=rgb.shape[0],count=3,
                  dtype='uint8',crs='EPSG:32723',transform=rio.Affine(2,0,E-HW,0,-2,N+HD),
                  tiled=True,compress='DEFLATE',predictor=2,photometric='RGB') as out:
        out.write(np.moveaxis(rgb,2,0))
        out.update_tags(CREDIT='INPE · CBERS-4A WPM · 2026-07-23 · mosaico RGB ajustado, CC BY 4.0',PROJECT=ORIGIN)
    # Height field for other editors. Unsigned cm above 500 m, little-endian.
    codes = np.rint((H-500)*100)
    assert 0<=codes.min() and codes.max()<=65535
    codes.astype('<u2').tofile(DEST/'Relevo.r16')
    Image.fromarray(codes.astype('uint16')).save(DEST/'Relevo.png',compress_level=7)
    assert np.array_equal(codes,np.asarray(Image.open(DEST/'Relevo.png')))
    SUMMARY['relevo'] = dict(width=H.shape[1],height=H.shape[0],step=STEP,epsg=32723,units='m',
                              source=DTM,min=H.min(),max=H.max(),png_r16='H = 500 + valor / 100',
                              local_y='Y = H - 738',byte_order='little endian',first_sample=[E-HW,N+HD],
                              columns='east',rows='south',diagonal='NW-SE')


if __name__=='__main__':
    vectors()
    contours()
    rasters()
    save(DEST/'referencia.json',dict(project=ORIGIN,world=META,layers=SUMMARY))
    print('GeoPackage, GeoJSON, GeoTIFF, PNG e R16 verificados.')

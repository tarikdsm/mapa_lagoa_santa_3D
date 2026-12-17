"""Dated local texture / model cache for baking. Poly Haven assets are CC0."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import requests

ROOT = Path('.cache/poly')
ROOT.mkdir(exist_ok=True, parents=True)
TEXTURES = ['asphalt_02', 'asphalt_05', 'grass_ground', 'sparse_grass', 'concrete_pavers',
            'concrete_pavement_02', 'clay_roof_tiles_02', 'ceramic_roof_01',
            'grey_plaster_03', 'clay_block_wall', 'cracked_red_ground', 'palm_tree_bark']
SKIES = ['kloofendal_38d_partly_cloudy_puresky', 'kloppenheim_06_puresky']
TREES = ['island_tree_02', 'tree_small_02', 'jacaranda_tree']
HEADERS = {'User-Agent': 'LagoaSanta3D/0.1 (local WebGL city visualization)'}


def download(pair):
    dst, item = pair
    if not dst.exists():
        dst.parent.mkdir(exist_ok=True, parents=True)
        print(dst, flush=True)
        tmp = dst.with_suffix(dst.suffix + '.part')
        for attempt in range(3):
            try:
                with requests.get(item['url'], headers=HEADERS, timeout=(30, 150), stream=True) as resp:
                    resp.raise_for_status()
                    with tmp.open('wb') as fd:
                        for b in resp.iter_content(1024*256):
                            fd.write(b)
                with tmp.open('rb') as fd:
                    if hashlib.file_digest(fd, 'md5').hexdigest() != item['md5']:
                        raise ValueError(f'Falha ao validar {dst.name}')
                tmp.replace(dst)
                break
            except (requests.RequestException, ValueError):
                if attempt == 2:
                    raise


def pack():
    todo = []
    for name in TEXTURES + SKIES + TREES:
        path = Path('.cache') / (name+'.json')
        if not path.exists():
            r = requests.get('https://api.polyhaven.com/files/'+name, headers=HEADERS, timeout=30)
            r.raise_for_status()
            path.write_bytes(r.content)
        info = json.loads(path.read_bytes())
        if name in SKIES:
            todo.append((ROOT / (name + '.hdr'), info['hdri']['4k' if name == SKIES[0] else '2k']['hdr']))
        elif name in TEXTURES:
            todo.append((ROOT / (name + '.jpg'), info['Diffuse']['1k']['jpg']))
        else:
            main = info['gltf']['1k']['gltf']
            todo.append((ROOT / name / 'alpha.png', info['leaves_alpha']['1k']['png']))
            todo.append((ROOT / name / (name + '.gltf'), main))
            for file, item in main['include'].items():
                dst = ROOT / name / file
                assert dst.resolve().is_relative_to((ROOT / name).resolve())
                todo.append((dst, item))
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(download, todo))


if __name__ == '__main__':
    pack()

"""Build checked, self-contained ZIPs for a version of Lagoa Santa em 3D."""
import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'output'
DEST = OUT / 'release'
VER = json.loads((ROOT / 'package.json').read_text('utf8'))['version']
LINK = f'https://github.com/tarikdsm/mapa_lagoa_santa_3D/tree/v{VER}/'


def archive(name, start, files):
    result = DEST / f'Lagoa-Santa-{name}.zip'
    tmp = result.with_suffix('.tmp')
    with ZipFile(tmp, 'w', ZIP_DEFLATED, compresslevel=5) as z:
        for group in files:
            for item in sorted(group.rglob('*')) if group.is_dir() else [group]:
                if not item.is_dir():
                    z.write(item, item.relative_to(OUT).as_posix())
        for rel in ['README.md', 'public/LICENCAS.txt', 'public/data/360/index.json',
                    'public/data/manifesto.json', 'public/lagoa-santa.jpg', 'public/data/comercio.json']:
            z.write(ROOT / rel, rel)
        for path in sorted((ROOT / 'dados/comercio').glob('*')):
            if path.suffix in ('.csv','.json'):
                z.write(path, 'dados/comercio/' + path.name)
        for path in sorted((ROOT / 'docs').glob('*.md')):
            z.write(path, 'docs/' + path.name)
        z.writestr('LEIA-ME.txt', f'''Lagoa Santa em 3D   ·   {name}   ·   {VER}

{start}

A cena usa metros, com X para leste, Y para cima e Z para sul.
As estimativas de altura, relevo e fachadas têm limitações.
Veja a atribuição dos dados em README.md e o método em docs/pesquisa.md.

Versão de referência e arquivos do projeto
{LINK}
''')
    with ZipFile(tmp) as check:
        error = check.testzip()
        if error or len(set(check.namelist())) != len(check.namelist()):
            raise ValueError(f'Falha na leitura ou membro duplicado em {result} / {error}')
    tmp.replace(result)
    print(f'{result.name} · {result.stat().st_size / 2**20:.2f} MiB', flush=True)
    return result


if __name__ == '__main__':
    DEST.mkdir(parents=True, exist_ok=True)
    items = [
        archive('Offline', 'Extraia o ZIP e abra Lagoa-Santa.html no navegador com WebGL 2.',
                [OUT / 'Lagoa-Santa.html']),
        archive('GIS', 'Abra GIS/Lagoa-Santa.gpkg e os rasters no QGIS. Consulte GIS/referencia.json.',
                [OUT / 'GIS']),
        archive('ThreeJS', 'Na pasta ThreeJS, execute node servir.mjs --open com Node 22.13+.\n'
                'Para instalar o pacote .tgz em outro projeto, leia docs/integracao.md.',
                [OUT / 'ThreeJS', OUT / f'lagoa-santa-3d-{VER}.tgz']),
        archive('GLB', 'Importe GLB/Lagoa-Santa.glb em um editor 3D. Consulte GLB/cena.json.',
                [OUT / 'GLB' / 'Lagoa-Santa.glb', OUT / 'GLB' / 'cena.json']),
    ]
    if '--filme' in sys.argv:
        items.append(DEST / 'Lagoa-Santa-90s.mp4')
    with (DEST / 'SHA256SUMS.txt').open('w', encoding='ascii', newline='\n') as sums:
        for file in sorted(items):
            with file.open('rb') as source:
                digest = hashlib.file_digest(source, 'sha256').hexdigest()
            sums.write(f'{digest}  {file.name}\n')

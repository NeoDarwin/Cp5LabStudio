"""Version unique de CP5LabStudio.

Le fichier VERSION (X.Y.Z) est la seule source. L'image Docker porte
l'étiquette X.Y (et X.Y.Z), le tag Git vaut vX.Y.Z.

  python -B outils/version.py            affiche la version et les noms dérivés
  python -B outils/version.py --check    vérifie que tous les fichiers concordent
  python -B outils/version.py 3.3.0      change la version partout
"""
import json, re, sys
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[1]

def read():
    v = (ROOT / 'VERSION').read_text(encoding='utf-8').strip()
    if not re.fullmatch(r'\d+\.\d+\.\d+', v): sys.exit(f'VERSION invalide : {v!r}')
    return v

def names(v):
    major, minor, _ = v.split('.')
    tag = f'{major}.{minor}'
    return {'version': v, 'tag_git': f'v{v}', 'image': f'neodarwin/cp5labstudio:{tag}',
            'tag_docker': tag, 'conteneur': f'cp5lab{major}{minor}', 'tar': f'cp5labstudio-{tag}-amd64.tar',
            'health': f'CP5-{tag}', 'conteneur_e4': f'e4lab{major}{minor}', 'conteneur_llm': f'e4llm{major}{minor}'}

# (fichier, motif, gabarit[, nombre]) : chaque motif doit être présent une fois (ou « nombre » fois).
RULES = [
    ('package.json', r'"version": "[^"]+"', '"version": "{version}"'),
    ('Web/index.html', r'<title>CP5LabStudio [0-9.]+ ', '<title>CP5LabStudio {tag_docker} '),
    ('compose.yaml', r'image: neodarwin/cp5labstudio:[0-9.]+', 'image: {image}', 3),
    ('compose.yaml', r'container_name: cp5lab[0-9]+', 'container_name: {conteneur}'),
    ('compose.yaml', r'container_name: e4lab[0-9]+', 'container_name: {conteneur_e4}'),
    ('compose.yaml', r'container_name: e4llm[0-9]+', 'container_name: {conteneur_llm}'),
    ('README.md', r'^# CP5LabStudio [0-9.]+ ', '# CP5LabStudio {tag_docker} '),
]

def apply(v, write):
    n, bad = names(v), []
    for name, pattern, tpl, *nb in RULES:
        nb = nb[0] if nb else 1
        path = ROOT / name
        text = path.read_text(encoding='utf-8')
        new, count = re.subn(pattern, tpl.format(**n), text, count=nb, flags=re.M)
        if count != nb: bad.append(f'{name} : motif {pattern!r} introuvable')
        elif new != text:
            if write: path.write_text(new, encoding='utf-8')
            else: bad.append(f'{name} : ne correspond pas à {v}')
    lock = ROOT / 'package-lock.json'
    if lock.exists():
        data = json.loads(lock.read_text(encoding='utf-8'))
        if data.get('version') != v or data.get('packages', {}).get('', {}).get('version') != v:
            if write:
                data['version'] = v; data['packages'][''].update(version=v)
                lock.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
            else: bad.append(f'package-lock.json : ne correspond pas à {v}')
    return bad

if __name__ == '__main__':
    arg = sys.argv[1] if len(sys.argv) > 1 else ''
    if arg == '--check':
        bad = apply(read(), False)
        for b in bad: print('ÉCART •', b)
        if bad: sys.exit(1)
        print('PASS • version', read(), 'cohérente avec', names(read())['image'])
    elif re.fullmatch(r'\d+\.\d+\.\d+', arg):
        (ROOT / 'VERSION').write_text(arg + '\n', encoding='utf-8')
        bad = apply(arg, True)
        for b in bad: print('ÉCART •', b)
        print('Version', arg, '→', names(arg)['image'], '· tag Git', names(arg)['tag_git'])
        print('Pensez à compléter CHANGELOG.md.')
        sys.exit(1 if bad else 0)
    else:
        for k, val in names(read()).items(): print(f'{k:11} {val}')

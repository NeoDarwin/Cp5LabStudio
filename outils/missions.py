"""Source unique des missions.

Chaque mission est décrite une seule fois dans missions/NN-id.json. Ce script
génère les trois copies utilisées par le projet :
  - Web/src/catalog.js                       (laboratoire Web)
  - Edition/missions.json                    (cours PDF)
  - Unity/Assets/Resources/catalog.json      (lecteur Unity, avec les vignettes)

  python -B outils/missions.py           régénère les fichiers
  python -B outils/missions.py --check   vérifie qu'ils sont à jour (CI)
"""
import json, shutil, sys
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[1]
REQUIRED = ['id', 'ordre', 'name', 'topic', 'role', 'job', 'deliver', 'reference', 'reperes', 'cours', 'exemple']

def load():
    missions = []
    for path in sorted((ROOT / 'missions').glob('*.json')):
        m = json.loads(path.read_text(encoding='utf-8'))
        missing = [k for k in REQUIRED if k not in m]
        if missing: sys.exit(f'{path.name} : champs manquants {missing}')
        if not path.stem.endswith('-' + m['id']): sys.exit(f'{path.name} : le nom doit finir par -{m["id"]}.json')
        if len(m['reperes']) != 3: sys.exit(f'{path.name} : trois repères attendus (un par zone de la maquette)')
        missions.append(m)
    missions.sort(key=lambda m: m['ordre'])
    ids = [m['id'] for m in missions]
    if len(set(ids)) != len(ids): sys.exit('Identifiants de mission en double')
    return missions

def model_groups(mid):
    text = (ROOT / 'Web/models' / f'{mid}.js').read_text(encoding='utf-8')
    model = json.loads(text[text.index('=') + 1:].strip().rstrip(';'))
    if len(model['anchors']) != 3: sys.exit(f'Web/models/{mid}.js : trois ancres attendues')
    groups = list(dict.fromkeys(p[0] for p in model['parts'] if p[0] != 'Socle'))
    if len(groups) != 3: sys.exit(f'Web/models/{mid}.js : trois groupes attendus, trouvé {groups}')
    return groups

def web(missions):
    rows = []
    for m in missions:
        row = {'id': m['id'], 'name': m['name'], 'topic': m['topic'], 'role': m['role'], 'job': m['job'],
               'spots': [[r['nom'], r['detail']] for r in m['reperes']],
               'lesson': [[c['titre'], c['texte']] for c in m['cours']],
               'example': m['exemple'], 'deliver': m['deliver'], 'ref': m['reference']}
        rows.append(json.dumps(row, ensure_ascii=False, separators=(',', ':')))
    return ('// Fichier généré par outils/missions.py depuis missions/*.json. Ne pas modifier à la main.\n'
            'const catalog=[\n' + ',\n'.join(rows) + '\n];\n')

def edition(missions):
    data = [{k: m[k] for k in ['id', 'name', 'topic', 'job', 'deliver']} for m in missions]
    return json.dumps(data, ensure_ascii=False, indent=2)

def unity(missions):
    out = []
    for m in missions:
        course = '\n\n'.join(c['titre'] + '\n' + c['texte'] for c in m['cours']) + '\n\nExemple\n' + m['exemple']
        out.append({'id': m['id'], 'name': m['name'], 'topic': m['topic'], 'role': m['role'], 'job': m['job'],
                    'example': m['exemple'], 'deliver': m['deliver'], 'groups': model_groups(m['id']),
                    'course': course, 'names': [r['nom'] for r in m['reperes']],
                    'details': [r['detail'] for r in m['reperes']]})
    return json.dumps({'missions': out}, ensure_ascii=False, indent=2)

def targets(missions):
    yield ROOT / 'Web/src/catalog.js', web(missions).encode('utf-8')
    yield ROOT / 'Edition/missions.json', edition(missions).encode('utf-8')
    yield ROOT / 'Unity/Assets/Resources/catalog.json', unity(missions).encode('utf-8')
    for m in missions:
        yield ROOT / f'Unity/Assets/Resources/tile_{m["id"]}.png', (ROOT / f'Web/models/{m["id"]}.png').read_bytes()

if __name__ == '__main__':
    check = '--check' in sys.argv[1:]
    missions, stale = load(), []
    for path, content in targets(missions):
        if path.exists() and path.read_bytes() == content: continue
        stale.append(path.relative_to(ROOT).as_posix())
        if not check:
            if path.suffix == '.png': shutil.copyfile(ROOT / f'Web/models/{path.stem[5:]}.png', path)
            else: path.write_bytes(content)
    if check:
        for s in stale: print('À RÉGÉNÉRER •', s)
        if stale: print('Lancez : python -B outils/missions.py'); sys.exit(1)
        print('PASS •', len(missions), 'missions synchronisées (Web, Édition, Unity)')
    else:
        print(len(missions), 'missions ·', 'fichiers mis à jour :', ', '.join(stale) or 'aucun')

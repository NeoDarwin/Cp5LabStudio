"""Import local des annales E4 référencées dans resources/metadata/annales.json.

  python -B outils/e4_import.py telecharger [--dest DOSSIER] [--sujets ID ...] [--formats pdf,docx,zip] [--corriges]
      télécharge depuis éduscol STI les pièces du catalogue et vérifie leur empreinte SHA-256.
      Par défaut : toutes les pièces PDF sauf les corrigés (rangés à part, voir --corriges).
  python -B outils/e4_import.py importer DOSSIER_SOURCE [--dest DOSSIER]
      range des fichiers déjà téléchargés à la main (même nom ou n'importe quel nom) : chaque fichier
      dont l'empreinte figure au catalogue est copié à sa place ; les autres sont ignorés.
  python -B outils/e4_import.py verifier [--dest DOSSIER]
      contrôle hors ligne : pièces présentes, absentes ou altérées.

Rangement (DOSSIER = resources par défaut) :
  DOSSIER/annales/SNIR/2024/SN-IR-2024-MET/<fichier officiel>
  DOSSIER/annales/CIEL/2025/CIEL-IR-2025-MET/<fichier officiel>
  DOSSIER/corrections/SNIR/2024/SN-IR-2024-MET/<corrigé officiel>   (séparés pour préserver la recherche de l'élève)

Les documents sont publiés par le ministère de l'Éducation nationale (DGESCO) sur éduscol STI sous licence
Creative Commons BY-NC-SA 3.0 FR : usage non commercial, attribution, partage dans les mêmes conditions.
Le fichier ATTRIBUTION.md écrit dans chaque dossier rappelle la source et la licence.
Seuls les fichiers du catalogue sont acceptés : un fichier inconnu ou altéré n'est jamais rangé.
"""
import argparse, hashlib, json, shutil, sys, urllib.request
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[1]
CATALOGUE = ROOT / 'resources' / 'metadata' / 'annales.json'
HOST = 'https://sti.eduscol.education.fr/'

def load():
    return json.loads(CATALOGUE.read_text(encoding='utf-8'))

def family(sid):
    d, o = sid.split('-')[:2]
    return 'CIEL' if d == 'CIEL' else 'SN' + o

def target(dest, s, piece):
    zone = 'corrections' if piece['type'] == 'corrige' else 'annales'
    return Path(dest) / zone / family(s['id']) / str(s['session']) / s['id'] / piece['fichier']

def pieces(cat, sujets=None, formats=('pdf',), corriges=False):
    for s in cat['sujets']:
        if sujets and s['id'] not in sujets: continue
        for p in s['pieces'] + s['autres_formats']:
            if p.get('vide') or p['fichier'].rsplit('.', 1)[-1].lower() not in formats: continue
            if p['type'] == 'corrige' and not corriges: continue
            yield s, p

def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        while chunk := f.read(1 << 16): h.update(chunk)
    return h.hexdigest()

def attribution(dest, cat):
    lic = cat['licence']
    text = ('# Annales officielles E4 (BTS SN et BTS CIEL)\n\n'
            f"Source : éduscol STI ({cat['source']}), {lic['mention']}.\n\n"
            f"Licence : {lic['nom']} ({lic['url']}). {lic['reutilisation']}\n\n"
            f"Réserve : {lic['reserve']}\n\n"
            'La page officielle de chaque sujet est indiquée dans resources/metadata/annales.json (champ « page »).\n')
    for zone in ('annales', 'corrections'):
        d = Path(dest) / zone
        if zone == 'annales': d.mkdir(parents=True, exist_ok=True)
        if d.exists(): (d / 'ATTRIBUTION.md').write_text(text, encoding='utf-8')

def place(src_bytes_path, dst, expected):
    if sha(src_bytes_path) != expected: return False
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp = dst.with_suffix(dst.suffix + '.part')
    shutil.copyfile(src_bytes_path, tmp); tmp.replace(dst)
    return True

def telecharger(a):
    cat, ok, ko, deja = load(), 0, [], 0
    for s, p in pieces(cat, a.sujets, a.formats, a.corriges):
        dst = target(a.dest, s, p)
        if dst.exists() and sha(dst) == p['sha256']: deja += 1; continue
        if not p['url'].startswith(HOST): ko.append((p['fichier'], 'URL non institutionnelle')); continue
        tmp = dst.with_suffix(dst.suffix + '.dl'); tmp.parent.mkdir(parents=True, exist_ok=True)
        try:
            req = urllib.request.Request(p['url'], headers={'User-Agent': 'CP5LabStudio-import'})
            with urllib.request.urlopen(req, timeout=120) as r, open(tmp, 'wb') as f: shutil.copyfileobj(r, f)
            if place(tmp, dst, p['sha256']): ok += 1; print('✓', s['id'], p['fichier'], flush=True)
            else: ko.append((p['fichier'], 'empreinte différente du catalogue (document modifié sur éduscol ?)'))
        except OSError as e: ko.append((p['fichier'], str(e)))
        finally: tmp.unlink(missing_ok=True)
    attribution(a.dest, cat)
    print(f'{ok} pièce(s) téléchargée(s), {deja} déjà présente(s), {len(ko)} échec(s).')
    for f, why in ko: print('  ✗', f, ':', why)
    return 1 if ko else 0

def importer(a):
    cat = load()
    index = {p['sha256']: (s, p) for s, p in pieces(cat, None, ('pdf', 'docx', 'zip'), True)}
    ok = ignores = 0
    for f in sorted(Path(a.source).rglob('*')):
        if not f.is_file(): continue
        hit = index.get(sha(f))
        if not hit: ignores += 1; continue
        s, p = hit
        if place(f, target(a.dest, s, p), p['sha256']): ok += 1; print('✓', s['id'], p['fichier'])
    attribution(a.dest, cat)
    print(f'{ok} fichier(s) rangé(s), {ignores} fichier(s) ignoré(s) (absents du catalogue).')
    return 0

def verifier(a):
    cat, present, absent, altere = load(), 0, [], []
    for s, p in pieces(cat, None, ('pdf',), True):
        dst = target(a.dest, s, p)
        if not dst.exists(): absent.append(f"{s['id']} {p['fichier']}")
        elif sha(dst) != p['sha256']: altere.append(f"{s['id']} {p['fichier']}")
        else: present += 1
    total = present + len(absent) + len(altere)
    print(f'{present}/{total} pièces PDF présentes et conformes, {len(absent)} absente(s), {len(altere)} altérée(s).')
    for x in altere: print('  ✗ altérée :', x)
    return 1 if altere else 0

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    t = sub.add_parser('telecharger'); t.add_argument('--sujets', nargs='*'); t.add_argument('--corriges', action='store_true')
    t.add_argument('--formats', default='pdf', type=lambda v: tuple(x.strip().lower() for x in v.split(',')))
    i = sub.add_parser('importer'); i.add_argument('source')
    v = sub.add_parser('verifier')
    for p in (t, i, v): p.add_argument('--dest', default=str(ROOT / 'resources'))
    a = ap.parse_args()
    sys.exit({'telecharger': telecharger, 'importer': importer, 'verifier': verifier}[a.cmd](a))

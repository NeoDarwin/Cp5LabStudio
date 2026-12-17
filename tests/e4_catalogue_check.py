"""Contrôles hors ligne de la bibliothèque des annales E4 (catalogue et outil d'import)."""
import hashlib, json, subprocess, sys, tempfile
from pathlib import Path
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'outils'))
import e4_catalogue as C, e4_import as I

cat = json.loads(C.CATALOGUE.read_text(encoding='utf-8'))
n = 0
# Classement des pièces : noms réellement publiés sur éduscol.
for name, kind in [('17194-24sn4snir1-correction.pdf', 'corrige'), ('9562-epreuve-e4-bts-sn-ir-2017-6-partie-1-elements-de-corection.pdf', 'corrige'),
                   ('12832-bts-sn-2020-e4-nouvelle-caledonie-documents-technniques-snec.pdf', 'documents_techniques'),
                   ('7958-epreuve-e4-bts-sn-ir-2016-7-partie-2-documents-reponse.pdf', 'dr_physique'),
                   ('7958-epreuve-e4-bts-sn-ir-2016-5-partie-1-documents-reponse.pdf', 'dr_professionnel'),
                   ('18615-25cielaecri-sujet-et-documents-reponses-domaine-de-la-physique-ir.pdf', 'sujet_physique'),
                   ('17195-bts-sn-2024-e4-metropole-snec-sujet-et-documents-reponses-specialite.pdf', 'sujet_professionnel'),
                   ('7958-epreuve-e4-bts-sn-ir-2016-sujet.zip', 'archive')]:
    assert C.kind_of(name) == kind, (name, C.kind_of(name)); n += 1
# Corpus : années, diplômes, cohérence des corrigés et des pièces vides.
ids = [s['id'] for s in cat['sujets']]
assert len(ids) == len(set(ids)) == 26, len(ids)
assert {s['session'] for s in cat['sujets'] if s['diplome'] == 'BTS SN'} == set(range(2016, 2025))
assert {s['session'] for s in cat['sujets'] if s['diplome'] == 'BTS CIEL'} == {2025, 2026}
for s in cat['sujets']:
    has = any(p['type'] == 'corrige' for p in s['pieces'])
    assert has != any('corrigé officiel' in m for m in s['pieces_manquantes']), s['id']
    for p in s['pieces']:
        assert p['url'].startswith(C.FILES) and p['url'].endswith(p['fichier']); n += 1
        if p.get('vide'): assert p['octets'] == 0 and any('vide' in m for m in s['pieces_manquantes'])
    assert s['page'].startswith(C.HOST) and s['licence'] == 'CC BY-NC-SA 3.0 FR'; n += 1
# Sans corrigé publié (relevé du 17/12/2026) : CIEL 2025-2026, SN 2023 Métropole, SN 2023 NC IR.
sans = sorted(s['id'] for s in cat['sujets'] if not any(p['type'] == 'corrige' for p in s['pieces']))
assert sans == sorted(['CIEL-IR-2025-MET', 'CIEL-ER-2025-MET', 'CIEL-IR-2026-MET', 'CIEL-ER-2026-MET', 'SN-IR-2023-MET', 'SN-EC-2023-MET', 'SN-IR-2023-NC']), sans
# Rangement : corrigés séparés des sujets.
s = next(x for x in cat['sujets'] if x['id'] == 'SN-IR-2024-MET')
corr = next(p for p in s['pieces'] if p['type'] == 'corrige'); suj = next(p for p in s['pieces'] if p['type'] == 'sujet_physique')
assert I.target('R', s, corr).as_posix() == 'R/corrections/SNIR/2024/SN-IR-2024-MET/' + corr['fichier']
assert I.target('R', s, suj).as_posix() == 'R/annales/SNIR/2024/SN-IR-2024-MET/' + suj['fichier']
assert all(p['type'] != 'corrige' for _, p in I.pieces(cat)) and any(p['type'] == 'corrige' for _, p in I.pieces(cat, corriges=True))
assert not any(p.get('vide') for _, p in I.pieces(cat, formats=('pdf', 'docx', 'zip'), corriges=True)); n += 4
# Import manuel : un fichier inconnu n'est jamais rangé ; vérification d'un volume vide.
with tempfile.TemporaryDirectory() as t:
    (Path(t) / 'src').mkdir(); (Path(t) / 'src' / 'faux.pdf').write_bytes(b'%PDF-1.4 inconnu')
    r = subprocess.run([sys.executable, '-B', str(root / 'outils' / 'e4_import.py'), 'importer', str(Path(t) / 'src'), '--dest', str(Path(t) / 'dst')], capture_output=True, text=True, encoding='utf-8')
    assert r.returncode == 0 and '0 fichier(s) rangé(s), 1 fichier(s) ignoré(s)' in r.stdout, r.stdout + r.stderr
    assert not (Path(t) / 'dst' / 'annales' / 'SNIR').exists()
    r = subprocess.run([sys.executable, '-B', str(root / 'outils' / 'e4_import.py'), 'verifier', '--dest', str(Path(t) / 'dst')], capture_output=True, text=True, encoding='utf-8')
    assert r.returncode == 0 and r.stdout.startswith('0/110 pièces PDF'), r.stdout; n += 2
print(f'PASS • bibliothèque des annales E4 : {n} contrôles hors ligne')

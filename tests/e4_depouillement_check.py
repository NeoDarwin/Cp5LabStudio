"""Contrôles hors ligne du dépouillement (questions.json), de la taxonomie (notions.json) et des statistiques."""
import json, re, subprocess, sys
from collections import Counter, defaultdict
from pathlib import Path
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
root = Path(__file__).resolve().parents[1]
meta = root / 'resources' / 'metadata'
cat = {s['id']: s for s in json.loads((meta / 'annales.json').read_text(encoding='utf-8'))['sujets']}
src = {s['id']: s for s in json.loads((meta / 'sources.json').read_text(encoding='utf-8'))['sujets']}
qd = json.loads((meta / 'questions.json').read_text(encoding='utf-8')); Q = qd['questions']
tax = json.loads((root / 'resources' / 'referentiel' / 'notions.json').read_text(encoding='utf-8'))['notions']
ids = {n['id'] for n in tax}; n = 0
# Taxonomie : identifiants, mots-clés valides, prérequis existants et graphe sans cycle.
for t in tax:
    re.compile(t['mots_cles'], re.I)
    assert set(t['prerequis']) <= ids and t['id'] not in t['prerequis'] and t['methode'] and t['erreurs_classiques'], t['id']; n += 1
state = {}
def visit(k):
    assert state.get(k) != 1, f'cycle de prérequis via {k}'
    if state.get(k) == 2: return
    state[k] = 1
    for p in next(t for t in tax if t['id'] == k)['prerequis']: visit(p)
    state[k] = 2
for k in ids: visit(k)
# Exemple de chaîne de prérequis demandée : Kirchhoff → circuits → RC → … → Bode.
assert 'N02' in next(t for t in tax if t['id'] == 'N03')['prerequis'] and 'N03' in next(t for t in tax if t['id'] == 'N04')['prerequis']
assert 'N08' in next(t for t in tax if t['id'] == 'N09')['prerequis'] and 'N05' in next(t for t in tax if t['id'] == 'N08')['prerequis']; n += 2
# Questions : traçabilité (sujet, numéro, page, fichier), cohérence du classement.
assert len({q['id'] for q in Q}) == len(Q) and {q['sujet'] for q in Q} == set(cat), 'sujets ou identifiants'
COMP = {"S'approprier", 'Analyser', 'Réaliser', 'Valider', 'Communiquer'}
for q in Q:
    s = cat[q['sujet']]; a, b = src[q['sujet']]['physique']['pages']
    assert q['session'] == s['session'] and q['diplome'] == s['diplome'] and q['lieu'] == s['lieu'], q['id']
    assert re.fullmatch(r'Q\d+', q['numero']) and q['id'] == f"{q['sujet']}-{q['numero']}", q['id']
    assert a <= q['page'] <= b and q['fichier'].startswith(src[q['sujet']]['physique']['fichier'].split('#')[0]), q['id']
    assert len(q['enonce']) >= 3 and q['partie'] and q['partie']['code'], q['id']
    assert q['notion_principale'] in ids | {None} and set(q['notions_secondaires']) <= ids and q['notion_principale'] not in q['notions_secondaires'], q['id']
    assert q['competence'] in COMP and q['difficulte'] in (1, 2, 3) and q['temps_estime_min'] in (2, 4, 6), q['id']
    assert q['bareme'] is None and q['statut'] in ('proposé', 'validé'), q['id']
    n += 1
# Numérotation officielle continue dans chaque sujet (aucun trou, aucun doublon).
by = defaultdict(list)
for q in Q: by[q['sujet']].append(int(q['numero'][1:]))
for s, nums in by.items():
    assert nums == list(range(nums[0], nums[0] + len(nums))), (s, nums); n += 1
assert by['SN-IR-2019-MET'][0] == 30 and all('numero_source' in q for q in Q if q['sujet'] == 'SN-IR-2019-MET')
# Statistiques : fichiers publiés identiques au recalcul, puis recomptage indépendant.
r = subprocess.run([sys.executable, '-B', str(root / 'outils' / 'e4_stats.py'), '--check'], capture_output=True, text=True, encoding='utf-8')
assert r.returncode == 0, r.stdout + r.stderr
st = json.loads((meta / 'statistiques.json').read_text(encoding='utf-8'))
for c in st['corpus']:
    sujets = {s for s in cat if (c['corpus'].startswith('BTS SN') and cat[s]['diplome'] == 'BTS SN') or (c['corpus'].startswith('BTS CIEL') and cat[s]['diplome'] == 'BTS CIEL')
              or (c['corpus'].startswith('Option informatique') and cat[s]['option'].startswith(('IR', 'A'))) or (c['corpus'].startswith('Option électronique') and cat[s]['option'].startswith(('EC', 'B')))
              or c['corpus'] == 'Ensemble du corpus'}
    qs = [q for q in Q if q['sujet'] in sujets]
    assert c['sujets_publies'] == len(sujets) and c['questions'] == len(qs) and c['taux_couverture_sujets'] == 100.0, c['corpus']
    for row in c['notions']:
        k = row['notion']; sp = {q['sujet'] for q in qs if q['notion_principale'] == k}
        assert row['sujets_notion_principale'] == len(sp) and row['questions_notion_principale'] == sum(1 for q in qs if q['notion_principale'] == k)
        assert row['pct_sujets_notion_principale'] == round(100 * len(sp) / len(sujets), 1) and row['poids_bareme'] is None
        n += 1
mat = st['matrice']
assert sum(map(sum, mat['valeurs'])) == sum(1 for q in Q if q['notion_principale'])
assert 'proposé' in st['statut'] or all(q['statut'] == 'validé' for q in Q); n += 2
print(f'PASS • dépouillement E4 : {len(Q)} questions, {len(tax)} notions, statistiques recalculées ({n} contrôles)')

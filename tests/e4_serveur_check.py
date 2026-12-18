"""Contrôles hors ligne du service E4 (e4/serveur.py) : sécurité, données, statistiques, PDF, rechargement."""
import http.client, importlib.util, json, os, shutil, sys, tempfile, threading, time
from pathlib import Path
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
root = Path(__file__).resolve().parents[1]
tmp = Path(tempfile.mkdtemp())
res, data = tmp / 'resources', tmp / 'data'
shutil.copytree(root / 'resources' / 'metadata', res / 'metadata'); shutil.copytree(root / 'resources' / 'referentiel', res / 'referentiel')
pdf = data / 'annales' / 'SNIR' / '2024' / 'SN-IR-2024-MET' / '17194-bts-sn-2024-e4-metropole-sujet-sciences-physiques-snir.pdf'
pdf.parent.mkdir(parents=True); pdf.write_bytes(b'%PDF-1.4\n% test\n')
(data / 'annales' / 'secret.pdf').write_bytes(b'%PDF-1.4 hors catalogue')
os.environ.update(E4_RES=str(res), E4_DATA=str(data))
spec = importlib.util.spec_from_file_location('srv', root / 'e4' / 'serveur.py'); srv = importlib.util.module_from_spec(spec); spec.loader.exec_module(srv)
httpd = srv.Server(('127.0.0.1', 0), srv.E4); port = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()
n = 0
def get(path, method='GET', host='localhost'):
    c = http.client.HTTPConnection('127.0.0.1', port, timeout=10); c.request(method, path, headers={'Host': f'{host}:{port}'})
    r = c.getresponse(); return r.status, dict(r.getheaders()), r.read()
def ok(cond, msg):
    global n
    assert cond, msg; n += 1
tag = '.'.join((root / 'VERSION').read_text().strip().split('.')[:2])
ok(get('/health')[2] == f'E4-{tag}'.encode(), 'health')
ok(get('/', host='evil.example')[0] == 403, 'hôte refusé')
for m in ('POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'): ok(get('/api/donnees.json', m)[0] == 405, m)
for p in ('/../server.py', '/e4/serveur.py', '/api/donnees.json?x=1', '/doc/SN-IR-2024-MET/../../secret.pdf', '/doc/SN-IR-2024-MET/secret.pdf',
          '/doc/SN-IR-2024-MET/%2e%2e%2fsecret.pdf', '/resources/metadata/questions.json', '/doc/XX-YY-2024-MET/a.pdf'):
    ok(get(p)[0] == 404, p)
s, h, b = get('/')
ok(s == 200 and "connect-src 'self'" in h['Content-Security-Policy'] and "script-src 'self'" in h['Content-Security-Policy'] and 'unsafe' not in h['Content-Security-Policy'], 'CSP')
ok(h['X-Content-Type-Options'] == 'nosniff' and h['Cache-Control'].startswith('no-store'), 'en-têtes')
s, h, b = get('/api/donnees.json'); d = json.loads(b)
ok(s == 200 and len(d['questions']) == 680 and len(d['sujets']) == 26 and d['annales_importees'] == 1 and d['annales_catalogue'] == 110, 'données')
# Les statistiques servies sont exactement celles publiées par outils/e4_stats.py.
st = json.loads((root / 'resources' / 'metadata' / 'statistiques.json').read_text(encoding='utf-8'))
ok(d['corpus'] == st['corpus'] and d['matrice'] == st['matrice'] and d['comparaison_SN_CIEL'] == st['comparaison_SN_CIEL'] and d['statut'] == st['statut'], 'statistiques')
ok(all(q['notion_principale'] and q['statut'] in ('proposé', 'validé') for q in d['questions']), 'questions')
ok('à vérifier' in d['reponses']['statut'] and not any(k.startswith(('CIEL-', 'SN-IR-2023-MET', 'SN-EC-2023-MET', 'SN-IR-2023-NC')) and v['reponse'] for k, v in d['reponses']['valeurs'].items()), 'réponses')
ok(not any(k in json.dumps(d) for k in ('sha256', '/data/', str(tmp))), 'aucun chemin serveur exposé')
s, h, b = get('/doc/SN-IR-2024-MET/17194-bts-sn-2024-e4-metropole-sujet-sciences-physiques-snir.pdf')
ok(s == 200 and h['Content-Type'] == 'application/pdf' and b.startswith(b'%PDF') and h['X-Frame-Options'] == 'SAMEORIGIN', 'PDF servi')
s, h, b = get('/doc/SN-IR-2024-MET/17194-24sn4snir1-correction.pdf')
ok(s == 404 and 'non importé' in b.decode(), 'corrigé non importé')
# Un arbitrage (questions.json modifié) est pris en compte sans redémarrer le service.
qp = res / 'metadata' / 'questions.json'; qd = json.loads(qp.read_text(encoding='utf-8'))
q0 = qd['questions'][0]; q0.update(notion_principale='N05', statut='validé'); time.sleep(0.01)
qp.write_text(json.dumps(qd, ensure_ascii=False), encoding='utf-8')
d2 = json.loads(get('/api/donnees.json')[2])
ok(d2['questions'][0]['notion_principale'] == 'N05' and d2['corpus'][-1]['questions_validees'] == 1, 'rechargement après arbitrage')
# Plateforme à une seule adresse : laboratoire sous /labo/ (CSP du laboratoire), cours relié aux notions
s, h, b = get('/labo/')
ok(s == 200 and b'src/sujets.js' in b and "connect-src 'none'" in h['Content-Security-Policy'], 'laboratoire servi sous /labo/ avec sa CSP')
ok(get('/labo/src/sujets.js')[0] == 200 and get('/labo')[0] == 301, 'fichiers du laboratoire')
for p in ('/labo/../server.py', '/labo/%2e%2e/VERSION', '/labo/src/../../e4/serveur.py', '/labo/nope.js', '/labo/src/sujets.js?x=1'): ok(get(p)[0] in (400, 404), p)
s, h, b = get('/api/cours.json'); c = json.loads(b)
ok(s == 200 and len(c['chapitres']) > 80 and all(x['notions'] and x['lien'].startswith('/labo/#cours/') for x in c['chapitres']) and c['statut'] == 'proposé', 'cours du laboratoire relié aux notions')
s, h, b = get('/vendor/katex/katex.min.js'); s2, h2, _ = get('/vendor/katex/fonts/KaTeX_Main-Regular.woff2')
ok(s == 200 and b.startswith(b'!function') is not None and s2 == 200 and h2['Content-Type'] == 'font/woff2' and "font-src 'self'" in get('/')[1]['Content-Security-Policy'], 'KaTeX et ses polices servis localement')
s, h, b = get('/api/briques.json'); bq = json.loads(b)
ok(s == 200 and len(bq['briques']) == 13 and bq['statut'] == 'à valider', 'briques de cours des 13 notions IR')
httpd.shutdown(); shutil.rmtree(tmp)
print(f'PASS • service E4 : sécurité, données, statistiques, PDF, rechargement ({n} contrôles)')

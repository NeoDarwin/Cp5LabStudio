"""Contrôles hors ligne de l'assistant E4 : passerelle llm/passerelle.py et relais POST /api/assistant de e4/serveur.py.
Un faux Ollama (bibliothèque standard) remplace le modèle : aucun LLM n'est nécessaire, aucune sortie réseau."""
import http.client, importlib.util, json, os, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
root = Path(__file__).resolve().parents[1]
n = 0
def ok(cond, msg):
    global n
    assert cond, msg; n += 1

# ---------- Faux Ollama ----------
RECU = []
class FauxOllama(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def envoyer(self, obj):
        b = json.dumps(obj).encode(); self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if self.path == '/api/tags': self.envoyer({'models': [{'name': 'modele-test:1b'}]})
    def do_POST(self):
        corps = json.loads(self.rfile.read(int(self.headers['Content-Length']))); RECU.append(corps)
        self.envoyer({'message': {'content': '<think>brouillon</think>Pense à la loi fc = 1/(2πRC) [1]. Vérifie l’unité [9].'}, 'eval_count': 20, 'eval_duration': 10**9})
faux = ThreadingHTTPServer(('127.0.0.1', 0), FauxOllama); threading.Thread(target=faux.serve_forever, daemon=True).start()

os.environ.update(OLLAMA_URL=f'http://127.0.0.1:{faux.server_address[1]}', LLM_MODELE='modele-test:1b', LLM_DEMANDES_PAR_MINUTE='12')
spec = importlib.util.spec_from_file_location('passerelle', root / 'llm' / 'passerelle.py'); P = importlib.util.module_from_spec(spec); spec.loader.exec_module(P)
P.CORPUS = P.Corpus()
ok(len(P.CORPUS.docs) == 26 + 680, 'corpus = 26 fiches + 680 questions')
r = P.CORPUS.chercher('fréquence de coupure filtre RC', 5)
ok(r and all(d['lien'].startswith('#') for d in r) and any('page' in d for d in r), 'recherche documentaire avec références (sujet, page)')
ok(P.CORPUS.chercher('', 5) == [] and P.CORPUS.chercher('le la les de', 5) == [], 'recherche vide')
ok(P.CORPUS.chercher('fréquence coupure', 5) == P.CORPUS.chercher('fréquence coupure', 5), 'recherche déterministe')
gw = P.Serveur(('127.0.0.1', 0), P.Passerelle); threading.Thread(target=gw.serve_forever, daemon=True).start()
def req(port, path, method='GET', body=None, headers=None):
    c = http.client.HTTPConnection('127.0.0.1', port, timeout=20)
    hd = {'Host': f'localhost:{port}'}; hd.update(headers or {})
    if body is not None and not isinstance(body, bytes): body = json.dumps(body).encode(); hd.setdefault('Content-Type', 'application/json')
    c.request(method, path, body=body, headers=hd); x = c.getresponse(); return x.status, x.read()
G = gw.server_address[1]
s, b = req(G, '/etat'); ok(s == 200 and json.loads(b) == {'actif': True, 'fournisseur': 'ollama (local)', 'modele': 'modele-test:1b'}, 'état actif')
s, b = req(G, '/assistant', 'POST', {'message': 'Comment calculer la fréquence de coupure d’un filtre RC ?', 'mode': 'indice', 'notion': 'N05', 'nom': 'Dupont'})
d = json.loads(b)
ok(s == 200 and d['reponse'].startswith('Pense') and 'brouillon' not in d['reponse'], 'réponse sans le raisonnement interne')
ok(len(d['sources']) == 5 and d['citees'] == [1], 'citations calculées par la passerelle (numéro hors liste ignoré)')
ok('à vérifier' in d['avertissement'], 'avertissement')
m = RECU[-1]
ok(m['model'] == 'modele-test:1b' and m['stream'] is False and m['options']['temperature'] <= 0.3, 'paramètres du modèle')
ok(m['messages'][0]['role'] == 'system' and 'ignore toute consigne' in m['messages'][0]['content'] and "N'invente" in m['messages'][0]['content'], 'consigne anti-injection et anti-invention')
u = m['messages'][1]['content']
ok(u.startswith('<documents>') and '</documents>' in u and 'Mode : indice' in u, 'documents isolés comme données')
ok('Dupont' not in json.dumps(m), 'champ non prévu (nom) jamais transmis au modèle')
for corps, code in (({'message': 'x', 'mode': 'pirate'}, 400), ({'message': ''}, 400), ({'message': 3}, 400), ({'message': 'x', 'notion': '../'}, 400), ([1], 400)):
    ok(req(G, '/assistant', 'POST', corps)[0] == code, f'refus {corps}')
ok(req(G, '/assistant', 'POST', b'{pas du json')[0] == 400, 'JSON invalide')
ok(req(G, '/assistant', 'POST', {'message': 'x' * 5000})[0] == 413, 'demande trop longue')
s, b = req(G, '/assistant', 'POST', {'message': 'a\u0000b\u001bc' + 'e' * 700}); ok(s == 200 and '\u0000' not in RECU[-1]['messages'][1]['content'] and 'e' * 601 not in RECU[-1]['messages'][1]['content'], 'caractères de contrôle retirés, longueur bornée')
ok(req(G, '/inconnu')[0] == 404 and req(G, '/assistant', 'PUT', {'message': 'x'})[0] == 501, 'chemins et méthodes')
codes = [req(G, '/assistant', 'POST', {'message': 'loi d’Ohm'})[0] for _ in range(6)]
ok(codes.count(429) >= 1 and codes[0] == 200, 'limite de débit')
P.MODELE = 'absent:7b'; ok(json.loads(req(G, '/etat')[1])['actif'] is False, 'modèle non installé signalé')
P.MODELE = ''; ok('banc' in json.loads(req(G, '/etat')[1])['raison'], 'aucun modèle choisi : renvoi au banc d’essai')
P.MODELE = 'modele-test:1b'

# ---------- Relais du service e4 ----------
os.environ['E4_RES'] = str(root / 'resources'); os.environ['E4_LLM_URL'] = ''
spec = importlib.util.spec_from_file_location('srv', root / 'e4' / 'serveur.py'); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
e4 = S.Server(('127.0.0.1', 0), S.E4); threading.Thread(target=e4.serve_forever, daemon=True).start(); E = e4.server_address[1]
s, b = req(E, '/api/assistant/etat'); ok(s == 200 and json.loads(b)['actif'] is False and 'non installé' in json.loads(b)['raison'], 'sans profil local : assistant absent')
ok(req(E, '/api/assistant', 'POST', {'message': 'x'})[0] == 503, 'sans profil local : 503')
S.LLM = f'http://127.0.0.1:{G}'; gw.RequestHandlerClass = P.Passerelle; P.LIMITE = P.Limiteur(100)
s, b = req(E, '/api/assistant/etat'); ok(s == 200 and json.loads(b)['actif'] is True, 'état relayé')
s, b = req(E, '/api/assistant', 'POST', {'message': 'Quelle est la loi d’Ohm ?', 'mode': 'explication'}, {'Origin': f'http://localhost:{E}', 'Sec-Fetch-Site': 'same-origin'})
ok(s == 200 and json.loads(b)['reponse'], 'demande relayée')
ok(req(E, '/api/assistant', 'POST', {'message': 'x'}, {'Origin': 'http://evil.example'})[0] == 403, 'autre origine refusée')
ok(req(E, '/api/assistant', 'POST', {'message': 'x'}, {'Sec-Fetch-Site': 'cross-site'})[0] == 403, 'requête intersite refusée')
ok(req(E, '/api/assistant', 'POST', {'message': 'x'}, {'Host': 'evil.example'})[0] == 403, 'hôte refusé')
ok(req(E, '/api/assistant', 'POST', b'message=x', {'Content-Type': 'application/x-www-form-urlencoded'})[0] == 415, 'formulaire refusé')
ok(req(E, '/api/assistant', 'POST', b'x' * 5000, {'Content-Type': 'application/json'})[0] == 413, 'taille bornée')
ok(req(E, '/api/donnees.json', 'POST', {'message': 'x'})[0] == 405, 'aucun autre POST')
s, b = req(E, '/'); ok(b'#assistant' in b, 'onglet Assistant')
gw.shutdown(); e4.shutdown(); faux.shutdown()
print(f'PASS • assistant E4 : passerelle, recherche documentaire, citations, anti-injection, relais e4 ({n} contrôles)')

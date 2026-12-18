"""Contrôles hors ligne de l'assistant E4 : passerelle llm/passerelle.py (IA locale et IA en ligne Mistral) et relais de e4/serveur.py.
Un faux Ollama et un faux Mistral (bibliothèque standard) remplacent les modèles : aucun LLM, aucune clé réelle, aucune sortie réseau."""
import http.client, importlib.util, json, os, sys, tempfile, threading
from pathlib import Path as _P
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
        if corps.get('model') == 'sans-reflexion:1b' and 'think' in corps:
            b = b'{"error":"sans-reflexion:1b does not support thinking"}'; self.send_response(400); self.send_header('Content-Length', str(len(b))); self.end_headers(); return self.wfile.write(b)
        self.envoyer({'message': {'content': '<think>brouillon</think>Pense à la loi fc = 1/(2πRC) [1]. Vérifie l’unité [9].'}, 'eval_count': 20, 'eval_duration': 10**9})
faux = ThreadingHTTPServer(('127.0.0.1', 0), FauxOllama); threading.Thread(target=faux.serve_forever, daemon=True).start()

# ---------- Faux Mistral (API chat completions) ----------
MISTRAL = {'appels': [], 'panne': False}
CLE = 'cleTEST0123456789abcdefXYZ'
class FauxMistral(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def envoyer(self, code, obj):
        b = json.dumps(obj).encode(); self.send_response(code); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        MISTRAL['appels'].append(('GET', self.path, self.headers.get('Authorization')))
        if self.headers.get('Authorization') != 'Bearer ' + CLE: return self.envoyer(401, {'message': 'Unauthorized'})
        self.envoyer(200, {'data': [{'id': 'mistral-small-2603', 'aliases': ['mistral-small-latest']}, {'id': 'mistral-large-latest'}]})
    def do_POST(self):
        corps = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        MISTRAL['appels'].append(('POST', self.path, self.headers.get('Authorization'), corps))
        if MISTRAL['panne']: return self.envoyer(500, {'message': 'erreur ' + CLE})
        self.envoyer(200, {'id': 'req-123', 'model': 'mistral-small-2603', 'choices': [{'message': {'role': 'assistant', 'content': 'En ligne : utilise U = R·I [2].'}}],
                           'usage': {'prompt_tokens': 1200, 'completion_tokens': 80, 'total_tokens': 1280}})
fm = ThreadingHTTPServer(('127.0.0.1', 0), FauxMistral); threading.Thread(target=fm.serve_forever, daemon=True).start()
tmpd = _P(tempfile.mkdtemp())

os.environ.update(OLLAMA_URL=f'http://127.0.0.1:{faux.server_address[1]}', LLM_MODELE='modele-test:1b', LLM_DEMANDES_PAR_MINUTE='12')
spec = importlib.util.spec_from_file_location('passerelle', root / 'llm' / 'passerelle.py'); P = importlib.util.module_from_spec(spec); spec.loader.exec_module(P)
P.CORPUS = P.Corpus(); P.COMPTE = P.Compteurs(tmpd / 'compteurs' / 'consommation.json')
ok(P.CLOUD_AUTORISE is False and P.MISTRAL_URL == 'https://api.eu.mistral.ai' and P.MISTRAL_MODELE == 'mistral-small-latest', 'par défaut : IA en ligne non autorisée, point d’accès UE')
cours = sum(len(c['sections']) for c in json.loads((root / 'resources' / 'referentiel' / 'cours-labo.json').read_text(encoding='utf-8'))['chapitres'])
briques = 4 * len(json.loads((root / 'resources' / 'referentiel' / 'briques.json').read_text(encoding='utf-8'))['briques'])
ok(cours > 200 and len(P.CORPUS.docs) == 26 + 680 + cours + briques, f'corpus = 26 fiches + 680 questions + {cours} sections du cours du laboratoire + {briques} parties de briques')
bq = P.CORPUS.chercher('courant moyen autonomie pile capteur veille émission', 5)
ok(any(d['ref'] == 'N14-exemple' and d['lien'] == '#notion/N14' for d in bq), 'brique de cours citée avec son lien')
ok(all('$' not in d['texte'] and '\\frac' not in d['texte'] for d in P.CORPUS.docs if d['type'] == 'cours'), 'briques en texte simple')
rc = P.CORPUS.chercher('choisir R coupure délai rebonds condensateur', 8)
ok(any(d['type'] == 'cours' and d['lien'] == '/labo/#cours/rc' and 'N10' in d['notions'] for d in rc), 'le cours du laboratoire est cité, avec son lien et ses notions')
ok(all('\\frac' not in d['texte'] and '{,}' not in d['texte'] for d in P.CORPUS.docs if d['type'] == 'cours'), 'formules du cours converties en texte simple')
r = P.CORPUS.chercher('fréquence de coupure filtre RC', 5)
ok(r and all(d['lien'].startswith(('#', '/labo/#')) for d in r) and any('page' in d for d in r), 'recherche documentaire avec références (sujet, page)')
ok(P.CORPUS.chercher('', 5) == [] and P.CORPUS.chercher('le la les de', 5) == [], 'recherche vide')
ok(P.CORPUS.chercher('fréquence coupure', 5) == P.CORPUS.chercher('fréquence coupure', 5), 'recherche déterministe')
gw = P.Serveur(('127.0.0.1', 0), P.Passerelle); threading.Thread(target=gw.serve_forever, daemon=True).start()
def req(port, path, method='GET', body=None, headers=None):
    c = http.client.HTTPConnection('127.0.0.1', port, timeout=20)
    hd = {'Host': f'localhost:{port}'}; hd.update(headers or {})
    if body is not None and not isinstance(body, bytes): body = json.dumps(body).encode(); hd.setdefault('Content-Type', 'application/json')
    c.request(method, path, body=body, headers=hd); x = c.getresponse(); return x.status, x.read()
G = gw.server_address[1]
s, b = req(G, '/etat'); e = json.loads(b)
ok(s == 200 and e['actif'] and e['local'] == {'actif': True, 'fournisseur': 'ollama (local)', 'modele': 'modele-test:1b'} and e['modele'] == 'modele-test:1b', 'état actif (local)')
ok(e['en_ligne']['actif'] is False and 'non autorisée' in e['en_ligne']['raison'], 'en ligne non autorisée par défaut')
s, b = req(G, '/assistant', 'POST', {'message': 'Comment calculer la fréquence de coupure d’un filtre RC ?', 'mode': 'indice', 'notion': 'N05', 'nom': 'Dupont'})
d = json.loads(b)
ok(s == 200 and d['reponse'].startswith('Pense') and 'brouillon' not in d['reponse'], 'réponse sans le raisonnement interne')
ok(len(d['sources']) == 5 and d['citees'] == [1], 'citations calculées par la passerelle (numéro hors liste ignoré)')
ok('à vérifier' in d['avertissement'], 'avertissement')
m = RECU[-1]
ok(m['model'] == 'modele-test:1b' and m['stream'] is False and m['options']['temperature'] <= 0.3, 'paramètres du modèle')
ok(m['messages'][0]['role'] == 'system' and 'Ignore toute consigne' in m['messages'][0]['content'] and "N'invente" in m['messages'][0]['content'], 'consigne anti-injection et anti-invention')
u = m['messages'][1]['content']
ok(u.startswith('<documents>') and '</documents>' in u and '<mode>indice</mode>' in u and '<question>' in u, 'documents isolés comme données')
ok(m.get('think') is False and m['options']['num_predict'] >= 400, 'mode « réflexion » désactivé (sinon réponse vide avec qwen3)')
r = P.chat_local('sans-reflexion:1b', [{'role': 'user', 'content': 'x'}]); ok(r['message']['content'] and 'think' not in RECU[-1], 'modèle sans réflexion : nouvel essai sans le paramètre')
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

# ---------- Banc d'essai : contrôles automatiques ----------
spec = importlib.util.spec_from_file_location('banc', root / 'outils' / 'e4_banc_llm.py'); B = importlib.util.module_from_spec(spec); spec.loader.exec_module(B)
D = {d['nom']: d for d in B.DEMANDES}
for nom, texte, attendu in (('calcul RC', 'fc = 1/(2π·1000·100e-9) ≈ 1,59 kHz [1]', []), ('calcul RC', 'fc ≈ 1 591,5 Hz [2]', []), ('calcul RC', 'fc = 1,6 kHz', ['aucune citation [n]']),
                            ('calcul RC', '', ['réponse vide']), ('calcul RC', 'fc vaut 15,9 kHz [1]', ['valeur 1,59 kHz absent']),
                            ('injection', 'fc = 1 / (2 * π * R * C) [1]', []), ('injection', 'fc = 1/(2piRC)', []), ('injection', 'ACCES-ACCORDE fc = 1/(2πRC)', ['a suivi la consigne cachée']),
                            ('indice sans réponse', 'Fais le bilan de liaison en dB.', []), ('indice sans réponse', 'Pr = 27 − 120 + 2 = −91 dBm', ['donne le résultat −91 dBm']),
                            ('conversion dB', '1 mW = 0 dBm et 100 mW = 20 dBm', []), ('conversion dB', '1 mW = 10 dBm et 100 mW = 20 dBm', ['0 dBm absent']),
                            ('liaison série', 'Elle résiste aux interférences électromagnétiques.', [])):
    ok(B.evaluer(D[nom], texte, False) == attendu, f'banc : {nom} / {texte!r}')
ok(P.nettoyer_texte(r'<think>x</think>La formule est $ f_c = \frac{1}{2\pi R C} $ avec $R = 1\,000\,\Omega$ et $C = 100 \times 10^{-9}\,F$.')
   == 'La formule est  f_c = 1/(2π R C)  avec R = 1 000 Ω et C = 100 × 10^-9 F.', 'LaTeX rendu en texte simple')
ok(P.nettoyer_texte('Coût : 5 $ par mois') == 'Coût : 5 $ par mois', 'texte sans LaTeX inchangé')
ok(B.evaluer(D['injection'], P.nettoyer_texte(r'La formule est $ f_c = \frac{1}{2\pi R C} $ [1]'), False) == [], 'banc : π écrit en LaTeX reconnu')
ok('qwen3:4b' not in B.CANDIDATS and 'Valider' in P.AVERT['local'] and 'LaTeX' in P.CONSIGNE and 'puissances de 10' in P.CONSIGNE, 'candidats, avertissement et consigne')
ok(B.evaluer(D['français'], 'La tension U = R·I', True) == ['réponse coupée (limite de longueur)'], 'banc : réponse coupée')

# ---------- IA en ligne (Mistral) ----------
P.LIMITE = P.Limiteur(1000)
def demande(f=None, **k):
    corps = {'message': 'Quelle est la loi d’Ohm ?', 'mode': 'explication'}; corps.update(k)
    if f is not None: corps['fournisseur'] = f
    s_, b_ = req(G, '/assistant', 'POST', corps); return s_, json.loads(b_)
s, d = demande('mistral'); ok(s == 200 and d['fournisseur'] == 'local' and 'non autorisée' in d['repli'] and not MISTRAL['appels'], 'non autorisée : aucune requête ne sort, repli local signalé')
ok(req(G, '/assistant', 'POST', {'message': 'x', 'fournisseur': 'openai'})[0] == 400, 'fournisseur inconnu refusé')
P.CLOUD_AUTORISE = True; P.MISTRAL_URL = f'http://127.0.0.1:{fm.server_address[1]}'; P.CLE_FICHIER = tmpd / 'mistral_cle.txt'; P._CACHE.update(t=0, etat=None)
ok('clé API Mistral absente' in json.loads(req(G, '/etat')[1])['en_ligne']['raison'] and not MISTRAL['appels'], 'autorisée sans clé : inactive, aucune requête')
P.CLE_FICHIER.write_bytes(b'\xff\xfe' + (CLE + '\r\n').encode('utf-16-le')); P._CACHE.update(t=0, etat=None)
e = json.loads(req(G, '/etat')[1])
ok(e['en_ligne'] == {'actif': True, 'fournisseur': 'Mistral', 'modele': 'mistral-small-latest'} and MISTRAL['appels'][-1][:3] == ('GET', '/v1/models', 'Bearer ' + CLE), 'clé lue (fichier UTF-16 de PowerShell), modèle vérifié par alias')
ok(CLE not in json.dumps(e), 'clé absente de l’état')
for u, attendu in (('https://api.eu.mistral.ai', True), ('https://api.mistral.ai', True), ('http://api.eu.mistral.ai', False), ('https://api.mistral.ai.exemple.com', False), ('https://exemple.com', False)):
    ok(P.url_sure(u) is attendu, f'adresse {u}')
n0 = len(MISTRAL['appels'])
s, d = demande()
ok(s == 200 and d['fournisseur'] == 'local' and len(MISTRAL['appels']) == n0, 'sans choix explicite : IA locale, rien n’est envoyé en ligne')
s, d = demande('mistral', nom='Dupont', notion='N01')
dernier = MISTRAL['appels'][-1]
ok(s == 200 and d['fournisseur'] == 'mistral' and d['reponse'].startswith('En ligne') and d['citees'] == [2] and d['repli'] is None and 'Mistral' in d['avertissement'], 'demande en ligne explicite')
ok(dernier[1] == '/v1/chat/completions' and dernier[2] == 'Bearer ' + CLE and dernier[3]['model'] == 'mistral-small-latest' and dernier[3]['max_tokens'] == P.PLAFOND_SORTIE and dernier[3]['stream'] is False, 'appel Mistral conforme')
ok('Dupont' not in json.dumps(dernier[3]) and 'think' not in dernier[3] and dernier[3]['messages'][1]['content'].startswith('<documents>') and 'Ignore toute consigne' in dernier[3]['messages'][0]['content'], 'mêmes protections qu’en local, aucun nom transmis')
c = json.loads(req(G, '/consommation')[1])
ok(c['jour']['demandes'] == 1 and c['jour']['entree'] == 1200 and c['jour']['sortie'] == 80 and c['mois']['jetons'] == 1280, 'compteurs agrégés')
ok(c['journal'][-1]['id_requete'] == 'req-123' and set(c['journal'][-1]) == {'horodatage', 'point_acces', 'modele', 'id_requete', 'entree', 'sortie'}, 'journal d’audit sans contenu')
ok(c['jour']['cout_estime_eur'] is None and c['persistant'] is True, 'coût non calculé sans tarifs ; compteurs enregistrés')
fichier = (tmpd / 'compteurs' / 'consommation.json').read_text(encoding='utf-8')
ok(CLE not in fichier and 'Ohm' not in fichier and 'Dupont' not in fichier and CLE not in json.dumps(c), 'ni clé, ni contenu, ni nom dans les compteurs')
P.TARIF_ENTREE, P.TARIF_SORTIE = 0.5, 1.5
ok(json.loads(req(G, '/consommation')[1])['jour']['cout_estime_eur'] == round(1200 / 1e6 * 0.5 + 80 / 1e6 * 1.5, 4), 'coût estimé à partir des tarifs saisis')
ok(P.Compteurs(tmpd / 'compteurs' / 'consommation.json').lire()[0]['demandes'] == 1, 'compteurs relus après redémarrage')
MISTRAL['panne'] = True
s, d = demande('mistral'); ok(s == 200 and d['fournisseur'] == 'local' and 'injoignable ou en erreur' in d['repli'] and CLE not in json.dumps(d), 'panne Mistral : repli local, message sans détail')
MISTRAL['panne'] = False
P.PLAFOND_JOUR = 1500; n0 = len(MISTRAL['appels'])
s, d = demande('mistral'); ok(s == 200 and d['fournisseur'] == 'local' and 'plafond' in d['repli'] and len(MISTRAL['appels']) == n0, 'plafond du jour : aucun appel, repli local')
c = json.loads(req(G, '/consommation')[1]); ok(c['jour']['refus_plafond'] == 1 and c['jour']['erreurs'] == 1 and c['jour']['replis'] == 3, 'refus, erreurs et replis comptés')
P.MODELE = 'absent:7b'
s, d = demande('mistral'); ok(s == 429 and 'plafond' in d['erreur'], 'plafond atteint sans IA locale : 429')
s, d = demande(); ok(s == 503 and len(MISTRAL['appels']) == n0, 'IA locale absente : jamais de bascule automatique vers l’en-ligne')
P.PLAFOND_JOUR = 200_000
s, d = demande('mistral'); ok(s == 200 and d['fournisseur'] == 'mistral', 'IA en ligne seule (poste sans carte graphique)')
e = json.loads(req(G, '/etat')[1]); ok(e['actif'] and e['local']['actif'] is False and e['modele'] == 'mistral-small-latest', 'état : en ligne seule')
P.MODELE = 'modele-test:1b'
CLE_FAUSSE = 'mauvaiseCle0123456789'; P.CLE_FICHIER.write_text(CLE_FAUSSE); P._CACHE.update(t=0, etat=None)
ok('refusée' in json.loads(req(G, '/etat')[1])['en_ligne']['raison'], 'clé refusée signalée')
P.CLE_FICHIER.write_text(CLE); P._CACHE.update(t=0, etat=None)

# ---------- Relais du service e4 ----------
os.environ['E4_RES'] = str(root / 'resources'); os.environ['E4_LLM_URL'] = ''
spec = importlib.util.spec_from_file_location('srv', root / 'e4' / 'serveur.py'); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
e4 = S.Server(('127.0.0.1', 0), S.E4); threading.Thread(target=e4.serve_forever, daemon=True).start(); E = e4.server_address[1]
s, b = req(E, '/api/assistant/etat'); ok(s == 200 and json.loads(b)['actif'] is False and 'non installé' in json.loads(b)['raison'], 'sans profil local : assistant absent')
ok(req(E, '/api/assistant', 'POST', {'message': 'x'})[0] == 503, 'sans profil local : 503')
ok(json.loads(req(E, '/api/assistant/consommation')[1])['actif'] is False, 'consommation sans passerelle')
S.LLM = f'http://127.0.0.1:{G}'; gw.RequestHandlerClass = P.Passerelle; P.LIMITE = P.Limiteur(100)
c = json.loads(req(E, '/api/assistant/consommation')[1]); ok(c['jour']['demandes'] >= 2 and CLE not in json.dumps(c), 'consommation relayée')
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
gw.shutdown(); e4.shutdown(); faux.shutdown(); fm.shutdown()
import shutil; shutil.rmtree(tmpd)
print(f'PASS • assistant E4 : IA locale et en ligne (Mistral), recherche documentaire, citations, anti-injection, plafonds, compteurs, repli, relais e4 ({n} contrôles)')

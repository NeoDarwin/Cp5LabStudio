"""Service E4 de CP5LabStudio : tableau de bord des annales, en lecture seule.

  python -B e4/serveur.py            écoute sur E4_BIND:E4_PORT (127.0.0.1:8087 par défaut)

Variables :
  E4_DATA      dossier des annales importées (volume cp5-ressources, monté en lecture seule) ; défaut resources/
  E4_RES       dossier resources/ (metadata, referentiel) ; défaut : celui du dépôt ou de l'image

  E4_LLM_URL   passerelle de l'assistant (profil Compose « local » : http://llm:8090) ; vide = assistant absent

Aucun compte, aucune écriture, aucune donnée d'élève : GET et HEAD seulement, 405 sinon, 403 hors localhost.
Le laboratoire (Web/) est aussi servi sous /labo/ avec sa propre politique de sécurité : l'étudiant n'a qu'une adresse.
Seule exception : POST /api/assistant, relayé tel quel (JSON ≤ 4 Ko, même origine) à la passerelle LLM locale si
elle est configurée ; l'espace E4 fonctionne entièrement sans elle. Le service e4 ne parle jamais lui-même à un fournisseur en ligne.
Les statistiques sont recalculées à partir de questions.json (outils/e4_stats.py) et rechargées dès que ce
fichier change : les arbitrages de l'enseignant sont pris en compte sans reconstruire l'image.
Un PDF n'est servi que s'il figure au catalogue (annales.json) pour ce sujet ; aucun autre chemin n'est accepté.
"""
import importlib.util, json, os, re, signal, sys, threading, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote

BASE = Path(__file__).resolve().parent
APP = BASE.parent
VERSION = (APP / 'VERSION').read_text(encoding='utf-8').strip()
TAG = '.'.join(VERSION.split('.')[:2])
RES = Path(os.getenv('E4_RES', APP / 'resources'))
DATA = Path(os.getenv('E4_DATA', RES))
WEB = BASE / 'web'
MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'}
STATIC = {'/' + p.relative_to(WEB).as_posix(): p for p in WEB.rglob('*') if p.is_file() and p.suffix in MIME and not p.is_symlink()}   # dont vendor/katex (formules hors ligne)
STATIC['/'] = STATIC['/index.html']
# Laboratoire (missions, cours, générateur de sujets) servi sous /labo/ : une seule adresse pour l'étudiant.
# Mêmes fichiers et même politique de sécurité que le service cp5 (server.py), qui reste inchangé sur 8086.
LABO = Path(os.getenv('E4_LABO', APP / 'Web'))
LABO_MIME = {'.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.otf': 'font/otf', '.ttf': 'font/ttf',
             '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.pdf': 'application/pdf', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm',
             '.data': 'application/octet-stream', '.json': 'application/json', '.ico': 'image/x-icon'}
LABO_FILES = {'/labo/' + p.relative_to(LABO).as_posix(): p for p in LABO.rglob('*') if p.is_file() and p.suffix in LABO_MIME and not p.is_symlink()} if LABO.is_dir() else {}
if LABO_FILES: LABO_FILES['/labo/'] = LABO_FILES['/labo/index.html']
CSP_LABO = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'none'; "
            "frame-ancestors 'self'; form-action 'none'; base-uri 'none'")
CSP_UNITY = ("default-src 'none'; script-src 'self' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; "
             "img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; frame-ancestors 'self'; form-action 'none'; base-uri 'none'")
COURS = RES / 'referentiel' / 'cours-labo.json'
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; "
       "frame-src 'self'; frame-ancestors 'self'; form-action 'none'; base-uri 'none'")

LLM = os.getenv('E4_LLM_URL', '').rstrip('/')
MAX_ASSISTANT = 4096

def passerelle(chemin, corps=None, delai=12):
    """Relaie vers la passerelle LLM ; renvoie (statut, octets JSON). Jamais d'appel direct au modèle ni à Internet."""
    if not LLM: return 503, json.dumps({'actif': False, 'erreur': 'assistant non installé : profil Compose « local » non lancé', 'raison': 'assistant non installé (profil Compose « local » non lancé)'}, ensure_ascii=False).encode()
    req = urllib.request.Request(LLM + chemin, data=corps, method='POST' if corps is not None else 'GET', headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=delai) as r: return r.status, r.read(65536)
    except urllib.error.HTTPError as e: return e.code, e.read(65536)
    except Exception: return 503, json.dumps({'actif': False, 'erreur': 'passerelle LLM injoignable', 'raison': 'passerelle LLM injoignable (profil « local » arrêté ?)'}, ensure_ascii=False).encode()

spec = importlib.util.spec_from_file_location('e4_stats', APP / 'outils' / 'e4_stats.py')
stats = importlib.util.module_from_spec(spec); spec.loader.exec_module(stats)
def _load():  # mêmes calculs que outils/e4_stats.py, sur les fichiers de RES
    cat = json.loads((RES / 'metadata' / 'annales.json').read_text(encoding='utf-8'))['sujets']
    qd = json.loads((RES / 'metadata' / 'questions.json').read_text(encoding='utf-8'))
    notions = json.loads((RES / 'referentiel' / 'notions.json').read_text(encoding='utf-8'))['notions']
    return cat, qd, notions
stats.load = _load

def family(sid):
    d, o = sid.split('-')[:2]
    return 'CIEL' if d == 'CIEL' else 'SN' + o

class Donnees:
    """Charge le corpus une fois, puis à nouveau quand un fichier source change (arbitrage, nouvelle fusion)."""
    def __init__(self): self.lock, self.sig, self.payload, self.docs = threading.Lock(), None, b'', {}
    def sources(self):
        return [RES / 'metadata' / f for f in ('annales.json', 'questions.json', 'reponses-corrigees.json')] + \
               [RES / 'referentiel' / f for f in ('notions.json', 'notions-fines.json')] + [RES / 'exercices' / 'modeles.json']
    def get(self):
        sig = tuple((p.stat().st_mtime_ns, p.stat().st_size) if p.exists() else None for p in self.sources())
        with self.lock:
            if sig != self.sig: self.build(); self.sig = sig
            return self.payload
    def build(self):
        cat, qd, notions = _load()
        st = stats.compute()
        fines = json.loads((RES / 'referentiel' / 'notions-fines.json').read_text(encoding='utf-8'))
        rp = RES / 'metadata' / 'reponses-corrigees.json'
        reps = json.loads(rp.read_text(encoding='utf-8')) if rp.exists() else {'reponses': [], 'statut': ''}
        docs, sujets = {}, []
        for s in cat:
            pieces = []
            for p in s['pieces']:
                if p.get('vide') or not p['fichier'].lower().endswith('.pdf'): continue
                zone = 'corrections' if p['type'] == 'corrige' else 'annales'
                path = DATA / zone / family(s['id']) / str(s['session']) / s['id'] / p['fichier']
                docs[(s['id'], p['fichier'])] = path
                pieces.append({'type': p['type'], 'libelle': p.get('intitule') or p['fichier'], 'fichier': p['fichier'],
                               'disponible': path.is_file(), 'url': f"/doc/{s['id']}/{p['fichier']}"})
            sujets.append({k: s.get(k) for k in ('id', 'diplome', 'option', 'session', 'lieu', 'intitule_officiel', 'page',
                                                    'description_officielle', 'parties_physique_annoncees', 'licence')} | {'pieces': pieces})
        keep = ('id', 'sujet', 'diplome', 'option', 'session', 'lieu', 'numero', 'partie', 'fichier', 'page', 'enonce', 'enonce_resume',
                'type', 'notion_principale', 'notions_secondaires', 'notions_fines', 'prerequis', 'competence', 'difficulte',
                'temps_estime_min', 'formules', 'grandeurs_unites', 'confiance', 'accord_lectures', 'statut')
        out = {'version': VERSION, 'statut': st['statut'], 'avertissement': st['avertissement'], 'definitions': st['definitions'],
               'corpus': st['corpus'], 'comparaison_SN_CIEL': st['comparaison_SN_CIEL'], 'matrice': st['matrice'],
               'classement': qd.get('classement'), 'notions': notions, 'notions_fines': fines['notions_fines'],
               'sujets': sujets, 'questions': [{k: q.get(k) for k in keep} for q in qd['questions']],
               'reponses': {'statut': reps.get('statut'), 'valeurs': {r['id']: {'reponse': r['reponse'], 'remarque': r['remarque']} for r in reps['reponses']}},
               'exercices': json.loads((RES / 'exercices' / 'modeles.json').read_text(encoding='utf-8')) if (RES / 'exercices' / 'modeles.json').exists() else {'modeles': []},
               'annales_importees': sum(1 for p in docs.values() if p.is_file()), 'annales_catalogue': len(docs)}
        self.payload = json.dumps(out, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
        self.docs = docs

DONNEES = Donnees()

class E4(BaseHTTPRequestHandler):
    server_version = 'CP5LabStudio-E4'
    sys_version = ''
    def log_message(self, *a): pass
    def setup(self): super().setup(); self.connection.settimeout(15)
    def respond(self, status, payload=b'', kind='text/plain; charset=utf-8', extra=()):
        self.send_response(status)
        for k, v in (('Content-Type', kind), ('Content-Length', str(len(payload))), ('X-Content-Type-Options', 'nosniff'),
                     ('Referrer-Policy', 'no-referrer'), ('Cache-Control', 'no-store, max-age=0'),
                     ('Cross-Origin-Resource-Policy', 'same-origin'), ('X-Frame-Options', 'SAMEORIGIN')) + tuple(extra):
            self.send_header(k, v)
        if self.path.startswith('/labo/unity/'): self.send_header('Content-Security-Policy', CSP_UNITY)
        elif self.path.startswith('/labo/'): self.send_header('Content-Security-Policy', CSP_LABO)
        elif not kind.startswith('application/pdf'): self.send_header('Content-Security-Policy', CSP)
        self.end_headers()
        if self.command != 'HEAD': self.wfile.write(payload)
    def do_GET(self):
        if not re.fullmatch(r'(localhost|127\.0\.0\.1)(:[0-9]{1,5})?', self.headers.get('Host', '').lower()): return self.respond(403)
        path = self.path.split('#', 1)[0]
        if '?' in path: return self.respond(404)
        if path == '/health': return self.respond(200, ('E4-' + TAG).encode())
        if path in ('/api/assistant/etat', '/api/assistant/consommation'):
            st, b = passerelle('/etat' if path.endswith('etat') else '/consommation', delai=20)
            return self.respond(200 if st in (200, 503) else 502, b, 'application/json; charset=utf-8')
        if path == '/api/donnees.json':
            try: return self.respond(200, DONNEES.get(), 'application/json; charset=utf-8')
            except Exception as e: return self.respond(500, f'Données E4 illisibles : {type(e).__name__}'.encode())
        if path == '/api/briques.json':
            f = RES / 'referentiel' / 'briques.json'
            if not f.is_file(): return self.respond(404, 'Briques de cours absentes'.encode())
            return self.respond(200, f.read_bytes(), 'application/json; charset=utf-8')
        if path == '/api/cours.json':
            if not COURS.is_file(): return self.respond(404, 'Cours du laboratoire absent'.encode())
            return self.respond(200, COURS.read_bytes(), 'application/json; charset=utf-8')
        if path == '/labo': return self.respond(301, b'', extra=(('Location', '/labo/'),))
        if path.startswith('/labo/'):
            f = LABO_FILES.get(path)
            if not f: return self.respond(404)
            return self.respond(200, f.read_bytes(), LABO_MIME[f.suffix])
        m = re.fullmatch(r'/doc/([A-Z]+-[A-Z]+-\d{4}-[A-Z]+)/([^/]+\.pdf)', path)
        if m:
            DONNEES.get()
            p = DONNEES.docs.get((m.group(1), unquote(m.group(2))))
            if not p: return self.respond(404, 'Document hors catalogue'.encode())
            if not p.is_file(): return self.respond(404, 'Document non importé : lancer Importer-Annales.cmd'.encode())
            return self.respond(200, p.read_bytes(), 'application/pdf', (('Content-Disposition', 'inline'),))
        f = STATIC.get(path)
        if not f: return self.respond(404)
        self.respond(200, f.read_bytes(), MIME[f.suffix])
    do_HEAD = do_GET
    def do_POST(self):
        if self.path != '/api/assistant': return self.respond(405)
        h = self.headers
        if not re.fullmatch(r'(localhost|127\.0\.0\.1)(:[0-9]{1,5})?', h.get('Host', '').lower()): return self.respond(403)
        origine = h.get('Origin')
        if origine is not None and not re.fullmatch(r'http://(localhost|127\.0\.0\.1)(:[0-9]{1,5})?', origine.lower()): return self.respond(403)
        if h.get('Sec-Fetch-Site', 'same-origin') not in ('same-origin', 'none'): return self.respond(403)
        if not h.get('Content-Type', '').startswith('application/json'): return self.respond(415)
        try: n = int(h.get('Content-Length') or 0)
        except ValueError: n = -1
        if n <= 0 or n > MAX_ASSISTANT: return self.respond(413)
        corps = self.rfile.read(n)
        try: json.loads(corps)
        except Exception: return self.respond(400, b'{"erreur":"JSON invalide"}', 'application/json; charset=utf-8')
        st, b = passerelle('/assistant', corps, delai=180)
        self.respond(st if st in (200, 400, 413, 429, 502, 503) else 502, b, 'application/json; charset=utf-8')
    def denied(self): self.respond(405)
    do_PUT = do_PATCH = do_DELETE = do_OPTIONS = denied

class Server(ThreadingHTTPServer):
    daemon_threads = True
    def handle_error(self, *a): pass

def main():
    srv = Server((os.getenv('E4_BIND', '127.0.0.1'), int(os.getenv('E4_PORT', '8087'))), E4)
    signal.signal(signal.SIGTERM, lambda *_: threading.Thread(target=srv.shutdown, daemon=True).start())
    DONNEES.get()
    print(f'CP5LabStudio E4 {VERSION} • {len(json.loads(DONNEES.payload)["questions"])} questions • annales importées : {sum(1 for p in DONNEES.docs.values() if p.is_file())}/{len(DONNEES.docs)}', flush=True)
    srv.serve_forever(poll_interval=.15); srv.server_close()

if __name__ == '__main__':
    main()

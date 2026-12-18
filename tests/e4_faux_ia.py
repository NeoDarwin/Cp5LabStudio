"""Faux Ollama et faux Mistral pour les tests en navigateur de l'assistant (aucun modèle, aucune sortie réseau).
  python -B tests/e4_faux_ia.py PORT_OLLAMA PORT_MISTRAL"""
import json, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
class Base(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def envoyer(self, o):
        b = json.dumps(o).encode(); self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def corps(self): return json.loads(self.rfile.read(int(self.headers['Content-Length'])))
class Ollama(Base):
    def do_GET(self): self.envoyer({'models': [{'name': 'modele-local:8b'}]})
    def do_POST(self): self.corps(); self.envoyer({'message': {'content': 'Réponse locale : pense à fc = 1/(2πRC) [1].'}})
class Mistral(Base):
    def do_GET(self): self.envoyer({'data': [{'id': 'mistral-small-2603', 'aliases': ['mistral-small-latest']}]})
    def do_POST(self): self.corps(); self.envoyer({'id': 'req-e2e', 'model': 'mistral-small-2603', 'choices': [{'message': {'content': 'Réponse en ligne : loi d’Ohm R = U/I [2].'}}], 'usage': {'prompt_tokens': 1000, 'completion_tokens': 50}})
for cls, port in ((Ollama, int(sys.argv[1])), (Mistral, int(sys.argv[2]))):
    threading.Thread(target=ThreadingHTTPServer(('127.0.0.1', port), cls).serve_forever, daemon=True).start()
threading.Event().wait()

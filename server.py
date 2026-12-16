"""Lecture seule. Aucun compte, formulaire serveur ou point de collecte."""
import os, re, signal, threading
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
BASE=Path(__file__).resolve().parent
ROOT=BASE/'Web'
VERSION=(BASE/'VERSION').read_text(encoding='utf-8').strip()
TAG='.'.join(VERSION.split('.')[:2])
MIME={'.js':'text/javascript; charset=utf-8','.css':'text/css','.html':'text/html; charset=utf-8','.otf':'font/otf','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.png':'image/png','.pdf':'application/pdf','.glb':'model/gltf-binary','.wasm':'application/wasm','.data':'application/octet-stream','.json':'application/json','.ico':'image/x-icon'}
FILES={'/'+p.relative_to(ROOT).as_posix():p for p in ROOT.rglob('*') if p.is_file() and p.suffix in MIME and not p.is_symlink()}
FILES['/']=FILES['/index.html']
CSP="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'none'; frame-ancestors 'self'; form-action 'none'; base-uri 'none'"
# Jumeau numérique Unity WebGL (Web/unity) : WebAssembly et lecture de ses propres fichiers .data/.wasm.
CSP_UNITY="default-src 'none'; script-src 'self' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; frame-ancestors 'self'; form-action 'none'; base-uri 'none'"
class Static(BaseHTTPRequestHandler):
    server_version='CP5LabStudio'
    sys_version=''
    def log_message(self,*a):pass
    def setup(self):
        super().setup();self.connection.settimeout(12)
    def respond(self,status,payload=b'',kind='text/plain'):
        self.send_response(status)
        self.send_header('Content-Type',kind)
        self.send_header('Content-Length',str(len(payload)))
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Cache-Control','no-store, max-age=0')
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        self.send_header('X-Frame-Options','SAMEORIGIN')
        self.send_header('Content-Security-Policy',CSP_UNITY if self.path.startswith('/unity/') else CSP)
        self.end_headers()
        if self.command!='HEAD':self.wfile.write(payload)
    def do_GET(self):
        if not re.fullmatch(r'(localhost|127\.0\.0\.1)(:[0-9]{1,5})?',self.headers.get('Host','').lower()):return self.respond(403)
        if self.path=='/health':return self.respond(200,('CP5-'+TAG).encode())
        p=FILES.get(self.path)
        if not p:return self.respond(404)
        self.respond(200,p.read_bytes(),MIME[p.suffix])
    do_HEAD=do_GET
    def denied(self):self.respond(405)
    do_POST=do_PUT=do_PATCH=do_DELETE=do_OPTIONS=denied
class Server(ThreadingHTTPServer):
    def handle_error(self,*args):pass
if __name__=='__main__':
    srv=Server((os.getenv('CP5_BIND','127.0.0.1'),int(os.getenv('CP5_PORT','8080'))),Static)
    signal.signal(signal.SIGTERM,lambda *_:threading.Thread(target=srv.shutdown,daemon=True).start())
    print('CP5LabStudio '+VERSION+' • serveur statique prêt',flush=True)
    srv.serve_forever(poll_interval=.15);srv.server_close()

"""Contrôle du serveur statique, sans utiliser le conteneur d'un élève."""
import subprocess,os,json,sys,socket,time
from pathlib import Path
from http.client import HTTPConnection
if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parents[1]
version=(root/'VERSION').read_text(encoding='utf-8').strip()
tag='.'.join(version.split('.')[:2])
def run(cmd=None):
    s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
    with subprocess.Popen(cmd or [sys.executable,'-BS',str(root/'server.py')],env=dict(os.environ,CP5_PORT=str(port),CP5_BIND='127.0.0.1'),stdout=subprocess.PIPE,stderr=subprocess.PIPE) as p:
        try:
            assert version.encode() in p.stdout.readline()
            def call(path,code=200,verb='GET'):
                c=HTTPConnection('127.0.0.1',port,timeout=4)
                c.request(verb,path);r=c.getresponse();data=r.read();c.close()
                assert r.status==code,(path,r.status)
                assert 'no-store' in r.getheader('Cache-Control') and r.getheader('Set-Cookie') is None
                csp=r.getheader('Content-Security-Policy')
                if path.startswith('/unity/'):assert "connect-src 'self'" in csp and "'wasm-unsafe-eval'" in csp and "'unsafe-eval'" not in csp.replace("'wasm-unsafe-eval'",'')
                else:assert "connect-src 'none'" in csp and 'wasm' not in csp
                return data
            assert ('CP5-'+tag).encode()==call('/health')
            assert b'bank.js' in call('/')
            for part in (root/'Web').rglob('*'):
                if part.is_file():assert call('/'+part.relative_to(root/'Web').as_posix())==part.read_bytes()
            assert call('/unity/available.js').startswith(b'window.cp5Unity=')
            for verb in ['POST','PUT','PATCH','DELETE','OPTIONS']:call('/api',405,verb)
            for path in ['/api/session','/api','/data/parcours.json','/server.py','/?id=123']:call(path,404)
            print('PASS • fichiers, absence d’API, écritures refusées, cache désactivé')
        finally:p.terminate();p.wait(3)
        assert not p.stderr.read()
if __name__=='__main__':run()

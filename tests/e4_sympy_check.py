"""Confronte le moteur déterministe (e4/web/moteur.js) à SymPy : valeurs des 58 modèles d'exercices et équivalences
d'expressions littérales. SymPy sert d'oracle de test (CI) ; il n'est pas nécessaire à l'exécution de l'espace E4."""
import json, subprocess, sys
from pathlib import Path
import sympy as sp
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
root = Path(__file__).resolve().parents[1]
modeles = json.loads((root / 'resources' / 'exercices' / 'modeles.json').read_text(encoding='utf-8'))['modeles']
js = r'''const M=require('./e4/web/moteur.js'),d=require('./resources/exercices/modeles.json');
const out={inst:{},eq:{}};for(const m of d.modeles)out.inst[m.id]=[0,1,2,3,4,5,6,7,8,9].map(g=>M.instancier(m,g).valeurs);
for(const [a,b] of JSON.parse(process.argv[1]))out.eq[a+' | '+b]=M.equivalentes(a,b).ok;console.log(JSON.stringify(out))'''
PAIRES = [('1/(2*pi*R*C)', '(2*pi*R*C)^-1'), ('R1*R2/(R1+R2)', '1/(1/R1+1/R2)'), ('E*R2/(R1+R2)', 'E/(1+R1/R2)'), ('R*C', 'R+C'),
          ('20*log(U2/U1)', '10*log((U2/U1)^2)'), ('sqrt(L*C)', 'L*C'), ('1/(2*pi*sqrt(L*C))', 'sqrt(1/(L*C))/(2*pi)'),
          ('(1+R2/R1)*Ve', 'Ve+Ve*R2/R1'), ('Pe+Ge+Gr-A', 'Pe-(A-Ge-Gr)'), ('exp(ln(x)*2)', 'x^2'), ('x^2-1', '(x-1)*(x+1)'), ('x^2+1', '(x+1)^2'),
          ('Te/(tau+Te)', '1/(1+tau/Te)'), ('(RL-Zc)/(RL+Zc)', '(Zc-RL)/(RL+Zc)')]
r = subprocess.run(['node', '-e', js, json.dumps(PAIRES)], cwd=root, capture_output=True, text=True, encoding='utf-8')
assert r.returncode == 0, r.stderr
res = json.loads(r.stdout)
CONST = {'pi': sp.pi, 'c': sp.Integer(299792458), 'h': sp.Rational('6.62607015e-34'), 'q': sp.Rational('1.602176634e-19'), 'k': sp.Rational('1.380649e-23')}
FUN = {'log': lambda x: sp.log(x, 10), 'ln': sp.log, 'sqrt': sp.sqrt, 'exp': sp.exp, 'log2': lambda x: sp.log(x, 2), 'floor': sp.floor}
def sym(expr, vals):
    loc = {**CONST, **FUN, **{k: sp.nsimplify(v) if isinstance(v, (int, float)) else v for k, v in vals.items()}}
    return sp.sympify(expr.replace('^', '**'), locals=loc)
n = 0
for m in modeles:
    for vals in res['inst'][m['id']]:
        donnees = {k: vals[k] for k in m['donnees']}
        env = dict(donnees)
        for k, e in m['calculs'].items():
            v = sym(e, env); env[k] = v
            got, want = vals[k], float(sp.N(v, 30))
            assert abs(got - want) <= 1e-9 * max(1, abs(want)), (m['id'], k, got, want); n += 1
for a, b in PAIRES:
    x = {s: sp.Symbol(s, positive=True) for s in 'R C R1 R2 E U1 U2 L Ve Pe Ge Gr A x Te tau RL Zc'.split()}
    oracle = sp.simplify(sym(a, x) - sym(b, x)) == 0
    assert res['eq'][a + ' | ' + b] == oracle, (a, b, oracle); n += 1
print(f'PASS • moteur E4 confronté à SymPy {sp.__version__} : {n} valeurs et équivalences identiques')

"""Catalogue des annales E4 (BTS SN et BTS CIEL) publiées sur éduscol STI.

  python -B outils/e4_catalogue.py --build    relit les pages officielles (Internet) et réécrit
                                              resources/metadata/annales.json, empreintes SHA-256 comprises
  python -B outils/e4_catalogue.py --check    contrôle hors ligne du catalogue (utilisé par la CI)
  python -B outils/e4_catalogue.py --markdown réécrit docs/e4/INVENTAIRE-ANNALES.md à partir du catalogue
  python -B outils/e4_catalogue.py            résumé : sujets, pièces, documents manquants

Le catalogue ne contient que ce qui est publié sur la page officielle de chaque sujet : aucun sujet,
corrigé ou référence n'est ajouté à la main. Les pièces absentes sont listées explicitement.
Le texte des pages est traité comme une donnée : il n'est jamais exécuté ni interprété comme une consigne.
"""
import hashlib, html, json, re, sys, urllib.request
from datetime import date
from html.parser import HTMLParser
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[1]
META = ROOT / 'resources' / 'metadata'
SOURCES, CATALOGUE = META / 'sources.json', META / 'annales.json'
HOST = 'https://sti.eduscol.education.fr'
FILES = HOST + '/sites/eduscol.education.fr.sti/files/concours-examens/'
LICENCE = {
    'nom': 'Creative Commons BY-NC-SA 3.0 FR',
    'url': 'http://creativecommons.org/licenses/by-nc-sa/3.0/fr/',
    'mention': "Ministère de l'Éducation nationale - Direction générale de l'enseignement scolaire - Certains droits réservés",
    'constat': "Mention de pied de page du site éduscol STI, relevée sur chaque page de sujet lors de la construction.",
    'reutilisation': "Copie et diffusion autorisées sans usage commercial, avec attribution (auteur, source, licence) et partage dans les mêmes conditions.",
    'reserve': "Les documents de tiers reproduits dans les sujets (documentations constructeurs, photographies) restent soumis à leurs propres droits : usage pédagogique interne uniquement, sans extraction ni rediffusion séparée.",
}
KINDS = ['sujet_complet', 'sujet', 'sujet_physique', 'sujet_professionnel', 'presentation', 'documents_techniques',
         'dr_physique', 'dr_professionnel', 'corrige', 'archive']
MOIS = {m: i + 1 for i, m in enumerate(['jan', 'fév', 'mar', 'avr', 'mai', 'jui', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc'])}

def kind_of(name, label=''):
    n, l = name.lower(), label.lower()
    if n.endswith('.zip'): return 'archive'
    if re.search(r'corr?ection|corrige|corig', n): return 'corrige'
    if 'presentation' in n: return 'presentation'
    if re.search(r'documents?-techn+iques?|documentation', n): return 'documents_techniques'
    if re.search(r'documents?-reponses?', n) and not re.search(r'sujet-(et|documents)', n):
        return 'dr_physique' if re.search(r'physique|partie-2', n) else 'dr_professionnel'
    if re.search(r'physique', n): return 'sujet_physique'
    if re.search(r'professionnel|-pro-|specialite', n): return 'sujet_professionnel'
    if 'sujet-complet' in n or 'sujet complet' in l: return 'sujet_complet'
    if 'sujet' in n: return 'sujet'
    return 'autre'

class Page(HTMLParser):
    """Texte visible et liens d'une page Drupal d'éduscol STI."""
    def __init__(self):
        super().__init__(); self.lines, self.links, self.skip, self.href, self.label = [], [], 0, None, ''
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style'): self.skip += 1
        if tag == 'a': self.href, self.label = dict(attrs).get('href'), ''
        if tag in ('p', 'br', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'tr'): self.lines.append('')
    def handle_endtag(self, tag):
        if tag in ('script', 'style'): self.skip -= 1
        if tag == 'a' and self.href: self.links.append((self.href, ' '.join(self.label.split()))); self.href = None
    def handle_data(self, data):
        if self.skip: return
        if self.href is not None: self.label += data
        if self.lines: self.lines[-1] += data
        else: self.lines.append(data)

def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'CP5LabStudio-catalogue'})
    return urllib.request.urlopen(req, timeout=60)

def digest(url):
    h, size = hashlib.sha256(), 0
    with fetch(url) as r:
        while chunk := r.read(1 << 16): h.update(chunk); size += len(chunk)
    return h.hexdigest(), size

def section(lines, start, stops):
    out, on = [], False
    for line in lines:
        if not on and re.fullmatch(start, line): on = True; continue
        if on and any(re.fullmatch(s, line) for s in stops): break
        if on: out.append(line)
    return out

def physics_parts(desc):
    """Intitulés des parties de physique annoncés sur la page (repérage, à confirmer au dépouillement)."""
    out, on = [], False
    for line in desc:
        low = line.lower()
        if re.search(r'(sciences? physiques?|domaine de la physique|partie physique)', low): on = True; continue
        if on and re.search(r'(domaine professionnel|partie professionnelle|compétences)', low): on = False
        if on and re.match(r'(partie|part)\s*[a-z0-9]+\s*[:.\-–]', low): out.append(line)
    return out

def build_one(src, base):
    url = base + src['page']
    raw = fetch(url).read().decode('utf-8', 'replace')
    p = Page(); p.feed(raw)
    lines = [' '.join(html.unescape(l).split()) for l in p.lines]
    lines = [x.strip() for l in lines for x in re.split(r'\s*\b(Compétences évaluées|Fichiers et liens)\b\s*', l) if x.strip()]
    node = re.search(r'"view_args":"(\d+)"', raw)
    title = re.search(r'<title>(.*?) - éduscol STI</title>', raw, re.S)
    pub = re.search(r'publié le (\d{1,2}) (\w+)\.? (\d{4})', ' '.join(lines))
    author = next((lines[i + 1] for i, l in enumerate(lines) if l.startswith('publié le') and i + 1 < len(lines)), None)
    desc = section(lines, r'Description', [r'Compétences évaluées', r'Fichiers et liens'])
    comp = [l for l in section(lines, r'Compétences évaluées', [r'Fichiers et liens']) if re.match(r'C\d', l)]
    assert 'Certains droits réservés' in raw and LICENCE['url'] in raw, ('licence absente', url)
    node = node.group(1) if node else None
    pieces, autres, seen = [], [], set()
    for href, label in p.links:
        m = re.search(r'files/concours-examens/(\d+)/([^"?#]+)$', href)
        if not m or m.group(1) != node or m.group(2) in seen: continue
        seen.add(m.group(2)); name = m.group(2); furl = FILES + node + '/' + name
        entry = {'type': kind_of(name, label), 'intitule': label or name, 'fichier': name, 'url': furl}
        entry['sha256'], entry['octets'] = digest(furl)
        if entry['octets'] == 0: entry['vide'] = True
        (pieces if name.lower().endswith('.pdf') else autres).append(entry)
    ok = [x for x in pieces if not x.get('vide')]
    types, other = {x['type'] for x in ok}, {x['type'] for x in autres if not x.get('vide')}
    manquants = []
    for x in pieces:
        if x.get('vide'):
            alt = [a['fichier'] for a in autres if a['fichier'].rsplit('.', 1)[0] == x['fichier'].rsplit('.', 1)[0] and not a.get('vide')]
            manquants.append(f"{x['intitule']} : PDF publié vide (0 octet)" + (f", version {alt[0].rsplit('.', 1)[1].upper()} disponible" if alt else ''))
    if not types & {'sujet', 'sujet_complet', 'sujet_physique'}:
        manquants.append('sujet de physique en PDF' + (' (disponible en DOCX)' if other & {'sujet_physique', 'sujet'} else ' (disponible seulement dans l\'archive ZIP)' if 'archive' in other else ''))
    if 'corrige' not in types: manquants.append('corrigé officiel (non publié)')
    if not types & {'presentation', 'documents_techniques', 'sujet_complet'}: manquants.append('présentation et documents techniques en fichiers séparés (inclus dans le sujet ou absents)')
    d = None
    if pub:
        mois = MOIS.get(pub.group(2).lower()[:3])
        if mois: d = date(int(pub.group(3)), mois, int(pub.group(1))).isoformat()
    return {**{k: src[k] for k in ('id', 'diplome', 'option', 'session', 'lieu')},
            'type_sujet': 'sujet d\'examen', 'intitule_officiel': ' '.join(html.unescape(title.group(1)).split()) if title else None,
            'reference_eduscol': 'node/' + node if node else None, 'page': url, 'publie_le': d, 'publie_par': author,
            'description_officielle': desc, 'parties_physique_annoncees': physics_parts(desc),
            'competences_annoncees': comp, 'pieces': pieces, 'autres_formats': autres,
            'pieces_manquantes': manquants, 'annale_adaptee': src.get('annale_adaptee'),
            'pages_et_questions_physique': None, 'notions': None,
            'licence': 'CC BY-NC-SA 3.0 FR'}

def build():
    src = json.loads(SOURCES.read_text(encoding='utf-8'))
    out = []
    for s in src['sujets']:
        print('·', s['id'], flush=True); out.append(build_one(s, src['base']))
    cat = {'schema': 1, 'genere_le': date.today().isoformat(), 'source': HOST,
           'recensement': src['description'], 'licence': LICENCE,
           'champs_a_venir': {'pages_et_questions_physique': 'phase 2 (dépouillement question par question)',
                              'notions': 'phase 2 (classification)'},
           'sujets': out}
    CATALOGUE.write_text(json.dumps(cat, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('Catalogue écrit :', CATALOGUE.relative_to(ROOT))

def check():
    cat = json.loads(CATALOGUE.read_text(encoding='utf-8'))
    src = json.loads(SOURCES.read_text(encoding='utf-8'))
    bad, ids, urls = [], set(), set()
    if [s['id'] for s in cat['sujets']] != [s['id'] for s in src['sujets']]: bad.append('le catalogue ne suit pas sources.json')
    annales = (ROOT / 'Web' / 'src' / 'annales.js').read_text(encoding='utf-8')
    for s in cat['sujets']:
        sid = s['id']
        if sid in ids: bad.append(f'{sid} : identifiant en double')
        ids.add(sid)
        if not re.fullmatch(r'(SN|CIEL)-(IR|EC|ER)-20[12]\d-(MET|NC|REMP|ZERO)', sid): bad.append(f'{sid} : identifiant invalide')
        if not (2016 <= s['session'] <= 2026): bad.append(f'{sid} : session hors 2016-2026')
        if not s['page'].startswith(HOST + '/concours_examens/'): bad.append(f'{sid} : page non institutionnelle')
        if not s['reference_eduscol'] or not s['intitule_officiel']: bad.append(f'{sid} : référence officielle absente')
        if str(s['session']) not in s['intitule_officiel']: bad.append(f'{sid} : session absente de l\'intitulé officiel')
        if s['licence'] != 'CC BY-NC-SA 3.0 FR': bad.append(f'{sid} : licence non relevée')
        if not s['pieces']: bad.append(f'{sid} : aucune pièce PDF')
        if s['annale_adaptee'] and f'id:"{s["annale_adaptee"]}"' not in annales: bad.append(f'{sid} : annale adaptée {s["annale_adaptee"]} introuvable')
        types = {p['type'] for p in s['pieces']}
        if ('corrige' in types) == any(m.startswith('corrigé') for m in s['pieces_manquantes']): bad.append(f'{sid} : corrigé incohérent')
        for p in s['pieces']:
            if p['type'] not in KINDS: bad.append(f'{sid} : pièce {p["fichier"]} non classée')
            if not p['url'].startswith(FILES + s['reference_eduscol'][5:] + '/'): bad.append(f'{sid} : URL hors du dossier officiel')
            if not re.fullmatch(r'[0-9a-f]{64}', p.get('sha256', '')) or (p.get('octets', 0) < 1000 and not p.get('vide')): bad.append(f'{sid} : empreinte absente')
            if p.get('vide') and not any('vide' in m for m in s['pieces_manquantes']): bad.append(f'{sid} : pièce vide non signalée')
            if p['url'] in urls: bad.append(f'{sid} : pièce partagée {p["fichier"]}')
            urls.add(p['url'])
        for p in s['autres_formats']:
            if not re.fullmatch(r'[0-9a-f]{64}', p.get('sha256', '')): bad.append(f'{sid} : empreinte absente ({p["fichier"]})')
    if bad: sys.exit('ÉCHEC catalogue des annales\n- ' + '\n- '.join(bad))
    n = len(cat['sujets']); np = sum(len(s['pieces']) for s in cat['sujets'])
    print(f'PASS • catalogue des annales : {n} sujets, {np} pièces PDF, sources éduscol, empreintes, licences')

def summary():
    cat = json.loads(CATALOGUE.read_text(encoding='utf-8'))
    for s in cat['sujets']:
        t = ', '.join(sorted({p['type'] for p in s['pieces']}))
        print(f"{s['id']:18} {len(s['pieces'])} PDF  {t}" + (f"  | manque : {'; '.join(s['pieces_manquantes'])}" if s['pieces_manquantes'] else ''))

LABELS = {'sujet_complet': 'sujet complet', 'sujet': 'sujet', 'sujet_physique': 'sujet de physique', 'sujet_professionnel': 'sujet professionnel',
          'presentation': 'présentation', 'documents_techniques': 'documents techniques', 'dr_physique': 'DR physique',
          'dr_professionnel': 'DR professionnel', 'corrige': 'corrigé', 'archive': 'archive ZIP'}

def markdown():
    cat = json.loads(CATALOGUE.read_text(encoding='utf-8'))
    S = cat['sujets']
    def count(pred): return sum(1 for s in S if pred(s))
    corr = lambda s: any(p['type'] == 'corrige' for p in s['pieces'])
    rows = []
    for s in S:
        kinds = ', '.join(LABELS[k] for k in KINDS if any(p['type'] == k and not p.get('vide') for p in s['pieces']))
        parts = '<br>'.join(s['parties_physique_annoncees']) or '—'
        rows.append(f"| [{s['id']}]({s['page']}) | {s['diplome']} {s['option'].split(' - ')[0]} | {s['session']} | {s['lieu']} | {s['reference_eduscol']} | {parts} | {kinds} | {'Oui' if corr(s) else '**Non publié**'} | {'; '.join(s['pieces_manquantes']) or '—'} | {s['annale_adaptee'] or '—'} |")
    sn = [s for s in S if s['diplome'] == 'BTS SN']; ciel = [s for s in S if s['diplome'] == 'BTS CIEL']
    text = f"""# Inventaire des annales E4 (physique) · BTS SN et BTS CIEL

Généré par `python -B outils/e4_catalogue.py --markdown` à partir de `resources/metadata/annales.json` (relevé du {cat['genere_le']} sur {cat['source']}). Ne pas modifier à la main.

{cat['recensement']}

## Synthèse

| Corpus | Sujets | Avec corrigé officiel | Sans corrigé | PDF référencés |
|---|---|---|---|---|
| BTS SN (2016-2024) | {len(sn)} | {count(lambda s: s in sn and corr(s))} | {count(lambda s: s in sn and not corr(s))} | {sum(len(s['pieces']) for s in sn)} |
| BTS CIEL (2025-2026) | {len(ciel)} | {count(lambda s: s in ciel and corr(s))} | {count(lambda s: s in ciel and not corr(s))} | {sum(len(s['pieces']) for s in ciel)} |
| Total | {len(S)} | {count(corr)} | {count(lambda s: not corr(s))} | {sum(len(s['pieces']) for s in S)} |

Tous les sujets recensés sont de véritables sujets d'examen. Aucun sujet zéro ni sujet de session de remplacement E4 n'est publié sur éduscol STI à la date du relevé.

## Conditions de réutilisation

{cat['licence']['nom']} ({cat['licence']['url']}). {cat['licence']['reutilisation']} {cat['licence']['constat']}

{cat['licence']['reserve']}

Les PDF ne sont ni versionnés ni intégrés à l'image Docker : ils sont importés localement par `Importer-Annales.cmd` ou `outils/e4_import.py`, avec contrôle d'empreinte SHA-256 (voir `resources/README.md`).

## Sujets

Les parties de physique sont celles annoncées sur la page officielle ; les pages et questions exactes seront relevées au dépouillement (phase 2).

| Identifiant | Diplôme | Session | Centre | Référence | Parties de physique annoncées | Pièces PDF | Corrigé | Pièces manquantes | Annale adaptée |
|---|---|---|---|---|---|---|---|---|---|
""" + '\n'.join(rows) + '\n'
    out = ROOT / 'docs' / 'e4' / 'INVENTAIRE-ANNALES.md'
    out.write_text(text, encoding='utf-8'); print('Inventaire écrit :', out.relative_to(ROOT))

if __name__ == '__main__':
    arg = sys.argv[1] if len(sys.argv) > 1 else ''
    {'--build': build, '--check': check, '--markdown': markdown}.get(arg, summary)()

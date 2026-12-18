"""Dépouillement des sujets E4 de physique, question par question, et classement par notion.

  python -B outils/e4_depouillement.py extraire [--dest resources]
      relit les sujets officiels importés (outils/e4_import.py), repère chaque question de physique
      (numéro, partie, page, énoncé) et réécrit resources/metadata/questions.json.
      Nécessite poppler (pdftotext, pdfinfo) et, pour les sujets 2017 publiés en DOCX, LibreOffice.
  python -B outils/e4_depouillement.py classer
      (re)classe les questions avec resources/referentiel/notions.json, sans toucher aux annotations
      validées par l'enseignant (statut « validé »).
  python -B outils/e4_depouillement.py fusionner [--source resources/depouillement/gpt]
      seconde lecture : intègre le dépouillement réalisé par l'enseignant avec GPT (un JSON par sujet).
      La notion GPT, rattachée aux 26 notions (resources/referentiel/notions-fines.json), devient la notion
      principale ; le classement par mots-clés est conservé dans « lecture_mots_cles » et l'accord des deux
      lectures dans « accord_lectures ». Les réponses transcrites des corrigés vont dans
      resources/metadata/reponses-corrigees.json, à l'état « à vérifier ».
  python -B outils/e4_depouillement.py exporter [FICHIER.csv]
      écrit le fichier d'arbitrage (désaccords en tête, colonne « decision_enseignant » vide), lisible par Excel.
  python -B outils/e4_depouillement.py arbitrer FICHIER.csv
      applique la colonne « decision_enseignant » du fichier d'arbitrage (séparateur ;) : un code N01-N26
      (ou plusieurs séparés par des espaces, le premier étant la notion principale), « gpt » ou « ok » pour
      garder la notion retenue, « cp5 » pour reprendre la lecture par mots-clés. La question passe « validé ».

Le classement est automatique, par règles explicites (mots-clés de chaque notion, verbe de consigne) :
il est marqué « proposé » et doit être validé. Le texte des sujets est une donnée : il n'est jamais
exécuté ni interprété comme une consigne.
"""
import argparse, glob, io, json, re, shutil, subprocess, sys, tempfile, zipfile
from collections import Counter
from datetime import date
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[1]
META = ROOT / 'resources' / 'metadata'
QUESTIONS = META / 'questions.json'
NOTIONS = ROOT / 'resources' / 'referentiel' / 'notions.json'

VERBES = ('Calculer|Déterminer|Indiquer|Justifier|Compléter|Préciser|Expliquer|Montrer|Donner|Citer|Relever|Vérifier|'
          'Comparer|Tracer|Représenter|Exprimer|En déduire|Déduire|Conclure|Établir|Etablir|Identifier|Proposer|Mesurer|'
          'Estimer|Choisir|Valider|Nommer|Écrire|Ecrire|Évaluer|Evaluer|Repérer|Démontrer|Retrouver|Lire|Placer|Analyser|'
          'Décrire|Dessiner|Rappeler|Associer|Entourer|Cocher|Convertir|Commenter|Interpréter|Quel|Quelle|Quels|Quelles|Pourquoi')
QN = re.compile(r'^\s*(?:Q|Question)\s?\.?\s?([A-Z]?\d+(?:[.\-]\d+)*)\s*[.:)\-–]?\s*(.*)$')
QV = re.compile(r'^\s*(?:[•\-–]\s*)?(?:\d+[.)]\s*)?(' + VERBES + r')\b(.*)$')
PART = re.compile(r'^\s*(?:Partie|PARTIE)\s+([A-H1-9])\s*[:.\-‒–]\s*(.{3,})$')
PART_SEULE = re.compile(r'^\s*(?:Partie|PARTIE)\s+([A-H])\s*[:.\-‒–]?\s*$')
FOOT = re.compile(r'(Session 20|SESSION 20|BTS Systèmes|BTS CIEL|Page |Épreuve E4|Epreuve E4|SN4SN|CIEL[AB]|Code :|sur \d+$|^\s*\d+\s*$|Option [AB])')

# Compétences de la démarche scientifique, déduites du verbe de consigne (règle explicite, à valider).
COMPETENCES = [
    ('Communiquer', r'^(Rédiger|Présenter|Argumenter)'),
    ('Valider', r'^(Justifier|Vérifier|Valider|Conclure|Comparer|Commenter|Interpréter|Évaluer|Evaluer|Pourquoi)'),
    ('Analyser', r'^(Expliquer|Exprimer|Démontrer|Établir|Etablir|Montrer|Proposer|Choisir|Analyser|Identifier|Décrire|En déduire|Déduire)'),
    ('Réaliser', r'^(Calculer|Déterminer|Compléter|Tracer|Représenter|Mesurer|Estimer|Convertir|Placer|Dessiner|Cocher|Entourer|Associer|Écrire|Ecrire|Retrouver)'),
    ("S'approprier", r'^(Indiquer|Relever|Lire|Repérer|Citer|Donner|Nommer|Préciser|Rappeler|Quel|Quelle|Quels|Quelles)'),
]
FINES = ROOT / 'resources' / 'referentiel' / 'notions-fines.json'
REPONSES = META / 'reponses-corrigees.json'
GPT_DIR = ROOT / 'resources' / 'depouillement' / 'gpt'
CHAMPS_GPT = ('sujet', 'fichier_source', 'partie', 'question', 'page', 'contexte', 'enonce_resume', 'type', 'notions',
              'savoirs_referentiel', 'competences', 'formules', 'grandeurs_unites', 'reponse_corrige', 'difficulte',
              'prerequis', 'confiance', 'remarque')
TYPES = ('calcul', 'justification', 'lecture_document', 'trace', 'schema', 'qcm')
NIVEAUX = {1: 'acquisition des fondamentaux', 2: 'application guidée', 3: 'résolution autonome'}

def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, check=True).stdout

def physics_pdf(dest, sid, conf, work):
    """Chemin du PDF contenant la partie physique (conversion DOCX ou extraction ZIP si besoin)."""
    fam = 'CIEL' if sid.startswith('CIEL') else 'SN' + sid.split('-')[1]
    base = Path(dest) / 'annales' / fam / re.search(r'20\d\d', sid).group(0) / sid
    name, _, inner = conf['fichier'].partition('#')
    src = base / name
    if not src.exists(): raise FileNotFoundError(f'{src} absent : lancer outils/e4_import.py telecharger --formats pdf,docx,zip')
    if inner:
        with zipfile.ZipFile(src) as z:
            member = next(m for m in z.namelist() if m.endswith(inner))
            out = Path(work) / (sid + '.pdf'); out.write_bytes(z.read(member)); return out, f'{name} › {inner}'
    if name.endswith('.docx'):
        soffice = shutil.which('soffice') or shutil.which('libreoffice')
        if not soffice: raise RuntimeError('LibreOffice est nécessaire pour les sujets publiés en DOCX')
        subprocess.run([soffice, '--headless', '--convert-to', 'pdf', '--outdir', str(work), str(src)], capture_output=True, check=True, timeout=300)
        return Path(work) / (src.stem + '.pdf'), f'{name} (pagination LibreOffice)'
    return src, name

def extract_subject(pdf, conf, annonces=()):
    n = int(re.search(r'Pages:\s+(\d+)', sh(['pdfinfo', str(pdf)])).group(1))
    a, b = conf['pages']
    part, qs, cur, pending = None, [], None, False
    for p in range(a, min(b, n) + 1):
        for line in sh(['pdftotext', '-f', str(p), '-l', str(p), '-layout', str(pdf), '-']).split('\n'):
            s = ' '.join(line.split())
            if not s:
                if not pending: cur = None
                continue
            if FOOT.search(s) and len(s) < 90: continue
            m = PART.match(s)
            if m and not QN.match(s):
                part = {'code': m.group(1), 'titre': m.group(2).strip()}; cur = None; continue
            m = PART_SEULE.match(s)
            if m:  # « Partie A. » seul sur sa ligne : intitulé repris de la page officielle du sujet
                titre = next((re.sub(r'^Partie\s+\w+\s*[:.\-‒–]\s*', '', x) for x in annonces if re.match(r'Partie\s+' + m.group(1) + r'\b', x)), '')
                part = {'code': m.group(1), 'titre': titre}; cur = None; continue
            m, txt, num = QN.match(s), None, None
            if m:
                num, txt = m.group(1), m.group(2)
                if not txt: pending = True
            elif QV.match(s) and len(line) - len(line.lstrip()) >= 3:
                txt = s
            if num is not None or txt:
                if num is None and qs and qs[-1]['numero'] and not conf.get('numeros'):
                    qs[-1]['enonce'] += ' ' + txt; cur = qs[-1]; continue  # phrase de consigne rattachée à la question précédente
                cur = {'numero': num, 'partie': part, 'page': p, 'enonce': txt or ''}
                qs.append(cur); continue
            if cur is not None:
                if pending: cur['enonce'] = s; pending = False
                elif len(cur['enonce']) < 600: cur['enonce'] += ' ' + s
    if conf.get('numeros'):
        for i, q in enumerate(qs): q['numero'] = str(conf['numeros']['premier'] + i); q['numero_source'] = conf['numeros']['source']
    for q in qs: q['enonce'] = q['enonce'].strip()[:700]
    return qs, n

def extraire(a):
    src = json.loads((META / 'sources.json').read_text(encoding='utf-8'))
    cat = {s['id']: s for s in json.loads((META / 'annales.json').read_text(encoding='utf-8'))['sujets']}
    old = {q['id']: q for q in json.loads(QUESTIONS.read_text(encoding='utf-8'))['questions']} if QUESTIONS.exists() else {}
    out = []
    with tempfile.TemporaryDirectory() as work:
        for s in src['sujets']:
            pdf, label = physics_pdf(a.dest, s['id'], s['physique'], work)
            qs, n = extract_subject(pdf, s['physique'], cat[s['id']]['parties_physique_annoncees'])
            for q in qs:
                qid = f"{s['id']}-Q{q['numero']}"
                if any(x['id'] == qid for x in out): qid += '-bis'
                entry = {'id': qid, 'sujet': s['id'], 'diplome': s['diplome'], 'option': s['option'].split(' - ')[0], 'session': s['session'],
                         'lieu': s['lieu'], 'numero': 'Q' + q['numero'], 'partie': q['partie'], 'fichier': label, 'page': q['page'],
                         'enonce': q['enonce']}
                if 'numero_source' in q: entry['numero_source'] = q['numero_source']
                prev = old.get(qid)
                if prev and prev.get('statut') == 'validé':
                    entry.update({k: prev[k] for k in prev if k not in entry})
                out.append(entry)
            print(f"{s['id']:18} {len(qs):3} questions  ({label}, {n} p.)", flush=True)
    data = {'schema': 1, 'genere_le': date.today().isoformat(),
            'methode': "Questions relevées automatiquement dans le texte des sujets officiels (pdftotext), dans les pages de la partie physique indiquées par resources/metadata/sources.json. Une question est une consigne numérotée Qn ; une phrase de consigne non numérotée (« Justifier. ») est rattachée à la question précédente.",
            'bareme': "Aucun sujet ni aucun corrigé publié ne donne le barème question par question : le champ « bareme » reste vide (null).",
            'licence': 'Énoncés extraits des sujets publiés sur éduscol STI, CC BY-NC-SA 3.0 FR (ministère de l’Éducation nationale, DGESCO).',
            'questions': out}
    QUESTIONS.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    classer(a)

def classify(q, notions):
    text, title = q['enonce'], (q['partie'] or {}).get('titre', '')
    scores = {}
    for n in notions:
        rx = re.compile(n['mots_cles'], re.I)
        sq, st = len(rx.findall(text)), len(rx.findall(title))
        if sq or st: scores[n['id']] = (sq, st, 3 * sq + 2 * st)
    if not scores: return None, [], 0
    # La notion principale est d'abord celle de l'énoncé ; à défaut, celle du titre de la partie.
    best = max(scores, key=lambda k: (scores[k][0] > 0, scores[k][2], -int(k[1:])))
    top = scores[best][2]
    sec = sorted((k for k, v in scores.items() if k != best and v[2] >= max(2, 0.4 * top)), key=lambda k: -scores[k][2])[:3]
    return best, sec, top

def competence(enonce):
    if re.search(r'\bJustifier\b|\bjustifiant\b', enonce) and not re.match(COMPETENCES[2][1], enonce): return 'Valider'
    for name, rx in COMPETENCES:
        if re.match(rx, enonce): return name
    return 'Réaliser'

def difficulty(q, comp, nsec):
    e = q['enonce']
    if comp in ('Valider', 'Analyser') or re.search(r'démontrer|établir|en déduire|expression littérale|justifi', e, re.I): d = 3
    elif comp == "S'approprier" and len(e) < 160: d = 1
    else: d = 2
    if nsec >= 2 and d < 3: d += 1
    return d

def classer(a=None):
    data = json.loads(QUESTIONS.read_text(encoding='utf-8'))
    notions = json.loads(NOTIONS.read_text(encoding='utf-8'))['notions']
    by = {n['id']: n for n in notions}
    prev = None
    for q in data['questions']:
        same = prev and prev['sujet'] == q['sujet'] and (prev['partie'] or {}).get('code') == (q['partie'] or {}).get('code')
        if q.get('statut') == 'validé': prev = q; continue
        best, sec, score = classify(q, notions)
        herite = False
        if not best and same and prev.get('notion_principale'):
            best, sec, score, herite = prev['notion_principale'], [], 0, True  # suite d'un raisonnement : notion de la question précédente
        prev = q
        comp = competence(q['enonce'])
        d = difficulty(q, comp, len(sec))
        q.update({'notion_principale': best, 'notions_secondaires': sec,
                  'prerequis': sorted(set(by[best]['prerequis']) - {best} - set(sec)) if best else [],
                  'competence': comp, 'difficulte': d, 'niveau': NIVEAUX[d],
                  'temps_estime_min': {1: 2, 2: 4, 3: 6}[d], 'bareme': None,
                  'confiance': 'faible' if not best or score < 3 else 'moyenne' if score < 6 else 'bonne',
                  'classement': 'hérité de la question précédente de la même partie' if herite else 'mots-clés' if best else 'non classée',
                  'statut': 'proposé'})
    data['classement'] = {'date': date.today().isoformat(), 'taxonomie': 'resources/referentiel/notions.json',
                          'regles': "Notion principale : notion dont les mots-clés apparaissent dans l'énoncé (pondération 3), puis dans le titre de la partie (2) ; sans mot-clé, notion de la question précédente de la même partie (champ « classement ») ; notions secondaires : score ≥ 40 % du maximum (3 au plus). Compétence de démarche déduite du verbe de consigne (« Valider » dès que la consigne demande une justification). Difficulté : 1 lecture/restitution, 2 application, 3 analyse ou validation (+1 si plusieurs notions). Temps estimé : 2, 4 ou 6 min selon la difficulté. Méthode et erreurs classiques : celles de la notion principale (notions.json).",
                          'statut': "proposé : à valider par l'enseignant ; une question passée au statut « validé » n'est plus modifiée par le classement automatique."}
    QUESTIONS.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    Q = data['questions']
    print(f"{len(Q)} questions classées ; non classées : {sum(1 for q in Q if not q['notion_principale'])} ; confiance faible : {sum(1 for q in Q if q['confiance'] == 'faible')}")

def lire_gpt(source):
    """Charge et contrôle le dépouillement GPT : schéma, vocabulaire, correspondance exacte avec questions.json."""
    data = json.loads(QUESTIONS.read_text(encoding='utf-8'))
    fines = {f['libelle']: f['notion'] for f in json.loads(FINES.read_text(encoding='utf-8'))['notions_fines']}
    ids = {n['id'] for n in json.loads(NOTIONS.read_text(encoding='utf-8'))['notions']}
    assert set(fines.values()) <= ids, 'notions-fines.json : code inconnu'
    gpt, err = {}, []
    for f in sorted(Path(source).glob('*.json')):
        for e in json.loads(f.read_text(encoding='utf-8')):
            k = (e.get('sujet'), e.get('question'))
            if tuple(e) != CHAMPS_GPT: err.append(f'{f.name} {k} : champs {list(e)}'); continue
            if k in gpt: err.append(f'{f.name} {k} : doublon'); continue
            if f.stem != e['sujet']: err.append(f'{f.name} {k} : sujet différent du nom de fichier')
            if not e['notions'] or set(e['notions']) - set(fines): err.append(f'{f.name} {k} : notions hors vocabulaire {e["notions"]}')
            if e['type'] not in TYPES or e['difficulte'] not in (1, 2, 3) or e['confiance'] not in ('haute', 'moyenne', 'basse'):
                err.append(f'{f.name} {k} : type, difficulté ou confiance invalide')
            gpt[k] = e
    keys = {(q['sujet'], q['numero']) for q in data['questions']}
    err += [f'question absente du dépouillement GPT : {k}' for k in sorted(keys - set(gpt))]
    err += [f'question inconnue de questions.json : {k}' for k in sorted(set(gpt) - keys)]
    for q in data['questions']:
        e = gpt.get((q['sujet'], q['numero']))
        if e and e['page'] != q['page']: err.append(f"{q['id']} : page {q['page']} ≠ {e['page']} (GPT)")
    if err: sys.exit('ÉCHEC dépouillement GPT :\n  ' + '\n  '.join(err[:40]))
    return data, gpt, fines

def accord(principale, secondaires, codes):
    if codes and principale == codes[0]: return 'concordant'
    if principale in codes or set(secondaires) & set(codes): return 'partiel'
    return 'désaccord'

def fusionner(a):
    data, gpt, fines = lire_gpt(a.source)
    notions = json.loads(NOTIONS.read_text(encoding='utf-8'))['notions']; by = {n['id']: n for n in notions}
    reps, prev = [], None
    for q in data['questions']:
        e = gpt[(q['sujet'], q['numero'])]
        if e['reponse_corrige'] is not None or e['remarque']:
            reps.append({'id': q['id'], 'reponse': e['reponse_corrige'], 'remarque': e['remarque'], 'confiance_transcription': e['confiance'],
                         'etat': 'transcrite du corrigé officiel, à vérifier' if e['reponse_corrige'] is not None else 'absente'})
        best, sec, score = classify(q, notions)          # lecture par mots-clés, recalculée à chaque fusion (mêmes règles que « classer »)
        same = prev and prev['sujet'] == q['sujet'] and (prev['partie'] or {}).get('code') == (q['partie'] or {}).get('code')
        herite = not best and same and prev['lecture_mots_cles']['notion_principale']
        if herite: best, sec, score = prev['lecture_mots_cles']['notion_principale'], [], 0
        mc = {'notion_principale': best, 'notions_secondaires': sec, 'score': score, 'herite': bool(herite)}
        codes = list(dict.fromkeys(fines[t] for t in e['notions']))
        q.update({'enonce_resume': e['enonce_resume'], 'type': e['type'], 'notions_fines': e['notions'], 'formules': e['formules'],
                  'grandeurs_unites': e['grandeurs_unites'], 'lecture_mots_cles': mc})
        prev = q
        if q.get('statut') == 'validé': continue
        p, s2 = codes[0], codes[1:4]
        ac = accord(best, sec, codes)
        d = e['difficulte']
        q.update({'notion_principale': p, 'notions_secondaires': s2,
                  'prerequis': sorted(set(by[p]['prerequis']) - {p} - set(s2)),
                  'difficulte': d, 'niveau': NIVEAUX[d], 'temps_estime_min': {1: 2, 2: 4, 3: 6}[d], 'bareme': None,
                  'confiance': 'faible' if e['confiance'] == 'basse' or ac == 'désaccord' else 'bonne' if ac == 'concordant' and e['confiance'] == 'haute' else 'moyenne',
                  'accord_lectures': ac, 'classement': 'double lecture (GPT + mots-clés)', 'statut': 'proposé'})
    data['classement'] = {'date': date.today().isoformat(), 'taxonomie': 'resources/referentiel/notions.json',
                          'notions_fines': 'resources/referentiel/notions-fines.json',
                          'regles': "Double lecture : notion GPT de l'enseignant comparée aux mots-clés CP5. Notion principale : première notion du dépouillement GPT de l'enseignant (resources/depouillement/gpt), rattachée aux 26 notions ; notions secondaires : les suivantes (3 au plus). La lecture par mots-clés de CP5 est conservée (lecture_mots_cles) et comparée : accord_lectures = concordant (même notion principale), partiel (notion commune) ou désaccord. Confiance : bonne si concordant et lecture GPT sûre, faible si désaccord ou lecture GPT incertaine. Difficulté et type : lecture GPT. Compétence de démarche : déduite du verbe de consigne. Temps estimé : 2, 4 ou 6 min selon la difficulté.",
                          'statut': "proposé : à valider par l'enseignant (outils/e4_depouillement.py arbitrer) ; une question « validé » n'est plus modifiée."}
    QUESTIONS.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    REPONSES.write_text(json.dumps({'schema': 1, 'source': 'resources/depouillement/gpt (transcription des corrigés officiels éduscol par l’enseignant avec GPT)',
        'statut': "à vérifier : valeurs transcrites, non contrôlées une à une ; ne pas présenter comme vérifiées. Errata documentés : resources/depouillement/gpt/VERIFICATION_8_QUESTIONS.md",
        'licence': 'Corrigés : ministère de l’Éducation nationale (DGESCO), éduscol STI, CC BY-NC-SA 3.0 FR',
        'reponses': reps}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    Q = data['questions']; c = Counter(q.get('accord_lectures') for q in Q)
    print(f"{len(Q)} questions fusionnées : {c['concordant']} concordantes, {c['partiel']} partielles, {c['désaccord']} en désaccord ; "
          f"{sum(1 for r in reps if r['reponse'] is not None)} réponses de corrigés (à vérifier)")

def exporter(a):
    import csv
    data = json.loads(QUESTIONS.read_text(encoding='utf-8'))
    lib = {n['id']: n['libelle'] for n in json.loads(NOTIONS.read_text(encoding='utf-8'))['notions']}
    rang = {'désaccord': 0, 'partiel': 1, 'concordant': 2}
    Q = sorted(data['questions'], key=lambda q: (q['statut'] == 'validé', rang.get(q.get('accord_lectures'), 3), q['id']))
    with open(a.fichier, 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f, delimiter=';')
        w.writerow(['id', 'sujet', 'question', 'page', 'enonce', 'notion_retenue', 'libelle', 'secondaires', 'notions_fines_gpt',
                    'lecture_mots_cles', 'libelle_mots_cles', 'accord_lectures', 'type', 'difficulte', 'statut', 'decision_enseignant'])
        for q in Q:
            mc = q.get('lecture_mots_cles') or {}
            w.writerow([q['id'], q['sujet'], q['numero'], q['page'], q['enonce'][:200].replace('\n', ' '), q['notion_principale'],
                        lib.get(q['notion_principale'], ''), ' '.join(q['notions_secondaires']), ' | '.join(q.get('notions_fines', [])),
                        mc.get('notion_principale') or '', lib.get(mc.get('notion_principale'), ''), q.get('accord_lectures', ''),
                        q.get('type', ''), q['difficulte'], q['statut'], ''])
    print(f"écrit : {a.fichier} ({len(Q)} questions, {sum(1 for q in Q if q.get('accord_lectures') == 'désaccord' and q['statut'] != 'validé')} désaccords à arbitrer en tête)")

def arbitrer(a):
    import csv
    data = json.loads(QUESTIONS.read_text(encoding='utf-8'))
    notions = json.loads(NOTIONS.read_text(encoding='utf-8'))['notions']; by = {n['id']: n for n in notions}
    Q = {q['id']: q for q in data['questions']}
    raw = Path(a.fichier).read_bytes()
    try: text = raw.decode('utf-8-sig')
    except UnicodeDecodeError: text = raw.decode('cp1252')   # CSV réenregistré par Excel
    rows = list(csv.DictReader(io.StringIO(text), delimiter=';'))
    if not rows or 'id' not in rows[0] or 'decision_enseignant' not in rows[0]: sys.exit('ÉCHEC : colonnes « id » et « decision_enseignant » attendues')
    err, n = [], 0
    for r in rows:
        d = (r['decision_enseignant'] or '').strip()
        if not d: continue
        q = Q.get(r['id'].strip())
        if not q: err.append(f"{r['id']} : question inconnue"); continue
        low = d.lower()
        if low in ('gpt', 'ok'): codes = [q['notion_principale']] + q['notions_secondaires']
        elif low == 'cp5':
            mc = q.get('lecture_mots_cles') or {}
            if not mc.get('notion_principale'): err.append(f"{r['id']} : pas de lecture par mots-clés"); continue
            codes = [mc['notion_principale']] + mc['notions_secondaires']
        else:
            codes = [c.upper() for c in re.split(r'[\s,]+', d) if c]
            if not codes or set(codes) - set(by): err.append(f"{r['id']} : décision « {d} » non reconnue"); continue
        codes = list(dict.fromkeys(codes))
        q.update({'notion_principale': codes[0], 'notions_secondaires': codes[1:4],
                  'prerequis': sorted(set(by[codes[0]]['prerequis']) - set(codes[:4])),
                  'confiance': 'bonne', 'classement': 'arbitrage enseignant', 'statut': 'validé'}); n += 1
    if err: sys.exit('ÉCHEC arbitrage (aucune modification enregistrée) :\n  ' + '\n  '.join(err))
    QUESTIONS.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"{n} décisions appliquées ; questions validées : {sum(1 for q in data['questions'] if q['statut'] == 'validé')}/{len(Q)}")

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    e = sub.add_parser('extraire'); e.add_argument('--dest', default=str(ROOT / 'resources'))
    sub.add_parser('classer')
    f = sub.add_parser('fusionner'); f.add_argument('--source', default=str(GPT_DIR))
    x = sub.add_parser('exporter'); x.add_argument('fichier', nargs='?', default='arbitrage-notions.csv')
    r = sub.add_parser('arbitrer'); r.add_argument('fichier')
    a = ap.parse_args()
    {'extraire': extraire, 'classer': classer, 'fusionner': fusionner, 'exporter': exporter, 'arbitrer': arbitrer}[a.cmd](a)

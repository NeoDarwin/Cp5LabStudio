"""Statistiques des notions de physique dans les annales E4, calculées à partir de resources/metadata/questions.json.

  python -B outils/e4_stats.py            réécrit resources/metadata/statistiques.json, resources/metadata/matrice.csv
                                          et docs/e4/STATISTIQUES.md
  python -B outils/e4_stats.py --pdf      produit aussi docs/e4/Rapport-statistique-physique-E4.pdf (reportlab)
  python -B outils/e4_stats.py --check    vérifie que les fichiers publiés correspondent au recalcul (CI)

Toutes les valeurs sont des dénombrements exacts du classement enregistré ; aucune n'est estimée.
Tant que les questions ne sont pas validées par l'enseignant, le classement, et donc chaque statistique
par notion, reste une proposition : le statut est rappelé dans chaque sortie.
"""
import csv, io, json, sys
from collections import Counter
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[1]
META = ROOT / 'resources' / 'metadata'
OUT_JSON, OUT_CSV, OUT_MD = META / 'statistiques.json', META / 'matrice.csv', ROOT / 'docs' / 'e4' / 'STATISTIQUES.md'
OUT_PDF = ROOT / 'docs' / 'e4' / 'Rapport-statistique-physique-E4.pdf'

CORPUS = [('BTS SN (2016-2024)', lambda s: s['diplome'] == 'BTS SN'), ('BTS CIEL (2025-2026)', lambda s: s['diplome'] == 'BTS CIEL'),
          ('Option informatique et réseaux : SN IR + CIEL A', lambda s: s['option'].startswith(('IR', 'A'))),
          ('Option électronique : SN EC + CIEL B', lambda s: s['option'].startswith(('EC', 'B'))),
          ('Ensemble du corpus', lambda s: True)]

def load():
    cat = json.loads((META / 'annales.json').read_text(encoding='utf-8'))['sujets']
    qd = json.loads((META / 'questions.json').read_text(encoding='utf-8'))
    notions = json.loads((ROOT / 'resources' / 'referentiel' / 'notions.json').read_text(encoding='utf-8'))['notions']
    return cat, qd, notions

def pct(a, b): return round(100 * a / b, 1) if b else None

def fines_rows(qs, nsuj):
    c = Counter(t for q in qs for t in q.get('notions_fines', []))
    suj = {t: len({q['sujet'] for q in qs if t in q.get('notions_fines', [])}) for t in c}
    return [{'notion_fine': t, 'questions': v, 'sujets': suj[t], 'pct_sujets': pct(suj[t], nsuj)}
            for t, v in sorted(c.items(), key=lambda kv: (-suj[kv[0]], -kv[1], kv[0]))]

def compute():
    cat, qd, notions = load()
    Q = qd['questions']
    corpus = []
    for name, pred in CORPUS:
        S = [s for s in cat if pred(s)]
        ids = {s['id'] for s in S}
        qs = [q for q in Q if q['sujet'] in ids]
        dep = {q['sujet'] for q in qs}
        rows = []
        for n in notions:
            prin = [q for q in qs if q['notion_principale'] == n['id']]
            anyq = [q for q in qs if q['notion_principale'] == n['id'] or n['id'] in q['notions_secondaires']]
            sp, sa = {q['sujet'] for q in prin}, {q['sujet'] for q in anyq}
            rows.append({'notion': n['id'], 'libelle': n['libelle'], 'theme_ciel': n['theme_ciel'],
                         'sujets_notion_principale': len(sp), 'pct_sujets_notion_principale': pct(len(sp), len(dep)),
                         'sujets_notion_presente': len(sa), 'pct_sujets_notion_presente': pct(len(sa), len(dep)),
                         'questions_notion_principale': len(prin), 'pct_questions': pct(len(prin), len(qs)),
                         'questions_notion_presente': len(anyq), 'poids_bareme': None})
        rows.sort(key=lambda r: (-r['sujets_notion_principale'], -r['questions_notion_principale'], r['notion']))
        corpus.append({'corpus': name, 'sujets_publies': len(S), 'sujets_depouilles': len(dep),
                       'taux_couverture_sujets': pct(len(dep), len(S)), 'questions': len(qs),
                       'questions_classees': sum(1 for q in qs if q['notion_principale']),
                       'questions_validees': sum(1 for q in qs if q.get('statut') == 'validé'),
                       'accord_lectures': {k: sum(1 for q in qs if q.get('accord_lectures') == k) for k in ('concordant', 'partiel', 'désaccord')},
                       'sujets_avec_bareme_par_question': 0, 'notions': rows, 'notions_fines': fines_rows(qs, len(dep))})
    sujets = [s['id'] for s in cat]
    matrix = {s: Counter(q['notion_principale'] for q in Q if q['sujet'] == s and q['notion_principale']) for s in sujets}
    sn = {r['notion']: r for r in corpus[0]['notions']}; ci = {r['notion']: r for r in corpus[1]['notions']}
    comparaison = [{'notion': n['id'], 'libelle': n['libelle'], 'pct_sujets_SN': sn[n['id']]['pct_sujets_notion_principale'],
                    'pct_sujets_CIEL': ci[n['id']]['pct_sujets_notion_principale'],
                    'ecart_points': round((ci[n['id']]['pct_sujets_notion_principale'] or 0) - (sn[n['id']]['pct_sujets_notion_principale'] or 0), 1)}
                   for n in notions]
    comparaison.sort(key=lambda r: -abs(r['ecart_points']))
    return {'schema': 1, 'source': 'resources/metadata/questions.json', 'questions_date': qd['genere_le'],
            'statut': (f"Classement {('validé' if all(q.get('statut') == 'validé' for q in Q) else 'proposé, non entièrement validé par l’enseignant')} "
                       f"({sum(1 for q in Q if q.get('statut') == 'validé')}/{len(Q)} questions validées) ; méthode : {qd['classement']['regles'].split('.')[0]}. "
                       "Les dénombrements sont exacts pour ce classement."),
            'definitions': {'pct_sujets_notion_principale': 'part des sujets dépouillés contenant au moins une question dont c’est la notion principale',
                            'pct_sujets_notion_presente': 'même calcul en comptant aussi les notions secondaires',
                            'questions_notion_principale': 'nombre de questions dont c’est la notion principale',
                            'pct_questions': 'part de ces questions parmi toutes les questions de physique du corpus',
                            'accord_lectures': 'comparaison de la lecture GPT (enseignant) et de la lecture par mots-clés (CP5) : concordant, partiel ou désaccord',
                            'notions_fines': 'vocabulaire détaillé du dépouillement GPT (une notion comptée une fois par question)',
                            'poids_bareme': 'non calculable : aucun barème par question n’est publié (sujets ni corrigés)'},
            'avertissement': 'La fréquence d’une notion dans les annales décrit les sujets passés ; elle ne mesure pas son importance dans le référentiel du BTS CIEL. Le corpus CIEL ne compte que 4 sujets : ses pourcentages varient de 25 points par sujet.',
            'corpus': corpus, 'comparaison_SN_CIEL': comparaison,
            'matrice': {'sujets': sujets, 'notions': [n['id'] for n in notions],
                        'valeurs': [[matrix[s].get(n['id'], 0) for n in notions] for s in sujets]}}

def render_csv(st, notions):
    buf = io.StringIO(); w = csv.writer(buf, delimiter=';', lineterminator='\n')
    w.writerow(['sujet'] + [f"{n['id']} {n['libelle']}" for n in notions] + ['total'])
    for s, row in zip(st['matrice']['sujets'], st['matrice']['valeurs']): w.writerow([s] + row + [sum(row)])
    return buf.getvalue()

def render_md(st, notions):
    lab = {n['id']: n['libelle'] for n in notions}
    L = ['# Statistiques des notions de physique dans les annales E4', '',
         'Généré par `python -B outils/e4_stats.py` à partir de `resources/metadata/questions.json`. Ne pas modifier à la main.', '',
         f"**Statut** : {st['statut']}", '', f"**Avertissement** : {st['avertissement']}", '',
         'Aucun sujet ni corrigé ne publie le barème question par question : le poids dans le barème n’est pas calculable.', '',
         '## Couverture du corpus', '', '| Corpus | Sujets publiés | Sujets dépouillés | Couverture | Questions | Classées | Validées |', '|---|---|---|---|---|---|---|']
    for c in st['corpus']:
        L.append(f"| {c['corpus']} | {c['sujets_publies']} | {c['sujets_depouilles']} | {c['taux_couverture_sujets']} % | {c['questions']} | {c['questions_classees']} | {c['questions_validees']} |")
    L += ['', '## Double lecture', '', 'Accord entre la lecture GPT (notion retenue) et la lecture par mots-clés de CP5.', '',
          '| Corpus | Concordant | Partiel | Désaccord |', '|---|---|---|---|']
    for c in st['corpus']:
        a = c['accord_lectures']; L.append(f"| {c['corpus']} | {a['concordant']} | {a['partiel']} | {a['désaccord']} |")
    for c in st['corpus'][:4]:
        L += ['', f"## {c['corpus']}", '', f"Dénominateurs : {c['sujets_depouilles']} sujets, {c['questions']} questions.", '',
              '| Notion | Sujets (notion principale) | % sujets | % sujets (avec secondaires) | Questions | % questions |', '|---|---|---|---|---|---|']
        for r in c['notions']:
            if r['questions_notion_presente']:
                L.append(f"| {r['notion']} {r['libelle']} | {r['sujets_notion_principale']}/{c['sujets_depouilles']} | {r['pct_sujets_notion_principale']} % | {r['pct_sujets_notion_presente']} % | {r['questions_notion_principale']}/{c['questions']} | {r['pct_questions']} % |")
    for c in (st['corpus'][2],):
        L += ['', f"## Notions fines les plus fréquentes : {c['corpus']}", '', f"Les 25 premières sur {len(c['notions_fines'])}. Dénominateur : {c['sujets_depouilles']} sujets.", '',
              '| Notion fine | Sujets | % sujets | Questions |', '|---|---|---|---|']
        L += [f"| {r['notion_fine']} | {r['sujets']}/{c['sujets_depouilles']} | {r['pct_sujets']} % | {r['questions']} |" for r in c['notions_fines'][:25]]
    L += ['', '## Comparaison BTS SN et BTS CIEL', '', 'Écart en points de pourcentage de sujets (CIEL − SN), trié par écart absolu. Dénominateurs : 22 sujets SN, 4 sujets CIEL.', '',
          '| Notion | % sujets SN | % sujets CIEL | Écart |', '|---|---|---|---|']
    for r in st['comparaison_SN_CIEL']:
        if r['pct_sujets_SN'] or r['pct_sujets_CIEL']:
            L.append(f"| {r['notion']} {r['libelle']} | {r['pct_sujets_SN']} % | {r['pct_sujets_CIEL']} % | {r['ecart_points']:+} |")
    L += ['', '## Matrice sujets × notions', '', 'Nombre de questions par notion principale (fichier `resources/metadata/matrice.csv`).', '',
          '| Sujet | ' + ' | '.join(st['matrice']['notions']) + ' |', '|---|' + '---|' * len(st['matrice']['notions'])]
    for s, row in zip(st['matrice']['sujets'], st['matrice']['valeurs']):
        L.append(f"| {s} | " + ' | '.join(str(v) if v else '·' for v in row) + ' |')
    L += ['', 'Légende : ' + ' ; '.join(f"{k} {v}" for k, v in lab.items()) + '.', '']
    return '\n'.join(L)

def render_pdf(st, notions):
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4, landscape
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.lib.units import cm
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
    ss = getSampleStyleSheet(); body, h1, h2 = ss['BodyText'], ss['Title'], ss['Heading2']
    small = ss['BodyText'].clone('small', fontSize=7, leading=8.5)
    doc = SimpleDocTemplate(str(OUT_PDF), pagesize=landscape(A4), leftMargin=1.4 * cm, rightMargin=1.4 * cm, topMargin=1.2 * cm, bottomMargin=1.2 * cm,
                            title='Rapport statistique : la physique dans les annales E4 BTS SN et BTS CIEL', author='CP5LabStudio')
    E = [Paragraph('La physique dans les annales E4 du BTS SN et du BTS CIEL', h1),
         Paragraph(f"Rapport statistique généré par CP5LabStudio à partir de {st['corpus'][-1]['sujets_depouilles']} sujets officiels publiés sur éduscol STI (2016-2026) et de {st['corpus'][-1]['questions']} questions de physique.", body),
         Paragraph(f"<b>Statut.</b> {st['statut']}", body), Paragraph(f"<b>Avertissement.</b> {st['avertissement']}", body),
         Paragraph('<b>Barème.</b> Aucun sujet ni corrigé publié ne donne le barème question par question : le poids dans le barème n’est pas calculé.', body),
         Paragraph('<b>Sources.</b> Sujets E4 publiés par le ministère de l’Éducation nationale (DGESCO) sur sti.eduscol.education.fr, licence CC BY-NC-SA 3.0 FR.', body), Spacer(1, 8)]
    ts = TableStyle([('GRID', (0, 0), (-1, -1), .3, colors.grey), ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#101e34')),
                     ('TEXTCOLOR', (0, 0), (-1, 0), colors.white), ('FONTSIZE', (0, 0), (-1, -1), 8), ('VALIGN', (0, 0), (-1, -1), 'MIDDLE')])
    rows = [['Corpus', 'Sujets publiés', 'Dépouillés', 'Couverture', 'Questions', 'Classées', 'Validées']]
    rows += [[c['corpus'], c['sujets_publies'], c['sujets_depouilles'], f"{c['taux_couverture_sujets']} %", c['questions'], c['questions_classees'], c['questions_validees']] for c in st['corpus']]
    E += [Paragraph('Couverture du corpus', h2), Table(rows, style=ts)]
    rows = [['Corpus', 'Concordant', 'Partiel', 'Désaccord']] + [[c['corpus'], c['accord_lectures']['concordant'], c['accord_lectures']['partiel'], c['accord_lectures']['désaccord']] for c in st['corpus']]
    E += [Spacer(1, 6), Paragraph('Double lecture : lecture GPT de l’enseignant et lecture par mots-clés de CP5', h2), Table(rows, style=ts)]
    for c in st['corpus'][:4]:
        rows = [['Notion', 'Thème CIEL', 'Sujets (principale)', '% sujets', '% avec secondaires', 'Questions', '% questions']]
        rows += [[Paragraph(f"{r['notion']} {r['libelle']}", small), r['theme_ciel'], f"{r['sujets_notion_principale']}/{c['sujets_depouilles']}", f"{r['pct_sujets_notion_principale']} %",
                  f"{r['pct_sujets_notion_presente']} %", f"{r['questions_notion_principale']}/{c['questions']}", f"{r['pct_questions']} %"] for r in c['notions'] if r['questions_notion_presente']]
        E += [PageBreak(), Paragraph(c['corpus'], h2), Paragraph(f"Dénominateurs : {c['sujets_depouilles']} sujets, {c['questions']} questions de physique.", body), Spacer(1, 4),
              Table(rows, style=ts, colWidths=[8 * cm, 4.3 * cm, 3 * cm, 2.2 * cm, 3 * cm, 2.4 * cm, 2.4 * cm], repeatRows=1)]
    c = st['corpus'][2]
    rows = [['Notion fine', 'Sujets', '% sujets', 'Questions']] + [[r['notion_fine'], f"{r['sujets']}/{c['sujets_depouilles']}", f"{r['pct_sujets']} %", r['questions']] for r in c['notions_fines'][:30]]
    E += [PageBreak(), Paragraph(f"Notions fines les plus fréquentes : {c['corpus']}", h2), Table(rows, style=ts, colWidths=[9 * cm, 3 * cm, 3 * cm, 3 * cm], repeatRows=1)]
    rows = [['Notion', '% sujets SN (22)', '% sujets CIEL (4)', 'Écart (points)']]
    rows += [[Paragraph(f"{r['notion']} {r['libelle']}", small), f"{r['pct_sujets_SN']} %", f"{r['pct_sujets_CIEL']} %", f"{r['ecart_points']:+}"] for r in st['comparaison_SN_CIEL'] if r['pct_sujets_SN'] or r['pct_sujets_CIEL']]
    E += [PageBreak(), Paragraph('Comparaison BTS SN et BTS CIEL', h2), Table(rows, style=ts, colWidths=[10 * cm, 4 * cm, 4 * cm, 4 * cm], repeatRows=1)]
    ids = st['matrice']['notions']; mx = max(max(r) for r in st['matrice']['valeurs']) or 1
    rows = [['Sujet'] + [i[1:] for i in ids]] + [[s] + [v or '' for v in row] for s, row in zip(st['matrice']['sujets'], st['matrice']['valeurs'])]
    mt = TableStyle(list(ts.getCommands()) + [('FONTSIZE', (0, 0), (-1, -1), 6.5), ('ALIGN', (1, 0), (-1, -1), 'CENTER')])
    for i, row in enumerate(st['matrice']['valeurs'], 1):
        for j, v in enumerate(row, 1):
            if v: mt.add('BACKGROUND', (j, i), (j, i), colors.Color(0.85 - 0.6 * v / mx, 0.9 - 0.45 * v / mx, 1))
    E += [PageBreak(), Paragraph('Matrice sujets × notions (nombre de questions, notion principale)', h2), Table(rows, style=mt, repeatRows=1),
          Spacer(1, 6), Paragraph('Notions : ' + ' ; '.join(f"{n['id'][1:]} {n['libelle']}" for n in notions) + '.', small)]
    doc.build(E)

def outputs():
    st = compute(); notions = load()[2]
    return st, {OUT_JSON: json.dumps(st, ensure_ascii=False, indent=1) + '\n', OUT_CSV: render_csv(st, notions), OUT_MD: render_md(st, notions)}, notions

if __name__ == '__main__':
    st, files, notions = outputs()
    if '--check' in sys.argv:
        bad = [p.relative_to(ROOT).as_posix() for p, text in files.items() if not p.exists() or p.read_text(encoding='utf-8') != text]
        if bad: sys.exit('ÉCHEC statistiques non à jour : ' + ', '.join(bad) + ' (lancer python -B outils/e4_stats.py)')
        print(f"PASS • statistiques recalculées identiques ({st['corpus'][-1]['questions']} questions, {len(st['matrice']['sujets'])} sujets)")
    else:
        for p, text in files.items(): p.write_text(text, encoding='utf-8'); print('écrit :', p.relative_to(ROOT))
        if '--pdf' in sys.argv: render_pdf(st, notions); print('écrit :', OUT_PDF.relative_to(ROOT))

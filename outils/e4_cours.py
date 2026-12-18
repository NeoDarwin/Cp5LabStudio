"""Relie le cours du laboratoire (Edition/cours.txt) aux 26 notions E4 et l'exporte pour l'espace E4 et l'assistant.

  python outils/e4_cours.py            écrit resources/referentiel/cours-labo.json
  python outils/e4_cours.py --check    vérifie que le fichier est à jour (CI)

Le cours n'est pas réécrit : chaque chapitre est repris tel quel (titres, paragraphes, formules LaTeX, tableaux,
questions de réflexion « ! »). La correspondance chapitre → notions ci-dessous est une proposition de CP5LabStudio,
à valider par l'enseignant (statut « proposé »). Elle sert :
  - à afficher « Cours du laboratoire » sur la page de chaque notion de l'espace E4 ;
  - à indexer le cours dans la recherche de l'assistant (documents de type « cours », cités comme les annales) ;
  - à choisir les parties d'un sujet blanc ciblé sur les notions à retravailler (PARTIES).
"""
import json, sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
SORTIE = APP / 'resources' / 'referentiel' / 'cours-labo.json'

# Une liste par mission, un élément par chapitre de cours.txt, dans l'ordre du fichier.
CHAPITRES = {
    'base': [['N01'], ['N01']],
    'rc': [['N04'], ['N02', 'N04'], ['N05'], ['N05'], ['N04'], ['N08'], ['N08'], ['N06', 'N07', 'N09'], ['N06', 'N07'], ['N07', 'N10'], ['N09', 'N10']],
    'filter': [['N10'], ['N10'], ['N11'], ['N08', 'N10'], ['N10'], ['N09'], ['N09', 'N10']],
    'wifi': [['N13', 'N17'], ['N01', 'N13'], ['N13'], ['N13'], ['N13']],
    'tdr': [['N15'], ['N03', 'N15'], ['N15'], ['N15'], ['N15']],
    'eib': [['N11'], ['N24'], ['N24'], ['N24'], ['N24']],
    'parking': [['N19'], ['N19'], ['N19'], ['N19']],
    'rs485': [['N24'], ['N24'], ['N24'], ['N15']],
    'lora': [['N13'], ['N13'], ['N16'], ['N16', 'N17']],
    'coldroom': [['N12'], ['N12'], ['N11'], ['N11', 'N23']],
    'energy': [['N14'], ['N14'], ['N14'], ['N14']],
    'fiber': [['N18'], ['N18'], ['N18'], ['N18']],
    'cooling': [['N21'], ['N22'], ['N12', 'N20'], ['N14', 'N21']],
    'modulation': [['N16'], ['N16'], ['N13', 'N16'], ['N16']],
    'antenna': [['N17'], ['N13', 'N17'], ['N15', 'N17'], ['N13']],
    'conveyor': [['N21'], ['N21'], ['N21'], ['N21']],
    'pid': [['N22'], ['N22'], ['N09', 'N22'], ['N22']],
    'spectrum': [['N11'], ['N07'], ['N10'], ['N07']],
    'current': [['N14'], ['N12'], ['N20'], ['N11']],
    'campus': [['N23'], ['N23'], ['N23'], ['N23']],
}
# Parties du générateur de sujets (Web/src/sujets.js) : une par mission, plus six parties hors missions.
PARTIES = {m: sorted({n for c in ch for n in c}) for m, ch in CHAPITRES.items() if m not in ('base', 'campus')}
PARTIES |= {'bridge': ['N02', 'N12'], 'flowmeter': ['N12'], 'zfilter': ['N10'], 'ds18b20': ['N24'], 'photon': ['N25'], 'satellite': ['N13']}

def lire():
    missions = {m['id']: m for m in json.loads((APP / 'Edition' / 'missions.json').read_text(encoding='utf-8'))}
    missions['base'] = {'name': 'Bases du lycée', 'topic': 'Unités et outils de calcul'}
    chapitres, cur, sec = [], None, None
    for ligne in (APP / 'Edition' / 'cours.txt').read_text(encoding='utf-8').splitlines():
        if not ligne: continue
        if ligne.startswith('#') and not ligne.startswith('##'):
            mid, titre = ligne[1:].split('|')
            rang = sum(1 for c in chapitres if c['mission'] == mid)
            cur = {'id': f'{mid}-{rang + 1}', 'mission': mid, 'mission_nom': missions[mid]['name'], 'theme': missions[mid]['topic'],
                   'titre': titre, 'lien': f'/labo/#cours/{mid}', 'sections': []}
            chapitres.append(cur); sec = None; continue
        if ligne.startswith('##'):
            sec = {'titre': ligne[2:], 'texte': [], 'formules': [], 'tableaux': [], 'reflexion': []}
            cur['sections'].append(sec); continue
        if sec is None:
            sec = {'titre': cur['titre'], 'texte': [], 'formules': [], 'tableaux': [], 'reflexion': []}; cur['sections'].append(sec)
        c = ligne[0]
        if c in '=*': sec['formules'].append(ligne[1:])
        elif c == '@': sec['tableaux'].append(ligne[1:].split('|'))
        elif c == '!': sec['reflexion'].append(ligne[1:])
        elif c == '~': continue   # figure du livret PDF
        else: sec['texte'].append(ligne)
    for c in chapitres:
        par = CHAPITRES.get(c['mission'])
        rang = int(c['id'].rsplit('-', 1)[1]) - 1
        if not par or rang >= len(par): raise SystemExit(f'Chapitre sans notion : {c["id"]} « {c["titre"]} » (compléter CHAPITRES)')
        c['notions'] = par[rang]
    for m, par in CHAPITRES.items():
        n = sum(1 for c in chapitres if c['mission'] == m)
        if n != len(par): raise SystemExit(f'{m} : {n} chapitres dans cours.txt, {len(par)} dans CHAPITRES')
    return chapitres

def construire():
    notions = {n['id'] for n in json.loads((APP / 'resources' / 'referentiel' / 'notions.json').read_text(encoding='utf-8'))['notions']}
    chapitres = lire()
    inconnues = {n for c in chapitres for n in c['notions']} | {n for v in PARTIES.values() for n in v}
    if inconnues - notions: raise SystemExit(f'Notions inconnues : {sorted(inconnues - notions)}')
    return {'schema': 'cp5-cours-labo/1', 'statut': 'proposé',
            'note': 'Cours du laboratoire CP5LabStudio (Edition/cours.txt) repris sans modification. La correspondance chapitre → notions est '
                    'proposée par CP5LabStudio et reste à valider par l’enseignant.',
            'chapitres': chapitres, 'parties_sujets': PARTIES}

def main():
    txt = json.dumps(construire(), ensure_ascii=False, indent=1) + '\n'
    if '--check' in sys.argv:
        if not SORTIE.exists() or SORTIE.read_text(encoding='utf-8') != txt:
            raise SystemExit('cours-labo.json n’est pas à jour : lancer python outils/e4_cours.py')
        d = json.loads(txt)
        couvertes = {n for c in d['chapitres'] for n in c['notions']}
        print(f'cours-labo.json à jour : {len(d["chapitres"])} chapitres, {len(couvertes)} notions couvertes sur 26')
        return
    SORTIE.write_text(txt, encoding='utf-8')
    print(f'{SORTIE.relative_to(APP)} écrit')

if __name__ == '__main__':
    main()

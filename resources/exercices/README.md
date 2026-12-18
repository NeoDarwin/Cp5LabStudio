# Exercices paramétrés de l'espace E4

`modeles.json` est généré par `python -B outils/e4_exercices_source.py resources/exercices/modeles.json` : ne pas le modifier à la main.

Chaque modèle comprend : notion (N01 à N26), niveau (1 acquisition, 2 application guidée, 3 résolution autonome), contexte professionnel, données (plage et pas, ou liste de choix, en unités SI), grandeurs calculées (expressions lues par `e4/web/moteur.js`, sans évaluation de code), question, réponse attendue (grandeur, unité, tolérance relative), erreurs classiques (expression et message) et les 7 étapes de l'aide. `{x}` insère une valeur mise en forme avec son unité ; `{x:brut}` insère la valeur seule.

Ces exercices sont écrits pour CP5LabStudio : ils ne reprennent ni un sujet ni un corrigé officiel. Après un ajout, lancer `node tests/e4_moteur.test.cjs` et `python -B tests/e4_sympy_check.py` (SymPy requis).

# Ressources de l'espace E4

| Dossier | Contenu | Versionné |
|---|---|---|
| `metadata/` | `sources.json` (pages officielles, pages de physique), `annales.json` (catalogue), `questions.json` (680 questions), `statistiques.json` et `matrice.csv` | Oui |
| `annales/` | Sujets officiels importés : `SNIR/`, `SNEC/`, `CIEL/` puis année puis identifiant (ex. `SNIR/2024/SN-IR-2024-MET/`) | Non (import local) |
| `corrections/` | Corrigés officiels, rangés à part pour préserver la recherche de l'élève | Non (import local) |
| `cours/`, `exercices/` | Briques pédagogiques et exercices paramétrés (phase 4) | Oui |
| `referentiel/` | `notions.json` : 26 notions, thème CIEL, prérequis, méthode, erreurs classiques, mots-clés du classement | Oui |

## Importer les annales

Les sujets sont publiés par le ministère de l'Éducation nationale sur éduscol STI sous licence Creative Commons BY-NC-SA 3.0 FR (usage non commercial, attribution, partage dans les mêmes conditions). Ils ne sont pas intégrés à l'image Docker : on les importe une fois, avec Internet, puis tout fonctionne hors connexion. Chaque fichier est vérifié par son empreinte SHA-256 ; un fichier inconnu ou altéré n'est jamais rangé.

Sous Windows, avec Docker Desktop (PowerShell ou invite de commandes, depuis le dossier du dépôt) :

```powershell
.\Importer-Annales.cmd                     # sujets, documents techniques et réponses (PDF) vers le volume cp5-ressources
.\Importer-Annales.cmd telecharger --corriges   # ajoute les corrigés officiels (dossier corrections/)
.\Importer-Annales.cmd verifier            # contrôle hors ligne du volume
.\Importer-Annales.cmd importer D:\Telechargements\annales   # range des fichiers téléchargés à la main
```

Sans Docker, avec Python 3.10 ou plus récent :

```powershell
python -B outils\e4_import.py telecharger --corriges   # vers resources\ du dépôt
python -B outils\e4_import.py verifier
```

Si le poste n'a pas accès à éduscol (filtrage de l'établissement), téléchargez les fichiers depuis la page officielle indiquée dans `metadata/annales.json` (champ `page`) sur un autre poste, puis utilisez `importer`.

## Dépouiller les sujets et recalculer les statistiques

1. Importer les sujets avec les formats DOCX et ZIP (sujets 2016 et 2017) : `python -B outils/e4_import.py telecharger --formats pdf,docx,zip`.
2. `python -B outils/e4_depouillement.py extraire` relève chaque question de physique (numéro, partie, page, énoncé) dans les pages indiquées par `metadata/sources.json` (champ `physique`) et la classe avec `referentiel/notions.json`. Nécessite poppler (`pdftotext`) et LibreOffice pour les DOCX.
3. Pour valider une question, corriger au besoin `notion_principale`, `notions_secondaires`, `competence`, `difficulte` dans `metadata/questions.json` et passer `statut` à `validé` : le classement automatique (`python -B outils/e4_depouillement.py classer`) ne la modifiera plus.
4. `python -B outils/e4_stats.py --pdf` recalcule `metadata/statistiques.json`, `metadata/matrice.csv`, `docs/e4/STATISTIQUES.md` et le rapport PDF ; `--check` vérifie qu'ils sont à jour (CI).

## Mettre à jour le catalogue (nouvelle session)

1. Ajouter la page officielle du nouveau sujet dans `metadata/sources.json` (identifiant `SN|CIEL-IR|EC|ER-ANNÉE-MET|NC|REMP|ZERO`).
2. `python -B outils/e4_catalogue.py --build` (Internet) relit toutes les pages et recalcule les empreintes.
3. `python -B outils/e4_catalogue.py` affiche les pièces et les documents manquants ; `--check` contrôle le catalogue (CI).

# Ressources de l'espace E4

| Dossier | Contenu | Versionné |
|---|---|---|
| `metadata/` | `sources.json` (liste des pages officielles), `annales.json` (catalogue : pièces, empreintes, corrigés, pièces manquantes, licence) | Oui |
| `annales/` | Sujets officiels importés : `SNIR/`, `SNEC/`, `CIEL/` puis année puis identifiant (ex. `SNIR/2024/SN-IR-2024-MET/`) | Non (import local) |
| `corrections/` | Corrigés officiels, rangés à part pour préserver la recherche de l'élève | Non (import local) |
| `cours/`, `exercices/` | Briques pédagogiques et exercices paramétrés (phase 4) | Oui |
| `referentiel/` | Notions, compétences, graphe des prérequis (phases 2 et 4) | Oui |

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

## Mettre à jour le catalogue (nouvelle session)

1. Ajouter la page officielle du nouveau sujet dans `metadata/sources.json` (identifiant `SN|CIEL-IR|EC|ER-ANNÉE-MET|NC|REMP|ZERO`).
2. `python -B outils/e4_catalogue.py --build` (Internet) relit toutes les pages et recalcule les empreintes.
3. `python -B outils/e4_catalogue.py` affiche les pièces et les documents manquants ; `--check` contrôle le catalogue (CI).

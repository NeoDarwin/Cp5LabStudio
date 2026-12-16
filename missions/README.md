# Missions

Un fichier par mission, nommé `NN-id.json` (NN = ordre d'affichage). C'est la seule source des textes de mission ;
`python -B outils/missions.py` génère `Web/src/catalog.js`, `Edition/missions.json` et
`Unity/Assets/Resources/catalog.json` (avec les vignettes).

| Champ | Contenu |
|---|---|
| `id` | Identifiant court, identique au nom de la maquette `Web/models/<id>.js` |
| `ordre` | Position dans les menus |
| `name`, `topic` | Lieu de la mission et notion physique |
| `role`, `job` | Métier joué par l'étudiant et demande du client |
| `deliver` | Livrable attendu |
| `reference` | Thème du programme BTS CIEL et questions d'examen associées |
| `reperes` | Trois repères `{nom, detail}`, un par zone de la maquette 3D |
| `cours` | Résumé de cours `{titre, texte}` affiché à côté de la maquette |
| `exemple` | Exemple chiffré |

Pour une nouvelle mission : créer le fichier, sa maquette (Blender/studio.py → Web/models/<id>.js et .png, Unity/Assets/Resources/<id>.fbx), son banc dans Web/src/app.js et ses chapitres dans Edition/cours.txt.

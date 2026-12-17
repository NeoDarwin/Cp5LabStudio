# Cp5LabStudio · Projet Windows

La racine est `D:\Dev\Cp5LabStudio`. Ouvrez ce dossier dans votre éditeur. La commande PowerShell `code D:\Dev\Cp5LabStudio` l’ouvre dans VS Code si sa commande est installée.

## Démarrer

Démarrez Docker Desktop en mode **conteneurs Linux**. Choisissez le lanceur selon le travail prévu.

| Usage | Lanceur | Adresse | Arrêt |
|---|---|---|---|
| Version courante (fichier VERSION) | Lancer-CP5Lab.cmd | http://127.0.0.1:8086/ | Arreter-CP5Lab.cmd |
| Développement Web | Lancer-Dev.cmd | http://127.0.0.1:8087/ | docker stop cp5lab-dev |

Le lanceur de développement monte les sources Web et server.py en lecture seule dans Docker. Modifiez les fichiers sur Windows et actualisez le navigateur. Relancez le conteneur après ajout de fichiers ou modification du serveur. Le conteneur de développement utilise l’image de la version courante. Un rechargement efface la séance en cours. Les deux modes gardent les résultats dans l’onglet uniquement. La saisie dans PRONOTE reste manuelle.

Le port 8085 correspond à la version 3.0 avec stockage local. Cette installation ne touche ni à ce conteneur ni à ses données. Le script Publier-Neodarwin.cmd est réservé à la publication volontaire de l’archive TAR de la version courante. Il ne publie pas les changements du dossier de développement.

## Sources

| Dossier ou fichier | Contenu |
|---|---|
| Web | Version étudiante, dix-neuf missions, QCM, anneaux, exercices, carnet et support de cours |
| missions | Source unique des missions, un fichier JSON par mission |
| questions.py et regenerer.py | Séries A et B et génération du fichier Web/src/bank.js |
| Web/src/annales.js | Annales officielles E4 adaptées (BTS CIEL 2025-2026, BTS SN 2016-2024) : `window.Annales`, une entrée `add({...})` par sujet (système, parties, questions `num`/`txt`, lien éduscol) ; construites par `Subjects.build(code)` |
| Web/src/sujets.js | Générateur de sujets E4 : une partie par mission (`PARTS`), sites industriels (`SITES`), graine, barème ; testé par `tests/sujets.test.cjs` sur 3 000 sujets |
| Materiel | Croquis Arduino et ESP32 des mesures réelles (Web Serial), voir Materiel/README.md |
| server.py | Serveur statique sans API de collecte |
| Edition | Sources du cours, génération des équations, des figures et du PDF |
| Blender | Onze scènes .blend et générateur studio.py (Blender 4.2 ou plus, ou module Python bpy) |
| Web/models | Pour chaque mission : vignette .png, maquette glTF .glb (et .glb.js, même contenu en base64), modèle .js du rendu de secours |
| Web/vendor | three.js empaqueté (three-cp5.js, licence MIT) construit par `npm run build:3d` |
| Web/unity | Jumeau numérique Unity WebGL (vide tant qu’il n’est pas compilé ; available.js signale sa présence) |
| Unity | Projet Unity 6, dix-neuf maquettes FBX, scène et scripts |
| VERSION et outils/version.py | Numéro de version unique et propagation vers package.json, compose.yaml, le titre Web et le README |
| .github/workflows | CI (tests et image à chaque push) et Release (publication sur tag vX.Y.Z) |
| tests | Vérifications du serveur et de l’interface simulée, synchronisation des ressources Unity, contrôle FBX et glTF |

Les fichiers d’édition, Blender et Unity proviennent de la version 2.1. Les modèles et le catalogue sont identiques à ceux utilisés par la version Web 3.1. Les outils de création sont facultatifs pour les étudiants. Le lecteur Unity conserve ses propres synthèses et renvoie au laboratoire Web pour les activités complètes. Chaque nouvel onglet Web commence par le positionnement.

## Modifier les ressources

- Les missions sont décrites une seule fois dans `missions/NN-id.json` (textes, rôle, repères de la maquette, cours résumé, référence au programme). Après modification, exécutez `python -B outils/missions.py` : le script régénère Web/src/catalog.js, Edition/missions.json et le catalogue Unity. Ne modifiez pas ces trois fichiers à la main ; la CI le refuse.
- QCM de positionnement : quatre lignes par domaine dans questions.py, dans l’ordre de `names` (un domaine par mission, campus en dernier). Les pages du livret sont calculées depuis Edition/cours.txt. Ajouter une mission demande donc d’ajouter son domaine et ses quatre lignes ; `tests/session.test.cjs` vérifie que chaque mission a son domaine. Ne réordonnez pas les domaines existants : le code PRONOTE en dépend (`legacy` conserve la correspondance des anciens codes : ajoutez dans `_layouts` la liste des domaines de la version précédente à chaque nouveau domaine).
- Après modification de questions.py, exécutez `python -B regenerer.py` depuis la racine. Selon l’installation de Python, la commande peut être `py -3` au lieu de `python`.
- Pour éditer les cours, travaillez dans Edition/cours.txt. Les scripts build.py et printbook.py lisent et écrivent en UTF-8 ; ils restent conçus pour Linux ou WSL avec Python, Pandoc, Node.js, Inkscape, ReportLab, PyMuPDF, Matplotlib et DejaVu Sans. Exécutez `python3 Edition/build.py` puis `python3 Edition/printbook.py`. Vérifiez les liens de chapitre et numéros de page si vous modifiez la pagination.
- Ouvrez directement les fichiers .blend dans Blender. Le générateur studio.py recrée les dix-neuf scènes et écrase les retouches manuelles. `python Blender/studio.py -- parking` ne régénère qu’une scène. Utilisez-le seulement sur une copie de travail. Après régénération, `python -B outils/missions.py` resynchronise le catalogue et les vignettes Unity.
- La scène 3D du Web s’affiche avec three.js (WebGL) à partir de `Web/models/<id>.glb.js`. Si WebGL manque, le rasteriseur logiciel d’origine prend le relais avec `Web/models/<id>.js`. Tout est chargé par des balises script : la politique de sécurité interdit toujours fetch. Après une régénération Blender, studio.py réécrit le glTF ; `python outils/gltf.py [id]` le réexporte seul depuis les .blend. Pour mettre à jour three.js : `npm install --save-dev --save-exact three@X` puis `npm run build:3d`.
- Jumeau numérique : dans Unity, le menu CP5LabStudio / Compiler WebGL (jumeau numérique) construit le lecteur dans `Web/unity` avec le gabarit `Assets/WebGLTemplates/CP5` (sans script en ligne, sans compression). Le serveur autorise WebAssembly pour ce seul dossier. Une fois le build commité (les .wasm et .data passent par Git LFS) et VERSION incrémentée, l’image Docker le contient, et la page Scène 3D de chaque mission propose « Ouvrir le jumeau numérique Unity » (`unity/index.html#<id>`).
- Dans Unity Hub, ajoutez le sous-dossier Unity, ouvrez-le avec 6000.3.2f1, puis chargez Assets/CP5LabStudio.unity. Le menu CP5LabStudio / Compiler Windows et Compiler-Unity.ps1 permettent de préparer le lecteur. La compilation et le rendu Unity restent à vérifier sur le poste cible.

## Contrôler et construire

Depuis la racine, `python -B tests/check.py` teste le serveur. Avec Node.js 22 ou supérieur et npm, exécutez `npm install` puis `npm test`. La dépendance Canvas sert aux tests de rendu. `npx playwright install chromium` puis `npm run test:e2e` lance les tests dans un vrai navigateur (mise en page, CSP, WebGL). Pour tester une nouvelle image sans modifier l’étiquette de référence, utilisez `docker build -t cp5labstudio:dev .`. Docker télécharge l’image Python de base si nécessaire. Pour l’utilisation en classe, consultez README.md et CP5LabStudio_Guide_3.1.pdf.

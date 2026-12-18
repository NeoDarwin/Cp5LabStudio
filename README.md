# CP5LabStudio 5.6 · Séance temporaire

**PRONOTE est le seul emplacement prévu pour conserver les résultats.** L’application n’a pas d’accès à PRONOTE. Elle ne demande ni nom, ni identifiant, ni mot de passe. Le professeur lit le bilan à l’écran, vérifie les acquis et reporte les résultats retenus dans PRONOTE.

## Première utilisation

Sous Windows x64, récupérez le dossier du dépôt et, depuis la page Releases, l’archive `cp5labstudio-X.Y-amd64.tar` de la version voulue avec son fichier `.sha256`. Placez-les à la racine du dossier. Démarrez Docker Desktop en mode conteneurs Linux. Ouvrez Lancer-CP5Lab.cmd puis utilisez [le laboratoire](http://127.0.0.1:8086/). Les missions, les cours, les maquettes, les exercices et les TP fonctionnent sans service distant. Les liens Éduscol consultés volontairement nécessitent Internet.

Pour une installation manuelle, ouvrez PowerShell dans le dossier contenant le TAR.

```powershell
docker load -i cp5labstudio-4.12-amd64.tar
docker run -d --name cp5lab412 --pull=never --read-only --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:8086:8080 neodarwin/cp5labstudio:4.12
```

Remplacez 4.12 et 412 par la version voulue. Démarrez ensuite le serveur avec `docker start cp5lab412` puis ouvrez le navigateur. Pour arrêter, utilisez `docker stop cp5lab412`. Toutes les versions depuis la 3.2 utilisent le port 8086 : arrêtez l’ancienne version avant de lancer la nouvelle. Docker relance le serveur de cours. Une nouvelle page commence une séance vierge. Arrêter Docker ne ferme pas un onglet déjà ouvert.

La version 3.0 utilise habituellement le port 8085. Le nouveau conteneur utilise 8086 pour éviter toute confusion et ne monte aucun volume. Les résultats existants de la 3.0 et son volume cp5-parcours ne sont ni transférés ni supprimés. Si nécessaire, reportez les résultats utiles dans PRONOTE, puis appliquez la procédure d’effacement convenue avec l’établissement pour les anciens volumes et fichiers. Vérifiez aussi les anciens exports et sauvegardes. Évitez de distribuer les deux versions ensemble.

## Séance et réévaluation

Le bouton « Passer le diagnostic » permet d’accéder directement aux missions et aux sujets (démonstration, séance ciblée) ; le diagnostic reste disponible depuis la page Progression.

1. Au premier diagnostic, répondez aux 80 questions. Vingt domaines, un par mission plus les bases de calcul, ont chacun quatre questions. Une bonne réponse vaut un point. Une erreur ou une réponse inconnue vaut zéro.
2. Sur les tuiles, un anneau indique la proportion à acquérir au dernier QCM validé. Trois bonnes réponses sur quatre donnent 25 % restants. Les exercices et les étapes de TP sont distingués du questionnaire.
3. Dans Progression, révisez les chapitres recommandés. « Me réévaluer » alterne les deux séries. L’autoévaluation reste à confirmer par le professeur. Le score sur 20 vaut 20 × bonnes réponses / 80.
4. Cliquez sur « Présenter le bilan ». Le professeur peut saisir dans PRONOTE les vingt scores de départ puis les résultats ultérieurs. Gardez cet ordre précis.
   
   | Position | Domaine | Position | Domaine |
   |---|---|---|---|
   | 1 | Bases de calcul | 8 | Bus RS485 |
   | 2 | Circuit RC | 9 | LoRaWAN et antennes |
   | 3 | Filtrage numérique | 10 | Capteurs, CAN et incertitudes |
   | 4 | Liaison Wi-Fi | 11 | Énergie et PoE |
   | 5 | Réflectométrie | 12 | Fibre optique |
   | 6 | Bus EIB / KNX | 13 | Commande MLI et électronique |
   | 7 | Boucle inductive LC | 14 | Modulations numériques |
   |   |   | 15 | Antennes et propagation urbaine |
   |   |   | 16 | Actionneurs et hacheur |
   |   |   | 17 | Régulation PID et stabilité |
   |   |   | 18 | Échantillonnage et spectre |
   |   |   | 19 | Mesure de courant et puissances |
   |   |   | 20 | Synthèse et décision |

5. Lors d’une autre séance, ouvrez « J’ai déjà mes scores de départ dans PRONOTE ». Recopiez les vingt chiffres, par exemple 31131222222222222222. Les anciens codes à 7 et de 14 à 19 chiffres restent acceptés. Le nouveau QCM sera comparé à cette référence déclarée. Un ancien code à sept chiffres (versions antérieures à 4.2, ordre : bases, RC, filtrage, Wi-Fi, réflectométrie, EIB, synthèse) reste accepté : les sept domaines ajoutés apparaissent alors « non mesurés » et l’évolution est calculée sur les seuls domaines communs. Une note globale seule ne permet pas de reconstituer les scores.
6. Après report par l’enseignant, cliquez sur « Fin de séance » et fermez tous les onglets du laboratoire. Le rechargement et la fermeture font perdre les réponses, les notes et les réglages. Ne rechargez pas avant d’avoir présenté le bilan.

## Espace E4 (port 8087)

L’espace E4 est un second service de la même image, lancé par `Lancer-E4.cmd` (ou `docker compose up -d e4`) depuis le dossier du dépôt, puis ouvert sur [localhost:8087](http://localhost:8087/). Il fonctionne hors ligne, sans LLM. Depuis la 5.5, c’est l’adresse unique de l’étudiant : il sert aussi le laboratoire sous [localhost:8087/labo/](http://localhost:8087/labo/) (missions, cours, sujets blancs), et l’accueil guide la révision en 7 étapes. Fiche à distribuer aux étudiants : [docs/e4/CONSIGNES-ETUDIANTS.md](docs/e4/CONSIGNES-ETUDIANTS.md). Sans le dossier du dépôt, une seule commande suffit : `docker run -d --name e4 -p 127.0.0.1:8087:8080 neodarwin/cp5labstudio:X.Y-e4` (variante de l’image qui démarre directement la plateforme). La progression n’est gardée dans le navigateur que si l’élève coche « Garder ma progression sur cet ordinateur ». Il comprend :

- un tableau de bord des notions de physique dans les annales, avec un choix de corpus (BTS SN, BTS CIEL, option IR, option électronique, ensemble), les dénominateurs, l’état de la double lecture et une comparaison SN/CIEL ;
- une matrice sujets × notions en carte de chaleur, dont chaque case ouvre les questions correspondantes ;
- les 680 questions, avec des filtres (sujet, notion, option, double lecture, type, statut) et une fiche par question (notions, prérequis, formules, page du sujet). La réponse transcrite du corrigé est masquée jusqu’à la demande et toujours marquée « à vérifier » ;
- la liste des annales et un lecteur PDF intégré qui ouvre le sujet à la page de la question ;
- les 26 notions et leur graphe de prérequis. Chaque fiche donne la méthode, les erreurs classiques et les questions d’annales de la notion, avec des exercices paramétrés sur trois niveaux (58 modèles en contexte professionnel, des valeurs nouvelles à chaque tirage). La réponse est vérifiée sans IA : valeur, unité et préfixes, tolérance, erreurs classiques reconnues. Une aide en 7 étapes va de l’identification des données à la solution rédigée ;
- un positionnement (rapide : 13 notions les plus fréquentes en option A ; complet : 26 notions), un parcours personnalisé avec un anneau de maîtrise par notion, ordonné selon la fréquence dans les annales et les prérequis, et un bilan à imprimer en PDF pour PRONOTE. Les résultats restent dans l’onglet (aucun stockage navigateur, aucun envoi) ; un fichier de reprise `.json`, muni d’une empreinte SHA-256, permet de continuer une autre fois.

Un **assistant IA locale**, facultatif, s’ajoute avec `Lancer-E4-IA.cmd` (profil Compose `local` : Ollama sur la carte graphique NVIDIA du poste et une passerelle sans accès Internet). Il répond en s’appuyant sur les annales et les fiches, qu’il cite (sujet, session, page, question), donne un indice ou une explication sous chaque exercice et dans l’onglet « Assistant ». Aucun modèle n’est imposé : `outils/e4_banc_llm.py` mesure sur le poste la mémoire graphique, le débit et la qualité des candidats, et l’enseignant reporte son choix dans `.env`. Sans lui, tout fonctionne à l’identique. Mode d’emploi : [docs/e4/ASSISTANT-IA.md](docs/e4/ASSISTANT-IA.md).

Une **IA en ligne Mistral** (point d’accès UE), elle aussi facultative et désactivée par défaut, s’ajoute avec `Lancer-E4-Cloud.cmd` : autorisation de l’enseignant (`compose.cloud.yaml` et clé API en secret Docker), puis choix de l’élève question par question. Elle n’est jamais utilisée à la place de l’IA locale sans ce choix ; plafonds en jetons, compteurs anonymes et coût estimé sont visibles sur la page « Consommation ». Mode d’emploi : [docs/e4/IA-EN-LIGNE.md](docs/e4/IA-EN-LIGNE.md) ; note de protection des données : [docs/e4/NOTE-RGPD-IA-EN-LIGNE.md](docs/e4/NOTE-RGPD-IA-EN-LIGNE.md).

Les PDF officiels viennent du volume `cp5-ressources` (`Importer-Annales.cmd telecharger --corriges`), monté en lecture seule. Le classement est relu dans `resources/` du dossier : après `python -B outils/e4_depouillement.py arbitrer fichier.csv`, il suffit de recharger la page.

## Sujets d’entraînement E4

Le menu « Sujets E4 » génère un sujet d’entraînement au format de l’épreuve : option IR (1 h 30, 3 parties) ou ER (2 h, 4 parties). Un site industriel fictif sert de fil conducteur, avec des documents techniques et un barème sur 20. Le code du sujet, par exemple `IR-7F3A`, redonne exactement le même sujet : distribuez le code ou imprimez le sujet, puis retrouvez le corrigé détaillé avec ce code. L’élève peut saisir ses réponses et obtenir une note indicative ; les justifications restent à évaluer. Les sujets générés ne reproduisent aucun sujet officiel.

La même page propose les annales officielles adaptées : les sujets E4 de physique du BTS CIEL (2025, 2026) et du BTS Systèmes numériques (2016 à 2024), avec leur contexte industriel, un corrigé détaillé et un lien vers l’original sur éduscol STI (licence CC BY-NC-SA 3.0 FR). Ouvrez une annale par son code, par exemple `CIEL25-IR` ou `SN24-EC`. Les données lues sur des figures sont reprises dans l’énoncé ; les questions de tracé ou de rédaction libre ne sont pas reprises.

## Mesures réelles avec une carte ESP32 ou Arduino

Les TP Circuit RC, Chambre froide et Baie ventilée ont un panneau « Mesures réelles ». Dans Chrome ou Edge sur ordinateur, à l’adresse http://localhost:8086, « Connecter la carte » ouvre la liaison série (Web Serial) avec la carte branchée en USB. Les croquis et le câblage sont dans [Materiel/](Materiel/README.md). « Simuler une carte » permet de travailler sans matériel.

## Limites de conservation et de confidentialité

Toute l’évaluation est calculée en mémoire dans l’onglet. Le serveur fournit les ressources du cours en lecture seule. Il ne propose aucune API d’enregistrement, refuse les écritures et n’écrit pas de journal d’accès applicatif. Aucune base de données, aucun volume, aucun cookie applicatif ni stockage Web des résultats. Les scores ne sont pas inclus dans les liens. Les solutions sont accessibles dans le code livré aux étudiants. Ce dispositif n’authentifie pas les résultats.

Pour conserver les données exclusivement dans PRONOTE, montrez le bilan à l’écran. N’utilisez ni impression, ni sauvegarde PDF, ni capture d’écran. L’impression reste facultative si l’établissement permet une copie. Les paramètres du système, du navigateur, de ses extensions et du service d’impression sont indépendants de CP5LabStudio. Ce mode ne garantit ni un effacement forensique du poste ni, à lui seul, la conformité RGPD.

## Publication par l’enseignant

Le fichier Publier-Neodarwin.cmd est réservé au responsable du dépôt. Le nom local neodarwin/cp5labstudio:X.Y ne prouve pas une publication. Vérifiez la destination et la visibilité souhaitées. Le script lit le fichier VERSION, vérifie le SHA-256 du TAR avec son fichier `.sha256`, charge l’image, lui applique le nom sélectionné et exécute docker push. En cas de refus, il propose de vous connecter au registre avec Docker sur votre poste. Ne communiquez aucun secret par messagerie. Aucun accès à PRONOTE n’est nécessaire.

- Docker Hub utilise `neodarwin/cp5labstudio:X.Y`.
- Le registre local utilise `localhost:5000/neodarwin/cp5labstudio:X.Y`. Depuis un autre poste, utilisez le nom réseau du serveur du registre à la place de localhost.
- GitHub Container Registry utilise `ghcr.io/neodarwin/cp5labstudio:X.Y`.

Seule l’étiquette X.Y de la version courante est visée. Le script ne modifie pas latest. La réussite est indiquée par le digest renvoyé par docker push. Après publication, la classe peut utiliser docker pull sur le nom exact, puis docker run avec la même référence. Aucun volume de données ne doit être monté.

## Versions et images Docker

Le fichier `VERSION` (X.Y.Z) est la seule source du numéro de version. Tout en découle :

| Élément | Règle | Exemple pour 3.2.0 |
|---|---|---|
| Tag Git et Release GitHub | vX.Y.Z | v3.2.0 |
| Image Docker | neodarwin/cp5labstudio:X.Y (et :X.Y.Z) | neodarwin/cp5labstudio:3.2 |
| Image GHCR | ghcr.io/neodarwin/cp5labstudio:X.Y | ghcr.io/neodarwin/cp5labstudio:3.2 |
| Archive hors ligne | cp5labstudio-X.Y-amd64.tar + .sha256 | cp5labstudio-3.2-amd64.tar |
| Conteneur créé par les lanceurs | cp5labXY | cp5lab32 |
| Réponse de /health | CP5-X.Y | CP5-3.2 |

**Chaque push sur main publie une image Docker.** Avant de pousser, incrémentez la version : `python -B outils/version.py X.Y.Z` (Z pour une correction, Y pour une étape de la feuille de route), complétez CHANGELOG.md, commitez et poussez. Le workflow Release crée le tag vX.Y.Z, refuse un push qui réutilise une version déjà publiée, lance les tests, construit l’image, la publie sur GHCR puis sur Docker Hub, et joint l’archive TAR à la Release. Docker Hub exige les secrets `DOCKERHUB_USERNAME` et `DOCKERHUB_TOKEN`, rangés dans l’environnement GitHub `Cp4labstudio` (Settings > Environments) : sans eux, la Release et GHCR sont publiées mais le run finit en échec. Le workflow « Docker Hub · rattrapage » (onglet Actions, « Run workflow ») publie sur Docker Hub une version donnée, ou toutes les versions depuis 3.2.0 si le champ reste vide. Une version passée peut être republiée depuis l’onglet Actions, workflow Release, bouton « Run workflow » avec son numéro (par exemple 3.2.0). Un tag vX.Y.Z poussé à la main déclenche aussi la publication. Les étapes prévues sont décrites dans ROADMAP.md.

## Vérification et maintenance

Verifier-Docker.cmd contrôle l’absence de volume, la lecture seule et le rejet des requêtes d’écriture sur un conteneur temporaire. Le test et les lanceurs Windows doivent être exécutés sur un poste pilote Docker Desktop. Les tests de la version fournie ont été réalisés sur les composants extraits, dont le serveur, et sur un document simulé pour l’interface.

Le Dockerfile permet de reconstruire l’image avec `docker build --pull --build-arg VERSION=3.2.0 -t neodarwin/cp5labstudio:3.2 .`. Le compose.yaml est une autre méthode de lancement une fois l’image chargée. Les questions de l’image sont dans Web/src/bank.js. Pour adapter les séries, éditez questions.py puis exécutez `python -B regenerer.py` (Windows) ou `python3 -B regenerer.py` (Linux) et reconstruisez. Le lanceur de publication utilise exclusivement le TAR fourni avec son empreinte. Pour une image modifiée, changez de version (voir ci-dessous) et publiez votre propre construction.

Commandes de contrôle disponibles avec Python 3.12+ et Node 22+. Le dernier test nécessite aussi @napi-rs/canvas (`npm install`). Sous Windows, remplacez `python3` par `python`, ou par `py -3` si le lanceur Python est installé.

```text
python3 -B outils/version.py --check
python3 -B tests/check.py
node tests/session.test.cjs
node tests/physics.test.cjs
node tests/lessons.test.cjs
node tests/render.test.cjs
```

L’image autonome contient Python 3.13 et des bibliothèques Debian avec leurs notices dans /usr/share/doc et /usr/share/common-licenses. Les polices incluent les notices dans Web/fonts.

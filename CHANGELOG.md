# Journal des versions

Chaque version X.Y.Z correspond au tag Git vX.Y.Z et à l'image Docker `neodarwin/cp5labstudio:X.Y`.

## 3.4.1 — Image Docker à chaque push

- Le workflow Release s'exécute à chaque push sur `main` et publie l'image `X.Y.Z` (et `X.Y`) avec sa Release.
- Un push qui réutilise une version déjà publiée échoue : il faut incrémenter `VERSION` avant chaque push.

## 3.4.0 — Étape 2 · Source unique des missions

- Nouveau dossier `missions/` : un fichier JSON par mission (textes, rôle, repères 3D, résumé de cours, référence au programme CIEL).
- `outils/missions.py` génère `Web/src/catalog.js`, `Edition/missions.json` et le catalogue Unity avec ses vignettes ; `--check` vérifie la synchronisation dans la CI et avant chaque Release.
- Les références au programme affichées sur les bancs viennent de cette source unique (retirées de `app.js`).
- `tests/sync_unity.cjs` est remplacé par le générateur. Contenus affichés identiques à la 3.3 ; fichiers Édition et Unity régénérés à l'octet près.

## 3.3.0 — Étape 1 · Recalage sur le BTS CIEL

- Chaque banc indique son thème du programme CIEL (traiter ou transporter l'information) et les questions correspondantes des sujets E4 2025 option IR ; le sujet BTS SN 2021 reste cité comme entraînement complémentaire.
- Cours : lien direct vers le sujet BTS CIEL 2025 IR pour Wi-Fi, réflectométrie et EIB/KNX.
- Mission Wi-Fi : gain d'antenne émettrice GE, calcul et affichage de la PIRE, forme FSL = 32,45 + 20 log f(MHz) + 20 log d(km), deux questions supplémentaires (PIRE LoRaWAN, FSL à 868 MHz).
- Moteur physique : `fsl()` et `link()` avec PIRE ; 5 contrôles physiques et 4 contrôles de rendu ajoutés.
- Fenêtre « À propos » : place de la physique dans l'épreuve E4 et liens vers les sujets CIEL 2025 IR et ER.

## 3.2.0 — Étape 0 · Versionnement unique et publication automatisée

- Fichier `VERSION` comme source unique ; `outils/version.py` propage et contrôle le numéro.
- Le serveur lit `VERSION` : `/health` répond `CP5-X.Y`, le message de démarrage affiche X.Y.Z.
- Lanceurs Windows (`Lancer`, `Arreter`, `Verifier`, `Publier`, `Lancer-Dev`) dérivés de `VERSION` : image `neodarwin/cp5labstudio:X.Y`, conteneur `cp5labXY`, archive `cp5labstudio-X.Y-amd64.tar`.
- L'empreinte de l'archive est livrée dans `cp5labstudio-X.Y-amd64.tar.sha256` (remplace `SHA256.txt`, propre à la 3.1).
- Dockerfile : argument `VERSION` et étiquettes OCI.
- GitHub Actions : `CI` (tests, cohérence de version, image en lecture seule) et `Release` (tag vX.Y.Z → GHCR, Docker Hub facultatif, Release avec archive TAR).
- Contenus pédagogiques inchangés par rapport à la 3.1.

## 3.1.0 — Version de référence livrée

- Six missions (RC, filtrage numérique, Wi-Fi, réflectométrie, EIB/KNX, campus), cours de 39 chapitres, positionnement 28 questions en séries A et B.
- Serveur statique en lecture seule, aucune conservation des résultats (report manuel dans PRONOTE).

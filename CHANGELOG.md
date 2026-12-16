# Journal des versions

Chaque version X.Y.Z correspond au tag Git vX.Y.Z et à l'image Docker `neodarwin/cp5labstudio:X.Y`.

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

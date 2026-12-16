# Feuille de route

Chaque étape est livrée par une version mineure (X.Y.0) ; chaque correction intermédiaire par une version de correctif (X.Y.Z). Tout push sur `main` publie l'image Docker correspondante : la version doit donc changer à chaque push.
Le détail pédagogique et la comparaison au référentiel BTS CIEL figurent dans le rapport « Cp5LabStudio : expertise et plan d'évolution ».

| Étape | Version | Contenu | État |
|---|---|---|---|
| 0 | 3.2.0 | Versionnement unique, CI, publication GHCR et Release TAR | Livrée |
| 1 | 3.3.0 | Recalage BTS CIEL : références E4 2025, étiquetage des thèmes du programme, Wi-Fi avec PIRE, FSL en MHz/km et obstacle | Livrée |
| 2 | 3.4.0 | Source unique des missions : un fichier par mission qui génère Web, Édition et Unity | Livrée |
| 3 | 3.5.0 | Mission « Parking connecté » : boucle inductive, oscillateur LC | Livrée |
| 4 | 3.6.0 | Mission « Supervision industrielle » : RS485, trame, mesure différentielle, terminaison | Livrée |
| 5 | 3.7.0 | Mission « Capteurs connectés » (LoRaWAN et antennes) : PIRE, bilan de liaison, modulation chirp, SF, temps d’émission, antenne λ/4 (diagramme de rayonnement reporté) | Livrée |
| 6 | 3.8.0 | Mission « Chambre froide » (capteurs et CAN) : PT100, boucle 4–20 mA, CAN, Shannon, incertitudes A et B | Livrée |
| 7 | 3.9.0 | Mission « Salle serveurs » (énergie) : puissance et énergie, PUE et COP, budget PoE et pertes Joule, autonomie d’un capteur sur pile | Livrée |
| 8 | 4.0.0 | 3D glTF et three.js embarqué, jumeau numérique Unity WebGL (build à lancer dans Unity) | Livrée |
| 9 | 4.1.0 | Fibre optique, boucle fermée (MLI, ventilation), fonctions ER (AOP, alimentation) | Livrée |
| 10 | 4.2.0 | Mesures réelles par Web Serial (ESP32 ou Arduino) et QCM de positionnement étendu aux 14 domaines | Livrée |

## Procédure de livraison d'une étape

1. `python -B outils/version.py X.Y.0`
2. Compléter `CHANGELOG.md` et passer l'étape à « Livrée » ici.
3. `python -B outils/version.py --check`, `python -B tests/check.py`, `npm test`.
4. Commit et push sur `main` : le workflow Release crée le tag vX.Y.0, publie l’image `X.Y` et la Release avec l’archive TAR.

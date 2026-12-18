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
| 11 | 4.3.0 | Fiabilisation : tests en navigateur réel (Playwright) et compilation des croquis Arduino/ESP32 dans la CI, diagramme de rayonnement d’antenne | Livrée |
| 12 | 4.4.0 | Générateur de sujets d’entraînement E4, option IR ou ER, avec corrigé et barème (voir ci-dessous) | Livrée |
| 13 | 4.5.0 | Mission « Télérelève radio » : modulations ASK, FSK, PSK, QAM, constellation, débit, bande occupée, S/B, Shannon, OFDM Wi-Fi 6 | Livrée |
| 14 | 4.6.0 | Mission « Passerelle urbaine » : gain et angle d’ouverture à −3 dB, modèle de propagation urbain, ROS et adaptation 50 Ω, câble, bilan complet | Livrée |
| 15 | 4.7.0 | Mission « Convoyeur de tri » : moteur à courant continu, réducteur, hacheur et ondulation, pont en H, moteur pas à pas, servomoteur | Livrée |
| 16 | 4.8.0 | Mission « Four de refusion » : actions P, I, D, réponse indicielle, Ziegler-Nichols, FTBO, Bode, marges de gain et de phase | Livrée |
| 17 | 4.9.0 | Mission « Pompe sous surveillance » : Shannon, repliement, FFT et résolution, fenêtre de Hann, Butterworth du 2e ordre (Sallen-Key), RIF à moyenne glissante | Livrée |
| 18 | 4.10.0 | Mission « Départs électriques » : puissances P, Q, S et facteur de puissance, capteur de courant à effet Hall, AOP (suiveur, non inverseur, soustracteur), CAN à approximations successives | Livrée |
| 19 | 4.11.0 | Annales officielles BTS CIEL et BTS SN adaptées (25 sujets, 357 questions), nouvelles parties du générateur | Livrée |
| E4-0 | 4.12.0 | Espace E4 · Phase 0 : audit, sauvegarde, plan d’intégration (`docs/e4/`) | Livrée |
| E4-1 | 4.13.0 | Espace E4 · Phase 1 : bibliothèque documentaire, catalogue des 26 annales E4 (`resources/metadata/annales.json`), import local vérifié, inventaire `docs/e4/INVENTAIRE-ANNALES.md` | Livrée |
| E4-2 | 4.14.0 | Espace E4 · Phase 2 : dépouillement des 680 questions de physique, taxonomie de 26 notions avec graphe des prérequis, classement proposé, statistiques SN/CIEL, matrice et rapport PDF (`docs/e4/STATISTIQUES.md`). 4.15.0 : double lecture avec le dépouillement GPT de l'enseignant, arbitrage des désaccords | Livrée |
| E4-3 | 5.0.0 | Espace E4 · Phase 3 : service `e4` (port 8087, hors ligne), tableau de bord, matrice thermique, questions, lecteur PDF. Profils Compose `local` et `cloud` ajoutés avec les phases 6 et 7 | Livrée |
| E4-4 | 5.1.0 | Espace E4 · Phase 4 : fiches des 26 notions, graphe des prérequis, 58 exercices paramétrés sur 3 niveaux, validation déterministe (unités, tolérances, erreurs classiques, équivalence d’expressions recoupée par SymPy), aide en 7 étapes | Livrée |
| E4-5 | 5.2.0 | Espace E4 · Phase 5 : positionnement (rapide ou complet), parcours personnalisé avec anneaux de maîtrise et ordre des prérequis, bilan imprimable en PDF pour PRONOTE, fichier de reprise avec empreinte | Livrée |
| E4-6 | 5.3.0 | Espace E4 · Phase 6 : assistant IA locale facultatif (Ollama, profil Compose `local`), recherche dans les annales avec citations, protection contre l’injection de consignes, banc d’essai des modèles sur le poste | Livrée |
| E4-7 | 5.4.0 | Espace E4 · Phase 7 : IA en ligne Mistral (point d’accès UE) facultative, autorisation de l’enseignant et choix de l’élève par question, clé en secret Docker, plafonds, compteurs anonymes, coûts estimés, repli sur le local, note RGPD | Livrée |
| E4-8a | 5.5.0 | Plateforme à une seule adresse : laboratoire sous /labo/, accueil en étapes, cours du laboratoire relié aux notions et indexé pour l'assistant, sujet blanc ciblé, progression gardée sur option | Livrée |
| E4-8b | 5.6.0 | Briques de cours des 13 notions IR (formules KaTeX hors ligne, démonstration, exemple résolu, QCM, fiche, remédiation) | À faire |
| E4-8c | 5.7.0 | Résolution guidée des sujets (échelle d'aide), examen blanc chronométré, assistant contextuel | À faire |
| E4-8d | 5.8.0 | Briques des 13 autres notions (dont N25, N26), bilan enrichi | À faire |
| E4-8e | 5.9.0 | Supervision enseignant sans base nominative (import local des bilans), sujets blancs contextualisés, validation des contenus, mode examen | À faire |
| E4-9 | 6.0.0 | Espace E4 · Phase 9 : recette, manuels, documentation, maintenance | À faire |

Outils enseignant (ancienne étape 19) : repris par la phase 8 de l’espace E4. Le plan détaillé est dans [docs/e4/AUDIT-ET-PLAN.md](docs/e4/AUDIT-ET-PLAN.md).

Les étapes 13 à 18 comblent les écarts au référentiel relevés dans l’analyse de couverture du programme (décembre 2026).

## Étape 12 · Générateur de sujets E4 (livré en 4.4.0 : `Web/src/sujets.js`, page « Sujets E4 »)

**But.** Produire à la demande un sujet d’entraînement de physique au format de l’épreuve E4 : option IR en 1 h 30 ou option ER en 2 h. Chaque sujet est accompagné de son corrigé et de son barème sur 20.

**Principe.** Un sujet est un assemblage reproductible d’items paramétrés.
- **Items.** Chaque mission fournit des items : énoncé à trous, plage de valeurs pour chaque donnée, calcul de la réponse par `physics.js` (le moteur des bancs), tolérance, compétence CIEL visée et points. Exemple : « La boucle de 4,3 m × 1,5 m compte N spires… » avec N tiré entre 2 et 4.
- **Contexte.** Un sujet raconte un seul site industriel (parking d’usine, plateforme logistique, salle serveurs…). Ses parties indépendantes reprennent les missions qui s’y rattachent. Chaque partie s’ouvre sur une mise en situation, s’appuie sur des documents techniques (DT) et demande certaines réponses sur des documents réponses (DR) : chronogramme, trame à décoder, tableau de bilan.
- **Options.**
  - IR : liaisons et réseaux (RS485, Wi-Fi, LoRaWAN, réflectométrie, fibre, EIB, boucle LC).
  - ER : électronique et commande (RC, filtrage, capteurs et CAN, MLI, AOP, alimentation, énergie).
  - Le générateur respecte la durée par un budget de temps estimé par item.
- **Graine.** Chaque sujet porte un code, par exemple `IR-7F3A`. Le même code régénère exactement le même sujet : l’enseignant le distribue, puis retrouve le corrigé sans rien stocker. Les élèves peuvent aussi tirer des sujets d’entraînement libres.
- **Sorties.**
  - Une vue « Sujet » imprimable (format A4, en-tête BTS, numérotation Q1…Qn, DT et DR en annexe).
  - Une vue « Corrigé et barème » réservée à l’enseignant, avec le détail des calculs.
  - Un PDF produit par le navigateur, sans réseau et sans stockage, comme le reste de l’application.
- **Contrôles.** Pour chaque item, les tests tirent des centaines de graines et vérifient trois points : des valeurs réalistes (pas de saturation absurde), une réponse unique, des distracteurs QCM distincts. Ils vérifient aussi que le barème totalise 20 et que le temps estimé respecte la durée.

**Découpage prévu.**
1. Format des items et moteur de tirage avec graine.
2. Items IR, au moins 3 par mission IR.
3. Items ER, au moins 3 par mission ER.
4. Vues sujet et corrigé imprimables.
5. Tests.

## Annales officielles (livré en 4.11.0 : `Web/src/annales.js`)

À la demande de l’enseignant, la page « Sujets E4 » intègre les 25 sujets officiels de physique E4 du BTS CIEL (2025, 2026) et du BTS SN (2016 à 2024, dont Nouvelle-Calédonie), adaptés en questions calculables avec corrigé, et six nouvelles parties du générateur tirées de leurs thèmes récurrents. Pour ajouter une session : télécharger sujet et corrigé sur sti.eduscol.education.fr, ajouter une entrée `add({...})` dans annales.js (les tests vérifient barème, réponses et source).

## Procédure de livraison d'une étape

1. `python -B outils/version.py X.Y.0`
2. Compléter `CHANGELOG.md` et passer l'étape à « Livrée » ici.
3. `python -B outils/version.py --check`, `python -B tests/check.py`, `npm test`.
4. Commit et push sur `main` : le workflow Release crée le tag vX.Y.0, publie l’image `X.Y` et la Release avec l’archive TAR.

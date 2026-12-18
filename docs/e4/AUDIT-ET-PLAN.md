# Espace de préparation E4 · Audit de la v4.11.0 et plan d'intégration

Phase 0, 17/12/2026. Version de référence : v4.11.0 (commit 07ff073, CI verte).

## 1. Décisions validées par l'enseignant (17/12/2026)

- Le service actuel `cp5` (port 8086, serveur statique sans API, `connect-src 'none'`) n'est pas modifié. L'espace E4 est un service séparé `e4` (port 8087) dans le même Compose.
- Les résultats de l'élève restent dans l'onglet. Ils sont exportés en PDF (et en fichier réimportable) par l'élève, qui le transmet lui-même via PRONOTE. Aucun stockage nominatif côté serveur.
- Option A (IR) prioritaire ; les sujets SN EC et CIEL ER servent de comparaison.
- Les PDF officiels ne sont intégrés localement qu'après vérification de leurs conditions de réutilisation ; sinon, lien éduscol et import par l'utilisateur avec contrôle d'empreinte.
- Le mode enseignant est protégé par un code administrateur propre au poste.

## 2. Audit

| Composant | État |
|---|---|
| Interface Web | JavaScript natif, 19 scripts (≈ 770 Ko), Canvas, three.js embarqué |
| Serveur | `server.py`, bibliothèque standard, GET/HEAD seulement, 405 sur écriture, 403 hors localhost, CSP stricte |
| Missions | `missions/*.json` (19) → `catalog.js`, Édition, Unity |
| Cours | `lessons.js`, formules en Unicode (pas de KaTeX) |
| Positionnement | `bank.js`, 20 domaines × 4 questions, code PRONOTE à 20 chiffres |
| Générateur de sujets | `sujets.js`, sujets IR/ER reproductibles par code |
| Annales | `annales.js`, 25 annales **adaptées**, 357 questions, étiquette `mission` par partie, une URL par sujet |
| Docker | python:3.13-slim (mirror.gcr.io), utilisateur 10001, lecture seule, `cap_drop: ALL`, aucun volume |
| CI | version, missions, serveur, tests Node, Playwright, croquis, image ; Release GHCR + Docker Hub |

Écarts à la demande E4 : pas de PDF locaux ni de pages référencées, pas de classification des notions ni de statistiques, pas de tableau de bord, pas de graphe de prérequis, validation uniquement numérique, pas de LLM, bilan seulement à l'écran, pas de mode enseignant ni de mode examen.

Incohérences corrigées en 4.12.0 : ROADMAP (étape 18 en double, étape 19 mal numérotée), README (« sept missions », score « sur 56 », commandes en 3.2).

## 3. Tests de référence (non-régression), 17/12/2026

| Test | Résultat |
|---|---|
| `outils/version.py --check` | Réussi |
| `outils/missions.py --check` (19 missions) | Réussi |
| `tests/check.py` (absence d'API, écritures refusées) | Réussi |
| `physics.test` (273 contrôles) | Réussi |
| `lessons.test` | Réussi |
| `session.test` | Réussi |
| `sujets.test` (318 487 contrôles) | Réussi |
| `render.test` (255) | Réussi |
| `e2e.test` Playwright (100) | Réussi |
| `gltf.test` | Non exécuté dans le conteneur de travail (mémoire insuffisante) ; réussi en CI sur 07ff073 |

Sauvegarde : bundle Git de main et des tags v3.2.0 à v4.11.0 (`cp5labstudio-v4.11.0.bundle`, SHA-256 `f25ef1653e833e8256184b374de56978a826415c2bee1f9b14ba8cbc1181f246`), conservé hors dépôt. Restauration : `git clone cp5labstudio-v4.11.0.bundle`. Les binaires LFS restent sur GitHub.

## 4. Architecture cible

| Module | Rôle | Emplacement |
|---|---|---|
| Référentiel | Notions, compétences CIEL, graphe des prérequis | `resources/referentiel/` |
| Bibliothèque | Catalogue des annales, PDF importés | `resources/annales/`, `resources/metadata/` |
| Moteur pédagogique | Parcours, remédiation, aide en 7 étapes (déterministe) | service `e4` |
| Validation | Tolérances, unités, arrondis, équivalence SymPy | service `e4` |
| RAG | Découpage, index, citations sujet/année/page/question | service `e4`, index en volume |
| Fournisseurs LLM | Aucun, Ollama, OpenAI, Anthropic, compatible OpenAI | service `llm` |
| Interface | Campus, Cours, Annales E4, Analyse statistique, Positionnement, Mon parcours, Entraînement, Examen blanc, Mon bilan | service `e4` (KaTeX, pdf.js embarqués) |
| Export | Bilan PDF, sujets blancs et corrigés | service `e4` |

Profils Compose : sans option = **offline** (`cp5` + `e4`, aucun LLM, aucune sortie Internet) ; `--profile local` ajoute `ollama` et `llm` ; `--profile cloud` ajoute `llm` en mode cloud, seul détenteur des clés (secrets Docker) et seul à sortir sur Internet, après activation explicite par l'administrateur. Volumes : `cp5-ressources`, `cp5-index`, `cp5-config`, `ollama-modeles`. Les modèles ne sont jamais dans l'image.

## 5. Phases

| Phase | Version | Livrable |
|---|---|---|
| 0 | 4.12.0 | Audit, sauvegarde, plan (ce document) |
| 1 | 4.13.0 | `resources/`, catalogue des annales, outil d'import avec SHA-256, pièces manquantes (livrée : [INVENTAIRE-ANNALES.md](INVENTAIRE-ANNALES.md)) |
| 2 | 4.14.0 | Dépouillement question par question, matrice sujets × notions, statistiques SNIR/CIEL, rapport PDF (livrée : [STATISTIQUES.md](STATISTIQUES.md), [rapport PDF](Rapport-statistique-physique-E4.pdf)) |
| 3 | 5.0.0 | Service `e4`, tableau de bord, matrice thermique, lecteur PDF (livrée : `e4/`, `Lancer-E4.cmd` ; profils `local` et `cloud` reportés aux phases 6 et 7, qui les utilisent) |
| 4 | 5.1.0 | Briques par notion, graphe des prérequis, aide en 7 étapes, validation (livrée : `e4/web/moteur.js`, `resources/exercices/modeles.json` ; SymPy sert d’oracle de test en CI, le moteur embarqué n’en dépend pas) |
| 5 | 5.2.0 | Positionnement, parcours, anneaux, bilan PDF (livrée : vues `#positionnement`, `#parcours`, `#bilan` ; PDF par l’impression du navigateur, fichier de reprise `.json`) |
| 6 | 5.3.0 | Ollama + RAG, banc de modèles mesuré sur le poste (32 Go, RTX 4070 Laptop 8 Go) (livrée : `llm/passerelle.py`, profil Compose `local`, `outils/e4_banc_llm.py`, [ASSISTANT-IA.md](ASSISTANT-IA.md) ; mesures du banc à faire sur le poste) |
| 7 | 5.4.0 | LLM cloud, plafonds, compteurs, coûts, repli (livrée : Mistral par le point d’accès UE, `compose.cloud.yaml`, [IA-EN-LIGNE.md](IA-EN-LIGNE.md), [note RGPD](NOTE-RGPD-IA-EN-LIGNE.md)) |
| 8 | 5.5.0 | Mode enseignant, sujets blancs, mode examen, exports PDF |
| 9 | 5.6.0 | Recette, manuels, documentation technique, maintenance |

Règle des statistiques : toute statistique affiche son dénominateur et le taux de couverture du corpus ; le classement proposé reste « à valider » tant que l'enseignant ne l'a pas validé ; la fréquence à l'examen est distinguée de l'importance dans le référentiel.

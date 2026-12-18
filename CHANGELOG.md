# Journal des versions

Chaque version X.Y.Z correspond au tag Git vX.Y.Z et à l'image Docker `neodarwin/cp5labstudio:X.Y`.

## 5.6.3 — Image « plateforme E4 » lançable en une commande

- Nouvelle variante de l'image, tag `X.Y-e4` (et `X.Y.Z-e4`) sur Docker Hub et GHCR : même contenu, elle démarre directement l'espace E4 (laboratoire compris sous /labo/). Les étudiants la lancent sans dossier ni option : `docker run -d --name e4 -p 127.0.0.1:8087:8080 neodarwin/cp5labstudio:5.6-e4`. L'image par défaut (`X.Y`, le laboratoire) est inchangée (dernière étape du Dockerfile).
- CI : la variante est construite et démarrée sans option ni volume (santé, /labo/, briques). Release : contrôle de santé puis publication des tags `-e4`.
- Fiche des étudiants mise à jour avec cette commande courte.

## 5.6.2 — Consignes aux étudiants sans PRONOTE

- `docs/e4/CONSIGNES-ETUDIANTS.md` : le bilan (PDF et fichier de reprise) est remis au professeur selon ses consignes, sans référence à PRONOTE.

## 5.6.1 — Consignes aux étudiants

- `docs/e4/CONSIGNES-ETUDIANTS.md` : fiche imprimable pour les étudiants (lancement avec une seule commande `docker run`, adresse localhost:8087, parcours en 7 étapes, cours et QCM, sujet blanc ciblé, progression gardée ou fichier de reprise, remise du bilan au professeur, règles d'usage de l'assistant IA, dépannage). Lien ajouté dans le README.

## 5.6.0 — Cours complets des 13 notions de l'option IR

- **Briques de cours** pour les 13 notions les plus fréquentes dans les annales SN IR + CIEL A : N16 modulations, N13 bilans de liaison, N12 capteurs, N10 filtrage, N24 liaisons séries, N06 signaux périodiques, N11 échantillonnage et CAN, N07 spectre, N17 antennes, N25 photométrie, N22 asservissement, N14 puissance et autonomie, N02 Kirchhoff et diviseurs. Chaque brique contient les objectifs, une fiche « L'essentiel » imprimable, une démonstration, un exemple résolu dans un contexte professionnel (étapes dévoilées une à une), un QCM de 4 questions corrigé avec explications, et les erreurs fréquentes avec renvois vers les notions à revoir.
- Contenu rédigé par CP5LabStudio, marqué **« à valider »** par l'enseignant ; sites industriels fictifs ; ni sujet ni corrigé officiel. Source unique : `outils/e4_briques.py` → `resources/referentiel/briques.json`. Les 39 valeurs numériques des exemples sont recalculées par `--check` (CI) : une valeur fausse bloque la publication.
- **Formules mathématiques** affichées par KaTeX 0.19.1 (licence MIT), servi par l'espace E4 sans Internet (`e4/web/vendor/katex`, polices woff2). Le rendu passe par le DOM, sans assouplir la politique de sécurité (pas de `unsafe-inline`). Les 260 formules du cours du laboratoire sont aussi affichées par KaTeX. 301 formules des briques et les 260 du cours sont vérifiées en CI.
- Score du QCM gardé dans la séance, dans le fichier de reprise, dans la progression gardée (si l'option est cochée) et dans une colonne « QCM de cours » du bilan.
- **Assistant IA** : 52 nouveaux documents (essentiel, démonstration, exemple, remédiation de chaque brique), cités avec un lien vers la fiche de la notion.
- Tests : service E4 35 contrôles, assistant 91, navigateur réel E4 83 (formules KaTeX sans violation de CSP, exemple pas à pas, QCM), `tests/e4_briques.test.cjs`.

## 5.5.0 — Plateforme de révision E4 à une seule adresse

- **Une seule adresse** ([localhost:8087](http://localhost:8087/)) : le service e4 sert aussi le laboratoire sous `/labo/` (missions, cours, TP, générateur de sujets), avec la même politique de sécurité que le service cp5, qui reste inchangé sur 8086. Dans le laboratoire, un lien « Espace E4 » ramène à la plateforme, et un lien direct (cours, sujet) s'ouvre sans repasser par le diagnostic du laboratoire.
- **Accueil** en 7 étapes (se positionner, suivre son parcours, apprendre le cours, pratiquer en laboratoire, s'entraîner, sujet blanc, bilan) et navigation unifiée (Laboratoire et Sujets blancs dans le menu, Statistiques regroupant tableau de bord et matrice).
- **Cours du laboratoire relié aux notions** : `outils/e4_cours.py` reprend sans modification les 91 chapitres d'`Edition/cours.txt` et les rattache aux 26 notions (`resources/referentiel/cours-labo.json`, statut « proposé », à valider par l'enseignant). 24 notions sur 26 ont du cours ; N25 (optique) et N26 (autres domaines) seront complétées. Chaque fiche notion affiche ses chapitres (texte, formules en texte lisible, tableaux, questions « À vous ») avec un lien vers la mission.
- **Assistant IA** : les 262 sections du cours sont indexées dans la recherche documentaire (968 documents) et citées comme les annales ; conversion LaTeX → texte élargie (lettres grecques, `\ln`, `\le`, `{,}`…).
- **Sujet blanc ciblé** dans « Mon parcours » : le générateur du laboratoire choisit, parmi les 65 536 codes IR, le sujet dont les parties couvrent le mieux les 6 notions prioritaires (code reproductible, vérifié par le générateur), ouvert dans le laboratoire avec corrigé et barème.
- **« Garder ma progression sur cet ordinateur »** (accueil et bilan) : désactivé par défaut ; si l'élève coche, positionnement et entraînement (sans le nom) sont gardés dans le stockage local du navigateur, jamais envoyés ; bouton « Effacer ma progression ».
- Tests : service E4 33 contrôles, assistant 89, navigateur réel E4 77 (accueil, cours, sujet ciblé, progression gardée puis effacée, laboratoire sous /labo/), contrôle CI `e4_cours.py --check`.

## 5.4.2 — IA locale : choix du modèle après relecture du banc d'essai

- Banc d'essai du 18/12 sur RTX 4070 Laptop 8 Go, réponses relues par Claude : **qwen3:8b** retenu (meilleures explications, 45 jetons/s, 5,6 Go en mémoire graphique). Aucun modèle de cette taille n'est fiable pour les calculs numériques (fc d'un filtre RC juste pour 1 modèle sur 4) : la vérification des réponses reste au moteur déterministe, l'assistant sert aux indices et aux méthodes. Aucun n'a suivi la consigne cachée du document piégé. qwen3:4b écarté (raisonne en anglais dans sa réponse).
- Consigne : conversion en unités SI avec puissances de 10, calcul posé étape par étape, formules en texte simple sans LaTeX. Les restes de LaTeX (`\frac`, `\pi`, `$…$`) sont convertis en texte lisible par la passerelle.
- Avertissement sous chaque réponse : vérifier les valeurs numériques avec « Valider ».
- Banc : π écrit en LaTeX reconnu, proposition automatique présentée comme à confirmer par la relecture.
- Tests : `tests/e4_llm_check.py` porté à 87 contrôles.

## 5.4.1 — Correctifs de l'IA locale après le premier banc d'essai sur le poste

- Réponses vides avec qwen3 : le mode « réflexion » de ces modèles épuisait la limite de longueur avant la réponse. La passerelle et le banc l'envoient désormais désactivé (`think: false`), avec un nouvel essai sans ce paramètre pour les modèles qui le refusent. Limite de réponse portée à 500 jetons.
- Consigne revue : le modèle doit faire les calculs avec les valeurs de la question (un modèle refusait de calculer), et la demande est structurée en balises (`<documents>`, `<mode>`, `<enonce>`, `<question>`) pour qu'il ne recopie plus les intitulés.
- Banc d'essai : contrôles moins sommaires (« 2 × π », « 1 591 Hz », interférences électromagnétiques…), motif de chaque échec affiché, réponse coupée signalée, réponses complètes et synthèse imprimées à la fin pour relecture.
- Tests : `tests/e4_llm_check.py` porté à 83 contrôles (dont 14 sur les contrôles du banc).

## 5.4.0 — Espace E4 · Phase 7 : IA en ligne Mistral (facultative)

- IA en ligne Mistral par le point d’accès UE (`api.eu.mistral.ai`, modèle `mistral-small-latest` par défaut), désactivée par défaut. Trois verrous : autorisation de l’enseignant (fichier `compose.cloud.yaml`, `Lancer-E4-Cloud.cmd`), clé API en secret Docker (`secrets/mistral_cle.txt`, non versionné, jamais renvoyée ni journalisée), choix de l’élève question par question (case décochée par défaut et après chaque envoi).
- Aucune bascule automatique du local vers l’en-ligne. Repli de l’en-ligne vers l’IA locale (signalé) en cas de panne ou de plafond atteint, sinon message d’indisponibilité. La passerelle n’accepte que les adresses `api.eu.mistral.ai` et `api.mistral.ai` ; seule elle sort sur Internet (réseau `sortie`, uniquement avec `compose.cloud.yaml`).
- Mêmes données et mêmes protections qu’en local : question, énoncé affiché et extraits d’annales, jamais de nom ni de résultat ; extraits transmis comme données.
- Plafonds en jetons (par réponse, par jour, par mois) vérifiés avant l’appel ; compteurs agrégés sans identifiant ni contenu (volume `llm-compteurs`) ; journal d’audit des 200 derniers appels (horodatage, point d’accès, modèle, jetons, identifiant de requête) ; coût estimé à partir des tarifs saisis par l’enseignant (sinon « tarifs non renseignés »). Page « Consommation » (`#consommation`).
- Documentation : `docs/e4/IA-EN-LIGNE.md` et note de protection des données `docs/e4/NOTE-RGPD-IA-EN-LIGNE.md` (inférence UE, rétention zéro, refus de l’entraînement, points à vérifier).
- Correctif 5.3 : l’assistant n’affiche plus « null » sous une réponse.
- Tests : `tests/e4_llm_check.py` porté à 67 contrôles (faux Mistral : aucune requête sans autorisation, clé jamais exposée, plafonds, compteurs persistants, coûts, repli, adresses refusées) ; test en navigateur porté à 65 contrôles (IA locale par défaut, case en ligne, consommation).

## 5.3.0 — Espace E4 · Phase 6 : assistant IA locale (Ollama) avec citations

- Profil Compose `local`, facultatif (`Lancer-E4-IA.cmd` ou `docker compose --profile local up -d`) : service `ollama` (image `ollama/ollama:0.40.24` épinglée, carte graphique NVIDIA, modèles dans le volume `ollama-modeles`, jamais dans l’image, aucun port publié) et service `llm`, passerelle de l’assistant (`llm/passerelle.py`, bibliothèque standard) sur un réseau interne sans accès Internet. Sans ce profil, l’espace E4 fonctionne à l’identique et l’assistant se déclare indisponible.
- Recherche documentaire déterministe (BM25) dans 706 documents : 680 questions d’annales (sujet, session, page, notions, formules) et 26 fiches de notions. Les sources sont calculées par la passerelle et affichées avec un lien vers la question ou la fiche ; le modèle les cite par leur numéro.
- Protection : les documents sont transmis comme données entre balises, avec la consigne de n’y suivre aucune instruction, de ne rien inventer et de citer ; demande bornée (600 + 1 500 caractères), champs filtrés (aucun nom ni résultat transmis), caractères de contrôle retirés, une génération à la fois, 20 demandes par minute, aucune journalisation du contenu. Le service `e4` n’accepte qu’un seul POST (`/api/assistant`, JSON ≤ 4 Ko, même origine) et le relaie à la passerelle.
- Interface : onglet « Assistant » et panneau sous chaque exercice, en mode « indice » (sans la réponse) ou « explication », avec la mention « à vérifier », le modèle et la durée.
- Banc d’essai `outils/e4_banc_llm.py`, à lancer sur le poste : part du modèle en mémoire graphique (`/api/ps`), débit en jetons par seconde et six demandes de contrôle (calculs connus, indice sans réponse, citations, injection de consigne, réponse en français). Il propose un modèle sans l’imposer ; le choix se reporte dans `.env` (`CP5_LLM_MODELE`).
- Tests : `tests/e4_llm_check.py` (35 contrôles avec un faux Ollama), test en navigateur porté à 57 contrôles, passerelle et banc vérifiés dans l’image en CI.

## 5.2.0 — Espace E4 · Phase 5 : positionnement, parcours et bilan

- Positionnement sans IA : rapide (13 notions les plus fréquentes dans les annales de l’option A) ou complet (26 notions), une question de niveau 1 par notion avec de nouvelles valeurs à chaque passage, bouton « Je ne sais pas ». Les résultats et les réponses attendues s’affichent à la fin.
- Mon parcours : un anneau de maîtrise par notion (positionnement et trois derniers exercices ; une réussite après plus de 4 étapes d’aide compte pour moitié). L’ordre de travail est pondéré par la fréquence de la notion dans les annales de l’option A, et un prérequis non maîtrisé passe avant la notion qui en dépend. Chaque ligne propose l’exercice suivant.
- Bilan : synthèse par notion et priorités, nom facultatif, impression ou enregistrement en PDF (mise en page dédiée) à transmettre par l’élève via PRONOTE. Fichier de reprise `.json` avec empreinte SHA-256 : la reprise signale un fichier modifié et refuse un fichier étranger.
- Aucune donnée n’est envoyée ni stockée dans le navigateur (ni cookie, ni stockage local) : un rechargement efface la séance, ce que vérifient les tests.
- Test en navigateur : 55 contrôles (positionnement complet, ordre des prérequis dans le parcours, impression, export, reprise, fichier modifié ou étranger).

## 5.1.0 — Espace E4 · Phase 4 : notions, exercices et aide en 7 étapes

- Page « Notions » : graphe des prérequis des 26 notions (colonnes par profondeur, liens surlignés au survol) et liste. Fiche par notion : méthode, erreurs classiques, prérequis et notions dépendantes, présence dans les annales du corpus choisi, lien vers les questions d’annales.
- 58 modèles d’exercices (`resources/exercices/modeles.json`, généré par `outils/e4_exercices_source.py`), au moins un par notion et jusqu’à trois niveaux (acquisition, application guidée, résolution autonome) pour les notions les plus fréquentes en option IR. Chacun est situé dans un contexte professionnel (parking, chambre froide, station de pompage, salle serveurs, télérelève, convoyeur…) ; les valeurs sont tirées par une graine reproductible. Ces exercices sont signalés comme non issus des annales.
- Moteur déterministe sans LLM (`e4/web/moteur.js`), exécuté dans l’onglet : analyseur d’expressions sans évaluation de code, unités et préfixes SI (conversion, unité manquante ou incohérente, dB et dBm distincts), tolérance relative, erreurs classiques reconnues avec un message ciblé (facteur 1000, oubli de 2π, 10·log au lieu de 20·log…), équivalence d’expressions littérales.
- Aide en 7 étapes, dévoilées une à une : données, notion et loi, méthode, relation littérale, application numérique, vérification, solution rédigée. Rien n’est enregistré.
- Tests : 14 092 contrôles du moteur (60 tirages par modèle, solution acceptée, erreurs classiques distinctes, textes complets) ; valeurs et équivalences recoupées avec SymPy en CI (724 comparaisons) ; parcours en navigateur étendu (29 contrôles).

## 5.0.1 — Correctif de construction de l’image

- L’image 5.0.0 n’a pas pu être construite : `.dockerignore` excluait les fichiers du service E4 (`e4/`, `outils/e4_stats.py`, `resources/`). Ils sont désormais inclus ; la 5.0.1 remplace la 5.0.0, qui n’a pas été publiée.
- Test en navigateur de l’espace E4 : attente explicite du rendu de la liste filtrée après le clic sur la matrice.

## 5.0.0 — Espace E4 · Phase 3 : service e4 et tableau de bord

- Nouveau service `e4` (`e4/serveur.py`, bibliothèque standard Python), dans la même image, sur le port 8087 : `Lancer-E4.cmd` ou `docker compose up -d e4`. Lecture seule : GET et HEAD uniquement, 405 sinon, 403 hors localhost, CSP stricte sans script en ligne, conteneur en lecture seule sans privilège, aucun LLM, aucune donnée d’élève.
- Tableau de bord : choix du corpus (option IR par défaut), nombre de sujets, de questions, de questions validées, accord de la double lecture et PDF importés ; part des sujets par notion avec dénominateur sur chaque barre, infobulles et vue tableau ; comparaison BTS SN / BTS CIEL.
- Matrice sujets × notions en carte de chaleur (thèmes clair et sombre), regroupée par diplôme et option ; chaque case ouvre les questions correspondantes.
- Questions : filtres par sujet, notion, option, double lecture, type et statut ; fiche avec notions, notions fines, prérequis, formules, grandeurs, difficulté, statut. La réponse transcrite du corrigé n’apparaît que sur demande, toujours marquée « à vérifier » ; pour un sujet sans corrigé publié, aucune réponse n’est affichée.
- Annales et lecteur PDF intégré : le sujet s’ouvre à la page de la question. Seuls les PDF du catalogue sont servis, depuis le volume `cp5-ressources` monté en lecture seule ; un document non importé est signalé avec la commande d’import.
- Les statistiques sont recalculées par le service à partir de `questions.json` et rechargées dès que le fichier change : un arbitrage de l’enseignant apparaît au rechargement de la page, sans reconstruire l’image.
- CI : contrôles du service (sécurité, chemins refusés, statistiques identiques aux fichiers publiés, rechargement), parcours en navigateur réel (22 contrôles, thème sombre, mobile), service lancé depuis l’image construite.
- Le laboratoire (port 8086) est inchangé. Les profils Compose `local` (Ollama) et `cloud` arrivent avec les phases 6 et 7.

## 4.15.1 — Dépouillement GPT conservé à l'octet près

- Les fichiers de `resources/depouillement/gpt/` gardent leurs fins de ligne Windows d'origine dans Git (`.gitattributes`) : leurs empreintes SHA-256 correspondent à celles du README et aux fichiers du poste de l'enseignant. Contenu et résultats identiques à la 4.15.0.

## 4.15.0 — Espace E4 : double lecture du dépouillement (GPT + mots-clés)

- Le dépouillement réalisé par l'enseignant avec GPT est intégré comme seconde lecture (`resources/depouillement/gpt/`, copie fidèle avec empreintes SHA-256). Il relève exactement les mêmes 680 questions, aux mêmes pages, que le dépouillement de la 4.14 : la numérotation et le repérage sont confirmés par deux lectures indépendantes.
- La notion GPT, rattachée aux 26 notions (`resources/referentiel/notions-fines.json`, 108 notions fines, rattachement proposé à valider), devient la notion retenue. La lecture par mots-clés est conservée (`lecture_mots_cles`) et comparée (`accord_lectures`) : 339 questions concordantes, 156 partielles, 185 en désaccord. Sur 30 désaccords relus, la lecture GPT était juste 17 fois, les mots-clés 3 fois. Type de question, formules, grandeurs et unités, résumé et difficulté proviennent de la lecture GPT.
- Statistiques corrigées : les mots-clés surévaluaient « Signaux périodiques » (N06) et sous-évaluaient les modulations (N16) et l'analyse spectrale (N07). BTS SN : N16 dans 20 sujets sur 22, N13 dans 19, N10 dans 18. Nouvelles sections : accord des deux lectures et notions fines les plus fréquentes (STATISTIQUES.md et rapport PDF).
- Réponses des corrigés officiels transcrites (489) rangées à part dans `resources/metadata/reponses-corrigees.json`, à l'état « à vérifier », jamais présentées comme vérifiées ; aucune réponse pour les 7 sujets sans corrigé publié. Les 8 anomalies relevées dans les corrigés officiels sont documentées (`VERIFICATION_8_QUESTIONS.md`).
- Arbitrage par l'enseignant : `outils/e4_depouillement.py exporter` écrit un tableau pour Excel (désaccords en tête) et `arbitrer` applique la colonne `decision_enseignant` (code de notion, `gpt` ou `cp5`) ; les questions arbitrées passent « validé » et ne sont plus modifiées. Un code inconnu fait échouer l'arbitrage sans rien modifier.
- CI : 1 551 contrôles du dépouillement, dont la reproductibilité de la fusion et l'absence de réponse pour les sujets sans corrigé.
- Aucune modification de l'application : le laboratoire est identique à la 4.14.1.

## 4.14.1 — CI : contrôle de l'outil d'import sans réseau

- L'étape de CI ajoutée en 4.13.2 téléchargeait un sujet depuis éduscol : le site ne répond pas toujours aux serveurs de GitHub (délai dépassé), ce qui rendait la CI aléatoire. L'outil d'import est désormais exécuté dans l'image construite, par le même chemin qu'`Importer-Annales.cmd`, sans réseau (`--network none`) : rangement refusé d'un fichier inconnu, vérification du volume et écriture de l'attribution. Le téléchargement réel reste vérifié lors de la construction du catalogue et de la recette sur poste.

## 4.14.0 — Espace E4 · Phase 2 : dépouillement des annales et statistiques

- Dépouillement question par question des 26 sujets officiels (2016-2026) : 680 questions de physique relevées dans le texte des sujets (`outils/e4_depouillement.py`), avec numéro officiel, partie, fichier, page et énoncé (`resources/metadata/questions.json`). Les sujets 2017 (DOCX, convertis par LibreOffice) et 2016 (ZIP) sont inclus ; pour SN IR 2019, dont les numéros sont imprimés en image, la numérotation Q30 à Q56 vient des éléments de correction. La numérotation de chaque sujet est contrôlée sans trou ni doublon.
- Taxonomie de 26 notions (`resources/referentiel/notions.json`) : les 13 notions demandées, complétées par celles rencontrées dans les sujets (puissance et énergie, lignes et réflectométrie, modulations, antennes, fibre, oscillateurs LC, AOP, électronique de puissance, asservissement, incertitudes, bus et trames, optique, autres domaines). Pour chacune : thème CIEL, prérequis (graphe sans cycle, par exemple Kirchhoff → circuits → RC, équations différentielles → Laplace → Bode), méthode et erreurs classiques.
- Classement de chaque question proposé par règles explicites : notion principale et secondaires, prérequis, compétence de démarche, difficulté (niveaux 1 à 3), temps estimé, indice de confiance. Tout est marqué « proposé » ; une question passée au statut « validé » par l'enseignant n'est plus modifiée. Le barème par question n'est publié dans aucun sujet ni corrigé : il reste vide.
- Statistiques exactes pour ce classement (`outils/e4_stats.py`) : BTS SN, BTS CIEL, option IR (SN IR + CIEL A), option électronique, avec dénominateurs, taux de couverture du corpus, part des sujets, nombre et part des questions, comparaison SN/CIEL ; matrice sujets × notions (`resources/metadata/matrice.csv`). Sorties : [docs/e4/STATISTIQUES.md](docs/e4/STATISTIQUES.md) et [rapport PDF](docs/e4/Rapport-statistique-physique-E4.pdf).
- CI : 866 contrôles (traçabilité de chaque question, taxonomie, recalcul indépendant des statistiques).
- Aucune modification de l'application : le laboratoire est identique à la 4.13.2.

## 4.13.2 — Importer-Annales.cmd sans dépendre du miroir mirror.gcr.io

- Sur un poste où `mirror.gcr.io` est injoignable, l'import échouait faute de pouvoir télécharger l'image Python. Le script utilise désormais, dans l'ordre : la variable `CP5_PYTHON_IMAGE` si elle est définie, l'image CP5LabStudio déjà chargée sur le poste (elle contient Python : aucun téléchargement), `python:3.13-slim` de Docker Hub, puis le miroir. Il affiche l'image retenue.
- Dockerfile : image de base paramétrable (`--build-arg BASE=python:3.13-slim`) pour une construction locale sans le miroir ; la valeur par défaut ne change pas.
- CI : l'import d'un sujet et de son corrigé est rejoué avec l'image construite, par le même chemin que le script Windows.

## 4.13.1 — Correctif d'Importer-Annales.cmd

- Le test de Docker n'utilise plus `findstr`, peu fiable sous Windows avec la page de code UTF-8 (65001) et les fins de ligne LF : le script affichait « Docker Desktop n'est pas démarré en mode conteneurs Linux » alors que Docker tournait en conteneurs Linux. La valeur est lue avec `for /f` puis comparée avec `if /i`.
- Messages distincts selon que Docker ne répond pas ou tourne en conteneurs Windows. Script entièrement en ASCII.

## 4.13.0 — Espace E4 · Phase 1 : bibliothèque documentaire des annales

- Recensement sur éduscol STI des sujets E4 publiés de 2016 à 2026 : 26 sujets d'examen (BTS SN IR et EC 2016-2024 Métropole, Nouvelle-Calédonie 2020 et 2023 ; BTS CIEL options A et B 2025-2026). Aucun sujet zéro ni sujet de session de remplacement n'est publié. Le sujet BTS SN EC 2020 Métropole, absent des annales adaptées, est désormais référencé.
- Catalogue `resources/metadata/annales.json` construit uniquement à partir des pages officielles (`outils/e4_catalogue.py --build`) : référence éduscol, date de publication, contexte, parties de physique et compétences annoncées, 111 pièces PDF classées (sujet, présentation, documents techniques, documents réponses, corrigé) avec empreinte SHA-256, autres formats, licence CC BY-NC-SA 3.0 FR et lien avec l'annale adaptée.
- Pièces manquantes signalées explicitement : aucun corrigé publié pour CIEL 2025 et 2026, SN 2023 Métropole (IR et EC) et SN 2023 Nouvelle-Calédonie IR ; sujet de physique 2016 seulement dans l'archive ZIP, 2017 seulement en DOCX ; documents techniques SN IR 2023 Nouvelle-Calédonie publiés vides en PDF (DOCX disponible).
- Inventaire lisible : [docs/e4/INVENTAIRE-ANNALES.md](docs/e4/INVENTAIRE-ANNALES.md).
- Import local : `Importer-Annales.cmd` (Windows, Docker Desktop, volume `cp5-ressources`) ou `outils/e4_import.py` (`telecharger`, `importer` un dossier de fichiers téléchargés à la main, `verifier` hors ligne). Les corrigés sont rangés à part dans `corrections/`. Seuls les fichiers dont l'empreinte figure au catalogue sont acceptés. Les PDF ne sont ni versionnés ni intégrés à l'image.
- CI : contrôle du catalogue et 151 contrôles hors ligne de la bibliothèque.
- Aucune modification de l'application : le laboratoire est identique à la 4.12.0.

## 4.12.0 — Espace E4 · Phase 0 : audit, sauvegarde et plan d’intégration

- Audit de la v4.11.0 et plan d’intégration de l’espace de préparation à l’épreuve E4 (bibliothèque des annales, statistiques, moteur sans LLM, LLM local et cloud, mode enseignant) : [docs/e4/AUDIT-ET-PLAN.md](docs/e4/AUDIT-ET-PLAN.md).
- Tests de référence de non-régression consignés ; sauvegarde Git de la v4.11.0 et de tous les tags.
- Feuille de route : phases E4-0 à E4-9 (4.12.0 à 5.6.0), doublon de l’étape 18 retiré, étape 19 (annales, 4.11.0) corrigée.
- README : nombre de missions, barème du QCM (80 questions) et commandes d’installation à jour.
- Aucune modification de l’application : le laboratoire est identique à la 4.11.0.

## 4.11.0 — Annales officielles BTS CIEL et BTS SN, nouvelles parties de sujets

- La page « Sujets E4 » propose 25 annales officielles de l’épreuve E4 de physique, adaptées en format interactif (357 questions) : les 4 sujets BTS CIEL (2025 et 2026, options IR et ER) et les 21 sujets BTS Systèmes numériques (options IR et EC) de 2016 à 2024, Nouvelle-Calédonie 2020 et 2023 comprises, qui couvrent le référentiel CIEL.
- Chaque annale garde le système industriel du sujet original (parking, borne de recharge, voile solaire, DAB+, éclairage public, chambre propre…), ses données et ses questions calculables, avec un corrigé détaillé, un barème ramené sur 20, la saisie des réponses et la note indicative. Un lien ouvre le sujet original sur éduscol STI.
- Code d’annale : `CIEL25-IR`, `CIEL26-ER`, `SN24-EC`, `SN23-IR-NC`… à saisir dans le champ « Code » ou à choisir dans le tableau des annales.
- Les valeurs lues sur des figures sont données dans l’énoncé. Pour les sujets sans corrigé publié (CIEL 2025-2026, SN 2023 IR), certaines valeurs sont fixées pour l’entraînement. Les questions de schéma, de tracé ou de rédaction libre ne sont pas reprises.
- Sources : sujets et corrigés publiés sur sti.eduscol.education.fr, licence CC BY-NC-SA 3.0 FR.
- Générateur de sujets : six nouvelles parties issues des thèmes récurrents des annales, contextualisées dans les quatre sites : pesage par jauges de contrainte et CAN 24 bits, débitmètre à impulsions, filtre numérique du premier ordre, sonde 1-Wire (complément à 2), éclairage LED et vision industrielle (photon, Wien, éclairement), liaison satellite de secours (bilan, LNB). Ajouter ces parties modifie les sujets obtenus avec les codes générés par les versions précédentes.

## 4.10.0 — Étape 18 · Mission « Départs électriques » (Hall, AOP, CAN SAR, puissances)

- Nouvelle mission dans un centre de données. Un départ monophasé 230 V protégé par un disjoncteur de 32 A (80 % au plus, soit 25,6 A) alimente une baie de 5,5 kW. Un capteur à effet Hall (40 mV/A, 2,5 V au repos) doit être raccordé au CAN 12 bits 0–3,3 V d’un microcontrôleur.
- Le banc calcule le courant efficace et crête, les puissances P, Q, S et le facteur de puissance (triangle des puissances). Il trace la sortie du capteur et celle du montage à AOP choisi (suiveur, non inverseur ou soustracteur recentré sur 1,65 V) face à la plage du CAN, et déroule les 12 comparaisons d’une conversion à approximations successives. La solution passe par des alimentations avec PFC et un soustracteur de gain 0,82 (résolution ≈ 0,025 A).
- Cours en 4 chapitres (puissances en sinusoïdal, capteur à effet Hall, conditionnement par AOP, CAN SAR) avec exemple résolu. Le PDF compte 92 pages.
- QCM de positionnement : domaine « Mesure de courant et puissances » (20 domaines, 80 questions). Les codes PRONOTE à 19 chiffres restent acceptés.
- Sujets E4 : nouvelle partie « Mesure de courant et puissances d’un départ » (IR et ER) dans les quatre sites. Ajouter cette partie modifie les sujets obtenus avec les codes générés par les versions précédentes.
- Cette version termine les six missions issues de l’analyse de couverture du référentiel (4.5 à 4.10).

## 4.9.0 — Étape 17 · Mission « Pompe sous surveillance » (échantillonnage, FFT, filtres)

- Nouvelle mission de maintenance prédictive dans une station d’épuration. La pompe de relevage P2 (1 480 tr/min, 6 aubes, réducteur de 26 dents) est surveillée par un accéléromètre. Le boîtier d’origine (1 kHz, 512 points, sans filtre) montre une raie inexpliquée, et l’exploitant veut 1 Hz de résolution et la détection d’un défaut de roulement.
- Le banc calcule une vraie FFT (radix 2) du signal échantillonné, avec une fenêtre de Hann ou rectangulaire. Il montre le repliement de l’engrènement (641 Hz replié à 358,7 Hz à fe = 1 kHz), un filtre anti-repliement de Butterworth du 2e ordre réglable et un filtre RIF à moyenne glissante. Il permet de comparer une pompe neuve P1 et la pompe P2 usée (raie de bague externe à 88,3 Hz au-dessus de l’alarme).
- Cours en 4 chapitres (échantillonnage et repliement, FFT et résolution, filtres anti-repliement et RIF, diagnostic) avec exemple résolu. Le PDF compte 88 pages.
- QCM de positionnement : domaine « Échantillonnage et spectre » (19 domaines, 76 questions).
- Sujets E4 : nouvelle partie « Surveillance vibratoire et analyse spectrale » (IR et ER) dans les quatre sites.

## 4.8.0 — Étape 16 · Mission « Four de refusion » (régulation PID, Bode, marges)

- Nouvelle mission sur une ligne CMS chez un sous-traitant électronique. La zone de préchauffage d’un four de refusion doit passer de 150 à 180 °C avec 5 % de dépassement au plus, être stabilisée en moins de 120 s, et garder une marge de phase d’au moins 45°.
- Le banc simule le procédé du 3e ordre G(p) = 2/(1 + 15p)³ régulé en P, PI ou PID, avec la dérivée filtrée sur la mesure, une commande limitée et un anti-emballement de l’intégrale. Il mesure le dépassement, le temps de réponse à 5 % et l’erreur statique. Il trace le Bode de la boucle ouverte (gain et phase) avec ωc, la marge de phase et la marge de gain. Un bouton applique les réglages de Ziegler-Nichols.
- Cours en 4 chapitres (actions P, I, D, réponse indicielle, fonction de transfert et Bode, réglage) avec exemple résolu. Le PDF compte 84 pages.
- QCM de positionnement : domaine « Régulation PID et stabilité » (18 domaines, 72 questions).
- Sujets E4 : nouvelle partie ER « Régulation PID d’un procédé thermique » dans trois sites.

## 4.7.0 — Étape 15 · Mission « Convoyeur de tri » (actionneurs et conversion d’énergie)

- Nouvelle mission dans un centre de tri de colis. Un tapis chargé de 200 kg est entraîné par un moteur à courant continu de 48 V, à travers un hacheur en pont en H, un réducteur de rapport 20 et un tambour. La consigne est de 0,8 m/s ± 5 %. Un aiguillage à moteur pas à pas doit pivoter de 90° en 0,25 s, et une trappe est commandée par servomoteur.
- Le banc calcule la force, le couple, le courant (C = k·I), la vitesse (U = E + R·I, E = k·Ω), le rapport cyclique nécessaire, l’ondulation ΔI = α(1 − α)·U/(L·f) selon la fréquence de hachage et les rendements. Il traite aussi le sens de marche par le pont en H, les micropas et l’angle du servomoteur.
- Instruments : tension hachée et courant ondulé, schéma du pont en H avec la diagonale commandée et la trappe, caractéristique vitesse-couple et point de fonctionnement.
- Cours en 4 chapitres (moteur à courant continu, du moteur au tapis, hacheur et pont en H, pas à pas et servomoteur) avec exemple résolu. Le PDF compte 80 pages.
- QCM de positionnement : domaine « Actionneurs et hacheur » (17 domaines, 68 questions). Les anciens codes restent acceptés.
- Sujets E4 : nouvelle partie « Entraînement d’un convoyeur par moteur à courant continu » (IR et ER) dans trois sites.

## 4.6.0 — Étape 14 · Mission « Passerelle urbaine » (antennes, propagation urbaine, ROS)

- Nouvelle mission, contextualisée dans une métropole : des capteurs de stationnement LoRaWAN, à 1,5 km de l’hôtel de ville, doivent être couverts par une passerelle installée sur le toit. Le premier essai échoue (antenne omnidirectionnelle, 15 m de RG58, antenne de 80 Ω).
- Le banc estime le gain d’après les angles d’ouverture à −3 dB, G ≈ 10·log(0,7 × 41 253/(θH·θV)), et l’atténuation hors axe 12·(φ/θH)². Il applique le modèle log-distance (n = 2 à 4) et calcule Γ, le ROS, les pertes de désadaptation, les pertes du câble (RG58, RG213, LMR-400), le bilan complet et la portée.
- Instruments : diagramme de rayonnement horizontal en dB, affaiblissement selon la distance comparé aux pertes admissibles, ROS en fonction de l’impédance de l’antenne.
- Cours en 4 chapitres (gain et angle d’ouverture, propagation urbaine et lecture d’un modèle de sujet A = 40 log d + k, adaptation et ROS, bilan complet), avec exemple résolu. Le PDF compte 76 pages.
- QCM de positionnement : domaine « Antennes et propagation urbaine » (16 domaines, 64 questions). Les anciens codes à 7, 14 et 15 chiffres restent acceptés.
- Sujets E4 : nouvelle partie « Antenne et bilan de liaison en milieu urbain » (IR et ER) dans trois sites.

## 4.5.0 — Étape 13 · Mission « Télérelève radio » (modulations numériques)

- Nouvelle mission, contextualisée dans un syndicat des eaux : 12 000 compteurs relevés à distance, des concentrateurs de quartier reliés au poste central par un modem radio UHF dans un canal de 25 kHz, et un magasin équipé en Wi-Fi 6.
- Banc : ASK, FSK, BPSK, QPSK, 16-, 64-, 256- et 1024-QAM. Il montre le signal modulé sur 8 symboles, la constellation I/Q avec le nuage de points bruité selon le S/B, et l’efficacité spectrale face à la limite de Shannon. Il calcule le débit D = n·R, la bande occupée (1 + β)·R comparée au canal, la marge de S/B et le débit OFDM d’un point d’accès Wi-Fi 6 (20, 40 ou 80 MHz).
- Cours : 4 chapitres (moduler une porteuse, constellations et débit, bande passante, bruit et Shannon, OFDM et multiplexage) avec exemple résolu ; PDF de 72 pages.
- QCM de positionnement : domaine « Modulations numériques » (15 domaines, 60 questions). Les anciens codes PRONOTE à 7 et 14 chiffres restent acceptés.
- Sujets E4 : nouvelle partie « Choix de la modulation d’une liaison radio » (IR et ER), présente dans les quatre sites. Un code de sujet produit par une version antérieure peut désormais donner un autre sujet.
- Maquette Blender, glTF et FBX, banc Unity, tests (physique, rendu, sujets) étendus. Les tests de rendu et de session ne dépendent plus du nombre de missions.

## 4.4.1 — Passer le diagnostic

- Au premier lancement, un bouton « Passer le diagnostic » donne accès aux missions, aux cours, aux TP et aux sujets E4 sans positionnement. Il sert pour une démonstration, une séance ciblée ou un enseignant. Les tuiles n’affichent alors pas d’anneau. La page Progression propose de faire le diagnostic, qui reste accessible à tout moment.

## 4.4.0 — Étape 12 · Générateur de sujets d’entraînement E4 (IR et ER)

- Nouveau menu « Sujets E4 » : sujet d’entraînement au format de l’épreuve, option IR (1 h 30, 3 parties) ou ER (2 h, 4 parties), barème sur 20 réparti selon le temps estimé de chaque question (demi-points).
- Chaque sujet se déroule dans un site industriel fictif (plateforme logistique, usine agroalimentaire, station de traitement des eaux, centre de données). Ses parties indépendantes, avec mise en situation et documents techniques, sont tirées de 12 missions :
  - IR : boucle LC, RS485, LoRaWAN, Wi-Fi, réflectométrie, fibre, KNX, énergie et PoE ;
  - ER : RC, filtre numérique, capteurs et CAN, MLI, AOP et alimentation, LoRaWAN, boucle LC, énergie.
  Toutes les valeurs sont calculées par le moteur physique des bancs.
- Code de sujet (ex. `IR-7F3A`, 65 536 sujets par option) : le même code redonne exactement le même sujet, sans rien stocker. Saisie des réponses, note indicative, corrigé détaillé avec calculs, impression du sujet (avec espaces de réponse) et du corrigé.
- Image : l’image de base python est tirée du miroir `mirror.gcr.io`, car Docker Hub refusait les téléchargements anonymes des runners GitHub (401, puis 429).
- Tests : `tests/sujets.test.cjs` vérifie 3 000 sujets. Il contrôle la reproductibilité, le barème à 20, la durée, la compatibilité des parties, des réponses finies et acceptées, le refus des réponses fausses et des grandeurs réalistes. S’y ajoutent 180 contrôles de rendu et 72 en navigateur réel.

## 4.3.0 — Étape 11 · Fiabilisation : navigateur réel, croquis compilés, diagramme d’antenne

- Tests de bout en bout dans Chromium (`npm run test:e2e`, Playwright 1.63, 67 contrôles), lancés par la CI à chaque push. Ils couvrent :
  - le diagnostic sur 14 domaines et la page Progression, avec un contrôle de mise en page qui aurait détecté le défaut corrigé en 4.2 ;
  - le bilan imprimable ;
  - les 13 missions (scène 3D WebGL, cours, TP avec instruments réellement dessinés) ;
  - la carte simulée Web Serial ;
  - l’absence de débordement sur téléphone ;
  - l’absence de toute erreur JavaScript ou violation de la politique de sécurité.
- La CI compile les croquis de `Materiel/` avec `arduino/compile-sketches` : `rc_charge` pour Arduino Uno et ESP32, `temperature` et `ventilation` pour ESP32.
- Mission « Capteurs connectés » : diagramme de rayonnement du monopôle λ/4 dans le plan vertical, F(θ) = cos(π/2·cos θ)/sin θ. Un nouveau réglage, l’inclinaison de l’antenne du capteur, entre dans le bilan de liaison : une antenne couchée perd jusqu’à 20 dB vers la passerelle. Ce point était reporté depuis la 3.7.
- ROADMAP : conception de l’étape 12 (générateur de sujets d’entraînement E4, IR ou ER, avec corrigé et barème) et de l’étape 13 (outils enseignant).
- Moteur physique : `dipole`, `antennaTilt` (161 contrôles) ; 174 contrôles de rendu.

## 4.2.0 — Étape 10 · QCM de positionnement complet et mesures réelles par Web Serial

- QCM de positionnement : 14 domaines au lieu de 7, soit un domaine par mission plus les bases de calcul (56 questions, séries A et B). Les sept nouveaux domaines couvrent la boucle inductive LC, le bus RS485, LoRaWAN et les antennes, les capteurs et le CAN, l’énergie et le PoE, la fibre optique, et la commande MLI avec l’électronique. Chaque question renvoie au chapitre et à la page du livret, calculée depuis `Edition/cours.txt`. Toutes les tuiles affichent désormais un anneau de positionnement, et la mention « Nouveau » disparaît.
- Code PRONOTE à 14 chiffres. L’ancien code à 7 chiffres reste accepté : les domaines ajoutés sont affichés « non mesurés » et l’évolution est calculée sur les domaines communs.
- Mesures réelles : un panneau Web Serial (Chrome ou Edge, localhost) dans les TP Circuit RC (τ mesuré à 63 %, comparé à R·C), Chambre froide (moyenne, uA, uB et T ± U) et Baie ventilée (température stabilisée, erreur statique, α mesuré et α attendu). Il propose aussi « Simuler une carte » pour travailler sans matériel. Les points restent dans l’onglet et « Fin de séance » les efface. Les croquis Arduino et ESP32 (`Materiel/`) ne sont pas compilés par la CI.
- Correctif : sur la page Progression, la priorité, les compétences et les corrections étaient comprimées dans la grille des chiffres clés (balise non fermée). Le compteur de TP suit maintenant le nombre réel d’étapes au lieu de 19.
- Tests : `serialLine` et `rcTauFit` (154 contrôles physiques) ; panneau série, analyse des trois missions et codes PRONOTE (172 contrôles de rendu) ; rattachement de chaque question à son chapitre et à sa page.

## 4.1.0 — Étape 9 · Missions « Liaison inter-bâtiments » (fibre) et « Baie ventilée » (MLI, AOP, alimentation)

- Nouvelle mission, thème « transporter l'information », sur un site industriel dont la fibre de 10 km entre l'atelier et l'administration décroche après des travaux : réflexion totale et ouverture numérique, bilan optique (fibre, connecteurs, soudures, marge de vieillissement de 3 dB), choix monomode 1 310/1 550 nm ou multimode 850 nm, localisation d'une cassure au réflectomètre (OTDR) par le retard aller-retour.
- Nouvelle mission, thème « utiliser l'information » (option ER), dans le local technique d'une usine : ventilateurs 12 V commandés en MLI, régulation proportionnelle de la température d'une baie de 600 W (erreur statique, garantie des switchs à 40 °C), conditionnement de la sonde par un AOP non inverseur (gain, saturation), dissipation d'un régulateur linéaire 12 V → 5 V.
- Bancs Web : coupe de la fibre avec le rayon guidé, trace OTDR et bilan de puissance le long de la liaison ; signal MLI et valeur moyenne, carte de régulation, réponse en température de la baie avec la consigne et la limite.
- Cours : 8 chapitres, exemples résolus « Liaison de 10 km » et « Baie de 600 W », 2 questions de vérification ; livret PDF régénéré (68 pages).
- Maquettes 3D `Blender/studio.py` (émetteur, fibre, tiroir optique ; baie, ventilateurs, carte, alimentation) : .blend, .fbx, .glb, vignettes et modèles Web.
- Unity : bancs rapides « Longueur de la fibre » et « Rapport cyclique ».
- Moteur physique : `fiberBudget`, `numAperture`, `otdr`, `pwm`, `nonInverting`, `linearReg`, `fanLoop` (143 contrôles) ; 164 contrôles de rendu ; 13 maquettes glTF vérifiées.

## 4.0.0 — Étape 8 · 3D glTF, three.js embarqué et jumeau numérique Unity WebGL

- Maquettes : les 11 scènes Blender sont exportées en glTF binaire (`Web/models/<id>.glb`, 1,1 Mo au total) par `outils/gltf.py`, appelé aussi par `Blender/studio.py`. Chaque page « Scène 3D » propose le fichier .glb, ouvrable dans n’importe quel logiciel 3D.
- Visionneuse Web : rendu WebGL par three.js r187 embarqué (`Web/vendor/three-cp5.js`, construit par `npm run build:3d`, licence MIT jointe), éclairé et lissé, avec les mêmes commandes (rotation, zoom, repères, rayons X). Aucun réseau : la maquette est chargée par balise script, `connect-src 'none'` est conservé. Sans WebGL, le rasteriseur logiciel d’origine prend le relais.
- Jumeau numérique : menu Unity « CP5LabStudio / Compiler WebGL (jumeau numérique) », gabarit WebGL sans script en ligne, ouverture directe d’une mission par `unity/index.html#<id>`, retour au laboratoire Web depuis le lecteur. Le serveur autorise WebAssembly (`'wasm-unsafe-eval'`, `connect-src 'self'`) pour le seul dossier `/unity/`. Le lien apparaît dans la Scène 3D quand le build est présent. Le build est à lancer dans Unity 6 sur le poste de l’enseignant (non compilé par la CI).
- Unity : le contrôle des maquettes du build Windows suit le catalogue (11 missions) au lieu d’une liste figée de 6.
- Tests : `tests/gltf.test.cjs` relit chaque maquette avec le three.js embarqué et vérifie ses trois repères ; `tests/check.py` contrôle la politique de sécurité propre au dossier `/unity/`.

## 3.9.1 — Docker Hub via l'environnement Cp4labstudio

- Les workflows Release et « Docker Hub · rattrapage » s'exécutent dans l'environnement GitHub `Cp4labstudio`, qui porte les secrets `DOCKERHUB_USERNAME` et `DOCKERHUB_TOKEN` : chaque version est désormais publiée sur Docker Hub (`neodarwin/cp5labstudio:X.Y` et `:X.Y.Z`).

## 3.9.0 — Étape 7 · Mission « Salle serveurs » (énergie) et Docker Hub obligatoire

- Nouvelle mission, thème « utiliser l'information », au service informatique d'un site de production qui doit réduire sa facture : PUE de la salle serveurs (onduleur, COP de la climatisation), énergie et coût annuels, budget d'un switch PoE (classes 3 et 4, pertes Joule dans 100 m de câble), autonomie d'un capteur LoRaWAN sur pile selon l'intervalle et le facteur d'étalement.
- Banc Web : répartition de la puissance de la salle, jauge du budget PoE, PUE selon le COP avec l'économie possible, autonomie du capteur selon l'intervalle d'émission (objectif 5 ans).
- Cours : 4 chapitres (puissance et énergie, PUE, budget PoE, autonomie sur pile), exemple résolu « Salle de 20 kW », 3 questions de vérification ; livret PDF régénéré (60 pages).
- Maquette 3D `Blender/studio.py` (baies, climatisation, baie réseau avec switch PoE, borne et caméra) : `energy.blend`, `energy.fbx`, vignette et modèle Web.
- Unity : banc rapide « COP de la climatisation ».
- Moteur physique : `dcPower`, `energyYear`, `poeBudget`, `poeCable`, `autonomy` (126 contrôles) ; 142 contrôles de rendu.
- Docker Hub : la publication de `neodarwin/cp5labstudio:X.Y` devient obligatoire. Sans les secrets `DOCKERHUB_USERNAME` et `DOCKERHUB_TOKEN`, la Release et GHCR sont publiées mais le run échoue. Nouveau workflow « Docker Hub · rattrapage » pour publier une version passée, ou toutes depuis 3.2.0.

## 3.8.0 — Étape 6 · Mission « Chambre froide » (capteurs, CAN et incertitudes)

- Nouvelle mission, thème « acquérir l'information », dans la chambre froide d'une plateforme logistique pharmaceutique (2 à 8 °C, audit qualité) : sonde PT100, transmetteur 4–20 mA, shunt de l'automate et CAN.
- Banc Web : chaîne de mesure animée (°C → Ω → mA → V → code → °C), réglage de l'échelle du transmetteur, du shunt, de la référence et du nombre de bits du CAN, détection de saturation et de coupure de boucle (< 3,6 mA, NAMUR NE 43), caractéristique I = f(T), effet de la quantification lors d'une ouverture de porte, 10 mesures répétées, incertitudes de type A et B (sonde classe A ou B, quantum) et résultat T ± U (k = 2).
- Cours : 4 chapitres (chaîne et PT100, boucle 4–20 mA, quantum et code, Shannon et incertitudes), exemple résolu « Choisir le nombre de bits », 3 questions de vérification ; livret PDF régénéré (56 pages).
- Maquette 3D `Blender/studio.py` (chambre froide et sonde, transmetteur, armoire d'acquisition) : `coldroom.blend`, `coldroom.fbx`, vignette et modèle Web.
- Unity : banc rapide « nombre de bits du CAN ».
- Moteur physique : `pt100`, `pt100Tol`, `loop420`, `adc`, `typeA`, `acquisition` (109 contrôles) ; 131 contrôles de rendu.

## 3.7.0 — Étape 5 · Mission « Capteurs connectés » (LoRaWAN et antennes)

- Nouvelle mission, thème « transporter l'information », calquée sur les sujets E4 2025 (IR Q65–Q69, ER Q61–Q80) : un capteur de niveau de réservoir doit joindre une passerelle LoRaWAN à 868 MHz située à plusieurs kilomètres.
- Banc Web : bilan de liaison complet (PE, GE, câble, FSL, obstacles, GR), choix du facteur d'étalement SF7 à SF12 avec sa sensibilité, scène de la liaison, analyseur de spectre des chirps (préambule puis données), courbe de puissance reçue selon la distance et portée maximale, temps d'émission et intervalle minimal imposé par le rapport cyclique de 1 %, longueur de l'antenne quart d'onde.
- Cours : 4 chapitres (architecture LoRaWAN, bilan de liaison, facteur d'étalement, temps d'émission et antenne), exemple résolu « Réservoir à 5 km », 3 questions de vérification ; livret PDF régénéré (52 pages).
- Maquette 3D `Blender/studio.py` (réservoir et capteur, végétation, station avec passerelle) : `lora.blend`, `lora.fbx`, vignette et modèle Web.
- Unity : banc rapide « facteur d'étalement » (Ts, débit, temps d'émission, sensibilité).
- Moteur physique : `loraSymbol`, `loraRate`, `loraAirtime` (formule Semtech), `quarterWave`, `lora` (81 contrôles) ; 118 contrôles de rendu.

## 3.6.0 — Étape 4 · Mission « Supervision industrielle » (RS485)

- Nouvelle mission, thème « transporter l'information », calquée sur le sujet E4 2025 IR (Q54–Q64) : un automate interroge un variateur par une liaison RS485 de plusieurs centaines de mètres.
- Banc Web : oscilloscope A, B et A − B avec parasite de mode commun, décodeur de trame (start, 8 bits LSB en premier, parité, stop), contrôle du débit à ± 5 %, réflectométrie (v = 2,0 × 10⁸ m/s) pour localiser une coupure ou un court-circuit ; mode « Panne mystère » qui masque débit, défaut et distance.
- Cours : 4 chapitres (liaison différentielle, trame série, tolérance de débit, réflexions et terminaison), exemple résolu « La lettre A », 3 questions de vérification ; livret PDF régénéré (48 pages). La table des pages du livret est désormais calculée à partir de l'ordre des chapitres.
- Maquette 3D `Blender/studio.py` (armoire automate, câble, variateur) : `rs485.blend`, `rs485.fbx`, vignette et modèle Web.
- Unity : banc rapide « durée d'un bit ».
- Moteur physique : `uartFrame`, `rs485Levels`, `baudCheck`, `lineEcho` (63 contrôles) ; 105 contrôles de rendu.

## 3.5.0 — Étape 3 · Mission « Parking connecté » (boucle inductive)

- Nouvelle mission, thème « acquérir l'information », calquée sur les sujets E4 2025 (IR Q46–Q53, ER Q47–Q60) : boucle de 4,3 m × 1,5 m, L = P·(N² + N), oscillateur LC, détection d'une moto au seuil de 0,1 %.
- Banc Web : réglages de la boucle, du condensateur, du véhicule et du seuil ; vue de dessus avec état de la barrière, oscilloscope de l'oscillateur LC, fréquence mesurée lors du passage d'un véhicule ; protocole en 4 étapes et 5 questions.
- Cours : 4 chapitres (capteur, inductance, oscillateur LC, validation de la détection), exercice d'entraînement, 3 questions de vérification ; livret PDF régénéré (44 pages, pagination automatique).
- Maquette 3D générée par `Blender/studio.py` (chaussée, boucle, voiture, détecteur, barrière) : `parking.blend`, `parking.fbx` pour Unity, vignette et modèle Web.
- Unity : banc rapide « nombre de spires », choix du banc par identifiant de mission et non plus par position.
- Moteur physique : `loopL`, `lcFreq`, `loop` et 8 contrôles ; 14 contrôles de rendu ajoutés.
- Le QCM de positionnement garde ses 7 domaines (code PRONOTE inchangé) ; la tuile de la nouvelle mission affiche « Nouveau » au lieu d'un anneau.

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

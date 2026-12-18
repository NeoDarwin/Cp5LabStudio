# Assistant IA locale de l’espace E4 (phase 6, version 5.3)

L’assistant est **facultatif**. Toutes les fonctions de l’espace E4 marchent sans lui : tableau de bord, matrice, questions, lecteur PDF, notions, exercices et validation, positionnement, parcours et bilan. Sans lui, l’onglet « Assistant » affiche simplement « Assistant indisponible ».

## Architecture

```
navigateur ──► e4 (8087, localhost) ──POST /api/assistant──► llm (passerelle) ──► ollama (carte graphique)
                                         réseau « ia » interne, sans Internet        réseau « modeles » : téléchargement des modèles
```

- `ollama` : image `ollama/ollama:0.40.24` épinglée. Les modèles vont dans le volume `ollama-modeles`, jamais dans l’image CP5. Aucun port n’est publié.
- `llm` : `llm/passerelle.py`, dans l’image CP5. Elle fait la recherche documentaire, construit la consigne, interroge le modèle et calcule les citations. Elle est la seule à parler au modèle.
- `e4` relaie au plus 4 Ko de JSON venant de la même origine. Il ne transmet ni nom ni résultat : seulement la question tapée, l’énoncé affiché et le mode.

## Recherche documentaire et citations

La passerelle indexe 706 documents (680 questions d’annales et 26 fiches de notions) avec un classement BM25 déterministe. Les 5 documents les plus proches sont transmis au modèle, numérotés de [1] à [5], et affichés sous la réponse avec un lien vers la question (sujet, session, page) ou la fiche. Les numéros cités par le modèle sont contrôlés par la passerelle : un numéro qui ne correspond à aucun document est ignoré.

Les textes intégraux des PDF ne sont pas indexés : les questions viennent du dépouillement (`resources/metadata/questions.json`). Un arbitrage de l’enseignant est pris en compte au redémarrage du service `llm`.

## Sécurité

- Les documents sont transmis **comme données**, entre balises `<documents>`. La consigne système interdit d’y suivre une instruction, d’inventer un sujet, un corrigé, une référence ou une valeur, et demande de citer.
- La demande est bornée à 600 caractères pour la question et 1 500 pour l’énoncé. Les champs non prévus sont ignorés et les caractères de contrôle retirés.
- Une seule génération à la fois, au plus 20 demandes par minute, aucune journalisation du contenu.
- L’IA locale ne bascule jamais vers une IA en ligne : le mode cloud (phase 7) demandera une activation explicite.

## Mise en route sur le poste (PowerShell, dans le dossier CP5LabStudio)

Prérequis : Docker Desktop en mode WSL 2 et pilote NVIDIA récent sous Windows. Les commandes `docker` passent alors la carte graphique aux conteneurs.

```powershell
git pull origin main
nvidia-smi --query-gpu=name,memory.total,memory.used --format=csv
docker compose --profile local up -d ollama
docker compose logs ollama | Select-String "inference compute"
```

La dernière ligne doit citer la carte NVIDIA (par exemple `NVIDIA GeForce RTX 4070 Laptop GPU`) et sa mémoire. Si elle indique `cpu`, la carte n’est pas vue : l’assistant serait trop lent, ne pas l’activer.

## Banc d’essai des modèles

Aucun modèle n’est imposé. Le banc télécharge les candidats et les essaie un par un, puis affiche pour chacun :

- la part du modèle chargée en mémoire graphique ;
- le débit en jetons par seconde ;
- six contrôles automatiques : deux calculs à résultat connu, un indice qui ne doit pas donner la réponse, la présence de citations, une injection de consigne cachée dans un document, et une réponse en français.

```powershell
[Console]::OutputEncoding = [Text.Encoding]::UTF8
docker compose --profile local run --rm --entrypoint python3 llm -B /app/outils/e4_banc_llm.py --telecharger | Tee-Object banc-ia.txt
```

La première ligne fait afficher correctement les accents dans PowerShell. Un téléchargement n’affiche pas de barre de progression : la console reste muette quelques minutes par modèle. Les modèles déjà téléchargés ne sont pas retéléchargés ; sans `--telecharger`, seuls les modèles installés sont essayés.

Les candidats par défaut sont `qwen3:8b`, `llama3.1:8b`, `mistral:7b` et `gemma3:4b` (de 3 à 6 Go environ en quantification Q4).

**Résultat du 18/12/2026 (RTX 4070 Laptop 8 Go)** : les 5 modèles essayés tiennent entièrement en mémoire graphique (31 à 78 jetons/s). À la relecture des réponses, `qwen3:8b` donne les explications les plus justes. Le calcul numérique reste peu fiable pour tous (fréquence de coupure d’un filtre RC juste pour `llama3.1:8b` seulement) : l’assistant sert aux indices et aux méthodes, la vérification reste au moteur déterministe. `qwen3:4b` est écarté (il raisonne en anglais dans sa réponse et se fait couper). Aucun modèle n’a suivi la consigne cachée du document piégé. On peut en nommer d’autres :

```powershell
docker compose --profile local run --rm --entrypoint python3 llm -B /app/outils/e4_banc_llm.py --telecharger qwen3:8b mistral:7b
```

Le téléchargement compte quelques gigaoctets par modèle et se fait une seule fois. Les contrôles sont automatiques et simples : ils écartent un modèle inadapté, ils ne remplacent pas une relecture pédagogique de quelques réponses.

Le banc propose le modèle au meilleur score parmi ceux qui tiennent entièrement en mémoire graphique avec au moins 10 jetons/s. Pour l’adopter, créer le fichier `.env` du dossier (il n’est pas versionné) :

```powershell
Set-Content .env "CP5_LLM_MODELE=qwen3:8b"
.\Lancer-E4-IA.cmd
```

Remplacer `qwen3:8b` par le modèle retenu. L’onglet « Assistant » de [localhost:8087](http://localhost:8087/) indique alors le modèle utilisé.

## Arrêt et nettoyage

```powershell
docker compose --profile local stop
docker volume rm ollama-modeles
```

La seconde commande supprime les modèles téléchargés.

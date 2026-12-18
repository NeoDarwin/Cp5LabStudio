# IA en ligne de l’espace E4 : Mistral (phase 7, version 5.4)

L’IA en ligne est **facultative** et **désactivée par défaut**. Elle complète l’IA locale (phase 6) et ne la remplace jamais d’elle-même. Sans elle, l’espace E4 fonctionne à l’identique. Note de protection des données : [NOTE-RGPD-IA-EN-LIGNE.md](NOTE-RGPD-IA-EN-LIGNE.md).

## Trois verrous

1. **Autorisation de l’enseignant.** Le fichier `compose.cloud.yaml` est la seule façon d’activer l’IA en ligne. Il fixe `LLM_CLOUD_AUTORISE=oui`, donne la clé à la passerelle sous forme de secret Docker et lui ouvre une sortie Internet (réseau `sortie`). Sans ce fichier, la passerelle n’a ni clé ni accès réseau extérieur.
2. **Clé API côté serveur.** La clé est lue dans `secrets/mistral_cle.txt`, un dossier non versionné, monté en `/run/secrets/mistral_cle`. Elle n’est jamais dans l’image, jamais renvoyée au navigateur, jamais écrite dans les compteurs ni dans les journaux. Les tests le vérifient.
3. **Choix de l’élève, question par question.** Sous chaque exercice et dans l’onglet « Assistant », une case « Envoyer cette question à l’IA en ligne » apparaît, décochée. Elle se décoche après chaque envoi. Sans case cochée, la question va à l’IA locale. Si l’IA locale est absente, l’élève voit « indisponible » : **aucune bascule automatique vers l’en-ligne**.

Le seul repli automatique va dans l’autre sens. Si Mistral ne répond pas ou si un plafond est atteint, la question est traitée par l’IA locale quand elle tourne, et la réponse le signale. Sinon, l’élève voit un message d’indisponibilité.

## Ce qui est envoyé

Exactement ce qu’envoie l’IA locale :
- la question tapée, jusqu’à 600 caractères ;
- l’énoncé affiché, jusqu’à 1 500 caractères ;
- le mode choisi (« indice » ou « explication ») ;
- 5 extraits d’annales et de fiches retrouvés par la passerelle.

Rien d’autre ne part : ni nom, ni résultat, ni identifiant. Les extraits sont transmis comme données, avec la même consigne contre l’injection et l’invention qu’en local.

Point d’accès : `https://api.eu.mistral.ai`, l’inférence régionale UE de Mistral. La passerelle refuse toute autre adresse que `api.eu.mistral.ai` ou `api.mistral.ai`.

## Mise en route (PowerShell, dans le dossier CP5LabStudio)

1. Créer une clé API sur la console Mistral (Studio), dans l’espace de travail de l’établissement. Les recommandations de la note RGPD s’appliquent : refus de l’entraînement, rétention zéro si possible.
2. Enregistrer la clé, et elle seule, dans le dossier `secrets` :
   ```powershell
   git pull origin main
   New-Item -ItemType Directory -Force secrets | Out-Null
   Set-Content -NoNewline secrets\mistral_cle.txt "VOTRE_CLE"
   ```
3. Régler, dans le fichier `.env` du dossier, les plafonds et les tarifs. Les tarifs se lisent sur la page de prix officielle de Mistral, en euros par million de jetons. L’inférence UE est facturée 1,1 fois le tarif catalogue : saisir le tarif majoré.
   ```
   CP5_MISTRAL_MODELE=mistral-small-latest
   CP5_PLAFOND_SORTIE=500
   CP5_PLAFOND_JOUR=200000
   CP5_PLAFOND_MOIS=3000000
   CP5_TARIF_ENTREE=
   CP5_TARIF_SORTIE=
   ```
   Les valeurs ci-dessus sont les plafonds par défaut, en jetons. Ce sont des réglages de départ prudents, pas des recommandations tarifaires. Sans tarifs, la page Consommation affiche « tarifs non renseignés » au lieu d’un coût.
4. Lancer :
   ```powershell
   .\Lancer-E4-Cloud.cmd          # IA en ligne seule (aucune carte graphique nécessaire)
   .\Lancer-E4-Cloud.cmd local    # IA locale (Ollama) + IA en ligne
   ```
5. Vérifier dans l’onglet « Assistant » que la case « IA en ligne » apparaît. Si la clé est refusée ou si le modèle n’est pas proposé par le point d’accès UE, le motif s’affiche à la place de la case.

## Plafonds, compteurs et coûts

- Avant chaque appel, la passerelle estime le besoin : la demande, à raison d’environ 3 caractères par jeton, plus le plafond de sortie. Elle refuse l’appel si le plafond du jour ou du mois serait dépassé. Après l’appel, elle compte les jetons réellement facturés, renvoyés par Mistral (`usage`).
- La page [localhost:8087/#consommation](http://localhost:8087/#consommation) affiche, pour aujourd’hui et pour le mois :
  - les demandes ;
  - les jetons d’entrée et de sortie, et la part du plafond consommée ;
  - les refus pour plafond, les replis sur le local et les erreurs ;
  - le coût estimé, calculé à partir de vos tarifs.

  Elle montre aussi les 50 derniers appels, sans aucun contenu : horodatage, point d’accès, modèle, jetons et identifiant de requête Mistral. Ce sont les éléments d’audit recommandés par Mistral.
- Les compteurs sont conservés dans le volume Docker `llm-compteurs`. Ils sont agrégés et ne contiennent aucun identifiant d’élève.
- Le coût affiché est une **estimation** : seule la facture Mistral fait foi.

## Arrêt

```powershell
docker compose -f compose.yaml -f compose.cloud.yaml --profile local --profile cloud stop
```

Pour retirer l’autorisation, supprimer `secrets\mistral_cle.txt` et relancer avec `Lancer-E4.cmd` ou `Lancer-E4-IA.cmd`. Il faut aussi révoquer la clé dans la console Mistral.

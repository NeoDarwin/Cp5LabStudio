# Note de protection des données : IA en ligne de l’espace E4 (Mistral)

Version 5.4, décembre 2026. Cette note est rédigée pour être soumise au chef d’établissement et au délégué à la protection des données (DPO). Elle décrit le fonctionnement du logiciel. Elle ne vaut pas validation juridique.

## 1. Traitement

| Élément | Description |
|---|---|
| Finalité | Aide pédagogique en physique (préparation de l’épreuve E4 du BTS CIEL) : indice ou explication sur une question ou un exercice |
| Activation | Facultative ; autorisée par l’enseignant (fichier `compose.cloud.yaml` et clé API), puis choisie par l’élève à chaque question (case décochée par défaut) |
| Données envoyées | Texte de la question saisie (≤ 600 caractères), énoncé de l’exercice affiché (≤ 1 500 caractères), mode d’aide, extraits d’annales publiques (éduscol, CC BY-NC-SA 3.0 FR) et de fiches de cours |
| Données non envoyées | Nom, prénom, classe, identifiant, résultats, positionnement, bilan, adresse IP de l’élève (l’appel part du serveur de l’établissement, pas du poste de l’élève) |
| Destinataire | Mistral AI (Paris), via le point d’accès `api.eu.mistral.ai` |
| Conservation locale | Compteurs agrégés par jour et par mois et journal des 200 derniers appels, sans contenu ni identifiant d’élève (horodatage, modèle, jetons, identifiant de requête Mistral) |

**Risque résiduel :** un élève peut taper une donnée personnelle dans sa question. L’interface rappelle que la question part chez Mistral. Il faut aussi consigner aux élèves de ne jamais y écrire de donnée personnelle.

## 2. Ce que la documentation de Mistral indique (consultée le 18/12/2026)

- **Inférence régionale UE.** Le point d’accès `api.eu.mistral.ai` traite l’inférence dans des centres de données de l’UE et de l’AELE. Le plan de contrôle n’est pas régional : compte, clés, facturation et métadonnées d’usage peuvent être traités hors de la zone. Cette inférence est facturée 1,1 fois le tarif catalogue. Source : [Inférence régionale](https://docs.mistral.ai/fr/inference/regional-inference).
- **Rétention zéro (ZDR).** Elle s’obtient sur demande motivée auprès de Mistral. Avec la ZDR, les entrées et sorties ne sont ni stockées ni journalisées au-delà de la génération de la réponse. Elle couvre les appels sans état, dont les complétions de conversation utilisées ici, et ne s’applique pas aux modèles Labs ou en préversion publique. Source : [Rétention zéro des données](https://docs.mistral.ai/fr/admin/monitor-comply/zero-data-retention).
- **Entraînement.** Le refus de l’utilisation des données pour l’entraînement est un réglage distinct de la ZDR, ouvert au client « à tout moment ». Sources : [Contrôles de confidentialité](https://docs.mistral.ai/fr/admin/monitor-comply/privacy-data-controls) et [centre d’aide Mistral](https://help.mistral.ai/en/articles/323757-do-you-use-my-user-data-to-train-your-artificial-intelligence-models).
- **Conservation sans ZDR.** Un relevé d’Open Terms Archive de mai 2024 signale une conservation de 30 jours des requêtes API pour la surveillance des abus. Source : [Open Terms Archive](https://opentermsarchive.org/en/memos/mistral-ai-retains-api-prompts-and-outputs-for-30-days/). Cette durée **est à vérifier** dans les conditions en vigueur au moment de l’activation.

## 3. Recommandations avant activation

1. Ouvrir le compte Mistral au nom de l’établissement, et non à titre personnel. Signer ou accepter l’accord de traitement des données (DPA) de Mistral.
2. Refuser l’entraînement sur les données de l’espace de travail, et demander la rétention zéro.
3. Garder le modèle par défaut (`mistral-small-latest`) ou un modèle en disponibilité générale. Éviter les modèles Labs ou en préversion, que la ZDR ne couvre pas.
4. Fixer des plafonds de jetons adaptés au budget. Renseigner les tarifs officiels pour suivre le coût estimé.
5. Informer les élèves (mention d’information RGPD) : usage facultatif, données envoyées, destinataire, et consigne de ne saisir aucune donnée personnelle.
6. Inscrire le traitement au registre de l’établissement, après avis du DPO.

L’espace E4 reste entièrement utilisable sans IA en ligne : le refus ou le retrait de l’autorisation n’empêche aucune activité.

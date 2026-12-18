# CP5LabStudio : consignes aux étudiants pour réviser l'E4

Version de référence : 5.6. Fiche à distribuer aux étudiants de BTS CIEL option A (informatique et réseaux).

## Ce que fait la plateforme

CP5LabStudio vous fait réviser la partie physique de l'épreuve E4 du BTS CIEL, option informatique et réseaux. Tout se passe à une seule adresse : **http://localhost:8087**. La plateforme fonctionne sur votre PC, sans compte et sans Internet. Aucune de vos réponses n'est envoyée.

Vous y trouvez :

- un positionnement, puis un parcours de révision fait pour vous ;
- un cours par notion, avec des exemples résolus et des QCM ;
- des exercices corrigés automatiquement ;
- le laboratoire : des missions en contexte industriel avec des bancs de mesure simulés ;
- des sujets blancs avec corrigé et barème ;
- les annales officielles E4 ;
- un bilan à remettre à votre professeur.

## Lancer la plateforme sur son PC

Il faut Docker Desktop, installé et démarré (la baleine est visible dans la barre des tâches). La première fois, une connexion Internet est nécessaire pour télécharger l'image.

1. Ouvrez PowerShell.
2. Lancez la plateforme avec cette commande, en une seule ligne :

```
docker run -d --name e4 --read-only -p 127.0.0.1:8087:8080 --entrypoint python3 neodarwin/cp5labstudio:5.6 -BS /app/e4/serveur.py
```

3. Ouvrez votre navigateur à l'adresse **http://localhost:8087**. Écrivez bien « localhost » : toute autre adresse est refusée.
4. Les fois suivantes, il suffit de taper `docker start e4` puis d'ouvrir la même adresse.
5. Pour arrêter la plateforme : `docker stop e4`.

Pour passer à une nouvelle version annoncée par votre professeur (ici 5.7), remplacez le conteneur. Votre progression gardée dans le navigateur n'est pas perdue.

```
docker rm -f e4
docker run -d --name e4 --read-only -p 127.0.0.1:8087:8080 --entrypoint python3 neodarwin/cp5labstudio:5.7 -BS /app/e4/serveur.py
```

Sur un poste de la salle où votre professeur a déjà installé CP5LabStudio, ouvrez simplement http://localhost:8087.

## Le parcours en 7 étapes

Suivez les étapes dans l'ordre affiché sur la page d'accueil. Comptez 20 à 40 minutes par séance de travail.

1. **Se positionner** (menu Positionnement, 15 à 25 min). Choisissez le positionnement rapide (13 notions). Répondez seul, sans cours ni calculatrice en ligne, avec la valeur et son unité (par exemple 12,5 kHz). Si vous ne savez pas, cliquez sur « Je ne sais pas » : le positionnement ne vous note pas, il sert à construire votre parcours.
2. **Suivre mon parcours** (menu Mon parcours). Il classe les notions à retravailler, de la plus utile à la moins utile pour l'épreuve. Un prérequis non maîtrisé passe toujours en premier. Les anneaux indiquent votre maîtrise de chaque notion.
3. **Apprendre le cours** (menu Notions et cours, puis cliquez sur une notion). Pour chaque notion, lisez « L'essentiel », puis la démonstration. Faites ensuite l'exemple résolu sur papier avant d'afficher chaque étape. Terminez par le QCM : 4 sur 4 signifie que la notion est comprise. Sinon, relisez la partie « Erreurs fréquentes et remédiation ». La fiche « L'essentiel » s'imprime pour vos révisions.
4. **Pratiquer en laboratoire** (menu Laboratoire). Les missions mettent la notion en situation sur un banc simulé (data center, usine, réseau radio…).
5. **S'entraîner** (depuis Mon parcours ou la fiche d'une notion). Les valeurs changent à chaque tirage. Le bouton « Valider » vérifie votre réponse et son unité. L'aide se dévoile en 7 étapes : essayez de n'ouvrir que ce qu'il faut. Une réponse juste obtenue après plus de 4 étapes d'aide compte pour moitié dans votre maîtrise.
6. **Passer un sujet blanc** (Mon parcours, bouton « Générer mon sujet blanc ciblé »). Le sujet IR de 1 h 30 porte sur vos notions prioritaires. Traitez-le sur copie, en temps limité, puis comparez avec le corrigé. Notez son code (par exemple IR-3A7F) : il redonne exactement le même sujet. Le menu Sujets blancs propose aussi des sujets au hasard et les annales officielles adaptées.
7. **Faire mon bilan** (menu Bilan). Voir plus bas.

Refaites le positionnement toutes les deux ou trois semaines pour mesurer vos progrès.

## Garder sa progression

Par défaut, rien n'est conservé : fermer ou recharger la page efface la séance. Deux façons de ne rien perdre :

- **Sur votre propre PC** : cochez « Garder ma progression sur cet ordinateur » sur la page d'accueil. Votre positionnement, vos exercices et vos QCM restent alors dans votre navigateur, sans votre nom, et ne sont jamais envoyés. Le bouton « Effacer ma progression » supprime tout.
- **Sur un poste partagé** (salle de TP, CDI) : ne cochez pas la case. En fin de séance, allez dans Bilan et cliquez sur « Exporter le fichier de reprise (.json) ». Enregistrez ce fichier sur votre clé USB ou votre espace personnel. À la séance suivante, ouvrez Bilan et choisissez ce fichier dans « Reprendre un bilan ».

Ne modifiez pas le fichier de reprise : la plateforme le détecte et l'indique sur le bilan.

## Envoyer son bilan par PRONOTE

Votre professeur suit votre travail à partir des bilans que vous lui envoyez. Aucune donnée ne lui parvient autrement.

1. Ouvrez le menu **Bilan** et tapez votre nom dans le champ prévu (il ne sert qu'à l'impression et au fichier exporté).
2. Cliquez sur « Imprimer ou enregistrer en PDF », puis choisissez « Enregistrer au format PDF » comme imprimante.
3. Cliquez sur « Exporter le fichier de reprise (.json) ».
4. Déposez les deux fichiers dans PRONOTE, à l'endroit et à la date indiqués par votre professeur (travail à rendre ou messagerie).

Le bilan indique votre maîtrise par notion, vos résultats au positionnement, aux exercices et aux QCM, ainsi que vos priorités de travail.

## Règles d'usage de l'assistant IA

L'assistant IA est facultatif. Il n'est disponible que si votre professeur l'a installé ; sinon la page Assistant affiche « indisponible » et tout le reste fonctionne normalement.

- **Il sert à** obtenir un indice, une explication de méthode ou une réponse à une question de cours. Il cite ses sources (annales, cours) : ouvrez-les.
- **Il ne sert pas à** faire vos calculs ni à vous noter. L'IA peut se tromper, surtout sur les valeurs numériques.
- **Vérifiez toujours** un résultat numérique avec le bouton « Valider » de l'exercice : c'est lui qui fait foi, pas l'IA.
- **Demandez d'abord un indice** plutôt qu'une explication complète : vous apprenez davantage en finissant le calcul vous-même.
- **N'écrivez aucune donnée personnelle** dans vos questions (nom, adresse, identifiants).
- **L'IA en ligne** (case à cocher sous la question) n'existe que si votre professeur l'a activée. Elle envoie votre question à un service externe hébergé dans l'Union européenne. Cochez-la seulement si nécessaire : elle se décoche après chaque envoi.
- Le jour de l'épreuve, vous n'aurez pas d'assistant : entraînez-vous aussi sans lui.

## En cas de problème

| Ce que vous voyez | Que faire |
| --- | --- |
| La page ne s'ouvre pas | Vérifiez que Docker Desktop est démarré, puis tapez `docker start e4`. |
| « The container name "/e4" is already in use » | La plateforme est déjà installée : tapez `docker start e4`. |
| Page blanche ou « 403 » | Utilisez exactement http://localhost:8087 (pas l'adresse IP du PC). |
| Un PDF d'annale ne s'ouvre pas | Les PDF officiels ne sont pas dans l'image : consultez le sujet sur le site éduscol STI ou demandez-le à votre professeur. |
| Le laboratoire propose un diagnostic | Cliquez sur « Passer le diagnostic » : votre positionnement se fait dans l'espace E4. |
| Progression perdue | Reprenez votre dernier fichier de reprise (.json) dans Bilan. |

En cas d'erreur dans un cours, un exercice ou un corrigé, notez la notion, la question et la valeur, et signalez-la à votre professeur : le contenu de la plateforme est encore en cours de validation.

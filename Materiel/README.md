# Mesures réelles · ESP32 et Arduino

Depuis la version 4.2, trois TP acceptent des mesures venues d'une vraie carte par **Web Serial** : la carte, branchée en USB, envoie une ligne de texte par mesure et le banc Web trace les points et les compare au modèle.

| Mission | Carte | Croquis | Ce que le banc calcule |
|---|---|---|---|
| Circuit RC | Arduino Uno (ou ESP32) | `arduino/rc_charge` | τ mesuré à 63 %, comparaison à R·C réglé sur le banc (± 10 %) |
| Chambre froide | ESP32 + LM35 | `esp32/temperature` | moyenne, écart-type, uA, uB de la sonde, résultat T ± U (k = 2) |
| Baie ventilée | ESP32 + LM35 + ventilateur 12 V | `esp32/ventilation` | température stabilisée, erreur statique, α mesuré et α attendu |

## Utilisation

1. Téléversez le croquis avec l'IDE Arduino (cartes « Arduino AVR » ou « esp32 » d'Espressif, cœur 2.x ou 3.x).
2. Lancez le laboratoire (`docker run -p 8086:8080 …`) et ouvrez **http://localhost:8086** dans **Chrome ou Edge sur ordinateur**. Web Serial n'existe ni dans Firefox, ni dans Safari, ni sur mobile, et il exige localhost ou HTTPS.
3. Dans le TP, cliquez sur « Connecter la carte » et choisissez le port série. Fermez auparavant le moniteur série de l'IDE, qui bloque le port.
4. « Lancer la mesure » envoie la commande au croquis (GO pour le RC, consigne et Kp pour la ventilation).

Sans carte, « Simuler une carte » rejoue des lignes identiques à celles du croquis, avec le bruit et le quantum du CAN.

## Format des lignes

- `temps_ms;valeur` ou `temps_ms;valeur1;valeur2`, 115 200 bauds, fin de ligne `\n`.
- Le séparateur peut être `;`, une tabulation ou une virgule ; avec `;`, la virgule décimale est acceptée.
- Une ligne qui commence par `#` est un message affiché dans le banc ; `# start` efface les points pour un nouvel essai.

## Confidentialité

Le navigateur demande à l'utilisateur de choisir le port : la page ne peut ouvrir aucune carte d'elle-même. Les points restent dans la mémoire de l'onglet, rien n'est enregistré ni transmis, et « Fin de séance » les efface. Le serveur Docker ne voit jamais la carte.

La CI compile les croquis à chaque push : `rc_charge` pour Arduino Uno et ESP32, `temperature` et `ventilation` pour ESP32 (cœur Espressif). Le câblage reste à vérifier sur table avant la séance.

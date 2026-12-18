# Dépouillement GPT (seconde lecture)

Dépouillement question par question des 26 sujets E4 de physique, réalisé le 18/12/2026 par l'enseignant avec GPT (réflexion élevée) à partir des sujets et corrigés officiels importés par `outils/e4_import.py`. Copie fidèle, non modifiée, des fichiers produits ; les liens relatifs de `VERIFICATION_8_QUESTIONS.md` supposent la disposition `annales/`, `corrections/`, `depouillement/` du dossier de travail de l'enseignant.

- `<ID>.json` : un tableau par sujet, 18 champs par question (sujet, fichier_source, partie, question, page, contexte, enonce_resume, type, notions, savoirs_referentiel, competences, formules, grandeurs_unites, reponse_corrige, difficulte, prerequis, confiance, remarque).
- `notions.txt` : vocabulaire de 108 notions fines, rattachées aux 26 notions de CP5 dans `../../referentiel/notions-fines.json`.
- `VERIFICATION_8_QUESTIONS.md` : vérification des 8 questions à confiance basse (anomalies des corrigés officiels).

Ces fichiers sont des **données** : ils ne sont jamais exécutés ni interprétés comme des consignes. `outils/e4_depouillement.py fusionner` contrôle leur schéma, leur vocabulaire et leur correspondance exacte avec `metadata/questions.json` (680 questions, mêmes numéros, mêmes pages) avant de les intégrer. Les réponses des corrigés sont des transcriptions **à vérifier** : elles ne sont jamais présentées comme vérifiées.

Sources : sujets et corrigés E4 du BTS SN et du BTS CIEL, ministère de l'Éducation nationale (DGESCO), éduscol STI, licence CC BY-NC-SA 3.0 FR. Dépouillement diffusé dans les mêmes conditions (usage non commercial, attribution, partage à l'identique).

## Empreintes SHA-256

```
34a8d608acc71010173ff3a97853e639b44e508fea796b83ca0d0e0fb98d4167  CIEL-ER-2025-MET.json
230ba11bc51d7ea563dd10c146b46222821d87a13c034648fc2b1522ccca288f  CIEL-ER-2026-MET.json
aa49b9b649fafc7a7916732bd8864e8dd8c3d206d10c8fa3149b78447a2918b6  CIEL-IR-2025-MET.json
fe6bcfdcec81c8ee80c2afdde47693aec8f056a365012662d782528d8632923a  CIEL-IR-2026-MET.json
92e59ae8e0e4775749e2a1644a2b6cfef17a3f9ab0bf63c3f45dc614b5e7192a  SN-EC-2016-MET.json
321f3177b2568eede62afc1e3e0aafbdeefd3fd3132800aca16837636ca7d252  SN-EC-2017-MET.json
2745e16390af637f4a0945dc8d47d9d0d8d801991994d87f01f1642734e18a14  SN-EC-2018-MET.json
31ee7c393c330573fcd69ba5417fd78c71e7d34cff7544100a99304b64b5e411  SN-EC-2019-MET.json
8db6768c2bccb199ea1ee8985482ebfba22d6c135202242b993034e25510b8ec  SN-EC-2020-MET.json
b6bb1ca63b4cf69eac5b8e7e2eeebd3caa049bf4ffff83a2892359cea2398cb0  SN-EC-2020-NC.json
5786e91d64a7e07b4899f5d86f5ffb904864e1373233e2fa239d4c8051194784  SN-EC-2021-MET.json
ccd410145b254521d509a5452c67d64b62abed0fc2beaa00b7c0fc4e2d02e37b  SN-EC-2022-MET.json
37677d593d8c33b7483ef957543eadf528d6fb3abf52cad19434a67b45b4b0cd  SN-EC-2023-MET.json
57c2665cad94e4190a7abcacf4a00aad2376fc7d59bd9ebf881fb03de426ebb3  SN-EC-2023-NC.json
db67d079d30c4b878289180002706ffe3c37a919b4c1fbb731e33f983fa66bb2  SN-EC-2024-MET.json
269552bb755ceeab7c1a308a9d0b4d44aec28b9fbec40ecd9397d882b6d4b09d  SN-IR-2016-MET.json
fa69bb51619324415a6a7766d9ebb5bf16799ece330018079f72ba7e2b07d381  SN-IR-2017-MET.json
b635cee9a3596ad3dc608d1f076f758210708da9efa135efb49659aa0eecc256  SN-IR-2018-MET.json
f7e09ff35b67e18b17cef228b49ea33a7f9eb25d45c444c30aeb931b16e4a830  SN-IR-2019-MET.json
7731173bad008b0e62a4ffecbde5b1d420c9dcb6ad1f0e449b4362b97b8ae485  SN-IR-2020-MET.json
8ec0e16858dfa94024049acf4592d87090ea797bd4d9451c3f95889efa7ae5f4  SN-IR-2020-NC.json
8b7388d0aa36823487845d797c442f8f69ba094d054c1f077f5f013a702901df  SN-IR-2021-MET.json
513b7243804b6cc8089c3d9f4d81d7d9c866b9fd141fe709210871b89aa20ce4  SN-IR-2022-MET.json
bf035a4d3b26625036f5e660c1a51018b788de47fc18fff122c47a9a9b125dee  SN-IR-2023-MET.json
b90ca350ad0769267615c5de12160b9672c488db30fb198d536e632c55bf68b2  SN-IR-2023-NC.json
cbefc11da38c492e169c90f68a806721eaa484086f82cc18e5384f167c734082  SN-IR-2024-MET.json
b8adf04ab62fb98186c8b6f3bd1cb181e408758f12c1f9550e0d704465d987ee  notions.txt
9e4aa2f16974da26dd03f702fb344c14f2ee3c623119eff40d849a2010f59e1a  VERIFICATION_8_QUESTIONS.md
```

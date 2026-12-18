# Physique E4 — Vérification des huit questions à confiance basse

Les cinq sujets, les cinq corrigés et le document réponse du GPS ont été comparés octet par octet aux fichiers publiés par éduscol STI. Les onze fichiers concordent. Les anomalies figurent dans les documents diffusés. Les pages indiquées ci-dessous sont celles des PDF, comptées à partir de 1.

Les résultats de cette note sont des **vérifications pédagogiques**. Les JSON conservent les valeurs du corrigé et les signalements d’origine. La Q66 de 2022 reste à `null` car sa case est vide.

| Sujet | Question | Résultat à retenir | Diagnostic |
|---|---|---|---|
| SN IR 2016 MET | Q37 | ≈ 0,040 V en sortie à 50 Hz | La seconde amplitude imprimée est dix fois trop faible. |
| SN IR 2019 MET | Q39 | 19yₙ = 17yₙ₋₁ + xₙ + xₙ₋₁ | Le corrigé remplace la sortie retardée par l’entrée courante. |
| SN EC 2020 MET | Q44 | 22 010 km | Unité erronée dans le PDF. |
| SN EC 2020 MET | Q45 | ≈ 25 200 km et 84,0 ms sur le dessin | Les 25 350 km du corrigé conduisent à 84,5 ms. La longueur imprimée pose problème. |
| SN IR 2020 NC | Q47 | ≈ 9,35 µm, soit ≈ 9 350 nm | Un zéro manque dans la conversion en nanomètres. |
| SN IR 2020 NC | Q50 | 77,3 cm au-dessus du fond | La tangente doit utiliser 14,5°. |
| SN EC 2022 MET | Q65 | 1,54 MHz | La borne basse de la figure est 209,17 MHz. |
| SN EC 2022 MET | Q66 | ≈ 1 kHz entre deux porteuses | Résultat déduit des figures et confirmé par Q67 et Q68. |

## SN IR 2016 · Métropole

### Q37 — Atténuation du parasite à 50 Hz

Les figures 2 et 3 donnent une amplitude d’entrée de 0,40 V autour d’une moyenne de 3,4 V. La Q48 du corrigé reprend aussi 0,40 V. La figure 5 indique environ −20 dB à 50 Hz. Pour un rapport de tensions, le facteur vaut 10^(−20/20) = 0,10. L’amplitude en sortie vaut donc **0,040 V, soit 40 mV**.

Le corrigé écrit d’abord 0,04 V puis 0,004 V. Cette seconde valeur impliquerait une division par 100. Avec le modèle RC du premier ordre et la coupure de 5 Hz de la Q35, le calcul donne 0,40/√(1 + (50/5)²) ≈ 0,0398 V. La réponse attendue à la question est **oui**, le filtre atténue d’au moins un facteur dix.

[Sujet p. 6](sources/SN-IR-2016-MET/%C3%89preuve%20E4%20BTS%20SN%20IR%202016%20-%206%20-%20Partie%202%20Sciences%20physiques.pdf#page=6) · [Corrigé p. 2](../corrections/SNIR/2016/SN-IR-2016-MET/7958-correction-ir-pa.pdf#page=2) · [Sujet éduscol (ZIP)](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/7958/7958-epreuve-e4-bts-sn-ir-2016-sujet.zip) · [Corrigé éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/7958/7958-correction-ir-pa.pdf#page=2) · [Signal d’entrée p. 5](sources/SN-IR-2016-MET/%C3%89preuve%20E4%20BTS%20SN%20IR%202016%20-%206%20-%20Partie%202%20Sciences%20physiques.pdf#page=5) · [Contrôle par Q48 p. 4](../corrections/SNIR/2016/SN-IR-2016-MET/7958-correction-ir-pa.pdf#page=4)

## SN IR 2019 · Métropole

### Q39 — Récurrence du filtre

Le sujet donne T(z) = Y(z)/X(z) = (1 + z⁻¹)/(19 − 17z⁻¹). Le produit en croix donne (19 − 17z⁻¹)Y(z) = (1 + z⁻¹)X(z). Chaque facteur z⁻¹ représente un retard d’un échantillon.

**yₙ = (17/19)yₙ₋₁ + (1/19)(xₙ + xₙ₋₁)**

Le sujet emploie les arrondis 0,89 et 0,053. La ligne Q39 du corrigé contient 0,89xₙ à la place de 0,89yₙ₋₁. La justification de Q40, le retour sur le schéma de Q41 et le calcul de Q42 confirment la présence de la sortie retardée. Le coefficient 1/19 ≈ 0,0526316 s’arrondit à 0,053 au millième. La valeur 0,052 du corrigé correspond à une troncature. Pour les calculs successifs, les fractions exactes évitent le cumul des écarts.

[Sujet p. 18](../annales/SNIR/2019/SN-IR-2019-MET/11604-bts-sn-2019-e4-sujet-snir.pdf#page=18) · [Corrigé p. 10](../corrections/SNIR/2019/SN-IR-2019-MET/11604-bts-sn-2019-e4-elements-de-correction-snir.pdf#page=10) · [Sujet éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/11604/11604-bts-sn-2019-e4-sujet-snir.pdf#page=18) · [Corrigé éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/11604/11604-bts-sn-2019-e4-elements-de-correction-snir.pdf#page=10) · [Schéma de Q41 p. 12](../corrections/SNIR/2019/SN-IR-2019-MET/11604-bts-sn-2019-e4-elements-de-correction-snir.pdf#page=12)

## SN EC 2020 · Métropole

### Q44 — Distance du premier satellite

Le sujet fixe c = 3,00 × 10⁸ m/s et Δt₁ = 73,3667 ms. Le trajet est simple, du satellite au récepteur. On obtient d₁ = cΔt₁ = 22 010,01 km, soit **22 010 km** au kilomètre près. La valeur numérique est correcte. Le PDF affiche « kN », unité de force incompatible avec une distance. L’origine typographique de cette anomalie reste indéterminée.

### Q45 — Mesure du second trajet et retard

Le document DR-SP1 porte l’échelle **1 cm pour 2 800 km**. La mesure entre les centres des points S₂ et P sur la page du PDF à taille réelle donne environ 9,00 cm. La distance et le retard dépendent du relevé retenu.

| Point de départ | Distance | Retard à 300 000 km/s |
|---|---:|---:|
| Mesure du dessin original, ≈ 9,00 cm | ≈ 25 200 km | ≈ 84,0 ms |
| Distance donnée par le corrigé | 25 350 km | 84,5 ms |
| Longueur de 8,45 cm du corrigé appliquée à l’échelle imprimée | 23 660 km | ≈ 78,9 ms |

La distance de 25 350 km correspondrait à environ 9,05 cm sur le document, soit un écart d’environ un demi-millimètre avec la mesure du dessin. La mention « 8,45 cm » est incompatible avec cette conversion. Le PDF affiche aussi « Ns » pour le retard. **L’unité cohérente est la milliseconde.** Pour une copie, la méthode défendable consiste à vérifier l’échelle du tirage, la mesure du segment et le calcul Δt₂ = d₂/c. Une réponse voisine de 84 ms est cohérente avec le tracé.

[Sujet p. 8](../annales/SNEC/2020/SN-EC-2020-MET/12836-bts-sn-2020-e4-metropole-sujet-snec.pdf#page=8) · [Corrigé p. 10](../corrections/SNEC/2020/SN-EC-2020-MET/12836-bts-sn-2020-e4-metropole-elements-de-correction-snec.pdf#page=10) · [Sujet éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/12836/12836-bts-sn-2020-e4-metropole-sujet-snec.pdf#page=8) · [Corrigé éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/12836/12836-bts-sn-2020-e4-metropole-elements-de-correction-snec.pdf#page=10) · [Célérité p. 7](../annales/SNEC/2020/SN-EC-2020-MET/12836-bts-sn-2020-e4-metropole-sujet-snec.pdf#page=7) · [DR-SP1 p. 1](../annales/SNEC/2020/SN-EC-2020-MET/12836-bts-sn-2020-e4-metropole-partie-physique-documents-reponses-snec.pdf#page=1) · [DR-SP1 éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/12836/12836-bts-sn-2020-e4-metropole-partie-physique-documents-reponses-snec.pdf)

## SN IR 2020 · Nouvelle-Calédonie

### Q47 — Maximum d’émission thermique

Le sujet utilise T = 37 + 273 = 310 K et la loi de Wien λmax T = 2,9 × 10⁻³ m·K. On trouve λmax ≈ 9,35 × 10⁻⁶ m, soit **9,35 µm ≈ 9 350 nm**. Le corrigé utilise 310,15 K et obtient la même valeur arrondie en micromètres. Ses 935 nm correspondraient à 0,935 µm. Pour le choix du filtre en Q49, il faut lire la figure 10 au voisinage de 9,35 µm.

### Q50 — Hauteur de caméra

Sur la figure 11, l’angle total vaut 29° et la largeur au fond de l’enceinte vaut 40 cm. Le demi-angle est 14,5° pour une demi-largeur de 20 cm. Ainsi **h = 20/tan(14,5°) ≈ 77,3 cm**, mesurés depuis le fond. Le corrigé donne le bon résultat final mais imprime 15,5° dans la tangente, ce qui conduirait à 72,1 cm. La valeur intermédiaire 0,26 est arrondie trop tôt pour retrouver exactement 77,3 cm.

[Sujet p. 17](../annales/SNIR/2020/SN-IR-2020-NC/12831-bts-sn-2020-e4-nouvelle-caledonie-sujet-snir.pdf#page=17) · [Corrigé p. 13](../corrections/SNIR/2020/SN-IR-2020-NC/12831-bts-sn-2020-e4-nouvelle-caledonie-elements-de-correction-snir.pdf#page=13) · [Sujet éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/12831/12831-bts-sn-2020-e4-nouvelle-caledonie-sujet-snir.pdf#page=17) · [Corrigé éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/12831/12831-bts-sn-2020-e4-nouvelle-caledonie-elements-de-correction-snir.pdf#page=13) · [Figure 11 et Q50 p. 18](../annales/SNIR/2020/SN-IR-2020-NC/12831-bts-sn-2020-e4-nouvelle-caledonie-sujet-snir.pdf#page=18)

## SN EC 2022 · Métropole

### Q65 — Largeur du spectre DAB+

Les marqueurs de la figure 6 sont **209,17 MHz et 210,71 MHz**. La différence vaut 1,54 MHz, soit 1 540 kHz. La ligne de calcul du corrigé omet le chiffre 7 de la borne basse. Avec 209,1 MHz, on obtiendrait 1,61 MHz. Le résultat final publié est confirmé par le graphique.

### Q66 — Espacement des sous-porteuses

La case Q66 est vide sur la page 9 du corrigé. La figure 5 représente 1 536 porteuses. Pour une estimation à partir de la largeur lue, 1 540 kHz répartis sur environ 1 536 intervalles donnent **environ 1 kHz**. La largeur lue sur un spectre ne donne pas une précision suffisante pour déterminer l’espacement à quelques hertz près.

La Q67 du corrigé donne Bₗ = 2Δf = 2 kHz, soit Δf = 1 kHz. La Q68 donne une durée utile de 1 ms, ce qui confirme Δf = 1/Tᵤ = 1 kHz. Le temps de garde de 246 µs intervient dans le débit effectif. La norme DAB en vigueur lors de l’épreuve indique également 1 536 porteuses actives et une durée utile de 1 ms en mode I. [ETSI EN 300 401 V2.1.1, § 14, tableau 22, p. 104](https://www.etsi.org/deliver/etsi_en/300400_300499/300401/02.01.01_60/en_300401v020101p.pdf#page=104)

[Sujet p. 22](../annales/SNEC/2022/SN-EC-2022-MET/14725-bts-sn-2022-e4-metropole-sujet-snec.pdf#page=22) · [Corrigé p. 9](../corrections/SNEC/2022/SN-EC-2022-MET/14725-bts-sn-2022-e4-metropole-elements-de-correction-snec.pdf#page=9) · [Sujet éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/14725/14725-bts-sn-2022-e4-metropole-sujet-snec.pdf#page=22) · [Corrigé éduscol](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/14725/14725-bts-sn-2022-e4-metropole-elements-de-correction-snec.pdf#page=9) · [Figures 5 et 6 p. 21](../annales/SNEC/2022/SN-EC-2022-MET/14725-bts-sn-2022-e4-metropole-sujet-snec.pdf#page=21) · [Q67 et Q68 p. 10](../corrections/SNEC/2022/SN-EC-2022-MET/14725-bts-sn-2022-e4-metropole-elements-de-correction-snec.pdf#page=10)

## Provenance

Ministère de l’Éducation nationale, Direction générale de l’enseignement scolaire, éduscol STI. Vérification pédagogique des annales E4. [Attribution et droits des documents tiers](../annales/ATTRIBUTION.md) · [CC BY-NC-SA 3.0 FR](https://creativecommons.org/licenses/by-nc-sa/3.0/fr/) · [Résumé du dépouillement](RESUME.md)

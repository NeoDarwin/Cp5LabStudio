"use strict";
const checks={
 rc:["Pour une charge de 2 V vers 6 V, quelle tension correspond à 95 % de la variation ?","V",5.8,0.005,"La variation totale vaut 4 V. Ajoutez 95 % de 4 V à la tension initiale de 2 V."],
 filter:["À 12 kHz d’échantillonnage, quelle fréquence réduite correspond à un parasite de 1,8 kHz ?","sans unité",.15,.0005,"Divisez la fréquence du parasite par celle de l’échantillonnage, dans la même unité."],
 wifi:["Un terminal reçoit −66 dBm. Sa sensibilité vaut −75 dBm. Quelle est la marge ?","dB",9,.01,"Soustrayez la sensibilité de la puissance reçue. Gardez les parenthèses autour du nombre négatif."],
 tdr:["Un écho revient après 120 ns. Le facteur de vélocité vaut 0,60. À quelle distance se situe le défaut ?","m",10.8,.01,"Multipliez 0,60 par 300 millions de mètres par seconde, puis par 120 ns converties en secondes. Divisez le trajet par deux."],
 eib:["Vous recevez 11000010, bit de poids faible en premier. Quelle est la valeur décimale de l’octet ?","décimal",67,0,"Les indices 0, 1 et 6 portent un 1. Additionnez leurs poids."],
 parking:["Une boucle de 5 m × 2 m comporte 3 spires. Quelle est son inductance avec L = P·(N² + N) ?","µH",168,0.5,"Le périmètre vaut 14 m. Multipliez-le par 3² + 3 = 12."],
 rs485:["On mesure Tb = 110 µs sur un bus prévu à 9 600 bit/s. Quel est l’écart relatif de débit, en % (avec son signe) ?","%",-5.3,0.05,"D = 1/110 µs ≈ 9 091 bit/s. Retranchez 9 600 puis divisez par 9 600."],
 lora:["À SF12 et BW = 125 kHz, quelle est la durée d’un symbole LoRa, en ms ?","ms",32.768,0.01,"Ts = 2^SF/BW = 4 096/125 000 s. Convertissez en millisecondes."],
 coldroom:["Un CAN 12 bits de référence 5 V mesure la tension d’un shunt de 250 Ω sur une boucle 4–20 mA calibrée de −50 à +50 °C. Quelle est sa résolution en °C ?","°C",0.031,0.002,"q = 5/4 096 V ; sensibilité = 250 × 0,016/100 = 0,04 V/°C ; résolution = q/sensibilité."],
 energy:["Une salle consomme 45 kW au total pour 30 kW de serveurs. Quel est son PUE ?","",1.5,0.01,"PUE = puissance totale / puissance informatique."],
 fiber:["Un pic de cassure revient 40 µs après l’impulsion dans une fibre d’indice 1,468. À quelle distance, en km ?","km",4.09,0.03,"d = c·Δt/(2n) avec c = 3 × 10⁸ m/s."],
 cooling:["Un ventilateur 12 V est commandé en MLI avec α = 0,35. Quelle est la tension moyenne, en V ?","V",4.2,0.05,"Umoy = α·U."],
 modulation:["Un modem 16-QAM fonctionne à 20 kBd. Quel est son débit binaire, en kbit/s ?","kbit/s",80,0.5,"n = log2 16 = 4 bits par symbole ; D = n·R."],
 antenna:["Une antenne d’impédance 75 Ω est reliée à un câble de 50 Ω. Quel est le ROS ?","",1.5,0.01,"Γ = (75 − 50)/(75 + 50) = 0,2 ; ROS = (1 + Γ)/(1 − Γ)."],
 conveyor:["Un hacheur sous 48 V, L = 2 mH, f = 10 kHz, fonctionne à α = 0,5. Quelle est l’ondulation du courant, en A ?","A",0.6,0.005,"ΔI = α(1 − α)·U/(L·f) = 0,25 × 48/(2 × 10⁻³ × 10⁴)."],
 pid:["En P seul, Kp = 1,5 %/°C et K = 2 °C/%. Quelle erreur statique pour un échelon de consigne de 30 °C, en °C ?","°C",7.5,0.05,"ε = E/(1 + K·Kp) = 30/(1 + 3)."],
 spectrum:["Une vibration de 700 Hz est échantillonnée à 1 kHz sans filtre. À quelle fréquence apparaît-elle dans le spectre, en Hz ?","Hz",300,0.5,"700 Hz dépasse fe/2 = 500 Hz : fa = |700 − 1 000|."],
 current:["Un serveur de 1,2 kW a un facteur de puissance de 0,96 sous 230 V. Quel courant efficace absorbe-t-il, en A ?","A",5.43,0.03,"I = P/(U·cos φ) = 1 200/(230 × 0,96)."],
 campus:["Un équipement doit garder au moins 8 dB de marge. La mesure donne 7,7 dB. Quel est l’écart signé à l’exigence ?","dB",-.3,.001,"Pour une limite basse, retranchez la limite de la mesure. Une valeur négative indique un manque."]
};
function equation(i,primary){
 return '<div class="equation'+(primary?' key':'')+'">'+mathML[i]+'</div>'
}
function readingBlock([type,item]){
 if(type==='image')return diagram(item);
 if(type==='*'||type==='=')return equation(item,type==='*');
 if(type==='table')return '<div class="scrolltab"><table>'+item.map((row,i)=>'<tr>'+row.map((v,j)=>{const t=i&&j?'td':'th';return '<'+t+(t==='th'?' scope="'+(i?'row':'col')+'"':'')+'>'+esc(v)+'</'+t+'>'}).join('')+'</tr>').join('')+'</table></div>';
 if(type==='h')return '<h3>'+esc(item)+'</h3>';
 return '<p'+(type==='!'?' class="point"':'')+'>'+esc(item)+'</p>'
}
// Pages du livret : une page par chapitre, dans l’ordre de cours.txt, plus la fiche finale (voir Edition/printbook.py).
function pdfPage(id){let p=1;for(const [k,v] of Object.entries(lessons)){if(k===id)return p;p+=v.length}return 1}
function pdfPages(){return Object.values(lessons).reduce((a,v)=>a+v.length,0)+1}
function reminder(id){
 return '<div class="recall">'+lessons[id].flatMap(p=>p.blocks.filter(b=>b[0]==='*')).map(readingBlock).join('')+link('cours/'+id,icon('book')+' Consulter le cours complet','jump')+'</div>'
}
const objectives={
 rc:['Préparation au sujet','Partir du schéma, établir la loi de charge et choisir une résistance.','Avant de lancer le banc, dessinez le circuit de mémoire. Quel composant impose la continuité de la tension ? Prévoyez le sens de variation du délai si R double.','Le condensateur garde sa tension au changement de consigne. À capacité constante, doubler R double τ et le délai à 95 %. La fréquence de coupure est divisée par deux.'],
 filter:['SN 2021 · Q35 à Q41','Passer des valeurs successives de la sonde au choix des coefficients du filtre.','Sur papier, prenez a = 0,25 et b = 0,75. La mémoire vaut 0 et les trois mesures valent 8. Calculez les trois sorties, vérifiez la stabilité et dites si le filtre conserve une entrée constante à long terme.','On obtient 2, puis 2 + 0,75 × 2 = 3,5 et enfin 2 + 0,75 × 3,5 = 4,625. La mémoire décroît car |0,75| < 1. Le gain continu vaut 0,25 / (1 − 0,75) = 1. La sortie tend donc vers 8. Pour juger du bruit, il faudra aussi calculer le gain dans la bande perturbée.'],
 wifi:['CIEL 2025 IR · Q65 à Q69 · SN 2021 · Q42 à Q45','Convertir une puissance, calculer une marge et décider où placer la borne.','Vous recevez −61 dBm à 15 m. La sensibilité vaut −72 dBm. Si vous doublez la distance en espace libre, les 6 dB de marge demandés seront-ils encore disponibles ?','La perte augmente de 20 log₁₀(2), soit environ 6,02 dB. La puissance reçue tombe à −67,02 dBm. Il reste 4,98 dB de marge. Il manque environ 1,02 dB.'],
 tdr:['CIEL 2025 IR · Q60 à Q64 · SN 2021 · Q46 à Q50','Lire une trace, identifier le type de défaut et le situer sur le câble.','Le front part à 20 ns. Un écho inversé apparaît à 100 ns. La vitesse vaut 200 millions de mètres par seconde. Situez le défaut et nommez la panne probable.','Le trajet dure 100 − 20 = 80 ns. Il mesure 200 × 10⁶ × 80 × 10⁻⁹ = 16 m. Le défaut se trouve à 8 m. Dans le modèle du banc, une réflexion totale inversée correspond à un court-circuit. Un écho partiel négatif indique seulement une baisse d’impédance.'],
 eib:['CIEL 2025 IR · Q54 à Q59 · SN 2021 · Q51 à Q54','Lire la capture dans le bon sens et vérifier le débit, la valeur et la parité.','Huit bits utiles arrivent dans cet ordre, b0 en premier, 10110000. Retrouvez l’octet en hexadécimal et le bit de parité paire.','En écrivant b7 en premier, on lit 0000 1101. Le premier groupe vaut 0, le second 8 + 4 + 1 = 13, soit D. L’octet est 0x0D. Trois bits valent 1, il faut donc ajouter un 1 pour avoir un total pair.'],
 parking:['CIEL 2025 IR · Q46 à Q53 · ER · Q47 à Q60','Dimensionner la boucle, calculer la fréquence de l’oscillateur et conclure sur la détection.','Une boucle de 3 m × 2 m comporte 4 spires et un condensateur de 150 nF. Calculez L, f0, puis la fréquence quand un véhicule réduit L de 1 %.','P = 10 m et L = 10 × (16 + 4) = 200 µH. f0 = 1/(2π√(200 × 10⁻⁶ × 150 × 10⁻⁹)) ≈ 29,06 kHz. Avec L × 0,99, f1 = f0/√0,99 ≈ 29,21 kHz, soit environ 146 Hz de plus.'],
 rs485:['CIEL 2025 IR · Q54 à Q64','Séparer une erreur de configuration d’un défaut de câble, chiffres à l’appui.','Sur un bus à 9 600 bit/s, quatre bits identiques durent 432 µs. Un écho de même signe revient 3,5 µs après l’impulsion, avec v = 2,0 × 10⁸ m/s. Concluez.','Tb = 432/4 = 108 µs, donc D ≈ 9 259 bit/s et l’écart vaut −3,55 % : la configuration est dans la tolérance. L’écho positif indique une coupure à 2,0 × 10⁸ × 3,5 × 10⁻⁶ / 2 = 350 m. Il faut réparer le câble puis refaire les deux tests.'],
 lora:['CIEL 2025 IR · Q65 à Q69 · ER · Q61 à Q80','Justifier le choix d’un facteur d’étalement par un bilan de liaison chiffré.','Un capteur émet 14 dBm avec une antenne de 0 dBi vers une passerelle de 6 dBi, à 8 km et 868 MHz. La végétation ajoute 35 dB. Quel est le plus petit SF utilisable ? Combien dure une trame de 25 octets à SF10 et quel intervalle impose le rapport cyclique de 1 % ?','FSL = 32,45 + 20 log 868 + 20 log 8 ≈ 109,3 dB, donc PR = 14 − 109,3 − 35 + 6 ≈ −124,3 dBm. SF7 (−123 dBm) échoue ; SF8 (−126 dBm) passe avec 1,7 dB de marge seulement : SF9 ou SF10 sont plus sûrs. À SF10, Ts = 8,192 ms et la trame compte 12,25 + 38 symboles, soit environ 0,41 s ; il faut attendre au moins 41 s entre deux trames.'],
 coldroom:['CIEL · Acquérir l’information · Incertitudes','Dimensionner une chaîne d’acquisition et exprimer un résultat de mesure avec son incertitude.','Un transmetteur 0…+100 °C alimente un shunt de 100 Ω lu par un CAN 10 bits de référence 2,5 V. Calculez le courant et le code à 37 °C, puis la résolution. La sonde de classe A donne ± 0,224 °C et 10 mesures ont un écart type de 0,05 °C : donnez U.','I = 4 + 16 × 0,37 = 9,92 mA, U = 0,992 V, q = 2,5/1 024 ≈ 2,44 mV, N = 406. Sensibilité = 100 × 0,016/100 = 0,016 V/°C, résolution ≈ 0,153 °C. uA = 0,05/√10 ≈ 0,016 °C, uB sonde = 0,224/√3 ≈ 0,129 °C, uB CAN = 0,153/√12 ≈ 0,044 °C ; uc ≈ 0,137 °C et U ≈ 0,27 °C.'],
 energy:['CIEL · Utiliser l’information · Énergie','Chiffrer la consommation d’un système d’information et justifier une mesure de sobriété.','Une salle de 12 kW informatiques a un onduleur à 92 % et une climatisation de COP 2,5 ; l’éclairage consomme 0,5 kW. Calculez le PUE et le coût annuel à 0,20 €/kWh. Un capteur émet 40 mA pendant 0,2 s toutes les 10 min et dort à 10 µA : quelle autonomie avec une pile de 3 600 mAh (80 % utiles) ?','Pond = 12/0,92 ≈ 13,04 kW, Pfroid ≈ 5,22 kW, Ptotale ≈ 18,76 kW, PUE ≈ 1,56 et coût ≈ 18,76 × 8 760 × 0,20 ≈ 32 900 €. Imoy = (40 × 0,2 + 0,010 × 599,8)/600 ≈ 0,0233 mA ; t = 2 880/0,0233 ≈ 123 400 h ≈ 14 ans.'],
 fiber:['CIEL · Transporter l’information · Support optique','Justifier une liaison optique par un bilan chiffré et localiser un défaut.','Une liaison de 2,5 km en multimode OM3 à 850 nm (3 dB/km) compte 4 connecteurs et 1 soudure. Le SFP émet −6 dBm, sa sensibilité vaut −17 dBm. La liaison fonctionne-t-elle avec 3 dB de marge ? Quelle fibre proposer ?','A = 7,5 + 2 + 0,1 = 9,6 dB, PR = −15,6 dBm, marge = −15,6 + 17 − 3 = −1,6 dB : la liaison n’est pas garantie. En monomode à 1 310 nm, A = 0,875 + 2,1 ≈ 3 dB et la marge vaut 5 dB.'],
 cooling:['CIEL · Utiliser l’information · Commande et régulation · Option ER','Régler une commande MLI en boucle fermée et dimensionner l’électronique associée.','Une sonde de 10 mV/°C doit couvrir 0 à 60 °C sur un CAN 0–3,3 V. Quel gain maximal pour l’AOP ? Avec R1 = 10 kΩ, quelle R2 normalisée ? La carte consomme 0,3 A sous 5 V à partir de 24 V : puissance dissipée par un régulateur linéaire ?','À 60 °C, la sonde donne 0,6 V ; G ≤ 3,3/0,6 = 5,5. R2 ≤ 45 kΩ : on choisit 39 kΩ (G = 4,9). Pd = (24 − 5) × 0,3 = 5,7 W : il faut un convertisseur à découpage.'],
 modulation:['CIEL · Transporter l’information · Modulations numériques','Choisir une modulation à partir du débit demandé, de la bande disponible et du rapport signal sur bruit.','Un canal radio de 12,5 kHz (β = 0,25) doit écouler 30 kbit/s. Le S/B mesuré vaut 20 dB. Quelle rapidité maximale ? Quelle modulation choisir parmi QPSK (10 dB), 16-QAM (17 dB) et 64-QAM (24 dB) ? Quelle est la capacité de Shannon du canal ?','Rmax = 12,5/1,25 = 10 kBd. QPSK donne 20 kbit/s, insuffisant ; 16-QAM donne 40 kbit/s avec 3 dB de marge de S/B : on la retient (64-QAM exigerait 24 dB). C = 12,5 × log2(1 + 100) ≈ 83 kbit/s : 40 kbit/s restent sous la limite.'],
 antenna:['CIEL 2025 ER · bilan de liaison et antennes · Transporter l’information','Choisir une antenne et son câble à partir d’un bilan de liaison en milieu urbain.','Une passerelle doit couvrir un capteur à 1 km en ville dense (n = 4, 31,2 dB à 1 m). Le capteur émet 14 dBm avec 0 dBi ; la sensibilité vaut −129 dBm. L’antenne de 60° × 12° (η = 0,7) est alimentée par 10 m de RG213 (22 dB/100 m) ; son impédance vaut 60 Ω. Calculez le gain, le ROS, puis la marge.','G = 10·log(0,7 × 41 253/720) ≈ 16,0 dBi. Γ = 10/110 ≈ 0,091, ROS ≈ 1,2, pertes de désadaptation ≈ 0,04 dB. Câble : 2,2 dB. L = 31,2 + 40 × 3 = 151,2 dB. PR = 14 + 16 − 0,04 − 2,2 − 151,2 ≈ −123,4 dBm, marge ≈ 5,6 dB : insuffisante pour 10 dB, il faut un SF plus élevé ou un meilleur emplacement.'],
 conveyor:['CIEL · Utiliser l’information · Chaîne d’action, actionneurs, conversion d’énergie','Dimensionner la commande d’un moteur à courant continu et d’un moteur pas à pas.','Un moteur (k = 0,1 V·s/rad, R = 1 Ω) entraîne un tapis par un réducteur N = 25 et un tambour de 4 cm de rayon. La charge impose 0,2 N·m au moteur. Quel courant ? Quelle tension pour 0,5 m/s ? Quel α sous 24 V ? Un pas à pas de 200 pas en demi-pas doit tourner de 90° en 0,2 s : quelle fréquence d’impulsions ?','I = 0,2/0,1 = 2 A. Ω = 25 × 0,5/0,04 = 312,5 rad/s, E = 31,25 V : U = 33,25 V dépasse 24 V, la vitesse est inaccessible ; au mieux α = 1 donne Ω = (24 − 2)/0,1 = 220 rad/s, soit 0,35 m/s. Pas à pas : 90° = 100 demi-pas, f = 100/0,2 = 500 Hz.'],
 pid:['CIEL ER · Utiliser l’information · Système en boucle fermée','Régler un correcteur PID et justifier sa stabilité par les marges.','Un procédé G(p) = 4/(1 + 10p)³ est régulé en P. Le pompage apparaît pour Ku = 2 avec une période Tu = 36 s. Donnez les réglages PID de Ziegler-Nichols. En P seul avec Kp = 1, quelle erreur statique pour un échelon de 20 °C ? La phase vaut −140° quand le gain vaut 0 dB : quelle marge de phase, et que conclure ?','Kp = 0,6 × 2 = 1,2 ; Ti = 36/2 = 18 s ; Td = 36/8 = 4,5 s. En P : ε = 20/(1 + 4 × 1) = 4 °C. Mφ = 180 − 140 = 40° : stable, mais sous les 45° usuels, la réponse dépassera nettement ; il faut réduire Kp ou augmenter Td.'],
 spectrum:['CIEL · Traiter l’information · Échantillonnage et analyse spectrale','Choisir les paramètres d’une acquisition et interpréter un spectre FFT.','Un ventilateur tourne à 2 940 tr/min avec 7 pales. Un défaut de roulement est attendu à 4,1 fois la rotation. Quelles fréquences surveiller ? On veut voir jusqu’à 400 Hz avec une résolution de 0,5 Hz : quelles fe et N (puissance de 2) ? Quel filtre placer avant le CAN ?','fr = 49 Hz ; pales 343 Hz ; roulement ≈ 201 Hz. fe > 800 Hz : avec fe = 1 024 Hz, N = 2 048 donne Δf = 0,5 Hz (2 s d’acquisition). Un passe-bas analogique (Butterworth, fc ≈ 400 Hz) atténue ce qui dépasse 512 Hz avant l’échantillonnage.'],
 current:['CIEL · Acquérir l’information · Capteur, conditionnement et conversion','Dimensionner la chaîne de mesure d’un courant alternatif jusqu’au CAN.','Un onduleur de 3 kW (cos φ = 0,9) est mesuré par un capteur à effet Hall de 66 mV/A, 2,5 V au repos. Quelle est la plage de tension du capteur ? Quel gain doit avoir un soustracteur recentré sur 1,65 V pour utiliser 90 % de la plage 0–3,3 V d’un CAN 12 bits ? Quelle résolution en ampères obtient-on ?','I = 3 000/(230 × 0,9) ≈ 14,5 A ; Î ≈ 20,5 A ; capteur 2,5 ± 1,35 V. Gain : 0,9 × 1,65/1,35 ≈ 1,1. Résolution : 0,806 mV/(1,1 × 0,066 V/A) ≈ 0,011 A.'],
 campus:['Synthèse · SN 2021 Q35 à Q54','Relier chaque décision à une mesure et rédiger un avis justifié.','Le délai maximal doit rester strictement inférieur à 5 ms. Le banc affiche 5,00 ms et le relevé non arrondi indique 5,003 ms. Quel avis écrivez-vous ?','Le relevé dépasse la limite de 0,003 ms, soit 3 µs. Émettez une réserve, proposez une résistance plus faible à capacité identique, puis demandez une nouvelle mesure du délai et un contrôle des rebonds.']
};
function reader(l){
 const [target,goal,prompt,answer]=objectives[l.id];
 const challenge='<h3>Essai sans aide</h3><p>'+esc(prompt)+'</p><details><summary>Comparer avec la correction détaillée</summary><p>'+esc(answer)+'</p></details>';
 const subject=(['wifi','tdr','eib'].includes(l.id)?'<a class="sourcebts" target="_blank" rel="noopener" href="https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/18615/18615-25cielaecri-sujet-et-documents-reponses-domaine-de-la-physique-ir.pdf">Sujet BTS CIEL 2025 IR · PDF en ligne ↗</a> ':'')+'<a class="sourcebts" target="_blank" rel="noopener" href="https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/13736/13736-bts-sn-2021-e4-metropole-sujet-snir.pdf">Sujet BTS SN IR 2021 · PDF en ligne ↗</a>';

 const [q,unit]=checks[l.id],chapters=lessons[l.id];
 const content=chapters.map((p,i)=>'<section id="part'+i+'" class="chapter"><div class="stepsline">Étape '+(i+1)+' sur '+chapters.length+'</div><h2>'+esc(p.title)+'</h2>'+p.blocks.map(readingBlock).join('')+(i<chapters.length-1?checkpoint(l.id,i):'')+'</section>').join('');
 const tools='<details class="mathbase" id="mathbase"><summary>'+icon('book',18)+' Bases du lycée · Unités et outils de calcul</summary>'+lessons.base.map(p=>'<h2>'+esc(p.title)+'</h2>'+p.blocks.map(readingBlock).join('')).join('')+'</details>';
 const test='<section class="chapter try" id="practice"><h2>À vous de calculer</h2><form autocomplete="off" spellcheck="false" id="tryform"><label for="tryval">'+esc(q)+'</label><div class="response"><input autocomplete="off" spellcheck="false" maxlength="50" required inputmode="decimal" id="tryval" placeholder="Résultat" autocomplete="off"><span>'+unit+'</span><button class="button">Vérifier</button></div><p id="verdict" aria-live="polite"></p></form><details><summary>Voir la méthode et le résultat</summary><p>'+esc(checks[l.id][4])+' <strong>'+fr(checks[l.id][2],4)+' '+unit+'</strong></p></details>'+challenge+'</section>';
 const route=chapters.map((a,i)=>'<button data-jump="part'+i+'"><span>'+(i+1)+'</span>'+esc(a.title)+'</button>').join('');
 const bank=l.id==='campus'?'<div class="links"><b>Revoir un cours</b>'+catalog.filter(b=>b.id!=='campus').map(b=>link('cours/'+b.id,b.topic)).join('')+'</div>':'';
 const action=link('tp/'+l.id,icon('flask')+' Passer au TP','button');
 return '<div class="reader"><article class="paper lesson"><div class="eyebrow">'+esc(l.name)+'</div><h1>'+esc(l.topic)+'</h1><p class="job">'+esc(l.job)+'</p><p class="goal"><b>'+esc(target)+'</b> '+esc(goal)+'</p>'+tools+'<label class="mobilechapter">Aller à une étape<select autocomplete="off" spellcheck="false" id="jumpselect"><option value="">Choisir une étape</option>'+chapters.map((p,i)=>'<option value="part'+i+'">'+(i+1)+' · '+esc(p.title)+'</option>').join('')+'<option value="practice">À vous de calculer</option></select></label>'+content+test+'<section class="chapter submit"><h2>Compte rendu attendu</h2><p>'+esc(l.deliver)+'</p>'+action+subject+'</section></article><aside><div class="paper coursebar"><img src="models/'+l.id+'.png" alt="'+esc(l.name)+'"><div class="sections"><b>Dans ce cours</b>'+action+'<a class="pdfbook" target="_blank" rel="noopener" href="CP5LabStudio_Cours.pdf#page='+pdfPage(l.id)+'">'+icon('print',17)+' Support de cours PDF · '+pdfPages()+' pages</a><div class="jumps">'+route+'<button data-jump="practice">À vous de calculer</button></div>'+bank+'</div></div></aside></div>'
}
function wireCourse(){
 wireDemos();wireQuestions();
 $('#jumpselect').onchange=e=>{if(e.target.value)$('#'+e.target.value).scrollIntoView();e.target.value=''};
 document.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=()=>$('#'+btn.dataset.jump).scrollIntoView({block:'start'}));
 const [q,unit,want,tol,hint]=checks[lab.id];
 $('#tryform').onsubmit=e=>{
  e.preventDefault();const raw=$('#tryval').value.replace(/\s/g,'').replace(',','.').replace('−','-'),val=Number(raw),ok=raw&&Number.isFinite(val)&&Math.abs(val-want)<=tol;
  $('#verdict').textContent=ok?'Exact. '+hint:!raw||!Number.isFinite(val)?'Entrez une valeur numérique sans unité.':'Reprenez le calcul. '+hint;
  $('#verdict').className=ok?'right':'retry';rememberAnswer('calc',{raw,ok:!!ok,feedback:$('#verdict').textContent})
 };
 $('#tryval').oninput=()=>$('#verdict').textContent=''
}
const knowledge={
rc:[
 ["Si la tension du condensateur est constante, quel courant le traverse ?","Un courant constant non nul","Un courant nul","Un courant qui augmente",1,"À capacité constante, une tension fixe signifie que la charge ne varie plus. Le courant vaut donc zéro."],
 ["Le générateur fournit 6 V et la résistance porte 1,5 V. Quelle tension reste sur C ?","4,5 V","7,5 V","1,5 V",0,"La maille donne 6 − 1,5 − uC = 0. Le nœud impose l’égalité des courants dans ce montage sans prélèvement."],
 ["Pourquoi parle-t-on du premier ordre ?","Il n’y a qu’une maille","Le circuit ne contient qu’une résistance","La dérivée la plus élevée est d’ordre 1",2,"L’ordre est déterminé par les dérivées de l’inconnue. Ici, seule sa première dérivée intervient."],
 ["Pourquoi la dérivée de la solution particulière est-elle nulle ici ?","Toute solution particulière est constante","L’entrée constante permet d’essayer une constante","On annule le courant à tout instant",1,"Seule la constante choisie pour la partie particulière a une pente nulle. La partie homogène décrit le transitoire."],
 ["Pour un départ à 4 V et une décharge vers 0 V, que reste-t-il après une constante de temps ?","Environ 1,47 V","Environ 2,53 V","0 V",0,"La tension restante vaut 4 fois exp(−1). Les 63,2 % correspondent à la variation déjà effectuée."],
 ["Quel terme rappelle l’état initial dans la transformée d’une dérivée ?","La fréquence de coupure","Le facteur RC","La valeur de départ soustraite à sU(s)",2,"La dérivée donne sU(s) moins la tension initiale. À tension initiale nulle, il ne reste que le produit."],
 ["Dans quelle condition écrit-on directement la sortie totale comme H(s)E(s) ?","Pour tout état initial","Quand le condensateur est initialement déchargé","Seulement à la coupure",1,"L’énergie initiale donne une contribution supplémentaire. La fonction de transfert est définie à état initial nul."],
 ["À la coupure, quelle amplitude reste-t-il pour une entrée sinusoïdale de crête 2 V ?","1 V","2 V","Environ 1,41 V",2,"Le gain vaut 1 sur racine de 2. La puissance sur une même résistance serait divisée par deux, pas l’amplitude."],
 ["Une période vaut 20 ms. Quelle est la fréquence de la troisième harmonique ?","150 Hz","60 Hz","16,7 Hz",0,"L’inverse de 0,020 s donne 50 Hz. Le rang 3 correspond à trois fois cette fréquence."],
 ["Pourquoi les fronts d’un créneau s’arrondissent-ils ?","Le filtre supprime seulement le continu","Les harmoniques rapides sont plus atténuées","La fréquence fondamentale double",1,"Les composantes de rang élevé participent aux fronts. Le passe-bas réduit leur amplitude."]
],
filter:[
 ["On démarre à 4 et on ajoute 2 à chaque étape. Que vaut u[2] ?","6","8","12",1,"Le départ est u[0] = 4. Le premier calcul donne 6. Le deuxième réutilise 6 pour obtenir 8."],
 ["Quelle valeur faut-il garder pour le calcul suivant ?","La nouvelle sortie","Toujours la première mesure","Le numéro du rang",0,"La sortie que l’on vient de calculer devient la sortie précédente au pas suivant."],
 ["Avec 8 kHz d’échantillonnage, combien de mesures obtient-on par période d’un signal de 2 kHz ?","16","2","4",2,"Une période du signal dure 0,5 ms. L’acquisition revient toutes les 0,125 ms."],
 ["Que fait la multiplication par z⁻¹ ?","Elle change le signe de chaque valeur","Elle retarde la suite d’un échantillon","Elle divise les valeurs par deux",1,"Chaque coefficient passe de son rang au rang suivant. Le produit traduit la mémoire d’un pas."],
 ["Quel couple est stable et conserve la moyenne ?","a = 0,3 et b = 0,7","a = 0,3 et b = 1,1","a = 0,3 et b = 0,5",0,"Le module de b doit être inférieur à 1. Le gain continu vaut 1 lorsque a + b = 1."],
 ["Quel est le module du nombre 5 + 12j ?","17","7","13",2,"Additionnez les carrés des deux coordonnées. La racine de 169 vaut 13."]
],
wifi:[
 ["Si l’on double la distance en espace libre, que devient la puissance reçue ?","Divisée par deux","Divisée par quatre","Multipliée par quatre",1,"La puissance se répartit sur une surface proportionnelle au carré de la distance."],
 ["Que représente 0 dBm ?","1 mW","0 W","10 mW",0,"Le logarithme de 1 vaut zéro. La référence du dBm est 1 mW."],
 ["Quel niveau reçu est le plus élevé ?","−82 dBm","−76 dBm","−62 dBm",2,"Sur un axe gradué, −62 est à droite de −76 et de −82."],
 ["Demander une plus grande réserve de réception change la portée utile. Comment ?","Elle augmente","Elle diminue","Elle reste inchangée",1,"Une réserve accrue laisse moins de pertes admissibles. La borne doit se rapprocher à paramètres identiques."]
],
tdr:[
 ["Un défaut est à 7 m. Quelle longueur l’onde parcourt-elle avant le retour ?","14 m","7 m","3,5 m",0,"Le signal parcourt 7 m à l’aller puis 7 m au retour."],
 ["Que doit valoir la tension totale à une extrémité court-circuitée ?","Le double de l’incidente","La tension incidente","Zéro",2,"Les deux conducteurs ont le même potentiel au court-circuit. La réflexion annule la tension incidente à cet endroit."],
 ["Pour une charge adaptée, quel écho prévoit le modèle ?","Positif","Aucun","Négatif",1,"Les deux impédances sont égales. La différence au numérateur est nulle."],
 ["Un front part à 12 ns et revient à 92 ns. Quelle durée utiliser ?","80 ns","104 ns","92 ns",0,"Soustrayez les instants des deux fronts. Divisez ensuite le trajet calculé par deux pour retrouver la distance."]
],
eib:[
 ["Combien de valeurs distinctes code un octet ?","8","255","256",2,"Les huit bits offrent chacun deux choix. Les valeurs vont de 0 à 255 inclus."],
 ["Quelle durée mesure-t-on pour un bit ?","La durée de la cellule entière","La seule impulsion basse","La durée de l’octet",0,"La cellule entière fixe le rythme. L’impulsion n’occupe qu’une partie de la cellule."],
 ["Que vaut le chiffre hexadécimal F ?","16","15","10",1,"Le premier chiffre est zéro. Le dernier des seize chiffres correspond donc à 15."],
 ["Quelle parité paire complète trois bits à 1 ?","0","Impossible à dire","1",2,"Trois plus un donne quatre. Le nombre de bits à 1 devient pair."]
],
parking:[
 ["Que réduit un véhicule placé sur la boucle ?","L’inductance","La capacité","La résistance du câble",0,"Les courants induits dans la masse métallique s’opposent au champ et diminuent L."],
 ["Combien de spires placent une boucle de 11,6 m de périmètre entre 80 et 300 µH ?","2 ou 3","3 ou 4","4 ou 5",1,"N² + N vaut 12 ou 20, soit 139,2 ou 232 µH. Avec 2 spires on obtient 69,6 µH, avec 5 spires 348 µH."],
 ["Si L diminue de 1 %, de combien varie environ la fréquence ?","−1 %","+0,5 %","+2 %",1,"f varie comme 1/√L : la variation relative vaut environ la moitié de celle de L, avec le signe opposé."]
],
rs485:[
 ["Que lit un récepteur RS485 ?","La tension de A seule","La différence A − B","La somme A + B",1,"Le parasite commun aux deux fils disparaît dans la différence."],
 ["Combien de bits compte une trame 8 bits avec parité et un stop ?","9","10","11",2,"Start, huit données, parité et stop font onze bits."],
 ["Un variateur à 9 900 bit/s sur un bus à 9 600 bit/s est-il dans la tolérance de ± 5 % ?","Oui, l’écart vaut environ 3,1 %","Non, l’écart vaut 300 %","Non, il faut un écart nul",0,"(9 900 − 9 600)/9 600 ≈ 3,1 %, inférieur à 5 %."]
],
lora:[
 ["Que fait une passerelle LoRaWAN ?","Elle relaie les trames radio vers le serveur de réseau","Elle déchiffre et stocke les mesures","Elle alimente les capteurs",0,"La passerelle ne lit pas les données chiffrées : elle les transmet par IP au serveur de réseau."],
 ["Passer de SF7 à SF8…","double la durée d’un symbole","divise la portée par deux","double le débit",0,"Ts = 2^SF/BW : un SF de plus double Ts et améliore la sensibilité d’environ 3 dB."],
 ["Une trame dure 0,4 s. Avec un rapport cyclique de 1 %, quel intervalle minimal entre deux trames ?","4 s","40 s","400 s",1,"T = 0,4/0,01 = 40 s."]
],
coldroom:[
 ["Pourquoi transmettre la mesure en 4–20 mA plutôt qu’en tension ?","Le courant est le même tout le long de la boucle","Le courant consomme moins","Le courant est plus précis que le CAN",0,"La résistance des fils et les parasites faussent une tension, pas le courant imposé dans une boucle série."],
 ["Passer d’un CAN 10 bits à 12 bits…","divise le quantum par 4","divise le quantum par 2","multiplie la plage par 4",0,"q = Vref/2ⁿ : deux bits de plus divisent q par 2² = 4."],
 ["Une température varie au plus à 0,1 Hz. Quelle fréquence d’échantillonnage minimale ?","0,05 Hz","Plus de 0,2 Hz","10 Hz exactement",1,"Shannon : fe > 2 fmax = 0,2 Hz."]
],
energy:[
 ["Que signifie un PUE de 2 ?","La salle consomme 2 W pour 1 W utile aux serveurs","Les serveurs sont deux fois plus efficaces","La climatisation consomme 2 kW",0,"PUE = Ptotale/PIT : la moitié de la puissance part dans le froid et les pertes."],
 ["Pourquoi un port PoE classe 3 réserve-t-il 15,4 W pour 12,95 W au terminal ?","Pour couvrir les pertes Joule du câble","Pour charger une batterie","Parce que le switch a un rendement de 84 %",0,"Avec 0,35 A dans 20 Ω de boucle, 2,45 W se perdent dans le câble."],
 ["Doubler l’intervalle entre deux émissions d’un capteur…","augmente l’autonomie, sans la doubler si la veille pèse","divise l’autonomie par deux","ne change rien",0,"La part de l’émission dans le courant moyen diminue, mais le courant de veille reste."]
],
fiber:[
 ["Que se passe-t-il au-delà de l’angle critique ?","La lumière est totalement réfléchie","La lumière sort de la fibre","La lumière est absorbée",0,"Si n1 > n2 et i > θc, il n’y a plus de rayon réfracté."],
 ["Pourquoi divise-t-on par 2 dans d = c·Δt/(2n) ?","L’impulsion fait un aller-retour","Il y a deux fibres","La lumière va deux fois plus vite",0,"Δt mesure le trajet jusqu’au défaut et le retour."],
 ["Quelle fibre pour 10 km ?","Monomode","Multimode OM3","Indifférent",0,"À 3 dB/km, 10 km de multimode perdent 30 dB : seule la monomode convient."]
],
cooling:[
 ["Que vaut la tension moyenne d’une MLI de rapport cyclique 0,25 sous 12 V ?","3 V","6 V","12 V",0,"Umoy = α·U = 0,25 × 12 = 3 V."],
 ["Augmenter Kp dans une correction proportionnelle…","réduit l’erreur statique sans l’annuler","annule l’erreur statique","augmente l’erreur statique",0,"Il faut toujours un écart pour produire la commande."],
 ["Un régulateur linéaire 12 V → 5 V a un rendement d’environ…","42 %","85 %","100 %",0,"η = Us/Ue = 5/12."]
],
modulation:[
 ["Combien d’états compte une modulation qui transporte 4 bits par symbole ?","16","4","8",0,"M = 2^n = 2⁴ = 16."],
 ["Que modifie une modulation PSK ?","La phase de la porteuse","L’amplitude seulement","La fréquence",0,"Chaque symbole correspond à une phase ; l’amplitude reste constante."],
 ["Pourquoi la 256-QAM exige-t-elle un meilleur S/B que la 16-QAM ?","Ses points sont plus serrés","Elle occupe plus de bande","Elle utilise une porteuse plus haute",0,"À puissance égale, 256 points sont bien plus proches : un bruit plus faible suffit à confondre deux symboles."]
],
antenna:[
 ["Réduire de moitié l’angle d’ouverture horizontal d’une antenne…","augmente son gain d’environ 3 dB","divise son gain par deux","ne change pas son gain",0,"G est inversement proportionnel au produit θH·θV : diviser θH par 2 double G, soit +3 dB."],
 ["Que vaut le ROS d’une antenne parfaitement adaptée ?","1","0","∞",0,"Γ = 0 : aucune onde réfléchie, ROS = 1."],
 ["En ville (n = 3,5), doubler la distance ajoute…","environ 10,5 dB d’affaiblissement","6 dB","3 dB",0,"10 × 3,5 × log 2 ≈ 10,5 dB, contre 6 dB en espace libre."]
],
conveyor:[
 ["Si la charge du tapis augmente, le courant du moteur…","augmente, car C = k·I","diminue","ne change pas",0,"Le moteur doit fournir plus de couple, donc plus de courant ; la vitesse baisse un peu (R·I)."],
 ["Doubler la fréquence de hachage…","divise l’ondulation du courant par deux","double la tension moyenne","double la vitesse",0,"ΔI = α(1 − α)·U/(L·f) : f au dénominateur."],
 ["Un servomoteur reçoit une impulsion de 1,5 ms. Quel angle ?","90°","45°","150°",0,"1 ms → 0°, 2 ms → 180° : 1,5 ms donne le milieu."]
],
pid:[
 ["Augmenter Kp dans une boucle à procédé du troisième ordre…","accélère la réponse mais réduit les marges","stabilise toujours la boucle","annule l’erreur statique",0,"Le gain de boucle augmente : ωc monte, la phase à ωc baisse, le dépassement croît."],
 ["Où lit-on la marge de phase ?","À la pulsation où le gain de la boucle ouverte vaut 0 dB","À la pulsation où la phase vaut −180°","À la pulsation de coupure du procédé seul",0,"Mφ = 180° + φ(ωc), avec |L(jωc)| = 1."],
 ["Pourquoi dériver la mesure plutôt que l’écart ?","Pour éviter un pic de commande au changement de consigne","Pour annuler l’erreur statique","Pour accélérer l’intégrale",0,"Un échelon de consigne a une dérivée infinie : l’appliquer à l’écart provoquerait un à-coup de puissance."]
],
spectrum:[
 ["Doubler N à fe constante…","divise la résolution Δf par deux","double la fréquence maximale du spectre","supprime le repliement",0,"Δf = fe/N : l’acquisition dure deux fois plus longtemps."],
 ["Une raie repliée…","apparaît à une fausse fréquence |f − k·fe|","disparaît du spectre","apparaît à 2·f",0,"L’échantillonnage ne distingue pas f de f − k·fe."],
 ["Une moyenne glissante sur 4 échantillons à fe = 1 kHz annule une raie à…","250 Hz","4 Hz","1 kHz",0,"Le gain s’annule aux multiples de fe/M = 250 Hz."]
],
current:[
 ["Pour une même puissance active, un meilleur facteur de puissance…","réduit le courant appelé","augmente la puissance réactive","augmente la puissance apparente",0,"I = P/(U·cos φ) : à P constante, le courant diminue quand cos φ augmente."],
 ["Un suiveur à AOP sert à…","recopier une tension sans charger la source","amplifier une tension","retirer une composante continue",0,"Gain 1, impédance d’entrée très grande, impédance de sortie très faible."],
 ["Un CAN SAR 12 bits effectue une conversion en…","12 comparaisons successives","4 096 comparaisons","une seule comparaison",0,"Il teste un bit par cycle, du poids fort au poids faible."]
],
campus:[
 ["Un délai de 4 ms satisfait-il « moins de 4 ms » ?","Oui","Non","Toujours après arrondi",1,"La condition est stricte. Une valeur égale à la limite est refusée."],
 ["Un court-circuit correctement localisé valide-t-il le fonctionnement du câble ?","Oui","Oui si la distance est exacte","Non",2,"Vous avez établi le diagnostic. Il faudra encore traiter la panne et vérifier la liaison."],
 ["Que doit contenir une justification ?","Le critère, la preuve et la décision","Une formule sans unité","Le score seul",0,"Un autre technicien doit pouvoir contrôler la décision à partir de vos données."]
]};
function checkpoint(id,i){
 const q=knowledge[id][i];
 return '<div class="quickcheck" data-chk="'+i+'"><strong>'+q[0]+'</strong><div>'+q.slice(1,4).map((a,j)=>'<button data-c="'+j+'">'+a+'</button>').join('')+'</div><p aria-live="polite"></p></div>'
}
function wireQuestions(){
 document.querySelectorAll('[data-chk]').forEach(area=>{
 const q=knowledge[lab.id][+area.dataset.chk],buttons=area.querySelectorAll('button'),answer=area.querySelector('p');
 buttons.forEach(b=>b.onclick=()=>{
  const ok=+b.dataset.c===q[4];buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
  rememberAnswer(area.dataset.chk,{ok,choice:+b.dataset.c});answer.textContent=(ok?'Exact. ':'À revoir. ')+q[5];answer.style.color=ok?'#006a50':'#97480e';
 });
 });
}

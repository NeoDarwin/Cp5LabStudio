"use strict";
const P=window.Physics;
const $=s=>document.querySelector(s);
const fr=(n,d=2)=>Number.isFinite(n)?n.toLocaleString("fr-FR",{maximumFractionDigits:d,minimumFractionDigits:0}):"—";
const defaults={
 rc:{r:10000,cap:100,voltage:5,initial:0,f:500},
 filter:{a:.112,b:.888,fs:10000,noiseF:2200,noise:.8,signal:100,mode:"gain"},
 wifi:{pe:20,ge:0,f:"2.4",d:79,p:20,gr:4,sensitivity:-74},
 tdr:{pvf:"0.64",d:10,z0:100,termination:"short",zl:100,pulse:25,timebase:10,cursor1:0,cursor2:104,hiddenFault:false},
 eib:{value:188,baud:9600},
 parking:{length:4.3,width:1.5,turns:3,cap:100,vehicle:"1",threshold:.1},
 rs485:{value:65,parity:"none",baud:9600,noise:1,fault:"short",d:600},
 lora:{pe:14,ge:2,cable:1,gr:6,obstacles:30,d:5,sf:"7",pl:25},
 coldroom:{t:4,tmin:-50,tmax:50,shunt:"250",bits:"10",vref:"5",noise:.15,cls:"B",wire:"ok"},
 energy:{it:20,eta:.94,cop:3,light:1,price:.2,cams:12,aps:6,budget:"370",capacity:2600,sleep:20,tx:45,sf:"7",interval:5}
};
const modules=[
 {id:"rc",icon:"RC",name:"Circuit RC",sub:"Équation différentielle · Bode",title:"Circuit RC du premier ordre",desc:"Relier la constante de temps, la réponse indicielle et le gain fréquentiel d’un passe-bas analogique.",duration:"30 min",topics:["Loi des mailles","Constante de temps","Diagramme de Bode"],tasks:[
  ["Calculer τ à partir de R et C.","R = 10 kΩ, C = 100 nF par défaut."],["Comparer la réponse à 1τ et à 3τ.","Repérer environ 63 % et 95 % de la variation."],["Déterminer la fréquence de coupure et vérifier le gain à −3 dB.","Modifier R et C pour observer le déplacement du seuil."]],questions:[
  {q:"Pour R = 10 kΩ et C = 100 nF, quelle est τ en ms ?",ans:1,tol:.02,unit:"ms",why:"τ = RC = 1 ms."},{q:"À 3τ, quel pourcentage de la variation finale est atteint ?",ans:95,tol:1,unit:"%",why:"1 − e⁻³ ≈ 95 %."},{q:"Quelle est la fréquence de coupure en Hz ?",ans:159.15,tol:2,unit:"Hz",why:"fc = 1/(2πRC) ≈ 159 Hz."}],
  formula:"τ = RC ; fc = 1/(2πRC) ; uc(t) = U + (uc(0) − U)e^(−t/τ)."},
 {id:"filter",icon:"Z⁻¹",name:"Filtrage numérique",sub:"Transformée en Z · RII",title:"Filtrage numérique du premier ordre",desc:"Éliminer les perturbations d’un capteur de température sans perdre son information utile.",duration:"45 min",topics:["Échantillonnage","Récurrence","Stabilité","Atténuation"],tasks:[
 ["Observer les échantillons avant et après filtrage.","Modifier a et b ; observer le compromis entre bruit et réactivité."],["Écrire T(z) et identifier le pôle.","Vérifier la stabilité pour b = 0,888."],["Déterminer le seuil pour une atténuation par 10.","Comparer le seuil exact à la lecture graphique à f/fE ≈ 0,20."],["Vérifier la bande perturbatrice de 2 à 2,5 kHz.","Comparer le calcul exact aux exigences du sujet."]],questions:[
 {q:"Quel filtre conserve le continu ?",options:["Passe-haut","Passe-bas","Passe-bande"],ans:"Passe-bas",why:"Le continu correspond à f = 0."},{q:"Quel est le pôle pour b = 0,888 ?",ans:.888,tol:.001,why:"Le dénominateur s’annule en z = b."},{q:"La fréquence réduite minimale lue au graphique est…",ans:.20,tol:.01,why:"À |T| = 0,1, on lit environ 0,20."},{q:"Que vaut |T| à 2 kHz avec les coefficients exacts ?",ans:.10059,tol:.0005,why:"Le seuil strict est légèrement dépassé."}],
 formula:"y[n] = a·x[n] + b·y[n−1] ; T(z) = a/(1−bz⁻¹) ; stabilité : |b| < 1."},
 {id:"wifi",icon:"RF",name:"Liaison Wi-Fi",sub:"Puissance · Bilan radio",title:"Bilan de liaison Wi-Fi",desc:"Dimensionner une couverture radio à partir de la puissance, des pertes et du seuil de réception.",duration:"35 min",topics:["dBm","PIRE","Longueur d’onde","Pertes FSPL"],tasks:[
 ["Convertir 100 mW en dBm.","Vérifier la puissance d’émission affichée."],["Établir le bilan de liaison et déduire αmax.","PE = 20 dBm, pertes d’environnement = 20 dB, gain = 4 dBi."],["Calculer la longueur d’onde à 2,4 GHz.","Comparer avec 5 et 6 GHz."],["Calculer la portée et étudier l’effet des obstacles.","Comparer le seuil de réception à la puissance calculée."],["Calculer la PIRE et vérifier FSL avec la forme 32,45 + 20 log f + 20 log d.","Comme au sujet E4 2025 : 14 dBm et 2 dBi à 868 MHz, puis une dalle de 40 dB."]],questions:[
 {q:"100 mW correspondent à combien de dBm ?",ans:20,tol:.1,unit:"dBm",why:"10 log₁₀(100) = 20."},{q:"Quelles pertes en espace libre sont admissibles au maximum ?",ans:78,tol:.1,unit:"dB",why:"20 − 20 + 4 − (−74) = 78 dB."},{q:"Longueur d’onde à 2,4 GHz en cm ?",ans:12.5,tol:.1,unit:"cm",why:"λ = c/f."},{q:"Portée maximale en mètres dans le scénario BTS ?",ans:79,tol:1,unit:"m",why:"d = λ·10^(78/20)/(4π)."},{q:"PIRE d’un capteur LoRaWAN de 14 dBm avec une antenne de 2 dBi, en dBm ?",ans:16,tol:.1,unit:"dBm",why:"PIRE = PE + GE = 14 + 2 = 16 dBm."},{q:"FSL à 868 MHz et 100 m, en dB ?",ans:71.2,tol:.3,unit:"dB",why:"32,45 + 20 log(868) + 20 log(0,1) ≈ 71,2 dB."}],
 formula:"PIRE = PE + GE ; PR = PIRE − α − p + GR ; α = 20 log₁₀(4πd/λ) = 32,45 + 20 log f(MHz) + 20 log d(km) ; λ = c/f."},
 {id:"tdr",icon:"TDR",name:"Réflectométrie",sub:"Paire torsadée · Défauts",title:"Réflectométrie temporelle — TDR",desc:"Injecter une impulsion dans une ligne, mesurer son écho et localiser un défaut d’impédance.",duration:"40 min",topics:["Impédance","Réflexion","Vélocité"],tasks:[
 ["Comparer circuit ouvert, court-circuit et adaptation.","La polarité de l’écho indique le type de défaut."],["Choisir le coefficient de vélocité du polyéthylène.","Utiliser PVF = 0,64."],["Placer les deux curseurs sur les débuts des impulsions.","Mesurer Δt en nanosecondes."],["Calculer la distance du défaut par vΔt/2.","Tester ensuite la mission mystère."]],questions:[
 {q:"Une impulsion réfléchie inversée indique…",options:["Circuit ouvert","Court-circuit","Ligne adaptée"],ans:"Court-circuit",why:"Γ = −1 pour ZL = 0."},{q:"PVF du polyéthylène ?",ans:.64,tol:.005,why:"La documentation SP2 donne 0,64."},{q:"Vitesse de propagation dans ce câble en Mm/s ?",ans:192,tol:3,unit:"Mm/s",why:"v = 0,64 × 300 Mm/s."},{q:"Pour Δt = 104 ns, distance du défaut ?",ans:9.984,tol:.3,unit:"m",why:"L’aller-retour impose la division par deux."}],
 formula:"Γ = (ZL − Z₀)/(ZL + Z₀) ; v = PVF·c ; d = vΔt/2."},
 {id:"eib",icon:"01",name:"Bus EIB / KNX",sub:"Codage · Débit binaire",title:"Codage physique EIB / KNX TP",desc:"Analyser les impulsions superposées à la tension d’alimentation et reconstruire les octets transmis.",duration:"35 min",topics:["Chronogramme","LSB first","Parité"],tasks:[
 ["Observer la différence entre un 0 logique et un 1 logique.","Le 0 présente une impulsion ; le 1 conserve la tension de repos."],["Déterminer la durée d’un bit et le débit.","Comparer à la valeur nominale de 9 600 bit/s."],["Reconstituer l’octet dans l’ordre conventionnel.","L’ordre de transmission commence par b0."],["Vérifier le sixième bit transmis et la parité.","Le critère de qualité du sujet est b5 = 1."]],questions:[
 {q:"Durée nominale d’un bit en µs ?",ans:104.17,tol:1,unit:"µs",why:"Tb = 1/9600."},{q:"Débit EIB nominal en bit/s ?",ans:9600,tol:20,unit:"bit/s",why:"D = 1/Tb."},{q:"Valeur hexadécimale de 00111101 transmis LSB first ?",text:true,ans:"BC",why:"Ordre conventionnel : 10111100."},{q:"Dans cette trame, le sixième bit vaut…",options:["0","1"],ans:"1",why:"b5 = 1 satisfait le critère du sujet."}],
 formula:"Tb = 1/D ; octet = Σ(bi·2ⁱ) ; parité paire calculée sur les huit bits."},
 {id:"parking",icon:"LC",name:"Boucle inductive",sub:"Oscillateur LC · Détection",title:"Boucle inductive de parking",desc:"Dimensionner une boucle enterrée et vérifier qu’un véhicule fait assez varier la fréquence de l’oscillateur LC.",duration:"40 min",topics:["Inductance","Résonance LC","Période et fréquence","Seuil de détection"],tasks:[
 ["Calculer le périmètre et l’inductance pour 2, 3, 4 et 5 spires.","Retenir les valeurs comprises entre 80 et 300 µH."],["Calculer f0 avec C = 100 nF et la contrôler sur l’oscillogramme.","Mesurer quelques périodes avec les curseurs puis appliquer f = 1/T."],["Comparer moto, voiture et utilitaire.","Relever Δf et Δf/f0 pour chaque véhicule."],["Conclure sur le seuil de détection.","Une valeur juste au-dessus du seuil impose une réserve : marge faible."]],questions:[
 {q:"Périmètre de la boucle de 4,3 m × 1,5 m, en m ?",ans:11.6,tol:.05,unit:"m",why:"P = 2 × (4,3 + 1,5) = 11,6 m."},{q:"Inductance avec 3 spires, en µH ?",ans:139.2,tol:.5,unit:"µH",why:"L = 11,6 × (3² + 3) = 11,6 × 12 = 139,2 µH."},{q:"Fréquence f0 avec 100 nF, en kHz ?",ans:42.66,tol:.1,unit:"kHz",why:"f0 = 1/(2π√(139,2 µH × 100 nF)) ≈ 42,66 kHz."},{q:"Variation relative de fréquence pour une moto (L −0,2 %), en % ?",ans:.1,tol:.006,unit:"%",why:"f varie en 1/√L : 1/√0,998 − 1 ≈ 0,100 %."},{q:"Quand un véhicule arrive sur la boucle, la fréquence…",options:["Augmente","Diminue","Ne change pas"],ans:"Augmente",why:"L diminue, donc f = 1/(2π√(LC)) augmente."}],
 formula:"P = 2(a + b) ; L = P·(N² + N) en µH ; f0 = 1/(2π√(LC)) ; Δf/f0 ≈ −ΔL/(2L)."},
 {id:"rs485",icon:"485",name:"Liaison RS485",sub:"Trame · Débit · Réflexions",title:"Dépannage d’une liaison RS485",desc:"Distinguer une erreur de configuration d’un défaut de câble sur un bus industriel différentiel.",duration:"45 min",topics:["Mode différentiel","Trame série","Débit ± 5 %","Réflectométrie"],tasks:[
 ["Observer A, B et A − B avec un parasite de mode commun.","Augmenter le parasite : A et B bougent, A − B reste propre."],["Test 1 : mesurer Tb et calculer le débit.","Comparer à 9 600 bit/s avec une tolérance de ± 5 %."],["Décoder l’octet transmis.","Bit de start, 8 bits poids faible en premier, parité éventuelle, stop."],["Test 2 : mesurer le retard de l’écho et localiser le défaut.","d = v·Δt/2 avec v = 2,0 × 10⁸ m/s ; le signe de l’écho donne la nature du défaut."],["Conclure : configuration ou câble ?","Proposer la réparation puis l’essai qui la valide."]],questions:[
 {q:"Durée d’un bit à 9 600 bit/s, en µs ?",ans:104.17,tol:.5,unit:"µs",why:"Tb = 1/9 600 ≈ 104,17 µs."},{q:"On mesure Tb = 100 µs. Écart relatif au débit nominal, en % ?",ans:4.17,tol:.05,unit:"%",why:"D = 1/100 µs = 10 000 bit/s ; (10 000 − 9 600)/9 600 ≈ 4,17 % : dans la tolérance de ± 5 %."},{q:"Un écho revient 4 µs après l’impulsion. Distance du défaut, en m ?",ans:400,tol:2,unit:"m",why:"d = 2,0 × 10⁸ × 4 × 10⁻⁶ / 2 = 400 m."},{q:"L’écho est inversé par rapport à l’impulsion. Le défaut est…",options:["Une coupure","Un court-circuit","Une ligne adaptée"],ans:"Un court-circuit",why:"Γ = (0 − 120)/(0 + 120) = −1."},{q:"Pourquoi la liaison est-elle différentielle ?",options:["Le parasite commun s’annule dans A − B","Le débit est doublé","La masse devient inutile"],ans:"Le parasite commun s’annule dans A − B",why:"Le même parasite s’ajoute à A et à B ; il disparaît dans la différence."}],
 formula:"Tb = 1/D ; écart = (D − 9 600)/9 600 ; d = v·Δt/2 ; Γ = (ZL − Z0)/(ZL + Z0)."},
 {id:"lora",icon:"LoRa",name:"Capteurs LoRaWAN",sub:"Bilan · SF · Antenne",title:"Raccorder un capteur LoRaWAN",desc:"Choisir un facteur d’étalement par un bilan de liaison chiffré, respecter le rapport cyclique et dimensionner l’antenne.",duration:"45 min",topics:["Bilan de liaison","Facteur d’étalement","Temps d’émission","Antenne λ/4"],tasks:[
 ["Calculer la PIRE du capteur.","PIRE = PE + GE − pertes du câble."],["Calculer les pertes en espace libre à 868 MHz.","FSL = 32,45 + 20 log f(MHz) + 20 log d(km)."],["Comparer la puissance reçue à la sensibilité de chaque SF.","Retenir le plus petit SF qui garde une marge positive, idéalement 10 dB."],["Calculer le temps d’émission et l’intervalle minimal à 1 %.","Intervalle = temps d’émission / 0,01."],["Dimensionner l’antenne quart d’onde du capteur.","λ/4 = c/(4f)."]],questions:[
 {q:"À SF7 et BW = 125 kHz, durée d’un symbole, en ms ?",ans:1.024,tol:.01,unit:"ms",why:"Ts = 2⁷/125 000 = 1,024 ms."},{q:"Débit binaire à SF12, BW = 125 kHz, codage 4/5, en bit/s ?",ans:293,tol:2,unit:"bit/s",why:"Rb = SF·BW/2^SF × 4/5 = 12 × 125 000/4 096 × 0,8 ≈ 293 bit/s."},{q:"Pertes en espace libre à 868 MHz et 5 km, en dB ?",ans:105.2,tol:.3,unit:"dB",why:"FSL = 32,45 + 20 log 868 + 20 log 5 ≈ 32,45 + 58,77 + 13,98 = 105,2 dB."},{q:"Longueur d’une antenne quart d’onde à 868 MHz, en cm ?",ans:8.64,tol:.1,unit:"cm",why:"λ = 3 × 10⁸/868 × 10⁶ ≈ 34,6 cm ; λ/4 ≈ 8,64 cm."},{q:"Passer de SF7 à SF12…",options:["augmente la portée mais allonge le temps d’émission","augmente le débit","réduit le temps d’émission"],ans:"augmente la portée mais allonge le temps d’émission",why:"La sensibilité gagne environ 14 dB, mais chaque symbole dure 32 fois plus longtemps."}],
 formula:"PIRE = PE + GE − Lc ; FSL = 32,45 + 20 log f(MHz) + 20 log d(km) ; PR = PIRE − FSL − Lo + GR ; Ts = 2^SF/BW ; λ/4 = c/(4f)."},
 {id:"coldroom",icon:"CAN",name:"Chaîne de mesure",sub:"PT100 · 4–20 mA · CAN",title:"Qualifier la mesure d’une chambre froide",desc:"Suivre la grandeur de la sonde jusqu’au code numérique, choisir la résolution du CAN et exprimer le résultat avec son incertitude.",duration:"50 min",topics:["Capteur PT100","Boucle 4–20 mA","Quantum du CAN","Incertitudes A et B"],tasks:[
 ["Calculer la résistance de la PT100 et le courant de boucle.","R = 100(1 + 0,00385·T) ; I = 4 + 16(T − Tmin)/(Tmax − Tmin)."],["Calculer la tension sur le shunt et le code du CAN.","U = Rs·I ; q = Vref/2ⁿ ; N = partie entière de U/q."],["Choisir le nombre de bits pour une résolution d’au plus 0,1 °C.","Résolution = q / sensibilité de la chaîne en V/°C."],["Estimer les incertitudes A et B, puis U = 2·uc.","uA = s/√n ; uB sonde = tolérance/√3 ; uB CAN = q/√12 ramené en °C."],["Simuler une coupure de fil et conclure.","Un courant inférieur à 3,6 mA signale un défaut, jamais une température."]],questions:[
 {q:"Résistance d’une PT100 à −20 °C, en Ω ?",ans:92.3,tol:.1,unit:"Ω",why:"R = 100 × (1 − 20 × 0,00385) = 92,3 Ω."},{q:"Transmetteur −50…+50 °C. Courant à 4 °C, en mA ?",ans:12.64,tol:.02,unit:"mA",why:"I = 4 + 16 × (4 + 50)/100 = 12,64 mA."},{q:"Quantum d’un CAN 10 bits de référence 5 V, en mV ?",ans:4.88,tol:.02,unit:"mV",why:"q = 5/2¹⁰ = 5/1 024 ≈ 4,88 mV."},{q:"Avec un shunt de 250 Ω sur 100 °C de plage, résolution en °C de ce CAN 10 bits ?",ans:.122,tol:.005,unit:"°C",why:"Sensibilité = 250 × 16 mA/100 °C = 0,04 V/°C ; 4,88 mV/0,04 ≈ 0,122 °C."},{q:"Le transmetteur débite 0 mA. Que conclure ?",options:["Une coupure de la boucle","Une température de −50 °C","Une température de 0 °C"],ans:"Une coupure de la boucle",why:"Le zéro est décalé à 4 mA : sous 3,6 mA, la mesure est invalide et l’automate doit déclencher une alarme de défaut."}],
 formula:"R = R0(1 + αT) ; I = 4 + 16(T − Tmin)/(Tmax − Tmin) ; U = Rs·I ; q = Vref/2ⁿ ; N = E(U/q) ; uA = s/√n ; uB = a/√3 ; U = 2·uc."},
 {id:"energy",icon:"kWh",name:"Énergie du SI",sub:"PUE · PoE · Autonomie",title:"Établir le bilan énergétique du système d’information",desc:"Chiffrer l’efficacité d’une salle serveurs, le budget d’un switch PoE et l’autonomie d’un capteur sur pile.",duration:"50 min",topics:["Puissance et énergie","PUE et COP","Budget PoE","Autonomie sur pile"],tasks:[
 ["Calculer la puissance totale et le PUE de la salle.","Onduleur : PIT/η ; froid : chaleur/COP ; PUE = Ptotale/PIT."],["Calculer l’énergie annuelle et son coût.","E = P × 8 760 h ; coût = E × prix du kWh."],["Proposer une amélioration et la chiffrer.","Tester un meilleur COP ou un onduleur plus performant, puis comparer les coûts."],["Établir le budget PoE du switch.","15,4 W réservés par caméra (classe 3), 30 W par borne Wi-Fi (classe 4)."],["Calculer l’autonomie d’un capteur et vérifier l’objectif de 5 ans.","Courant moyen pondéré par les durées ; capacité utile = 80 % de la capacité nominale."]],questions:[
 {q:"Une salle consomme 30 kW au total pour 20 kW informatiques. PUE ?",ans:1.5,tol:.01,unit:"",why:"PUE = 30/20 = 1,5."},{q:"Énergie consommée en un an par une salle de 30 kW, en MWh ?",ans:262.8,tol:.5,unit:"MWh",why:"E = 30 kW × 8 760 h = 262 800 kWh = 262,8 MWh."},{q:"Puissance réservée par 8 bornes classe 4 et 4 caméras classe 3, en W ?",ans:301.6,tol:.5,unit:"W",why:"8 × 30 + 4 × 15,4 = 240 + 61,6 = 301,6 W."},{q:"Un capteur émet 45 mA pendant 62 ms toutes les 300 s et dort à 20 µA. Courant moyen, en µA ?",ans:29.3,tol:.3,unit:"µA",why:"(45 mA × 0,062 s + 0,020 mA × 299,938 s)/300 s ≈ 0,0293 mA = 29,3 µA."},{q:"Pour améliorer le PUE, il faut…",options:["améliorer le COP de la climatisation","ajouter des serveurs inactifs","baisser le rendement de l’onduleur"],ans:"améliorer le COP de la climatisation",why:"Le PUE baisse quand la puissance hors informatique (froid, pertes) diminue. Ajouter des serveurs inutiles le ferait baisser en apparence, mais augmenterait la facture."}],
 formula:"P = U·I ; E = P·t ; PUE = Ptotale/PIT ; Pfroid = Pchaleur/COP ; Imoy = Σ(Ik·tk)/T ; autonomie = C/Imoy."}
];
// Référence au programme : source unique dans missions/*.json (via catalog.js).
for(const m of modules)m.ref=catalog.find(c=>c.id===m.id).ref;
let extra={},state;
function freshState(){
 extra={};state={active:'home',mode:'guided',data:{},notes:{},checks:{},answers:{},scores:{},logs:[]};
 for(const m of modules)state.data[m.id]={...defaults[m.id]};
}
freshState();
function esc(s){return String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]))}
function log(){}
function getMod(){return modules.find(m=>m.id===state.active)}
function completed(m){return m.tasks.filter((_,i)=>state.checks[m.id]?.[i]).length}
function panel(title,body,sub="",cls=""){return `<section class="panel ${cls}"><div class="panel-heading"><h2>${title}</h2><small>${sub}</small></div><div class="panel-body">${body}</div></section>`}
function scope(id,title,legend,sub="",secondary=false){return `<section class="instrument"><div class="panel-heading"><h2><span class="dot"></span>${title}</h2><small id="${id}-sub">${sub}</small></div><div class="panel-body"><canvas id="${id}" class="scope ${secondary?"secondary-scope":""}" role="img" aria-label="${title}"></canvas><div class="legend">${legend.map(([color,name])=>`<span style="--swatch:${color}">${name}</span>`).join("")}</div></div></section>`}
const colors={a:"#49d5e0",b:"#9ce06c",c:"#f8a768",r:"#f47a8c",gray:"#95b2c8"};
function range(id,label,min,max,step,unit="",digits=2){const v=state.data[state.active][id];return `<div class="ctrl"><div class="ctrl-top"><label for="p-${id}">${label}</label><output id="v-${id}">${fr(v,digits)} ${unit}</output></div><input autocomplete="off" spellcheck="false" type="range" id="p-${id}" data-param="${id}" data-unit="${esc(unit)}" data-digits="${digits}" min="${min}" max="${max}" step="${step}" value="${v}"></div>`}
function select(id,label,opts){const v=state.data[state.active][id];return `<div class="ctrl"><label for="p-${id}">${label}</label><select autocomplete="off" spellcheck="false" id="p-${id}" data-param="${id}">${opts.map(([val,txt])=>`<option value="${val}" ${String(v)===String(val)?"selected":""}>${txt}</option>`).join("")}</select></div>`}
function num(id,label,min,max,step){return `<div class="ctrl"><label for="p-${id}">${label}</label><input autocomplete="off" spellcheck="false" id="p-${id}" data-param="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${state.data[state.active][id]}"></div>`}
function controlContent(m){
 switch(m.id){
 case"rc":return range("r","Résistance R",1000,100000,1000,"Ω",0)+range("cap","Capacité C",10,1000,10,"nF",0)+range("voltage","Tension finale",1,12,.5,"V",1)+range("initial","Tension initiale",0,12,.5,"V",1)+range("f","Fréquence de test",1,10000,1,"Hz",0);
 case"filter":return range("a","Coefficient a",.001,1,.001,"",3)+range("b","Coefficient b",0,1.05,.001,"",3)+range("fs","Échantillonnage fE",6000,20000,100,"Hz",0)+range("noiseF","Fréquence parasite",2000,2500,10,"Hz",0)+range("noise","Amplitude parasite",0,2,.05,"V",2)+range("signal","Signal utile",0,400,10,"Hz",0)+`<button class="button secondary small" id="unityGain">Régler b = 1 − a</button>`;
 case"wifi":return range("pe","Puissance émise PE",0,30,1,"dBm",0)+range("ge","Gain antenne émettrice GE",0,12,1,"dBi",0)+select("f","Bande Wi-Fi",[["2.4","2,4 GHz"],["5","5 GHz"],["6","6 GHz"]])+range("d","Distance",1,250,1,"m",0)+range("p","Pertes d’environnement",0,40,1,"dB",0)+range("gr","Gain récepteur GR",0,12,1,"dBi",0)+range("sensitivity","Seuil de réception",-95,-45,1,"dBm",0);
 case"tdr":return select("pvf","Matériau isolant / PVF",[["0.53","PVC · 0,53"],["0.64","Polyéthylène · 0,64"],["0.67","Gel · 0,67"],["0.72","Papier · 0,72"],["1","Référence vide · 1"]])+`<div id="faultControls" class="${state.data.tdr.hiddenFault?"hidden":""}">`+range("d","Position du défaut",1,30,.1,"m",1)+select("termination","Terminaison",[["short","Court-circuit"],["open","Circuit ouvert"],["matched","Adaptée"],["custom","Charge réglable"]])+range("zl","Charge ZL (mode réglable)",0,300,5,"Ω",0)+`</div>`+range("z0","Impédance caractéristique",50,150,5,"Ω",0)+range("pulse","Largeur de l’impulsion",10,60,1,"ns",0)+range("timebase","Base de temps",10,50,5,"ns/div",0)+range("cursor1","Curseur A",0,600,1,"ns",0)+range("cursor2","Curseur B",0,600,1,"ns",0)+`<button class="button secondary small" id="mystery">${state.data.tdr.hiddenFault?"Révéler le défaut":"Lancer une mission mystère"}</button>`;
 case"parking":return range("length","Longueur de la boucle",1,8,.1,"m",1)+range("width","Largeur de la boucle",.5,3,.1,"m",1)+range("turns","Nombre de spires N",1,6,1,"",0)+range("cap","Condensateur C",10,470,10,"nF",0)+select("vehicle","Véhicule sur la boucle",[["0","Aucun véhicule"],["0.2","Moto · L −0,2 %"],["1","Voiture · L −1 %"],["2","Utilitaire · L −2 %"]])+range("threshold","Seuil du détecteur Δf/f0",.05,1,.05,"%",2)+`<div class="hint">Fiche détecteur : inductance admise 80 à 300 µH, fréquence 20 à 100 kHz.</div>`;
 case"rs485":return num("value","Octet envoyé par l’esclave (0–255)",0,255,1)+select("parity","Format de trame",[["none","8 bits, sans parité, 1 stop"],["even","8 bits, parité paire, 1 stop"]])+range("noise","Parasite de mode commun",0,3,.1,"V",1)+`<div class="${state.data.rs485.mystery?"hidden":""}">`+range("baud","Débit réglé sur le variateur",4000,20000,100,"bit/s",0)+select("fault","État du câble",[["matched","Sain, terminé par 120 Ω"],["open","Coupure"],["short","Court-circuit"]])+range("d","Position du défaut",10,1200,10,"m",0)+`</div><button class="button secondary small" id="rs485Mystery">${state.data.rs485.mystery?"Révéler la panne":"Panne mystère"}</button><div class="hint">Le maître est réglé à 9 600 bit/s. Câble : Z0 = 120 Ω, v = 2,0 × 10⁸ m/s.</div>`;
 case"lora":return range("pe","Puissance émise PE",0,14,1,"dBm",0)+range("ge","Gain antenne capteur GE",0,6,.5,"dBi",1)+range("cable","Pertes câble et connecteurs",0,5,.5,"dB",1)+range("d","Distance réservoir → passerelle",.5,20,.1,"km",1)+range("obstacles","Pertes d’obstacles et de végétation",0,40,1,"dB",0)+range("gr","Gain antenne passerelle GR",0,9,1,"dBi",0)+select("sf","Facteur d’étalement",[7,8,9,10,11,12].map(k=>[String(k),"SF"+k+" · sensibilité "+fr(P.loraSens[k],1)+" dBm"]))+range("pl","Taille de la trame PHY",5,51,1,"octets",0)+`<div class="hint">Bande 868 MHz, BW = 125 kHz, codage 4/5, rapport cyclique 1 %. La trame inclut 13 octets d’en-tête LoRaWAN.</div>`;
 case"coldroom":return range("t","Température dans la chambre",-30,30,.1,"°C",1)+range("tmin","Début d’échelle du transmetteur",-100,0,10,"°C",0)+range("tmax","Fin d’échelle du transmetteur",10,150,10,"°C",0)+select("shunt","Shunt de l’entrée automate",[["100","100 Ω"],["250","250 Ω"],["500","500 Ω"]])+select("vref","Référence du CAN",[["5","5 V"],["10","10 V"]])+select("bits","Résolution du CAN",[["8","8 bits"],["10","10 bits"],["12","12 bits"],["16","16 bits"]])+range("noise","Bruit de mesure",0,1,.05,"°C",2)+select("cls","Classe de la sonde",[["A","Classe A · ± (0,15 + 0,002|T|)"],["B","Classe B · ± (0,3 + 0,005|T|)"]])+select("wire","État du câblage",[["ok","Boucle fermée"],["broken","Fil coupé"]])+`<div class="hint">Exigence qualité : produits entre 2 et 8 °C, résolution d’au plus 0,1 °C, résultat donné avec son incertitude élargie (k = 2).</div>`;
 case"energy":return `<div class="hint"><strong>Salle serveurs</strong></div>`+range("it","Puissance informatique PIT",2,60,1,"kW",0)+range("eta","Rendement de l’onduleur η",.8,.99,.01,"",2)+range("cop","COP de la climatisation",1.5,7,.1,"",1)+range("light","Éclairage et auxiliaires",0,5,.5,"kW",1)+range("price","Prix de l’électricité",.1,.4,.01,"€/kWh",2)+`<div class="hint"><strong>Switch PoE</strong></div>`+select("budget","Budget PoE du switch",[["185","185 W"],["370","370 W"],["740","740 W"]])+range("cams","Caméras classe 3 (15,4 W)",0,24,1,"",0)+range("aps","Bornes Wi-Fi classe 4 (30 W)",0,16,1,"",0)+`<div class="hint"><strong>Capteur LoRaWAN sur pile</strong></div>`+range("capacity","Capacité de la pile",1000,19000,100,"mAh",0)+range("sleep","Courant de veille",1,100,1,"µA",0)+range("tx","Courant d’émission",20,120,1,"mA",0)+select("sf","Facteur d’étalement (trame de 25 octets)",[7,9,10,12].map(k=>[String(k),"SF"+k+" · "+fr(P.loraAirtime({sf:k,pl:25}).toa*1e3,1)+" ms"]))+range("interval","Intervalle entre deux mesures",1,60,1,"min",0)+`<div class="hint">Objectifs de la direction : PUE ≤ 1,5, budget PoE respecté, capteurs autonomes au moins 5 ans.</div>`;
 case"eib":return num("value","Octet (décimal, 0–255)",0,255,1)+range("baud","Débit paramétré",4800,19200,100,"bit/s",0)+`<button class="button secondary small" id="randomByte">Générer un autre octet</button><div class="hint">Les bits du chronogramme sont également modifiables en cliquant sur les cases.</div>`;
 }
}
function quiz(m){const items=m.questions.map((q,i)=>{
 const current=state.answers[m.id]?.[i]??"";
 return `<div class="quiz-q"><label for="q${i}">${i+1}. ${esc(q.q)}${q.unit?" ("+q.unit+")":""}</label>${q.options?`<select autocomplete="off" spellcheck="false" id="q${i}" data-question="${i}"><option value="">Choisir…</option>${q.options.map(o=>`<option ${o===current?"selected":""}>${esc(o)}</option>`).join("")}</select>`:`<input autocomplete="off" spellcheck="false" id="q${i}" data-question="${i}" type="text" inputmode="${q.text?"text":"decimal"}" autocomplete="off" placeholder="Ta réponse" value="${esc(current)}">`}<div class="quiz-result" id="qres${i}"></div></div>`;
 }).join("");
 return panel("Validation des acquis",`<div class="hint">Questions basées sur le scénario de référence. Rétablir les paramètres avant de répondre.</div>${items}<div class="task-actions"><button class="button small" id="grade">Valider mes réponses</button><span id="quiz-score" class="pill hidden"></span></div>`,"QCM et calculs");
}
function tasks(m){return panel("Protocole de TP",m.tasks.map((t,i)=>`<div class="task ${state.checks[m.id]?.[i]?"complete":""}"><div><input autocomplete="off" spellcheck="false" type="checkbox" id="task-${i}" data-task="${i}" ${state.checks[m.id]?.[i]?"checked":""}><label for="task-${i}">${esc(t[0])}</label></div>${state.mode==="guided"?`<small>${esc(t[1])}</small>`:""}</div>`).join("")+`<div class="hint" id="task-progress">${completed(m)} / ${m.tasks.length} étapes réalisées</div><div class="progress-track"><i id="task-bar" style="width:${completed(m)/m.tasks.length*100}%"></i></div>`,m.duration)}
function bench(m){
 let visual="";
 const wave=[[colors.a,"CH1 · Entrée"],[colors.b,"CH2 · Sortie"]];
 switch(m.id){
 case"rc":visual=panel("Montage électrique",`<canvas id="rcScene" class="canvas-light schematic" role="img" aria-label="Circuit RC passe-bas, sortie aux bornes du condensateur"></canvas>`,"Schéma de câblage")+scope("scope1","Oscilloscope · réponse indicielle",wave,"Temps (ms)")+scope("scope2","Analyseur fréquentiel",[[colors.a,"Gain (dB)"],[colors.c,"Coupure −3 dB"]],"Bode · fréquence logarithmique",true);break;
 case"filter":visual=panel("Structure du filtre",`<canvas id="filterScene" class="canvas-light schematic" role="img" aria-label="Sommateur, gains et retard"></canvas>`,"Rétroaction numérique")+scope("scope1","Oscilloscope numérique",wave,"Signal échantillonné")+scope("scope2","Réponse fréquentielle",[[colors.a,"|T|"],[colors.r,"Seuil 0,1"],[colors.b,"Bande 2–2,5 kHz"]],"Fréquence réduite",true);break;
 case"wifi":visual=panel("Banc radio — propagation",`<canvas class="canvas-light" id="radioScene" role="img" aria-label="Émetteur, obstacle et point d’accès"></canvas><div id="wifiDetails"></div>`,"Schéma de principe")+scope("scope2","Analyseur de puissance reçue",[[colors.a,"Puissance reçue"],[colors.r,"Sensibilité"],[colors.b,"Distance testée"]],"Pertes en espace libre",true);break;
 case"tdr":visual=panel("Montage de test de la ligne",`<canvas class="canvas-light" id="tdrScene" role="img" aria-label="Réflectomètre et ligne de transmission"></canvas>`,"Générateur · ligne · terminaison")+scope("scope1","Oscilloscope TDR",[[colors.a,"CH1 · tension"],[colors.c,"Curseur A"],[colors.b,"Curseur B"]],"Base de temps 10 ns/div");break;
 case"parking":visual=panel("Entrée du parking",`<canvas class="canvas-light" id="loopScene" role="img" aria-label="Boucle inductive, véhicule et détecteur"></canvas>`,"Vue de dessus")+scope("scope1","Oscilloscope · oscillateur LC",[[colors.a,"Sans véhicule"],[colors.b,"Avec véhicule"]],"Quatre périodes")+scope("scope2","Fréquence mesurée par le détecteur",[[colors.a,"Fréquence"],[colors.r,"Seuil de détection"]],"Passage d’un véhicule",true);break;
 case"rs485":visual=scope("scope1","Test 1 · oscilloscope sur le bus",[[colors.c,"Voie A"],[colors.gray,"Voie B"],[colors.a,"A − B (math)"]],"Une trame")+panel("Décodeur de trame",`<div id="rs485Decode"></div>`,"Start · données LSB first · stop")+scope("scope2","Test 2 · impulsion et écho",[[colors.a,"Tension en entrée de ligne"]],"Réflectométrie",true);break;
 case"lora":visual=panel("Liaison réservoir → passerelle",`<canvas class="canvas-light" id="loraScene" role="img" aria-label="Capteur LoRa, obstacles et passerelle"></canvas><div id="loraDetails"></div>`,"Bilan de liaison")+scope("scope1","Analyseur de spectre · chirps LoRa",[[colors.a,"Fréquence instantanée"]],"Préambule puis données")+scope("scope2","Puissance reçue selon la distance",[[colors.a,"Puissance reçue"],[colors.r,"Sensibilité du SF"],[colors.b,"Distance du réservoir"]],"Bilan de liaison",true);break;
 case"coldroom":visual=panel("Chaîne de mesure",`<canvas class="canvas-light" id="chainScene" role="img" aria-label="Sonde, transmetteur, shunt, CAN et automate"></canvas><div id="coldDetails"></div>`,"Du degré au code")+scope("scope1","Caractéristique du transmetteur",[[colors.a,"Courant de boucle"],[colors.r,"Seuil de défaut 3,6 mA"],[colors.b,"Point de mesure"]],"I = f(T)")+scope("scope2","Ouverture de porte · 60 s",[[colors.gray,"Température réelle"],[colors.a,"Valeur lue par l’automate"],[colors.r,"Limites 2 et 8 °C"]],"Effet de la quantification",true);break;
 case"energy":visual=panel("Bilan de puissance",`<canvas class="canvas-light" id="energyScene" role="img" aria-label="Répartition de la puissance de la salle et budget PoE"></canvas><div id="energyDetails"></div>`,"Salle serveurs · switch PoE · capteur")+scope("scope1","PUE selon le COP de la climatisation",[[colors.a,"PUE"],[colors.r,"Objectif 1,5"],[colors.b,"COP actuel"]],"Effet du groupe froid")+scope("scope2","Autonomie du capteur selon l’intervalle",[[colors.a,"Autonomie"],[colors.r,"Objectif 5 ans"],[colors.b,"Intervalle choisi"]],"Pile et rapport cyclique",true);break;
 case"eib":visual=scope("scope1","Oscilloscope · trame EIB",[[colors.a,"Tension différentielle"],[colors.gray,"Limites de bits"]],"Start · 8 bits · parité · stop")+panel("Décodeur de trame",`<div id="bits" class="bit-strip"></div><div id="eibDecode"></div>`,"LSB First");break;
 }
 return `<div class="heading"><div><div class="eyebrow">${esc(m.ref)}</div><h1>${esc(m.title)}</h1><p>${esc(m.desc)}</p></div><div class="heading-actions"><button class="button secondary small" id="reset">Référence BTS</button></div></div>
 ${state.mode==="assessment"?'<div class="banner">Mode évaluation : les formules-rappels et les résultats calculés sont masqués. Les instruments restent utilisables. Les réponses sont évaluées en fin de questionnaire.</div>':""}
 <div class="workspace"><div class="left-column"><div id="metrics" class="metric-row"></div>${visual}${state.mode==="guided"?panel("Rappel de cours",`${reminder(m.id)}<p class="muted" style="font-size:12px;margin-bottom:0">${m.topics.join(" · ")}</p>`):""}${state.mode!=="free"?tasks(m)+quiz(m):""}${panel("Cahier de laboratoire",`<label class="muted" for="notes">Observations, calculs et conclusion</label><textarea autocomplete="off" spellcheck="false" class="notes" maxlength="12000" id="notes" placeholder="Décrire les mesures et justifier la conclusion…">${esc(state.notes[m.id]||"")}</textarea>`,"Enregistrement local")}</div>
 ${panel("Réglages du banc",controlContent(m),"Paramètres actifs","control-panel")}</div>`;
}
function bindBench(){
 const m=getMod(),d=state.data[m.id];
 document.querySelectorAll("[data-param]").forEach(el=>{
  const change=()=>{let v=el.value;if(el.type==="range"||el.type==="number"){if(el.type==="number"&&v==="")return;v=Number(v);if(!Number.isFinite(v))return;v=Math.max(+el.min,Math.min(+el.max,v));if(el.type==="number")v=Math.round(v)}d[el.dataset.param]=v;const out=$("#v-"+el.dataset.param);if(out)out.textContent=fr(v,+el.dataset.digits)+" "+el.dataset.unit;update();store()};
  el.addEventListener("input",change);el.addEventListener("change",()=>{change();if(el.type==="number")el.value=d[el.dataset.param];log(el.dataset.param+" : "+d[el.dataset.param])});
 });
 $("#reset").onclick=()=>{state.data[m.id]={...defaults[m.id]};log("Paramètres de référence");store();render()};

 $("#notes").oninput=e=>{state.notes[m.id]=e.target.value;store()};
 document.querySelectorAll("[data-task]").forEach(el=>el.onchange=()=>{state.checks[m.id]??={};state.checks[m.id][el.dataset.task]=el.checked;el.closest(".task").classList.toggle("complete",el.checked);$("#task-progress").textContent=`${completed(m)} / ${m.tasks.length} étapes réalisées`;$("#task-bar").style.width=100*completed(m)/m.tasks.length+"%";store()});
 document.querySelectorAll("[data-question]").forEach(el=>el.oninput=()=>{state.answers[m.id]??={};state.answers[m.id][el.dataset.question]=el.value;state.scores[m.id]=null;$("#quiz-score")?.classList.add("hidden");const result=$("#qres"+el.dataset.question);result.textContent="";store()});
 if($("#grade"))$("#grade").onclick=()=>grade(m);
 if($("#unityGain"))$("#unityGain").onclick=()=>{d.b=+(1-d.a).toFixed(3);store();render()};
 if($("#rs485Mystery"))$("#rs485Mystery").onclick=()=>{if(d.mystery){d.mystery=false;store();render();return}d.mystery=true;const k=Math.floor(Math.random()*3);d.baud=k===0?[8800,9100,10200,10500][Math.floor(Math.random()*4)]:9600;d.fault=k===0?"matched":k===1?"open":"short";d.d=10*Math.round(5+Math.random()*115);store();render()};
 if($("#randomByte"))$("#randomByte").onclick=()=>{d.value=Math.floor(Math.random()*256);store();render()};
 if($("#mystery"))$("#mystery").onclick=()=>{if(d.hiddenFault){d.hiddenFault=false;log("Défaut révélé")}else{d.hiddenFault=true;d.d=+(4+Math.random()*22).toFixed(1);d.termination=Math.random()>.5?"short":"open";d.timebase=30;d.cursor1=0;d.cursor2=100;log("Mission mystère")};store();render()};
}
function grade(m){let score=0;for(let i=0;i<m.questions.length;i++){const q=m.questions[i],raw=String(state.answers[m.id]?.[i]??"").trim();let valid=false;if(raw!==""){if(q.options)valid=raw===q.ans;else if(q.text)valid=raw.toUpperCase().replace(/^0X/,"")===q.ans;else{const n=Number(raw.replace(/\s/g,"").replace(",","."));valid=Number.isFinite(n)&&Math.abs(n-q.ans)<=q.tol}}if(valid)score++;const r=$("#qres"+i);r.className="quiz-result "+(valid?"correct":"incorrect");r.textContent=state.mode==="assessment"?(valid?"Correct":"À revoir"):(valid?"Correct — ":"À revoir — ")+q.why;}
 state.scores[m.id]={score,total:m.questions.length};$("#quiz-score").textContent=score+" / "+m.questions.length;$("#quiz-score").classList.remove("hidden");log("Évaluation : "+score+"/"+m.questions.length);store();
}
function about(){const dlg=$("#dialog");$("#dialogContent").innerHTML=`<h2>CP5LabStudio</h2><p>Laboratoire de sciences physiques appliquées à la couche physique des réseaux, conçu pour le BTS CIEL (options IR et ER). La physique y est évaluée dans la partie physique de l’épreuve écrite E4 et suit la chaîne de l’information : acquérir, traiter, transporter, utiliser. Les missions couvrent « acquérir » (boucle inductive), « traiter » et « transporter » (dont la liaison RS485 et le réseau LoRaWAN), avec une chaîne de mesure complète jusqu’au CAN et aux incertitudes, et « utiliser » avec le bilan énergétique du système d’information. Les bancs utilisent des modèles analytiques idéalisés, sans émission radio ni interaction avec un réseau réel.</p><h3>Références pédagogiques</h3><ul><li><a target="_blank" rel="noopener noreferrer" href="https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/18615/18615-25cielaecri-sujet-et-documents-reponses-domaine-de-la-physique-ir.pdf">Sujet BTS CIEL 2025 option IR, physique — Éduscol</a></li><li><a target="_blank" rel="noopener noreferrer" href="https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/18617/18617-25cielbecp-sujet-et-documents-reponses-domaine-de-la-physique-er-b.pdf">Sujet BTS CIEL 2025 option ER, physique — Éduscol</a></li><li><a target="_blank" rel="noopener noreferrer" href="https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/13736/13736-bts-sn-2021-e4-metropole-sujet-snir.pdf">Sujet BTS SN IR 2021 (entraînement complémentaire) — Éduscol</a></li><li><a target="_blank" rel="noopener noreferrer" href="https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/13736/13736-bts-sn-2021-e4-metropole-elements-de-correction.pdf">Éléments de correction SN 2021</a></li></ul><h3>Limites</h3><p>Modèle radio : pertes en espace libre plus pertes fixes. TDR : réflexions idéales de premier ordre, sans dispersion. KNX : chronogramme pédagogique simplifié, pas de pile protocolaire réelle. Le seuil de gain numérique calculé avec les coefficients arrondis est à 2 014 Hz, alors que le sujet attend une lecture graphique d’environ 2 kHz.</p><p>Les réponses et les notes sont temporaires. Le professeur reporte le résultat validé dans PRONOTE. Aucune connexion automatique à PRONOTE. Les liens Éduscol ouvrent des pages externes si vous les sélectionnez.</p>`;dlg.showModal()}
function energyCalc(d){const dc=P.dcPower({it:d.it,eta:d.eta,cop:d.cop,light:d.light}),year=P.energyYear(dc.total,d.price),poe=P.poeBudget({cams:d.cams,aps:d.aps,budget:+d.budget}),ttx=P.loraAirtime({sf:+d.sf,pl:25}).toa,au=P.autonomy({capacity:d.capacity,sleep:d.sleep,tx:d.tx,ttx,interval:d.interval*60});return {dc,year,poe,ttx,au,cable:P.poeCable()}}
function coldCalc(d){return P.acquisition({t:d.t,tmin:d.tmin,tmax:d.tmax,shunt:+d.shunt,bits:+d.bits,vref:+d.vref,broken:d.wire==="broken",noise:d.noise,cls:d.cls})}
function loraCalc(d){return P.lora({pe:d.pe,ge:d.ge,cable:d.cable,gr:d.gr,obstacles:d.obstacles,dKm:d.d,sf:+d.sf,pl:d.pl})}
function rs485Echo(d){return P.lineEcho({d:d.d,zl:d.fault==="short"?0:d.fault==="open"?Infinity:120})}
function loopCalc(d){return P.loop({length:d.length,width:d.width,turns:d.turns,cap:d.cap*1e-9,drop:+d.vehicle})}
function tdrCalc(d){return P.tdr({...d,pvf:+d.pvf,zl:d.termination==="short"?0:d.termination==="open"?Infinity:d.termination==="matched"?d.z0:d.zl})}
function measurement(id){
 const d=state.data[id],r=(label,value,unit="",status="")=>({label,value,unit,status});
 switch(id){
 case"rc":{const a=P.rc(d.r,d.cap*1e-9),g=P.rcGain(d.f,a.tau);return [r("Constante de temps",a.tau*1e3,"ms"),r("Fréquence de coupure",a.fc,"Hz"),r("Gain à f test",P.db(g),"dB"),r("Temps de réponse 95 %",-Math.log(.05)*a.tau*1e3,"ms")]}
 case"filter":{const stable=Math.abs(d.b)<1,t=P.threshold(d.a,d.b,.1,d.fs);return [r("Pôle",d.b,"",stable?"ok":"bad"),r("Gain continu",stable?d.a/(1-d.b):NaN,""),r("Gain à 2 kHz",P.digitalGain(d.a,d.b,2000,d.fs),"",P.digitalGain(d.a,d.b,2000,d.fs)<=.1&&stable?"ok":"bad"),r("Seuil |T| = 0,1",stable&&t!==null?t:NaN,"Hz")]}
 case"wifi":{const a=P.link({...d,f:+d.f*1e9});return [r("Puissance reçue",a.pr,"dBm",a.margin>=0?"ok":"bad"),r("Marge",a.margin,"dB",a.margin>=0?"ok":"bad"),r("Pertes espace libre",a.alpha,"dB"),r("Portée maximale",a.maxD,"m")]}
 case"tdr":{const a=tdrCalc(d), delta=Math.abs(d.cursor2-d.cursor1);return [r("Vitesse",a.v/1e6,"Mm/s"),r("Δt curseurs",delta,"ns"),r("Distance mesurée",a.v*delta*1e-9/2,"m"),r("Réflexion Γ",d.hiddenFault?NaN:a.gamma,"",a.gamma===0?"ok":"")]}
 case"parking":{const a=loopCalc(d),veh=+d.vehicle>0,inL=a.l0>=80e-6&&a.l0<=300e-6,inF=a.f0>=2e4&&a.f0<=1e5;return [r("Inductance L0",a.l0*1e6,"µH",inL?"ok":"bad"),r("Fréquence f0",a.f0/1e3,"kHz",inF?"ok":"bad"),r("Variation Δf",a.df,"Hz"),r("Δf / f0",a.rel*100,"%",veh?(a.rel*100>=d.threshold&&inL&&inF?"ok":"bad"):"")]}
 case"rs485":{const tb=1/d.baud,bc=P.baudCheck(tb),e=rs485Echo(d),hide=d.mystery;return [r("Durée d’un bit",hide?NaN:tb*1e6,"µs"),r("Débit mesuré",hide?NaN:bc.rate,"bit/s",hide?"":bc.ok?"ok":"bad"),r("Écart à 9 600",hide?NaN:bc.err*100,"%",hide?"":bc.ok?"ok":"bad"),r("Défaut localisé",hide||d.fault==="matched"?NaN:d.d,"m",hide?"":d.fault==="matched"?"ok":"bad")]}
 case"lora":{const a=loraCalc(d);return [r("Puissance reçue",a.pr,"dBm",a.ok?"ok":"bad"),r("Marge",a.margin,"dB",a.margin>=10?"ok":a.ok?"":"bad"),r("Temps d’émission",a.toa*1e3,"ms"),r("Intervalle minimal",a.interval,"s")]}
 case"coldroom":{const a=coldCalc(d);return [r("Courant de boucle",a.i,"mA",a.fault||!a.inRange?"bad":"ok"),r("Code du CAN",a.code,a.saturated?"saturé":"sur "+(2**+d.bits-1),a.saturated||a.fault?"bad":""),r("Résolution",a.resolution,"°C",a.resolution<=.1?"ok":"bad"),r("Incertitude élargie U",a.fault?NaN:a.U,"°C")]}
 case"energy":{const a=energyCalc(d);return [r("PUE",a.dc.pue,"",a.dc.pue<=1.5?"ok":"bad"),r("Coût annuel",Math.round(a.year.cost),"€"),r("Budget PoE utilisé",a.poe.ratio*100,"%",a.poe.ok?"ok":"bad"),r("Autonomie du capteur",a.au.years,"ans",a.au.years>=5?"ok":"bad")]}
 case"eib":{const a=P.eib(d.value,d.baud);return [r("Durée d’un bit",a.tb*1e6,"µs"),r("Débit",d.baud,"bit/s",d.baud===9600?"ok":"bad"),r("Octet","0x"+a.hex),r("Bit b5",a.bits[5],"",a.quality?"ok":"bad")]}
 }
}
function update(){
 const m=getMod();if(!m)return;
 $("#metrics").innerHTML=measurement(m.id).map(a=>`<div class="metric ${state.mode==="assessment"?"":a.status}"><label>${a.label}</label><strong>${state.mode==="assessment"?"—":typeof a.value==="number"?fr(a.value, m.id==="filter"?4:2):esc(a.value)}</strong><small>${a.unit}</small></div>`).join("");
 switch(m.id){case"rc":drawRC();break;case"filter":drawFilter();break;case"wifi":drawWifi();break;case"tdr":drawTDR();break;case"eib":drawEIB();break;case"parking":drawParking();break;case"rs485":drawRS485();break;case"lora":drawLora();break;case"coldroom":drawColdroom();break;case"energy":drawEnergy();break}
}
function surface(id,dark=true){
 const canvas=typeof id==="string"?document.getElementById(id):id;if(!canvas)return null;
 const box=canvas.getBoundingClientRect();const w=Math.max(150,box.width),h=Math.max(50,box.height),dpr=Math.min(window.devicePixelRatio||1,2);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 return {ctx,w,h,dark,fg:dark?"#bed2e1":"#39586b",grid:dark?"#233b50":"#d6e5ec"};
}
function line(ctx,x1,y1,x2,y2,stroke,width=1,dash=[]){ctx.save();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.restore()}
function label(ctx,s,x,y,color="#bed2e1",align="left",size=11,weight="400"){ctx.save();ctx.font=weight+" "+size+"px system-ui";ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillText(String(s),x,y);ctx.restore()}
function plot(id,o){
 const s=surface(id,o.dark!==false);if(!s)return;const {ctx,w,h,fg,grid}=s;
 const p={l:48,r:16,t:17,b:32};const pw=w-p.l-p.r,ph=h-p.t-p.b;
 const xx=x=>p.l+(x-o.xmin)/(o.xmax-o.xmin)*pw,yy=y=>p.t+(o.ymax-y)/(o.ymax-o.ymin)*ph;
 const nX=o.nx||5,nY=o.ny||4;const labelEvery=Math.max(1,Math.ceil(nX*38/Math.max(1,pw)));
 for(let i=0;i<=nX;i++){const x=o.xmin+(o.xmax-o.xmin)*i/nX;line(ctx,xx(x),p.t,xx(x),p.t+ph,grid);if(i%labelEvery===0||i===nX&&i%labelEvery===0)label(ctx,o.xFmt?o.xFmt(x):fr(x,2),xx(x),p.t+ph+13,fg,"center",10)}
 for(let i=0;i<=nY;i++){const y=o.ymin+(o.ymax-o.ymin)*i/nY;line(ctx,p.l,yy(y),p.l+pw,yy(y),grid);label(ctx,o.yFmt?o.yFmt(y):fr(y,2),p.l-6,yy(y),fg,"right",10)}
 if(o.band){ctx.save();ctx.fillStyle=o.band.color||"#81d9a022";ctx.fillRect(xx(o.band.from),p.t,xx(o.band.to)-xx(o.band.from),ph);ctx.restore()}
 ctx.save();ctx.beginPath();ctx.rect(p.l,p.t,pw,ph);ctx.clip();
 for(const ser of o.series||[]){ctx.beginPath();ctx.strokeStyle=ser.color;ctx.lineWidth=ser.width||2;ctx.setLineDash(ser.dash||[]);let started=false;for(const [x,y] of ser.points){if(!Number.isFinite(y)||!Number.isFinite(x)){started=false;continue}if(!started){ctx.moveTo(xx(x),yy(y));started=true}else ctx.lineTo(xx(x),yy(y))}ctx.stroke();ctx.setLineDash([]);if(ser.dots&&ser.points.length<150){ctx.fillStyle=ser.color;for(const [x,y] of ser.points){if(!Number.isFinite(y))continue;ctx.beginPath();ctx.arc(xx(x),yy(y),2,0,Math.PI*2);ctx.fill()}}}
 for(const ref of o.refs||[]){if(ref.x!==undefined){line(ctx,xx(ref.x),p.t,xx(ref.x),p.t+ph,ref.color,1.4,[4,4]);if(ref.label)label(ctx,ref.label,Math.min(xx(ref.x)+4,p.l+pw-85),p.t+9,ref.color,"left",10,"600")}else{line(ctx,p.l,yy(ref.y),p.l+pw,yy(ref.y),ref.color,1.3,[5,4]);if(ref.label)label(ctx,ref.label,p.l+pw-4,yy(ref.y)-8,ref.color,"right",10,"600")}}
 ctx.restore();line(ctx,p.l,p.t+ph,p.l+pw,p.t+ph,fg);line(ctx,p.l,p.t,p.l,p.t+ph,fg);
 if(o.xLabel)label(ctx,o.xLabel,p.l+pw/2,h-5,fg,"center",10);if(o.yLabel)label(ctx,o.yLabel,5,8,fg,"left",10);
 return {ctx,w,h,xx,yy,p,pw,ph};
}
const pts=(n,min,max,fun)=>Array.from({length:n+1},(_,i)=>{const x=min+(max-min)*i/n;return [x,fun(x,i)]});
function drawCircuit(id,kind,d){
 const s=surface(id,false);if(!s)return;const {ctx,w,h}=s;const fg="#31556c",teal="#078a93";const mid=h*.38;const X=q=>q*w;
 function stroke(a,b,c,e,color=fg){line(ctx,X(a),b,X(c),e,color,1.8)}
 function node(x,y){ctx.fillStyle=fg;ctx.beginPath();ctx.arc(X(x),y,3,0,Math.PI*2);ctx.fill()}
 function box(x1,x2,y1,y2,txt){ctx.fillStyle="#e1eff4";ctx.fillRect(X(x1),y1,X(x2-x1),y2-y1);ctx.strokeStyle=fg;ctx.strokeRect(X(x1),y1,X(x2-x1),y2-y1);label(ctx,txt,X((x1+x2)/2),(y1+y2)/2,fg,"center",11,"700")}
 if(kind==="rc"){
   const bottom=h*.81;stroke(.10,mid,.28,mid);box(.28,.49,mid-13,mid+13,"R");stroke(.49,mid,.88,mid);stroke(.67,mid,.67,mid+26);stroke(.60,mid+26,.74,mid+26);stroke(.60,mid+34,.74,mid+34);stroke(.67,mid+34,.67,bottom);stroke(.10,bottom,.88,bottom);node(.67,mid);node(.67,bottom);
   label(ctx,fr(d.r/1000,1)+" kΩ",X(.385),mid-24,teal,"center",12,"700");label(ctx,fr(d.cap,0)+" nF",X(.82),mid+33,teal,"center",12,"700");label(ctx,"Ve",X(.10),mid-17,fg,"center",12,"700");label(ctx,"Vs",X(.88),mid-17,fg,"center",12,"700");label(ctx,"C",X(.57),mid+31,fg,"center",11,"700");label(ctx,"0 V",X(.13),bottom+12,fg,"center",10);
 } else {
   const bottom=h*.74;stroke(.06,mid,.18,mid);box(.18,.37,mid-14,mid+14,fr(d.a,3));stroke(.37,mid,.48,mid);ctx.strokeStyle=fg;ctx.beginPath();ctx.arc(X(.51),mid,12,0,Math.PI*2);ctx.stroke();label(ctx,"+",X(.51),mid,fg,"center",17,"700");stroke(.51+12/w,mid,.94,mid);node(.84,mid);stroke(.84,mid,.84,bottom);stroke(.84,bottom,.71,bottom);box(.55,.71,bottom-13,bottom+13,"z⁻¹");stroke(.55,bottom,.43,bottom);box(.25,.43,bottom-13,bottom+13,fr(d.b,3));stroke(.25,bottom,.19,bottom);stroke(.19,bottom,.19,mid+27);stroke(.19,mid+27,.51,mid+27);stroke(.51,mid+27,.51,mid+12);label(ctx,"x[n]",X(.08),mid-16,teal,"center",11,"700");label(ctx,"y[n]",X(.89),mid-16,teal,"center",11,"700");label(ctx,"y[n−1]",X(.485),bottom-21,teal,"center",10);label(ctx,"retard Tₑ",X(.63),bottom+23,fg,"center",10);
 }
}
function drawRC(){
 const d=state.data.rc;drawCircuit("rcScene","rc",d);const {tau,fc}=P.rc(d.r,d.cap*1e-9),T=tau*1e3*5,ym=Math.max(d.initial,d.voltage)*1.1||1;
 plot("scope1",{xmin:0,xmax:T,ymin:0,ymax:ym,xLabel:"Temps (ms)",yLabel:"V",series:[{color:colors.a,points:[[0,d.voltage],[T,d.voltage]]},{color:colors.b,points:pts(240,0,T,x=>P.rcStep(x*1e-3,tau,d.voltage,d.initial))}],refs:[{x:tau*1e3,label:"τ",color:colors.c},{x:3*tau*1e3,label:"3τ",color:colors.c}]});
 const lo=Math.floor(Math.log10(Math.min(fc/10,d.f))),hi=Math.ceil(Math.log10(Math.max(fc*10,d.f)));
 plot("scope2",{xmin:lo,xmax:hi,ymin:-60,ymax:0,nx:Math.min(7,hi-lo),xLabel:"Fréquence (Hz)",yLabel:"Gain dB",xFmt:x=>fr(10**x,0),series:[{color:colors.a,points:pts(220,lo,hi,x=>P.db(P.rcGain(10**x,tau)))}],refs:[{y:-3.0103,label:"−3 dB",color:colors.c},{x:Math.log10(d.f),label:"f test",color:colors.b}]});
 $("#scope1-sub").textContent="Réponse sur 5τ";
}
function drawFilter(){
 const d=state.data.filter;drawCircuit("filterScene","filter",d);const stable=Math.abs(d.b)<1,N=Math.max(80,Math.floor(d.fs*.018)),input=Array.from({length:N},(_,i)=>2+.5*(d.signal===0?0:Math.sin(2*Math.PI*d.signal*i/d.fs))+d.noise*Math.sin(2*Math.PI*d.noiseF*i/d.fs)),out=P.filter(input,d.a,d.b,0);
 const maxX=(N-1)/d.fs*1e3,ymax=stable?Math.max(4,...out)*1.08:Math.max(5,Math.min(15,Math.max(...out)));
 plot("scope1",{xmin:0,xmax:maxX,ymin:-1,ymax,xLabel:"Temps (ms)",yLabel:"V",series:[{color:colors.a,points:input.map((v,i)=>[i/d.fs*1e3,v]),dots:true},{color:colors.b,points:out.map((v,i)=>[i/d.fs*1e3,v]),dots:true}]});
 const threshold=stable?P.threshold(d.a,d.b,.1,d.fs):null;
 if(stable){const ymax=Math.max(1,P.digitalGain(d.a,d.b,0,d.fs));plot("scope2",{xmin:0,xmax:.5,ymin:0,ymax,xLabel:"f / fE",yLabel:"|T|",band:{from:2000/d.fs,to:2500/d.fs},series:[{color:colors.a,points:pts(250,0,.5,x=>P.digitalGain(d.a,d.b,x*d.fs,d.fs))}],refs:[{y:.1,label:"0,1",color:colors.r},...(threshold!==null&&state.mode!=="assessment"?[{x:threshold/d.fs,label:"Seuil",color:colors.c}]:[])]});$("#scope2-sub").textContent="Fréquence réduite · 0 à Nyquist"}
 else{const s=surface("scope2");label(s.ctx,"Réponse fréquentielle stationnaire non valable : filtre non stable",s.w/2,s.h/2,colors.r,"center",12,"700");$("#scope2-sub").textContent="Filtre non BIBO stable"}
 $("#scope1-sub").textContent="fE = "+fr(d.fs,0)+" Hz · "+N+" échantillons";
}
function radioDiagram(d,a){
 const s=surface("radioScene",false);if(!s)return;const {ctx,w,h}=s;const mid=h*.48,l=44,r=w-45;
 ctx.fillStyle="#e7f2f7";ctx.fillRect(0,0,w,h);for(let i=0;i<5;i++){ctx.beginPath();ctx.strokeStyle="#c2e0e6";ctx.lineWidth=1.5;ctx.arc(l+5,mid,24+i*24,-.65,.65);ctx.stroke()}
 line(ctx,l+21,mid,r-20,mid,a.margin>=0?"#1b9b8a":"#d45459",2,[5,5]);
 const wallCount=Math.min(4,Math.ceil(d.p/10));for(let i=0;i<wallCount;i++){let x=l+40+(r-l-80)*(i+1)/(wallCount+1);ctx.fillStyle="#bdcbd5";ctx.fillRect(x-6,mid-33,12,66);line(ctx,x-6,mid-18,x+6,mid-18,"#98aab9");line(ctx,x-6,mid+4,x+6,mid+4,"#98aab9")}
 ctx.fillStyle="#1d4058";ctx.fillRect(l-22,mid-30,44,31);ctx.fillStyle="#9fcee0";ctx.fillRect(l-18,mid-26,36,23);ctx.fillStyle="#1d4058";ctx.beginPath();ctx.moveTo(l-22,mid+1);ctx.lineTo(l+22,mid+1);ctx.lineTo(l+30,mid+9);ctx.lineTo(l-30,mid+9);ctx.closePath();ctx.fill();
 ctx.fillStyle="#233d55";ctx.fillRect(r-23,mid-5,46,16);line(ctx,r-18,mid-5,r-18,mid-33,"#233d55",3);line(ctx,r+18,mid-5,r+18,mid-33,"#233d55",3);ctx.fillStyle=a.margin>=0?"#28d0a6":"#fa7f82";ctx.fillRect(r-12,mid+1,7,3);ctx.fillRect(r,mid+1,7,3);
 label(ctx,"PC",l,mid+27,"#34546d","center",12,"700");label(ctx,"Point d’accès",r,mid+27,"#34546d","center",11,"700");
 line(ctx,l+4,h-32,r-4,h-32,"#647b8d");line(ctx,l+4,h-37,l+4,h-27,"#647b8d");line(ctx,r-4,h-37,r-4,h-27,"#647b8d");label(ctx,fr(d.d,0)+" m",w/2,h-16,"#34546d","center",12,"700");
 label(ctx,fr(d.f,1)+" GHz",w/2,15,"#34546d","center",12,"700");
 if(state.mode!=="assessment")label(ctx,a.margin>=0?"LIAISON POSSIBLE":"SIGNAL SOUS LE SEUIL",w/2,35,a.margin>=0?"#187a69":"#ba414d","center",11,"700");
}
function drawWifi(){
 const d=state.data.wifi,a=P.link({...d,f:+d.f*1e9});radioDiagram(d,a);$("#wifiDetails").innerHTML=state.mode==="assessment"?"":`<table class="data-table"><tr><th>Puissance émise</th><td>${fr(P.mw(d.pe),2)} mW</td></tr><tr><th>PIRE = PE + GE</th><td>${fr(a.pire,1)} dBm</td></tr><tr><th>FSL (forme MHz, km)</th><td>${fr(P.fsl(+d.f*1000,d.d/1000),1)} dB</td></tr><tr><th>Longueur d’onde</th><td>${fr(a.lambda*100,2)} cm</td></tr><tr><th>Affaiblissement maximal α</th><td>${fr(a.maxLoss,1)} dB</td></tr></table>`;
 const xmax=Math.max(250,d.d*1.1,Math.min(1000,a.maxD*1.1)),max=+d.pe+10,min=Math.min(-110,d.sensitivity-10,P.link({...d,f:+d.f*1e9,d:xmax}).pr-3);
 plot("scope2",{xmin:1,xmax,ymin:min,ymax:max,xLabel:"Distance (m)",yLabel:"dBm",series:[{color:colors.a,points:pts(400,1,xmax,x=>P.link({...d,d:x,f:+d.f*1e9}).pr)}],refs:[{y:d.sensitivity,label:"Seuil",color:colors.r},{x:d.d,label:"Mesure",color:colors.b}]});
}
function lineDiagram(d,a){
 const s=surface("tdrScene",false);if(!s)return;const {ctx,w,h}=s;const mid=h*.44,left=80,right=w-40;ctx.fillStyle="#eaf4f8";ctx.fillRect(0,0,w,h);
 ctx.fillStyle="#193c52";ctx.fillRect(12,mid-40,65,77);ctx.fillStyle="#0e2634";ctx.fillRect(20,mid-32,49,32);line(ctx,23,mid-12,32,mid-12,"#5ddabf",2);line(ctx,32,mid-12,32,mid-26,"#5ddabf",2);line(ctx,32,mid-26,47,mid-26,"#5ddabf",2);line(ctx,47,mid-26,47,mid-12,"#5ddabf",2);line(ctx,47,mid-12,64,mid-12,"#5ddabf",2);
 label(ctx,"TDR",44,mid+19,"#a4cedc","center",10,"700");
 const l=left,r=right;for(let i=0;i<2;i++){ctx.beginPath();ctx.strokeStyle=i===0?"#369db4":"#cb975c";ctx.lineWidth=2;for(let x=l;x<=r;x++){let y=mid+(i?1:-1)*10*Math.sin((x-l)/13);if(x===l)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}
 line(ctx,l+10,mid-34,r-10,mid-34,"#168eae",2);line(ctx,r-10,mid-34,r-17,mid-39,"#168eae",2);line(ctx,r-10,mid-34,r-17,mid-29,"#168eae",2);label(ctx,"Onde incidente",(l+r)/2,mid-47,"#168eae","center",11);
 if(a.gamma!==0){line(ctx,r-10,mid+34,l+10,mid+34,"#bd4c5c",2);line(ctx,l+10,mid+34,l+17,mid+29,"#bd4c5c",2);line(ctx,l+10,mid+34,l+17,mid+39,"#bd4c5c",2);label(ctx,"Onde réfléchie",(l+r)/2,mid+47,"#bd4c5c","center",11)}
 ctx.fillStyle="#597186";ctx.fillRect(r,mid-23,13,46);label(ctx,d.hiddenFault?"?":d.termination==="short"?"CC":d.termination==="open"?"CO":"ZL",r+6,mid-35,"#36556a","center",11,"700");
 label(ctx,d.hiddenFault?"Position inconnue":"d = "+fr(d.d,1)+" m",(l+r)/2,h-18,"#36556a","center",12,"700");
}
function drawTDR(){
 const d=state.data.tdr,a=tdrCalc(d),delay=a.delay*1e9;lineDiagram(d,a);
 const start=0, width=d.pulse, xmin=-d.timebase, xmax=d.timebase*13;
 const points=pts(1000,xmin,xmax,t=>{
  const pulse=(t,start)=>t>=start&&t<start+width?1:0;
  return pulse(t,start)*3+a.gamma*3*pulse(t,delay);
 });
 plot("scope1",{xmin,xmax,ymin:-6,ymax:6,nx:14,ny:6,xLabel:"Temps (ns)",yLabel:"V",series:[{color:colors.a,points}],refs:[{x:d.cursor1,label:"A",color:colors.c},{x:d.cursor2,label:"B",color:colors.b}]});
 $("#scope1-sub").textContent=fr(d.timebase,0)+" ns/div · Δt = "+fr(Math.abs(d.cursor2-d.cursor1),0)+" ns";
}
function drawParking(){
 const d=state.data.parking,a=loopCalc(d),veh=+d.vehicle>0,hit=veh&&a.rel*100>=d.threshold;
 const s=surface("loopScene",false);
 if(s){const {ctx,w,h}=s;ctx.fillStyle="#e7f2f7";ctx.fillRect(0,0,w,h);
  const rx=30,ry=22,rw=w-150,rh=h-44;ctx.fillStyle="#4b5866";ctx.fillRect(rx-10,ry-8,rw+20,rh+16);for(let i=0;i<6;i++){ctx.fillStyle="#e9eef2";ctx.fillRect(rx+i*rw/6,ry+rh/2-1,rw/12,3)}
  const k=Math.min((rw-30)/d.length,(rh-20)/d.width),lw=d.length*k,lh=d.width*k,lx=rx+(rw-lw)/2,ly=ry+(rh-lh)/2;
  for(let i=0;i<d.turns;i++){ctx.strokeStyle="#49d5e0";ctx.lineWidth=2;ctx.strokeRect(lx+i*3,ly+i*3,lw-6*i,lh-6*i)}
  if(veh){const cw=Math.min(lw*.9,4.3*k*.9),ch=Math.min(lh*1.1,1.8*k);ctx.fillStyle="rgba(244,122,140,.4)";ctx.strokeStyle="#c44058";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect?ctx.roundRect(lx+lw/2-cw/2,ly+lh/2-ch/2,cw,ch,10):ctx.rect(lx+lw/2-cw/2,ly+lh/2-ch/2,cw,ch);ctx.fill();ctx.stroke();label(ctx,["","Moto","Voiture","Utilitaire"][[0,.2,1,2].indexOf(+d.vehicle)],lx+lw/2,ly+lh/2,"#7a1f31","center",12,"700")}
  line(ctx,lx+lw,ly+lh/2,w-92,ly+lh/2,"#49d5e0",2);ctx.fillStyle="#233d55";ctx.fillRect(w-92,ly+lh/2-34,70,68);
  label(ctx,"Détecteur",w-57,ly+lh/2-20,"#e7f2f7","center",11,"700");label(ctx,"C = "+fr(d.cap,0)+" nF",w-57,ly+lh/2-4,"#9fcee0","center",10);
  if(state.mode!=="assessment"){ctx.fillStyle=hit?"#28d0a6":"#fa7f82";ctx.fillRect(w-80,ly+lh/2+12,46,12);label(ctx,hit?"OUVERTE":"FERMÉE",w-57,ly+lh/2+18,"#10263a","center",9,"700")}
  label(ctx,fr(d.length,1)+" m × "+fr(d.width,1)+" m · N = "+d.turns,rx+rw/2,h-8,"#34546d","center",11,"700");
 }
 const T=1/a.f0,span=4*T*1e6,amp=5;
 plot("scope1",{xmin:0,xmax:span,ymin:-6,ymax:6,nx:8,ny:6,xLabel:"Temps (µs)",yLabel:"V",series:[{color:colors.a,points:pts(600,0,span,t=>amp*Math.sin(2*Math.PI*a.f0*t*1e-6))},...(veh?[{color:colors.b,points:pts(600,0,span,t=>amp*Math.sin(2*Math.PI*a.f1*t*1e-6))}]:[])]});
 $("#scope1-sub").textContent=state.mode==="assessment"?"Mesurez T puis f = 1/T":"T0 = "+fr(T*1e6,2)+" µs";
 const seuil=a.f0*(1+d.threshold/100)/1e3,fv=t=>(t>=2&&t<=4?a.f1:a.f0)/1e3,lo=a.f0/1e3*(1-.004),hi=Math.max(a.f1/1e3,seuil)*(1+.004);
 plot("scope2",{xmin:0,xmax:6,ymin:lo,ymax:hi,nx:6,ny:4,xLabel:"Temps (s)",yLabel:"kHz",series:[{color:colors.a,points:pts(600,0,6,fv)}],refs:[{y:seuil,color:colors.r,label:"Seuil"}]});
}
function drawRS485(){
 const d=state.data.rs485,frame=P.uartFrame(d.value,d.parity==="even"),tb=1/d.baud*1e6,n=frame.length,span=(n+1)*tb;
 const at=t=>{const i=Math.floor(t/tb-.5);return i<0||i>=n?1:frame[i]};
 const noise=t=>d.noise*(Math.sin(t/37)+.4*Math.sin(t/7.3+1));
 const A=pts(900,0,span,t=>P.rs485Levels(at(t),2,2.5,noise(t)).a),B=pts(900,0,span,t=>P.rs485Levels(at(t),2,2.5,noise(t)).b),D=pts(900,0,span,t=>P.rs485Levels(at(t)).diff);
 const marks=Array.from({length:n+1},(_,i)=>({x:(i+.5)*tb,color:"#587486"}));
 plot("scope1",{xmin:0,xmax:span,ymin:-4,ymax:8,nx:6,ny:6,xLabel:"Temps (µs)",yLabel:"V",series:[{color:colors.c,points:A},{color:colors.gray,points:B},{color:colors.a,points:D}],refs:state.mode==="assessment"||d.mystery?[{x:tb*.5,color:colors.r,label:"début du start"}]:marks});
 $("#scope1-sub").textContent=state.mode==="assessment"||d.mystery?"Mesurez la durée d’un bit":"Tb = "+fr(tb,2)+" µs · "+n+" bits";
 const bits=frame.slice(1,9),msb=[...bits].reverse().join(""),hex=d.value.toString(16).toUpperCase().padStart(2,"0"),ch=d.value>=32&&d.value<127?String.fromCharCode(d.value):"—";
 $("#rs485Decode").innerHTML=state.mode==="assessment"?'<div class="hint">Décoder la trame à partir de la voie A − B.</div>':`<table class="data-table"><tr><th>Trame complète</th><td>${frame.join(" ")}</td></tr><tr><th>Données dans l’ordre transmis</th><td>${bits.join("")}</td></tr><tr><th>Ordre b7 → b0</th><td>${msb}</td></tr><tr><th>Valeur</th><td>${d.value} · 0x${hex} · caractère ${esc(ch)}</td></tr></table>`;
 const e=rs485Echo(d),t0=.5,tmax=Math.max(4,2*1200/2e8*1e6+1),w=.3,att=.8;
 const v=t=>(t>=t0&&t<t0+w?1:0)+(e.gamma!==0&&t>=t0+e.delay*1e6&&t<t0+e.delay*1e6+w?att*e.gamma:0);
 plot("scope2",{xmin:0,xmax:tmax,ymin:-1.5,ymax:1.5,nx:7,ny:6,xLabel:"Temps (µs)",yLabel:"V",series:[{color:colors.a,points:pts(1400,0,tmax,v)}]});
 $("#scope2-sub").textContent=state.mode==="assessment"||d.mystery?"Mesurez Δt entre les fronts":(e.gamma===0?"Aucun écho : ligne adaptée":"Δt = "+fr(e.delay*1e6,2)+" µs · Γ = "+fr(e.gamma,0));
}
function drawLora(){
 const d=state.data.lora,a=loraCalc(d),sf=+d.sf,hide=state.mode==="assessment";
 const s=surface("loraScene",false);
 if(s){const {ctx,w,h}=s,mid=h*.55,l=50,r=w-52;ctx.fillStyle="#e7f2f7";ctx.fillRect(0,0,w,h);ctx.fillStyle="#cfe3d2";ctx.fillRect(0,mid+22,w,h-mid-22);
  for(let i=0;i<4;i++){ctx.beginPath();ctx.strokeStyle="#c2e0e6";ctx.lineWidth=1.5;ctx.arc(l+8,mid-34,18+i*20,-.7,.7);ctx.stroke()}
  line(ctx,l+14,mid-34,r-14,mid-50,a.ok?"#1b9b8a":"#d45459",2,[5,5]);
  const trees=Math.min(6,Math.ceil(d.obstacles/7));for(let i=0;i<trees;i++){const x=l+50+(r-l-100)*(i+.5)/trees;ctx.fillStyle="#7a5a3c";ctx.fillRect(x-3,mid-4,6,26);ctx.fillStyle="#3aa56a";ctx.beginPath();ctx.arc(x,mid-14,15,0,7);ctx.fill()}
  ctx.fillStyle="#b9c6d0";ctx.fillRect(l-26,mid-30,52,52);ctx.fillStyle="#2772d7";ctx.fillRect(l-26,mid-4,52,12);ctx.fillStyle="#f5f8fc";ctx.fillRect(l+12,mid-18,14,16);line(ctx,l+19,mid-18,l+19,mid-40,"#142236",2);
  ctx.fillStyle="#b8c4cc";ctx.fillRect(r-30,mid-20,60,42);line(ctx,r,mid-20,r,mid-66,"#69859e",3);ctx.fillStyle="#f5f8fc";ctx.fillRect(r-8,mid-52,16,18);ctx.fillStyle=a.ok?"#28d0a6":"#fa7f82";ctx.fillRect(r-4,mid-46,8,4);
  label(ctx,"Capteur",l,mid+36,"#34546d","center",12,"700");label(ctx,"Passerelle",r,mid+36,"#34546d","center",12,"700");
  label(ctx,fr(d.d,1)+" km · 868 MHz · SF"+sf,w/2,h-10,"#34546d","center",12,"700");
  if(!hide)label(ctx,a.ok?"TRAME REÇUE · marge "+fr(a.margin,1)+" dB":"TRAME PERDUE · "+fr(-a.margin,1)+" dB manquants",w/2,16,a.ok?"#187a69":"#ba414d","center",11,"700");
 }
 $("#loraDetails").innerHTML=hide?"":`<table class="data-table"><tr><th>PIRE = PE + GE − Lc</th><td>${fr(a.pire,1)} dBm</td></tr><tr><th>FSL (forme MHz, km)</th><td>${fr(a.loss,1)} dB</td></tr><tr><th>Sensibilité SF${sf}</th><td>${fr(a.sens,1)} dBm</td></tr><tr><th>Durée d’un symbole Ts</th><td>${fr(a.ts*1e3,3)} ms</td></tr><tr><th>Débit binaire</th><td>${fr(a.rate,0)} bit/s</td></tr><tr><th>Symboles · préambule + données</th><td>12,25 + ${a.symbols}</td></tr><tr><th>Antenne λ/4</th><td>${fr(a.quarter*100,2)} cm</td></tr></table>`;
 const n=4,data=[.3,.75],ts=a.ts*1e3,span=(n+data.length)*ts,bw=62.5;
 const f=t=>{const k=Math.floor(t/ts),u=t/ts-k;const off=k<n?0:data[Math.min(k-n,data.length-1)];return -bw+2*bw*((u+off)%1)};
 plot("scope1",{xmin:0,xmax:span,ymin:-70,ymax:70,nx:6,ny:4,xLabel:"Temps (ms)",yLabel:"kHz",series:[{color:colors.a,points:pts(1200,0,span*.9999,f)}],refs:hide?[]:Array.from({length:n+data.length},(_,i)=>({x:i*ts,color:"#587486"}))});
 $("#scope1-sub").textContent=hide?"Mesurez la durée d’un symbole":"SF"+sf+" · Ts = "+fr(ts,3)+" ms · BW = 125 kHz";
 const xmax=Math.max(20,d.d*1.2),min=Math.min(-145,a.sens-8),max=Math.max(-40,a.pire+5);
 plot("scope2",{xmin:.5,xmax,ymin:min,ymax:max,xLabel:"Distance (km)",yLabel:"dBm",series:[{color:colors.a,points:pts(400,.5,xmax,x=>loraCalc({...d,d:x}).pr)}],refs:[{y:a.sens,label:"SF"+sf,color:colors.r},{x:d.d,label:"Réservoir",color:colors.b}]});
 $("#scope2-sub").textContent=hide?"Bilan de liaison":"Portée maximale ≈ "+fr(a.maxD,1)+" km";
}
function drawColdroom(){
 const d=state.data.coldroom,a=coldCalc(d),hide=state.mode==="assessment";
 const s=surface("chainScene",false);
 if(s){const {ctx,w,h}=s;ctx.fillStyle="#e7f2f7";ctx.fillRect(0,0,w,h);
  const items=[["Sonde PT100",fr(a.r,2)+" Ω","#f5f8fc"],["Transmetteur",fr(a.i,2)+" mA","#ffd27a"],["Shunt "+d.shunt+" Ω",fr(a.u,3)+" V","#d5dde4"],["CAN "+d.bits+" bits",a.saturated?"saturé":"N = "+a.code,"#9fcee0"],["Automate",a.fault?"DÉFAUT":fr(a.tRead,2)+" °C","#c9f0e1"]];
  const n=items.length,gap=14,bw=(w-30-gap*(n-1))/n,bh=Math.min(70,h-50),y=(h-bh)/2-6;
  items.forEach(([t,v,c],k)=>{const x=15+k*(bw+gap);ctx.fillStyle=c;ctx.strokeStyle="#34546d";ctx.lineWidth=1.5;ctx.fillRect(x,y,bw,bh);ctx.strokeRect(x,y,bw,bh);label(ctx,t,x+bw/2,y+bh*.32,"#1d3a52","center",11,"700");if(!hide)label(ctx,v,x+bw/2,y+bh*.7,(k===4&&a.fault)||(k===3&&a.saturated)?"#ba414d":"#187a69","center",12,"700");
   if(k<n-1){line(ctx,x+bw+2,y+bh/2,x+bw+gap-2,y+bh/2,a.fault&&k===1?"#d45459":"#34546d",2,a.fault&&k===1?[3,3]:undefined)}});
  label(ctx,["°C → Ω","Ω → mA","mA → V","V → code","code → °C"].join("     ·     "),w/2,y+bh+20,"#5b7488","center",10);
  if(!hide)label(ctx,a.fault?"COUPURE DE BOUCLE · I < 3,6 mA":(d.t>=2&&d.t<=8?"PRODUITS CONFORMES · 2 à 8 °C":"ALARME TEMPÉRATURE · hors 2 à 8 °C"),w/2,14,a.fault||d.t<2||d.t>8?"#ba414d":"#187a69","center",11,"700");
 }
 $("#coldDetails").innerHTML=hide?"":`<table class="data-table"><tr><th>Sensibilité de la chaîne</th><td>${fr(a.sens*1e3,1)} mV/°C</td></tr><tr><th>Quantum q = Vref/2ⁿ</th><td>${fr(a.q*1e3,3)} mV</td></tr><tr><th>10 mesures répétées (°C)</th><td>${a.fault?"—":a.readings.map(v=>fr(v,2)).join(" · ")}</td></tr><tr><th>Moyenne · écart type s</th><td>${a.fault?"—":fr(a.mean,3)+" °C · "+fr(a.s,3)+" °C"}</td></tr><tr><th>uA = s/√10</th><td>${fr(a.uA,3)} °C</td></tr><tr><th>uB sonde = tolérance/√3</th><td>${fr(a.uSensor,3)} °C (± ${fr(a.tol,2)} °C)</td></tr><tr><th>uB CAN = q/√12</th><td>${fr(a.uQ,3)} °C</td></tr><tr><th>Résultat</th><td>${a.fault?"Mesure invalide":"T = "+a.mean.toFixed(2).replace(".",",")+" ± "+a.U.toFixed(2).replace(".",",")+" °C (k = 2)"}</td></tr></table>`;
 const xs=[d.tmin-20,d.tmax+20];
 plot("scope1",{xmin:xs[0],xmax:xs[1],ymin:0,ymax:22,nx:6,ny:5,xLabel:"Température (°C)",yLabel:"mA",series:[{color:colors.a,points:pts(400,xs[0],xs[1],t=>P.loop420(t,d.tmin,d.tmax))}],refs:[{y:3.6,color:colors.r,label:"3,6 mA"},{x:d.t,color:colors.b,label:hide?"T":fr(a.i,2)+" mA"}]});
 $("#scope1-sub").textContent=hide?"Lisez le courant au point de mesure":"4 mA à "+d.tmin+" °C · 20 mA à "+d.tmax+" °C";
 const temp=t=>d.t+3*Math.exp(-(((t-25)/9)**2));
 const lue=t=>{if(a.fault)return NaN;const u=P.loop420(temp(t),d.tmin,d.tmax)*1e-3*(+d.shunt),q=P.adc(u,+d.vref,+d.bits);return d.tmin+((q.code+.5)*q.q/(+d.shunt)*1e3-4)/16*(d.tmax-d.tmin)};
 plot("scope2",{xmin:0,xmax:60,ymin:Math.min(1,d.t-1),ymax:Math.max(9,d.t+4),nx:6,ny:4,xLabel:"Temps (s)",yLabel:"°C",series:[{color:colors.gray,points:pts(600,0,60,temp)},...(a.fault?[]:[{color:colors.a,points:pts(600,0,60,lue)}])],refs:[{y:2,color:colors.r,label:"2 °C"},{y:8,color:colors.r,label:"8 °C"}]});
 $("#scope2-sub").textContent=hide?"Comparez la valeur lue à la température réelle":"Pas de lecture : "+fr(a.resolution,3)+" °C";
}
function drawEnergy(){
 const d=state.data.energy,a=energyCalc(d),hide=state.mode==="assessment";
 const s=surface("energyScene",false);
 if(s){const {ctx,w,h}=s;ctx.fillStyle="#e7f2f7";ctx.fillRect(0,0,w,h);
  const parts=[["Informatique",d.it,"#2772d7"],["Pertes onduleur",a.dc.losses,"#ffbf3e"],["Climatisation",a.dc.cooling,"#49b6e0"],["Éclairage",d.light,"#95b2c8"]];
  const x0=20,bw=w*.55-40,y=34,bh=34;let x=x0;label(ctx,"Salle serveurs · "+(hide?"?":fr(a.dc.total,1)+" kW · PUE "+fr(a.dc.pue,2)),x0,16,"#1d3a52","left",12,"700");
  parts.forEach(([n,v,c],k)=>{const ww=bw*v/a.dc.total;ctx.fillStyle=c;ctx.fillRect(x,y,ww,bh);if(!hide&&ww>38)label(ctx,fr(v,1),x+ww/2,y+bh/2,"#0e2634","center",10,"700");ctx.fillRect(x0+(k%2)*bw/2,y+bh+12+Math.floor(k/2)*16,10,10);label(ctx,n,x0+(k%2)*bw/2+14,y+bh+17+Math.floor(k/2)*16,"#34546d","left",10);x+=ww});
  const px=w*.58,pw=w*.42-20,used=Math.min(1.25,a.poe.ratio);label(ctx,"Switch PoE · "+d.budget+" W",px,16,"#1d3a52","left",12,"700");
  ctx.fillStyle="#d5dde4";ctx.fillRect(px,y,pw,bh);ctx.fillStyle=a.poe.ok?"#28d0a6":"#fa7f82";ctx.fillRect(px,y,pw*Math.min(1,used),bh);ctx.strokeStyle="#34546d";ctx.strokeRect(px,y,pw,bh);
  if(!hide)label(ctx,fr(a.poe.used,1)+" W réservés · "+(a.poe.ok?"reste "+fr(a.poe.free,1)+" W":"dépassement de "+fr(-a.poe.free,1)+" W"),px+pw/2,y+bh/2,"#0e2634","center",10,"700");
  label(ctx,d.cams+" caméras × 15,4 W + "+d.aps+" bornes × 30 W",px,y+bh+17,"#34546d","left",10);
  if(!hide)label(ctx,"Capteur : "+fr(a.au.iavg*1e3,1)+" µA moyens · "+fr(a.au.years,1)+" ans",px,y+bh+33,a.au.years>=5?"#187a69":"#ba414d","left",10,"700");
 }
 $("#energyDetails").innerHTML=hide?"":`<table class="data-table"><tr><th>Puissance absorbée par l’onduleur PIT/η</th><td>${fr(a.dc.ups,2)} kW</td></tr><tr><th>Climatisation (PIT/η)/COP</th><td>${fr(a.dc.cooling,2)} kW</td></tr><tr><th>Puissance totale · PUE</th><td>${fr(a.dc.total,2)} kW · ${fr(a.dc.pue,2)}</td></tr><tr><th>Énergie annuelle · coût</th><td>${fr(a.year.kwh/1000,1)} MWh · ${fr(Math.round(a.year.cost),0)} €</td></tr><tr><th>Port PoE classe 3 : I = 15,4/44 · pertes 20 Ω</th><td>${fr(a.cable.i,2)} A · ${fr(a.cable.loss,2)} W · ${fr(a.cable.pd,2)} W au terminal</td></tr><tr><th>Capteur : temps d’émission · rapport cyclique</th><td>${fr(a.ttx*1e3,1)} ms · ${fr(a.au.duty*100,3)} %</td></tr><tr><th>Capacité utile (80 %) / courant moyen</th><td>${fr(d.capacity*.8,0)} mAh / ${fr(a.au.iavg*1e3,1)} µA = ${fr(a.au.hours,0)} h</td></tr></table>`;
 plot("scope1",{xmin:1.5,xmax:7,ymin:1,ymax:2.5,nx:11,ny:6,xLabel:"COP",yLabel:"PUE",series:[{color:colors.a,points:pts(300,1.5,7,c=>P.dcPower({it:d.it,eta:d.eta,cop:c,light:d.light}).pue)}],refs:[{y:1.5,color:colors.r,label:"1,5"},{x:d.cop,color:colors.b,label:hide?"COP":"PUE "+fr(a.dc.pue,2)}]});
 $("#scope1-sub").textContent=hide?"Lisez le PUE au COP actuel":"Économie si PUE = 1,3 : "+fr(Math.max(0,Math.round((a.dc.pue-1.3)*d.it*8760*d.price)),0)+" € par an";
 const yr=m=>P.autonomy({capacity:d.capacity,sleep:d.sleep,tx:d.tx,ttx:a.ttx,interval:m*60}).years,ymax=Math.max(6,Math.min(40,yr(60)*1.1));
 plot("scope2",{xmin:1,xmax:60,ymin:0,ymax,nx:6,ny:5,xLabel:"Intervalle (min)",yLabel:"ans",series:[{color:colors.a,points:pts(300,1,60,yr)}],refs:[{y:5,color:colors.r,label:"5 ans"},{x:d.interval,color:colors.b,label:hide?"":fr(a.au.years,1)+" ans"}]});
 $("#scope2-sub").textContent=hide?"Lisez l’autonomie à l’intervalle choisi":"SF"+d.sf+" · émission "+fr(a.ttx*1e3,1)+" ms · "+fr(d.tx,0)+" mA";
}
function drawEIB(){
 const d=state.data.eib,a=P.eib(d.value,d.baud),tb=a.tb*1e6;
 const points=pts(1100,0,11*tb,(t)=>{const pos=Math.min(10,Math.floor(t/tb)),frac=t/tb-pos;return P.eibVoltage(a.frame[pos],frac)});
 const ref=Array.from({length:10},(_,i)=>({x:(i+1)*tb,color:"#587486"}));
 plot("scope1",{xmin:0,xmax:11*tb,ymin:20,ymax:36,nx:5,ny:4,xLabel:"Temps (µs)",yLabel:"V",series:[{color:colors.a,points}],refs:[{y:29,color:colors.gray,label:"29 V"},...ref]});
 $("#scope1-sub").textContent="Tb = "+fr(tb,2)+" µs";
 const names=["Start",...Array.from({length:8},(_,i)=>"b"+i),"Parité","Stop"];
 $("#bits").innerHTML=a.frame.map((b,i)=>`<button ${i>=1&&i<=8?'data-bit="'+(i-1)+'" class="bit editable '+(i===6?"active":"")+'"':'disabled class="bit"'} aria-label="${names[i]} : ${b}"><small>${names[i]}</small><strong>${state.mode==="assessment"&&i>=1&&i<=9?"?":b}</strong></button>`).join("");
 document.querySelectorAll("[data-bit]").forEach(b=>b.onclick=()=>{d.value^=1<<Number(b.dataset.bit);$("#p-value").value=d.value;store();update()});
 $("#eibDecode").innerHTML=state.mode==="assessment"?'<div class="hint">Décoder la trame à partir du chronogramme.</div>':`<table class="data-table"><tr><th>Octet dans l’ordre transmis</th><td>${a.bits.join("")}</td></tr><tr><th>Ordre b7 → b0</th><td>${a.msb}</td></tr><tr><th>Valeur hexadécimale</th><td>0x${a.hex}</td></tr><tr><th>Bit de parité paire</th><td>${a.parity}</td></tr><tr><th>Critère de qualité du sujet</th><td><span class="pill ${a.quality?"":"bad"}">${a.quality?"b5 = 1 · Conforme":"b5 = 0 · Non conforme"}</span></td></tr></table><div class="hint">Ce critère concerne l’exercice BTS ; il ne représente pas à lui seul un diagnostic complet KNX.</div>`;
}

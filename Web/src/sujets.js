// Générateur de sujets d'entraînement E4 (BTS CIEL), option IR (1 h 30) ou ER (2 h).
// Un sujet = un site industriel fictif + des parties indépendantes tirées des missions, chacune avec ses données,
// ses questions, son corrigé et son barème. Les valeurs sont calculées par le moteur physique des bancs.
// Le code du sujet (ex. IR-7F3A) contient la graine : le même code redonne exactement le même sujet, sans rien stocker.
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./physics.js"));else root.Subjects=factory(root.Physics)})(typeof window!=="undefined"?window:globalThis,function(P){
 "use strict";
 const OPTIONS={IR:{label:"Option A · Informatique et réseaux",minutes:90,parts:3},ER:{label:"Option B · Électronique et réseaux",minutes:120,parts:4}};
 // Générateur pseudo-aléatoire reproductible (mulberry32).
 function rng(seed){let a=seed>>>0;const next=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  return {next,int:(lo,hi)=>lo+Math.floor(next()*(hi-lo+1)),pick:arr=>arr[Math.floor(next()*arr.length)],real:(lo,hi,step)=>{const n=Math.round((hi-lo)/step);return +(lo+step*Math.floor(next()*(n+1))).toFixed(6)},
   shuffle:arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}}}
 const fr=(v,d=2)=>Number(v).toLocaleString("fr-FR",{maximumFractionDigits:d,minimumFractionDigits:0});
 const sci=(v,d=2)=>{const e=Math.floor(Math.log10(Math.abs(v)));return fr(v/10**e,d)+" × 10"+String(e).replace(/-/,"⁻").replace(/\d/g,c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[c])};
 // Une question : texte, réponse attendue (nombre + unité, ou texte), tolérance relative, durée estimée, poids, corrigé.
 const num=(q,ans,unit,dig,sol,min=5,tol=.02)=>({type:"num",q,ans,unit,dig,sol,min,tol});
 const txt=(q,expect,sol,min=4)=>({type:"text",q,expect,sol,min});

 // ---------- Parties, une par mission ----------
 const PARTS={
  parking:{title:"Détection des véhicules par boucle inductive",options:["IR","ER"],gen(r,site){
   const a=r.real(3.5,5,.1),b=r.real(1.2,2,.1),n=r.int(2,4),cnF=r.pick([47,68,100,150]),drop=r.pick([.2,.3,.5,1]),seuil=r.pick([.05,.1,.2]);
   const L=P.loopL(a,b,n),f0=P.lcFreq(L,cnF*1e-9),per=2*(a+b),inRange=f0>=20e3&&f0<=100e3,rel=100*(1/Math.sqrt(1-drop/100)-1),det=rel>=seuil;
   return {intro:`À l’entrée ${site.parking}, une boucle rectangulaire de ${fr(a,1)} m × ${fr(b,1)} m, de ${n} spires, est noyée dans la chaussée. Elle forme avec un condensateur de ${cnF} nF l’oscillateur LC du détecteur. Le constructeur donne L = P·(N² + N) en µH (P en m). Le détecteur fonctionne entre 20 et 100 kHz et signale un véhicule si la fréquence augmente d’au moins ${fr(seuil,2)} %.`,
    qs:[num("Calculer le périmètre P de la boucle.",per,"m",2,`P = 2 × (${fr(a,1)} + ${fr(b,1)}) = ${fr(per,2)} m.`,3),
     num("Calculer l’inductance L de la boucle, en µH.",L*1e6,"µH",1,`N² + N = ${n*n+n} ; L = ${fr(per,2)} × ${n*n+n} = ${fr(L*1e6,1)} µH.`,4),
     num("Calculer la fréquence f₀ de l’oscillateur, en kHz.",f0/1e3,"kHz",2,`f₀ = 1 / (2π√(LC)) = 1 / (2π√(${fr(L*1e6,1)}×10⁻⁶ × ${cnF}×10⁻⁹)) ≈ ${fr(f0/1e3,2)} kHz.`,6),
     txt("La fréquence est-elle compatible avec la plage du détecteur ? Justifier.",inRange?"Oui":"Non",`${fr(f0/1e3,1)} kHz ${inRange?"est comprise":"n’est pas comprise"} entre 20 et 100 kHz : ${inRange?"compatible":"il faut changer C ou le nombre de spires"}.`,2),
     num(`Une moto réduit l’inductance de ${fr(drop,1)} %. Calculer la variation relative de fréquence, en %.`,rel,"%",3,`f₁/f₀ = 1/√(1 − ${fr(drop/100,3)}) ; Δf/f₀ ≈ ${fr(rel,3)} % (≈ ½ × ${fr(drop,1)} %).`,6,.03),
     txt("La moto est-elle détectée ? Justifier.",det?"Oui":"Non",`${fr(rel,3)} % ${det?"≥":"<"} ${fr(seuil,2)} % : la moto ${det?"est":"n’est pas"} détectée${det?"":" ; il faut abaisser le seuil ou ajouter une spire"}.`,2)]}}},
  rs485:{title:"Supervision par bus RS485",options:["IR"],gen(r,site){
   const nominal=r.pick([9600,19200,38400]),err=r.pick([-6,-4,-2,2,3,4.2,6,8])/100,tb=1/(nominal*(1+err)),value=r.int(33,126),va=r.real(3,4,.1),vb=r.real(1,2,.1),dt=r.real(2,8,.5),v=2e8;
   const frame=P.uartFrame(value),bc=P.baudCheck(tb,nominal),d=v*dt*1e-6/2;
   return {intro:`${site.rs485} Les automates dialoguent sur une paire RS485 (8 bits de données, LSB en premier, sans parité, 1 bit de stop). Le débit configuré est ${fr(nominal,0)} bit/s. La vitesse de propagation dans la paire vaut 2 × 10⁸ m·s⁻¹.`,
    dt:[["Trame relevée à l’oscilloscope (A − B), du premier au dernier bit",frame.join(" ")]],
    qs:[num(`On mesure vA = ${fr(va,1)} V et vB = ${fr(vb,1)} V. Calculer la tension différentielle vA − vB.`,va-vb,"V",1,`vA − vB = ${fr(va,1)} − ${fr(vb,1)} = ${fr(va-vb,1)} V. Un parasite commun aux deux fils s’annule dans la différence.`,3),
     num("Décoder l’octet transmis (voir DT) et donner sa valeur décimale.",value,"",0,`Bits de données après le start : ${frame.slice(1,9).join(" ")} (b0 → b7), soit ${value.toString(2).padStart(8,"0")} = 0x${value.toString(16).toUpperCase()} = ${value} (caractère « ${String.fromCharCode(value)} »).`,7,0),
     num(`La durée d’un bit mesurée vaut ${fr(tb*1e6,2)} µs. Calculer le débit réel, en bit/s.`,bc.rate,"bit/s",0,`D = 1 / Tb = 1 / ${fr(tb*1e6,2)}×10⁻⁶ ≈ ${fr(bc.rate,0)} bit/s.`,4,.01),
     num("Calculer l’écart relatif au débit configuré, en %.",100*bc.err,"%",1,`ε = (${fr(bc.rate,0)} − ${fr(nominal,0)}) / ${fr(nominal,0)} ≈ ${fr(100*bc.err,1)} %.`,4,.05),
     txt("La configuration du débit est-elle acceptable (tolérance ± 5 %) ? Conclure.",bc.ok?"Oui":"Non",`|ε| = ${fr(Math.abs(100*bc.err),1)} % ${bc.ok?"≤":">"} 5 % : ${bc.ok?"configuration acceptable":"débit mal configuré, risque d’erreurs de trame"}.`,2),
     num(`Un réflectomètre détecte un écho ${fr(dt,1)} µs après l’impulsion. À quelle distance est le défaut, en m ?`,d,"m",0,`d = v·Δt / 2 = 2×10⁸ × ${fr(dt,1)}×10⁻⁶ / 2 = ${fr(d,0)} m.`,4)]}}},
  lora:{title:"Capteurs connectés en LoRaWAN",options:["IR","ER"],gen(r,site){
   const pe=r.pick([10,12,14]),ge=r.pick([0,2,3]),cable=r.pick([.5,1,1.5]),gr=r.pick([3,5,6]),dkm=r.real(2,12,.5),obst=r.pick([10,15,20,25]),sf=r.pick([7,8,9,10]);
   const a=P.lora({pe,ge,cable,gr,obstacles:obst,dKm:dkm,sf,pl:25}),ts=P.loraSymbol(sf),q=P.quarterWave(868e6);
   return {intro:`${site.lora} Un capteur LoRaWAN (868 MHz, BW = 125 kHz) émet ${pe} dBm avec une antenne de ${ge} dBi et ${fr(cable,1)} dB de pertes de câble. La passerelle, à ${fr(dkm,1)} km, a une antenne de ${gr} dBi. Les obstacles ajoutent ${obst} dB de pertes. Le facteur d’étalement est SF${sf}. FSL = 32,45 + 20 log f(MHz) + 20 log d(km).`,
    dt:[["Sensibilité de la passerelle selon le SF","SF7 : −123 dBm · SF8 : −126 dBm · SF9 : −129 dBm · SF10 : −132 dBm · SF11 : −134,5 dBm · SF12 : −137 dBm"]],
    qs:[num("Calculer la PIRE du capteur, en dBm.",a.pire,"dBm",1,`PIRE = PE + GE − Lc = ${pe} + ${ge} − ${fr(cable,1)} = ${fr(a.pire,1)} dBm.`,3),
     num("Calculer l’affaiblissement en espace libre FSL, en dB.",a.loss,"dB",1,`FSL = 32,45 + 20 log 868 + 20 log ${fr(dkm,1)} ≈ ${fr(a.loss,1)} dB.`,5,.005),
     num("Calculer la puissance reçue par la passerelle, en dBm.",a.pr,"dBm",1,`PR = ${fr(a.pire,1)} − ${fr(a.loss,1)} − ${obst} + ${gr} = ${fr(a.pr,1)} dBm.`,4,.01),
     txt(`La trame est-elle reçue en SF${sf} ? Justifier par la marge.`,a.ok?"Oui":"Non",`Marge = PR − S = ${fr(a.pr,1)} − (${fr(a.sens,1)}) = ${fr(a.margin,1)} dB : trame ${a.ok?"reçue":"perdue ; il faut augmenter le SF ou rapprocher la passerelle"}.`,3),
     num(`Calculer la durée d’un symbole en SF${sf}, en ms.`,ts*1e3,"ms",3,`Ts = 2^SF / BW = ${2**sf} / 125 000 = ${fr(ts*1e3,3)} ms.`,3),
     num("Calculer la longueur d’une antenne quart d’onde à 868 MHz, en cm.",q*100,"cm",2,`λ = c/f = 3×10⁸ / 868×10⁶ ≈ ${fr(4*q,3)} m ; λ/4 ≈ ${fr(q*100,2)} cm.`,3)]}}},
  wifi:{title:"Couverture Wi-Fi d’une zone de production",options:["IR"],gen(r,site){
   const f=r.pick([2.4e9,5e9]),pmw=r.pick([20,50,100]),ge=r.pick([2,3,5]),d=r.int(15,60),wall=r.pick([5,8,12]),gr=r.pick([0,2]),sens=r.pick([-70,-72,-75]);
   const pe=P.dbm(pmw),l=P.link({pe,ge,f,d,p:wall,gr,sensitivity:sens});
   return {intro:`${site.wifi} Un point d’accès émet ${pmw} mW à ${fr(f/1e9,1)} GHz avec une antenne de ${ge} dBi. Un terminal, à ${d} m derrière une cloison qui atténue de ${wall} dB, a une antenne de ${gr} dBi et une sensibilité de ${sens} dBm. Le client exige 6 dB de marge.`,
    qs:[num("Convertir la puissance émise en dBm.",pe,"dBm",1,`P = 10 log(${pmw}) = ${fr(pe,1)} dBm.`,3,.01),
     num("Calculer la longueur d’onde, en cm.",l.lambda*100,"cm",2,`λ = c/f = 3×10⁸ / ${sci(f,1)} = ${fr(l.lambda*100,2)} cm.`,3),
     num("Calculer l’affaiblissement en espace libre, en dB, avec 20 log(4πd/λ).",l.alpha,"dB",1,`A = 20 log(4π × ${d} / ${fr(l.lambda,4)}) ≈ ${fr(l.alpha,1)} dB.`,6,.005),
     num("Calculer la puissance reçue par le terminal, en dBm.",l.pr,"dBm",1,`PR = ${fr(pe,1)} + ${ge} − ${fr(l.alpha,1)} − ${wall} + ${gr} = ${fr(l.pr,1)} dBm.`,4,.01),
     txt("L’exigence de 6 dB de marge est-elle respectée ? Justifier.",l.margin>=6?"Oui":"Non",`Marge = ${fr(l.pr,1)} − (${sens}) = ${fr(l.margin,1)} dB, ${l.margin>=6?"≥":"<"} 6 dB : ${l.margin>=6?"exigence respectée":"ajouter un point d’accès ou une antenne plus directive"}.`,3)]}}},
  tdr:{title:"Diagnostic d’un câble par réflectométrie",options:["IR"],gen(r,site){
   const pvf=r.pick([.66,.7,.8]),z0=r.pick([50,75,100]),dt=r.int(60,400),load=r.pick([["un court-circuit",0],["une extrémité ouverte",Infinity],["une charge adaptée",null]]);
   const v=3e8*pvf,d=v*dt*1e-9/2,zl=load[1]===null?z0:load[1],g=P.reflection(z0,zl);
   return {intro:`${site.tdr} Le câble (Z₀ = ${z0} Ω, vitesse de propagation ${fr(pvf,2)} c) est testé au réflectomètre. Un écho revient ${dt} ns après le front émis. L’extrémité du câble est terminée par ${load[0]}.`,
    qs:[num("Calculer la vitesse de propagation dans le câble.",v/1e8,"× 10⁸ m·s⁻¹",2,`v = ${fr(pvf,2)} × 3×10⁸ = ${fr(v/1e8,2)} × 10⁸ m·s⁻¹.`,3),
     num("Calculer la distance du défaut, en m.",d,"m",1,`d = v·Δt / 2 = ${fr(v/1e8,2)}×10⁸ × ${dt}×10⁻⁹ / 2 = ${fr(d,1)} m.`,5),
     num("Calculer le coefficient de réflexion Γ de la terminaison.",g,"",2,`Γ = (ZL − Z₀) / (ZL + Z₀) = ${g===1?"1 (ZL infinie)":fr(g,2)}.`,4,0),
     txt("Décrire l’allure de l’écho observé (polarité, amplitude).",g===0?"Aucun écho":g>0?"Même signe":"Inversé",g===0?"Γ = 0 : aucune réflexion, l’énergie est absorbée par la charge.":g>0?"Γ = +1 : écho de même signe et de même amplitude que le front émis.":"Γ = −1 : écho inversé, de même amplitude.",3)]}}},
  fiber:{title:"Liaison optique inter-bâtiments",options:["IR"],gen(r,site){
   const type=r.pick(["1310","1550"]),km=r.real(4,25,.5),pe=r.pick([-3,-5,-7]),sens=r.pick([-18,-20,-24]),con=r.int(2,4),spl=r.int(1,4),brk=r.real(1,km-1,.1);
   const ft=P.fiberTypes[type],b=P.fiberBudget({pe,sens,km,att:ft.att,connectors:con,splices:spl}),o=P.otdr(brk,ft.n1),na=P.numAperture(ft.n1,1.462);
   return {intro:`${site.fiber} La liaison de ${fr(km,1)} km utilise une fibre ${ft.label.toLowerCase()} (${fr(ft.att,2)} dB/km, indice du cœur ${fr(ft.n1,3)}, gaine 1,462), ${con} connecteurs à 0,5 dB et ${spl} soudures à 0,1 dB. Le SFP émet ${pe} dBm ; le récepteur a une sensibilité de ${sens} dBm. Une marge de vieillissement de 3 dB est imposée.`,
    qs:[num("Calculer l’ouverture numérique de la fibre.",na.na,"",3,`ON = √(n1² − n2²) = √(${fr(ft.n1,3)}² − 1,462²) ≈ ${fr(na.na,3)}.`,4,.02),
     num("Calculer les pertes totales de la liaison, en dB.",b.loss,"dB",2,`A = ${fr(km,1)} × ${fr(ft.att,2)} + ${con} × 0,5 + ${spl} × 0,1 = ${fr(b.loss,2)} dB.`,5,.01),
     num("Calculer la puissance reçue, en dBm.",b.pr,"dBm",2,`PR = ${pe} − ${fr(b.loss,2)} = ${fr(b.pr,2)} dBm.`,3,.01),
     txt("La liaison respecte-t-elle la marge de 3 dB ? Justifier.",b.ok?"Oui":"Non",`Marge après vieillissement = ${fr(b.pr,2)} − (${sens}) − 3 = ${fr(b.margin,2)} dB : ${b.ok?"liaison conforme":"liaison non conforme ; réduire le nombre de connecteurs ou passer à 1 550 nm"}.`,3),
     num(`Après des travaux, l’OTDR montre un pic ${fr(o.delay*1e6,2)} µs après l’impulsion. À quelle distance est la cassure, en km ?`,brk,"km",2,`v = c/n = ${fr(o.v/1e8,3)}×10⁸ m·s⁻¹ ; d = v·Δt/2 = ${fr(brk,2)} km.`,5,.01)]}}},
  eib:{title:"Commande d’éclairage sur bus KNX",options:["IR"],gen(r,site){
   const value=r.int(16,250),bits=P.bitsLSB(value),ones=bits.reduce((a,b)=>a+b,0),parity=ones%2;
   return {intro:`${site.eib} Le bus KNX TP1 transmet à 9 600 bit/s. Chaque caractère comprend un bit de start, 8 bits de données (b0 en premier), un bit de parité paire et un bit de stop.`,
    dt:[["Caractère relevé (start, données, parité, stop)",[0,...bits,parity,1].join(" ")]],
    qs:[num("Calculer la durée d’un bit, en µs.",1e6/9600,"µs",2,"Tb = 1 / 9 600 ≈ 104,17 µs.",3,.005),
     num("Calculer la durée d’un caractère complet, en ms.",11e3/9600,"ms",3,"11 bits × 104,17 µs ≈ 1,146 ms.",3,.01),
     num("Décoder l’octet (voir DT) et donner sa valeur décimale.",value,"",0,`b0 → b7 = ${bits.join(" ")} ; b7 → b0 = ${value.toString(2).padStart(8,"0")} = 0x${value.toString(16).toUpperCase()} = ${value}.`,7,0),
     txt("Le bit de parité relevé est-il correct ? Justifier.","Oui",`L’octet contient ${ones} bits à 1 ; la parité paire vaut ${parity}, ce qui correspond au relevé.`,3)]}}},
  energy:{title:"Énergie et alimentation des équipements",options:["IR","ER"],gen(r,site){
   const it=r.int(10,40),eta=r.pick([.92,.94,.96]),cop=r.pick([2.5,3,3.5,4]),light=1,price=r.pick([.15,.18,.2]),cams=r.int(6,16),aps=r.int(2,6),budget=r.pick([370,740]);
   const dc=P.dcPower({it,eta,cop,light}),e=P.energyYear(dc.total,price),poe=P.poeBudget({cams,aps,budget}),cab=P.poeCable(15.4,44,20);
   return {intro:`${site.energy} La salle informatique consomme ${it} kW pour ses équipements (PIT). L’onduleur a un rendement de ${fr(eta,2)}, la climatisation un COP de ${fr(cop,1)}, l’éclairage ${light} kW. L’électricité coûte ${fr(price,2)} € le kWh. Un switch PoE de ${budget} W alimente ${cams} caméras (classe 3, 15,4 W) et ${aps} bornes Wi-Fi (classe 4, 30 W).`,
    qs:[num("Calculer la puissance absorbée par l’onduleur, en kW.",dc.ups,"kW",2,`Pond = PIT/η = ${it} / ${fr(eta,2)} = ${fr(dc.ups,2)} kW.`,3,.01),
     num("Calculer la puissance totale de la salle, en kW.",dc.total,"kW",2,`Pfroid = ${fr(dc.ups,2)} / ${fr(cop,1)} = ${fr(dc.cooling,2)} kW ; Ptot = ${fr(dc.ups,2)} + ${fr(dc.cooling,2)} + ${light} = ${fr(dc.total,2)} kW.`,5,.01),
     num("Calculer le PUE de la salle.",dc.pue,"",2,`PUE = Ptot/PIT = ${fr(dc.total,2)} / ${it} = ${fr(dc.pue,2)}.`,3,.01),
     num("Calculer le coût annuel de l’électricité, en € (8 760 h).",e.cost,"€",0,`E = ${fr(dc.total,2)} × 8 760 = ${fr(e.kwh,0)} kWh ; coût = ${fr(e.cost,0)} €.`,4,.01),
     txt("Le budget PoE du switch est-il suffisant ? Justifier.",poe.ok?"Oui":"Non",`Puissance réservée = ${cams} × 15,4 + ${aps} × 30 = ${fr(poe.used,1)} W ${poe.ok?"≤":">"} ${budget} W : ${poe.ok?"budget suffisant":"budget dépassé, il faut un second switch ou un switch de 740 W"}.`,4),
     num("Une caméra de 15,4 W est alimentée sous 44 V par un câble de 20 Ω (aller-retour). Calculer les pertes Joule dans le câble, en W.",cab.loss,"W",2,`I = 15,4 / 44 = ${fr(cab.i,2)} A ; PJ = 20 × ${fr(cab.i,2)}² ≈ ${fr(cab.loss,2)} W.`,5,.02)]}}},
  rc:{title:"Filtrage d’une mesure par circuit RC",options:["ER"],gen(r,site){
   const R=r.pick([4.7,10,22,47])*1e3,Cn=r.pick([10,22,47,100]),U=r.pick([3.3,5,12]),f=r.pick([50,500,1000,5000]);
   const {tau,fc}=P.rc(R,Cn*1e-9),g=P.db(P.rcGain(f,tau));
   return {intro:`${site.rc} Une carte d’acquisition filtre une mesure par un passe-bas RC : R = ${fr(R/1e3,1)} kΩ, C = ${Cn} nF. On applique un échelon de 0 à ${fr(U,1)} V.`,
    qs:[num("Calculer la constante de temps τ, en ms.",tau*1e3,"ms",3,`τ = RC = ${fr(R,0)} × ${Cn}×10⁻⁹ = ${fr(tau*1e3,3)} ms.`,3),
     num("Calculer la tension aux bornes de C à t = τ, en V.",U*(1-Math.exp(-1)),"V",2,`uC(τ) = ${fr(U,1)} × (1 − e⁻¹) ≈ 0,632 × ${fr(U,1)} = ${fr(U*(1-Math.exp(-1)),2)} V.`,4),
     num("Au bout de combien de temps la charge atteint-elle 95 %, en ms ?",3*tau*1e3,"ms",3,`t95 ≈ 3τ = ${fr(3*tau*1e3,3)} ms.`,3,.01),
     num("Calculer la fréquence de coupure, en Hz.",fc,"Hz",0,`fc = 1/(2πRC) ≈ ${fr(fc,0)} Hz.`,4),
     num(`Calculer le gain du filtre à ${fr(f,0)} Hz, en dB.`,g,"dB",1,`G = 20 log[1/√(1 + (f/fc)²)] avec f/fc = ${fr(f/fc,3)} : G ≈ ${fr(g,1)} dB.`,6,.03)]}}},
  filter:{title:"Filtrage numérique d’un capteur",options:["ER"],gen(r,site){
   const a=r.pick([.1,.2,.25,.3]),b=+(1-a).toFixed(2),x=r.pick([4,5,8,10]),fs=r.pick([1000,2000,4000]),f=r.pick([50,100,250]);
   const y=P.filter([x,x,x],a,b,0),gain=P.digitalGain(a,b,f,fs);
   return {intro:`${site.filter} Le microcontrôleur lisse la mesure par le filtre récursif y[n] = ${fr(a,2)}·x[n] + ${fr(b,2)}·y[n−1], échantillonné à ${fr(fs,0)} Hz, avec y[−1] = 0. On applique un échelon x[n] = ${x} pour n ≥ 0.`,
    qs:[num("Calculer y[0].",y[0],"",3,`y[0] = ${fr(a,2)} × ${x} + ${fr(b,2)} × 0 = ${fr(y[0],3)}.`,3,.005),
     num("Calculer y[1].",y[1],"",3,`y[1] = ${fr(a,2)} × ${x} + ${fr(b,2)} × ${fr(y[0],3)} = ${fr(y[1],3)}.`,3,.005),
     num("Calculer la valeur finale de la sortie.",a*x/(1-b),"",2,`En régime établi y = a·x/(1 − b) = ${fr(a*x/(1-b),2)} : le gain statique vaut ${fr(a/(1-b),2)}.`,4,.005),
     txt("Le filtre est-il stable ? Justifier.","Oui",`|b| = ${fr(b,2)} < 1 : l’effet d’une valeur initiale décroît, le filtre est stable.`,3),
     num(`Calculer le module de la transmittance à ${f} Hz.`,gain,"",3,`|T| = a / √[(1 − b cos θ)² + (b sin θ)²] avec θ = 2π × ${f}/${fr(fs,0)} : |T| ≈ ${fr(gain,3)}.`,7,.02)]}}},
  coldroom:{title:"Chaîne de mesure de température",options:["ER"],gen(r,site){
   const t=r.pick([2,4,5,6,8]),tmin=r.pick([-50,-20]),tmax=r.pick([50,80]),shunt=r.pick([125,250]),bits=r.pick([10,12]),vref=5;
   const a=P.acquisition({t,tmin,tmax,shunt,bits,vref}),s=r.pick([.08,.1,.12,.15]),n=10,uA=s/Math.sqrt(n);
   return {intro:`${site.coldroom} Une sonde PT100 (R₀ = 100 Ω, α = 3,85×10⁻³ °C⁻¹) est reliée à un transmetteur 4–20 mA réglé de ${tmin} à ${tmax} °C. Le courant traverse un shunt de ${shunt} Ω relié à un CAN ${bits} bits de référence ${vref} V. La température mesurée vaut ${t} °C.`,
    qs:[num("Calculer la résistance de la sonde, en Ω.",a.r,"Ω",2,`R = 100 × (1 + 0,00385 × ${t}) = ${fr(a.r,2)} Ω.`,3,.002),
     num("Calculer le courant de boucle, en mA.",a.i,"mA",2,`I = 4 + 16 × (${t} − (${tmin})) / (${tmax} − (${tmin})) = ${fr(a.i,2)} mA.`,4,.005),
     num("Calculer la tension présentée au CAN, en V.",a.u,"V",3,`U = ${shunt} × ${fr(a.i,2)}×10⁻³ = ${fr(a.u,3)} V.`,3,.005),
     num("Calculer le quantum du CAN, en mV.",a.q*1e3,"mV",3,`q = ${vref} / 2^${bits} = ${fr(a.q*1e3,3)} mV.`,3,.005),
     num("Calculer le code N délivré par le CAN.",a.code,"",0,`N = E(U/q) = E(${fr(a.u,3)} / ${fr(a.q,6)}) = ${a.code}.`,4,0),
     num(`Dix mesures répétées ont un écart-type s = ${fr(s,2)} °C. Calculer l’incertitude de type A, en °C.`,uA,"°C",3,`uA = s/√n = ${fr(s,2)}/√10 ≈ ${fr(uA,3)} °C.`,3,.01)]}}},
  modulation:{title:"Choix de la modulation d’une liaison radio",options:["IR","ER"],gen(r,site){
   const bw=r.pick([12.5,25,50]),snr=r.pick([14,16,19,22,26,28,32]),need=r.pick([1.2,1.6,2,2.4,3])*bw,beta=.25,rmax=bw/(1+beta),rs=rmax;
   const cands=["qpsk","qam16","qam64","qam256"].map(k=>({k,m:P.modTypes[k],rate:P.modTypes[k].bits*rs})),ok=cands.filter(c=>c.rate>=need&&snr>=c.m.snr),best=ok[0],cap=P.shannon(bw*1e3,snr)/1e3,lin=P.snrLin(snr);
   const m=r.pick(["qam16","qam64"]),M=P.modTypes[m];
   return {intro:`${site.modulation} Le modem radio dispose d’un canal de ${fr(bw,1)} kHz et filtre ses symboles avec une retombée β = 0,25. Il doit écouler ${fr(need,1)} kbit/s. Le rapport signal sur bruit mesuré à la réception vaut ${snr} dB.`,
    dt:[["S/B minimal exigé (indicatif)","QPSK : 10 dB · 16-QAM : 17 dB · 64-QAM : 24 dB · 256-QAM : 30 dB"]],
    qs:[num(`Calculer le nombre de bits transportés par un symbole ${M.label}.`,M.bits,"bits",0,`n = log2 ${2**M.bits} = ${M.bits}.`,2,0),
     num("Calculer la rapidité de modulation maximale R permise par le canal, en kBd.",rmax,"kBd",2,`B ≈ (1 + β)·R ⇒ R = ${fr(bw,1)} / 1,25 = ${fr(rmax,2)} kBd.`,3,.005),
     num(`Calculer le débit binaire obtenu en ${M.label} à cette rapidité, en kbit/s.`,M.bits*rmax,"kbit/s",1,`D = n·R = ${M.bits} × ${fr(rmax,2)} = ${fr(M.bits*rmax,1)} kbit/s.`,3,.005),
     num("Convertir le rapport signal sur bruit mesuré en rapport de puissances.",lin,"",0,`S/B = 10^(${snr}/10) ≈ ${fr(lin,0)}.`,3,.01),
     num("Calculer la capacité de Shannon du canal, en kbit/s.",cap,"kbit/s",1,`C = B·log2(1 + S/B) = ${fr(bw,1)} × log2(${fr(1+lin,0)}) ≈ ${fr(cap,1)} kbit/s.`,5,.01),
     txt("Parmi QPSK, 16-QAM, 64-QAM et 256-QAM, quelle modulation la moins exigeante permet d’écouler le débit demandé ? Justifier.",best?best.m.label.replace("-QAM",""):"Aucune",best?`À ${fr(rs,2)} kBd : ${cands.map(c=>c.m.label+" "+fr(c.rate,1)+" kbit/s").join(", ")}. La première qui atteint ${fr(need,1)} kbit/s avec un S/B exigé ≤ ${snr} dB est la ${best.m.label}.`:`Aucune modulation n’atteint ${fr(need,1)} kbit/s avec ${snr} dB de S/B : il faut un canal plus large ou un meilleur S/B.`,5)]}}},
  antenna:{title:"Antenne et bilan de liaison en milieu urbain",options:["IR","ER"],gen(r,site){
   const thH=r.pick([60,90,120]),thV=r.pick([10,12,14,16]),phi=r.pick([10,15,20,25,30]),za=r.pick([60,65,75,80,100]),att=r.pick([22,50]),len=r.pick([8,10,12,15,20]),dKm=r.pick([.8,1,1.2,1.5,2]),n=r.pick([3,3.5,4]),sf=r.pick([9,10]);
   const g=P.beamGain(thH,thV),off=P.offAxis(phi,thH),mm=P.mismatch(za),cable=att*len/100,pl=P.pathLoss(dKm*1e3,868e6,n),pr=14+g-off-mm.ml-cable-pl,sens=P.loraSens[sf],m=pr-sens;
   return {intro:`${site.antenna} Un capteur LoRaWAN situé à ${fr(dKm,1)} km émet 14 dBm à 868 MHz avec une antenne de 0 dBi. L’antenne de la passerelle a des angles d’ouverture à −3 dB de ${thH}° (horizontal) et ${thV}° (vertical) ; son axe est décalé de ${phi}° par rapport au capteur. Son impédance vaut ${za} Ω ; elle est reliée par ${len} m de câble de 50 Ω (${att} dB/100 m). En SF${sf}, la sensibilité vaut ${fr(sens,1)} dBm ; l’exploitant exige 10 dB de marge.`,
    dt:[["Relations","G ≈ 10·log(0,7 × 41 253/(θH·θV)) ; A(φ) ≈ 12·(φ/θH)² ; L(d) = 31,2 + 10·n·log d (d en m, n = "+fr(n,1)+") ; Γ = |Za − 50|/(Za + 50)"]],
    qs:[num("Estimer le gain de l’antenne de la passerelle, en dBi.",g,"dBi",1,`G ≈ 10·log(0,7 × 41 253/(${thH} × ${thV})) ≈ ${fr(g,1)} dBi.`,3,.01),
     num("Calculer l’atténuation due au décalage angulaire, en dB.",off,"dB",2,`A = 12 × (${phi}/${thH})² ≈ ${fr(off,2)} dB.`,3,.02),
     num("Calculer le rapport d’ondes stationnaires (ROS).",mm.vswr,"",2,`Γ = |${za} − 50|/(${za} + 50) = ${fr(mm.gamma,3)} ; ROS = (1 + Γ)/(1 − Γ) ≈ ${fr(mm.vswr,2)}.`,4,.01),
     num("Calculer l’affaiblissement de propagation, en dB.",pl,"dB",1,`L = 31,2 + ${fr(10*n,0)} × log(${fr(dKm*1e3,0)}) ≈ ${fr(pl,1)} dB.`,4,.005),
     num("Calculer la puissance reçue par la passerelle, en dBm.",pr,"dBm",1,`Câble : ${fr(cable,1)} dB ; désadaptation : −10·log(1 − Γ²) ≈ ${fr(mm.ml,2)} dB. PR = 14 + ${fr(g,1)} − ${fr(off,2)} − ${fr(mm.ml,2)} − ${fr(cable,1)} − ${fr(pl,1)} ≈ ${fr(pr,1)} dBm.`,6,.005),
     txt("L’installation respecte-t-elle la marge de 10 dB ? Justifier.",m>=10?"Oui":"Non",`M = ${fr(pr,1)} − (${fr(sens,1)}) = ${fr(m,1)} dB ${m>=10?"≥":"<"} 10 dB : ${m>=10?"conforme":"non conforme ; réduire le câble, mieux viser ou monter en SF"}.`,3)]}}},
  conveyor:{title:"Entraînement d’un convoyeur par moteur à courant continu",options:["IR","ER"],gen(r,site){
   const ubus=r.pick([24,48]),k=r.pick([.08,.1,.12]),R=r.pick([.5,.8,1]),cm=r.pick([.15,.2,.25,.3]),N=r.pick([15,20,25]),rad=r.pick([.04,.05,.06]),v=r.pick([.4,.5,.6,.8]),L=r.pick([1,2,3])*1e-3,f=r.pick([5,10,20])*1e3,micro=r.pick([1,2,4]),fs=r.pick([200,400,800]);
   const I=cm/k,w=N*v/rad,E=k*w,U=E+R*I,ok=U<=ubus,alpha=Math.min(1,U/ubus),ripple=alpha*(1-alpha)*ubus/(L*f),st=P.stepper({micro,f:fs});
   return {intro:`${site.conveyor} Le tapis est entraîné par un moteur à courant continu (k = ${fr(k,2)} V·s/rad, R = ${fr(R,1)} Ω, L = ${fr(L*1e3,0)} mH) à travers un réducteur de rapport ${N} et un tambour de ${fr(rad*100,0)} cm de rayon. Un hacheur en pont en H, alimenté sous ${ubus} V et commuté à ${fr(f/1e3,0)} kHz, règle sa tension. La charge impose un couple de ${fr(cm,2)} N·m sur l’arbre du moteur ; le tapis doit avancer à ${fr(v,1)} m/s. L’aiguillage de sortie est entraîné par un moteur pas à pas de 200 pas par tour.`,
    qs:[num("Calculer le courant absorbé par le moteur, en A.",I,"A",2,`C = k·I ⇒ I = ${fr(cm,2)}/${fr(k,2)} = ${fr(I,2)} A.`,3,.01),
     num("Calculer la vitesse angulaire du moteur, en rad/s.",w,"rad/s",0,`Ω = N·v/r = ${N} × ${fr(v,1)}/${fr(rad,2)} = ${fr(w,0)} rad/s.`,4,.01),
     num("Calculer la tension moyenne nécessaire aux bornes du moteur, en V.",U,"V",1,`E = k·Ω = ${fr(E,1)} V ; U = E + R·I = ${fr(E,1)} + ${fr(R*I,2)} = ${fr(U,1)} V.`,5,.01),
     txt(`Le bus de ${ubus} V permet-il d’atteindre ${fr(v,1)} m/s ? Justifier et donner le rapport cyclique si c’est possible.`,ok?"Oui":"Non",ok?`U = ${fr(U,1)} V ≤ ${ubus} V : α = ${fr(U,1)}/${ubus} ≈ ${fr(alpha,2)}.`:`U = ${fr(U,1)} V > ${ubus} V : vitesse inaccessible, même avec α = 1.`,3),
     num("Calculer l’ondulation du courant dans le moteur pour ce rapport cyclique, en A.",ripple,"A",3,`ΔI = α(1 − α)·U/(L·f) = ${fr(alpha,3)} × ${fr(1-alpha,3)} × ${ubus}/(${fr(L*1e3,0)}×10⁻³ × ${fr(f,0)}) ≈ ${fr(ripple,3)} A.`,4,.02),
     num(`Le driver fonctionne au ${micro===1?"pas entier":"1/"+micro+" de pas"} avec des impulsions à ${fs} Hz. Combien de temps faut-il pour pivoter de 90°, en s ?`,st.t90,"s",3,`90° = ${50*micro} ${micro===1?"pas":"micropas"} ; t = ${50*micro}/${fs} = ${fr(st.t90,3)} s.`,4,.01)]}}},
  pid:{title:"Régulation PID d’un procédé thermique",options:["ER"],gen(r,site){
   const K=r.pick([1.5,2,2.5,4]),tau=r.pick([10,12,15,20]),step=r.pick([20,25,30,40]),kp=r.pick([1,1.5,2,2.5]),ku=8/K,tu=2*Math.PI*tau/Math.sqrt(3),phase=-r.pick([115,125,135,145,150,160]),ymax=r.pick([1.04,1.08,1.12,1.2,1.3]);
   const err=step/(1+K*kp),pm=180+phase,over=100*(ymax-1),z={kp:.6*ku,ti:tu/2,td:tu/8};
   return {intro:`${site.pid} Le procédé a pour fonction de transfert G(p) = ${fr(K,1)}/(1 + ${tau}p)³ (en °C par % de puissance, τ en s). On étudie la réponse à un échelon de consigne de ${step} °C. Le correcteur est de la forme C(p) = Kp(1 + 1/(Ti·p) + Td·p).`,
    dt:[["Méthode de Ziegler-Nichols (pompage)","P : Kp = 0,5·Ku · PI : Kp = 0,45·Ku, Ti = Tu/1,2 · PID : Kp = 0,6·Ku, Ti = Tu/2, Td = Tu/8"]],
    qs:[num(`En correction proportionnelle seule avec Kp = ${fr(kp,1)} %/°C, calculer l’erreur statique, en °C.`,err,"°C",2,`ε = E/(1 + K·Kp) = ${step}/(1 + ${fr(K,1)} × ${fr(kp,1)}) ≈ ${fr(err,2)} °C.`,4,.01),
     num("Le pompage apparaît pour Kp = Ku = 8/K. Calculer Ku, en %/°C.",ku,"%/°C",2,`Ku = 8/${fr(K,1)} = ${fr(ku,2)} %/°C.`,2,.01),
     num(`La période de pompage vaut Tu = 2π·τ/√3. Calculer Tu, en s.`,tu,"s",1,`Tu = 2π × ${tau}/√3 ≈ ${fr(tu,1)} s.`,3,.01),
     num("Calculer le gain Kp d’un PID réglé par Ziegler-Nichols, en %/°C.",z.kp,"%/°C",2,`Kp = 0,6 × ${fr(ku,2)} = ${fr(z.kp,2)} %/°C ; Ti = ${fr(z.ti,1)} s ; Td = ${fr(z.td,1)} s.`,3,.01),
     num(`Sur le Bode de la boucle ouverte réglée, la phase vaut ${phase}° quand le gain vaut 0 dB. Calculer la marge de phase, en degrés.`,pm,"°",0,`Mφ = 180° + (${phase}°) = ${pm}°.`,3,0),
     num(`La température culmine à ${fr(ymax,2)} fois la variation demandée. Calculer le dépassement, en %.`,over,"%",0,`D = (${fr(ymax,2)} − 1) × 100 = ${fr(over,0)} %.`,2,.01),
     txt("Le réglage respecte-t-il un dépassement de 5 % au plus et une marge de phase d’au moins 45° ? Justifier.",over<=5&&pm>=45?"Oui":"Non",`D = ${fr(over,0)} % ${over<=5?"≤":">"} 5 % et Mφ = ${pm}° ${pm>=45?"≥":"<"} 45° : ${over<=5&&pm>=45?"réglage conforme":"réglage à revoir (réduire Kp, augmenter Ti ou Td)"}.`,3)]}}},
  spectrum:{title:"Surveillance vibratoire et analyse spectrale",options:["IR","ER"],gen(r,site){
   const rpm=r.pick([1450,1480,2900,2950]),z=r.pick([5,6,7]),bp=r.pick([3.05,3.58,4.1]),fe=r.pick([500,1000,2000]),N=r.pick([512,1024,2048,4096]),fx=r.pick([600,700,800,1200,1300]),x=r.pick([1.5,2,3]);
   const fr0=rpm/60,fb=bp*fr0,fz=z*fr0,df=fe/N,al=fx>fe/2,fa=P.aliasFreq(fx,fe),h=P.butter2(x,1),hdb=20*Math.log10(h);
   return {intro:`${site.spectrum} Un accéléromètre surveille un moteur tournant à ${fr(rpm,0)} tr/min, qui entraîne une roue à ${z} aubes. Le constructeur du roulement indique un défaut de bague externe à ${fr(bp,2)} fois la fréquence de rotation. Le boîtier d’acquisition échantillonne à ${fr(fe,0)} Hz et calcule une FFT sur ${fr(N,0)} points.`,
    qs:[num("Calculer la fréquence de rotation, en Hz.",fr0,"Hz",2,`fr = ${fr(rpm,0)}/60 ≈ ${fr(fr0,2)} Hz.`,2,.005),
     num("Calculer la fréquence du défaut de bague externe, en Hz.",fb,"Hz",1,`f = ${fr(bp,2)} × ${fr(fr0,2)} ≈ ${fr(fb,1)} Hz.`,2,.005),
     num("Calculer la fréquence de passage des aubes, en Hz.",fz,"Hz",1,`f = ${z} × ${fr(fr0,2)} ≈ ${fr(fz,1)} Hz.`,2,.005),
     num("Calculer la résolution de la FFT, en Hz.",df,"Hz",3,`Δf = fe/N = ${fr(fe,0)}/${fr(N,0)} ≈ ${fr(df,3)} Hz.`,3,.005),
     num(`Le spectre montre une raie inattendue. Le réducteur vibre en réalité à ${fx} Hz. À quelle fréquence apparaît-il dans le spectre, en Hz ?`,fa,"Hz",0,al?`${fx} Hz > fe/2 = ${fr(fe/2,0)} Hz : repliement à |${fx} − ${fr(Math.round(fx/fe)*fe,0)}| = ${fr(fa,0)} Hz.`:`${fx} Hz < fe/2 = ${fr(fe/2,0)} Hz : pas de repliement, la raie apparaît à ${fx} Hz.`,4,.005),
     num(`On place un filtre de Butterworth du 2e ordre (Q = 0,707). Calculer son atténuation à ${fr(x,1)}·fc, en dB.`,hdb,"dB",1,`|H| = 1/√((1 − ${fr(x*x,2)})² + (${fr(x,1)}/0,707)²) ≈ ${fr(h,3)}, soit ${fr(hdb,1)} dB.`,4,.01),
     txt("Où ce filtre doit-il être placé, et pourquoi ?","Avant le CAN","Avant le CAN (en analogique) : après l’échantillonnage, une raie repliée ne peut plus être distinguée d’une vraie raie.",3)]}}},
  current:{title:"Mesure de courant et puissances d’un départ",options:["IR","ER"],gen(r,site){
   const p=r.pick([2.2,3,3.6,4.5,5.5,6.2]),pf=r.pick([.8,.85,.9,.95,.98]),cal=r.pick([16,20,25,32]),bits=r.pick([10,12]),a=P.acPower({p:p*1000,pf}),sens=r.pick([.04,.066,.1].filter(x=>x*a.ipk<2.3));
   const lim=.8*cal,ok=a.i<=lim,vh=2.5+sens*a.ipk,g=1.5/(sens*a.ipk),q=3.3/2**bits,res=q/(g*sens);
   return {intro:`${site.current} Le départ monophasé 230 V alimente ${fr(p,1)} kW de charges avec un facteur de puissance de ${fr(pf,2)}, à travers un disjoncteur de ${cal} A qui ne doit pas être chargé à plus de 80 % en continu. Un capteur à effet Hall (${fr(sens*1000,0)} mV/A, 2,5 V à courant nul) mesure le courant. Un montage soustracteur à AOP recentre sa sortie sur 1,65 V pour un CAN ${bits} bits de pleine échelle 3,3 V.`,
    qs:[num("Calculer le courant efficace du départ, en A.",a.i,"A",2,`I = P/(U·cos φ) = ${fr(p*1000,0)}/(230 × ${fr(pf,2)}) ≈ ${fr(a.i,2)} A.`,3,.01),
     num("Calculer la puissance réactive, en var.",a.q,"var",0,`S = U·I ≈ ${fr(a.s,0)} VA ; Q = √(S² − P²) ≈ ${fr(a.q,0)} var.`,3,.01),
     txt("Le disjoncteur est-il correctement dimensionné ? Justifier.",ok?"Oui":"Non",`0,8 × ${cal} = ${fr(lim,1)} A ; I = ${fr(a.i,2)} A ${ok?"≤":">"} ${fr(lim,1)} A : ${ok?"charge admissible":"départ surchargé, répartir la charge ou améliorer le facteur de puissance"}.`,3),
     num("Calculer la tension maximale délivrée par le capteur, en V.",vh,"V",2,`Î = I·√2 ≈ ${fr(a.ipk,2)} A ; Vh = 2,5 + ${fr(sens,3)} × ${fr(a.ipk,2)} ≈ ${fr(vh,2)} V.`,3,.01),
     num("Calculer le gain R2/R1 du soustracteur pour que la sortie varie de 1,65 ± 1,5 V.",g,"",2,`G = 1,5/(${fr(sens,3)} × ${fr(a.ipk,2)}) ≈ ${fr(g,2)}.`,4,.01),
     num("Calculer la résolution de la mesure de courant, en mA.",res*1000,"mA",1,`q = 3,3/2^${bits} ≈ ${fr(q*1000,3)} mV ; résolution = q/(G·s) ≈ ${fr(res*1000,1)} mA.`,4,.02)]}}},
  cooling:{title:"Ventilation régulée d’une armoire",options:["ER"],gen(r,site){
   const u=r.pick([12,24]),duty=r.pick([.3,.45,.6,.75]),kp=r.pick([.05,.1,.2]),tc=r.pick([30,35]),T=tc+r.pick([2,3,4,5]),r1=10,r2=r.pick([22,33,47,68]),ve=r.real(.25,.6,.05),vcc=5,ue=r.pick([12,24]),il=r.pick([.2,.3,.5]);
   const g=P.nonInverting(r1,r2),vs=g*ve,sat=vs>=vcc,reg=P.linearReg(ue,5,il),alpha=Math.min(1,Math.max(.2,kp*(T-tc)));
   return {intro:`${site.cooling} Les ventilateurs ${u} V de l’armoire sont commandés en MLI. Une sonde de 10 mV/°C est amplifiée par un AOP non inverseur (R1 = ${r1} kΩ, R2 = ${r2} kΩ) alimenté en ${vcc} V. La régulation calcule α = Kp·(T − Tc), limité entre 0,2 et 1. La carte (5 V, ${fr(il,1)} A) est alimentée par un régulateur linéaire depuis ${ue} V.`,
    qs:[num(`Calculer la tension moyenne appliquée au ventilateur pour α = ${fr(duty,2)}, en V.`,duty*u,"V",2,`Umoy = α·U = ${fr(duty,2)} × ${u} = ${fr(duty*u,2)} V.`,3,.005),
     num(`Avec Kp = ${fr(kp,2)} /°C, Tc = ${tc} °C et T = ${T} °C, calculer α.`,alpha,"",2,`α = ${fr(kp,2)} × (${T} − ${tc}) = ${fr(kp*(T-tc),2)}${alpha!==kp*(T-tc)?" ; limité à "+fr(alpha,2):""}.`,4,.01),
     num("Calculer le gain de l’amplificateur.",g,"",2,`G = 1 + R2/R1 = 1 + ${r2}/${r1} = ${fr(g,2)}.`,3,.005),
     txt(`La sonde délivre ${fr(ve,2)} V. La sortie de l’AOP est-elle saturée ? Justifier.`,sat?"Oui":"Non",`Vs = ${fr(g,2)} × ${fr(ve,2)} = ${fr(vs,2)} V ${sat?"≥":"<"} ${vcc} V : ${sat?"sortie saturée, réduire R2":"pas de saturation"}.`,3),
     num("Calculer la puissance dissipée par le régulateur linéaire, en W.",reg.pd,"W",2,`Pd = (${ue} − 5) × ${fr(il,1)} = ${fr(reg.pd,2)} W.`,3,.005),
     txt("Le régulateur linéaire peut-il fonctionner sans radiateur (2 W maximum) ? Proposer une solution si besoin.",reg.pd<=2?"Oui":"Non",`${fr(reg.pd,2)} W ${reg.pd<=2?"≤":">"} 2 W ; rendement ${fr(100*reg.eta,0)} % : ${reg.pd<=2?"fonctionnement possible sans radiateur":"radiateur ou convertisseur à découpage (buck)"}.`,3)]}}}
 };
 // Sites industriels fictifs : chaque phrase introduit une partie dans le même décor.
 const SITES=[
  {id:"logistique",name:"Plateforme logistique LogiSud",desc:"Une plateforme logistique de 40 000 m² stocke des produits pharmaceutiques et alimentaires. Le service technique modernise la supervision du site avant un audit client.",
   parts:["parking","rs485","lora","coldroom","energy","fiber","cooling","wifi","modulation","antenna","conveyor","spectrum","current"],current:"Le tableau électrique du bâtiment de préparation des commandes est équipé de mesures de courant connectées.",spectrum:"Les convoyeurs de tri font l’objet d’une maintenance prédictive.",conveyor:"Le tri des colis vers les quais se fait sur un convoyeur motorisé.",antenna:"Une passerelle LoRaWAN posée sur le toit de l’entrepôt doit couvrir les capteurs des bassins de rétention.",modulation:"Les terminaux des quais remontent leurs données par une liaison radio dédiée.",parking:"du parking poids lourds",rs485:"Les quais de chargement sont équipés d’automates de porte reliés à la supervision.",lora:"Des capteurs de niveau surveillent les cuves de lavage des camions.",coldroom:"La chambre froide positive doit rester entre 2 et 8 °C.",energy:"La salle informatique du site doit réduire sa facture.",fiber:"L’entrepôt nord est relié au bâtiment administratif par fibre.",cooling:"L’armoire réseau d’une cellule de stockage chauffe l’été.",wifi:"Les préparateurs utilisent des terminaux Wi-Fi dans les allées.",tdr:"",eib:"",rc:"",filter:""},
  {id:"agro",name:"Usine agroalimentaire Val’Ouest",desc:"Une usine de produits laitiers fonctionne en 3 × 8. La maintenance prépare la mise à niveau de l’instrumentation et du réseau de la ligne de conditionnement.",
   parts:["rs485","coldroom","lora","filter","rc","cooling","energy","eib","tdr","modulation","conveyor","pid","spectrum","current"],current:"Chaque départ du tableau de la ligne de conditionnement reçoit une mesure de courant pour suivre la consommation.",spectrum:"Les pompes de lait de la ligne sont surveillées par analyse vibratoire.",pid:"Le tunnel de pasteurisation des pots est chauffé par une régulation PID.",conveyor:"Les pots conditionnés circulent sur un convoyeur vers la palettisation.",modulation:"Les silos éloignés transmettent leurs mesures par un modem radio.",rs485:"Les capteurs de la ligne de conditionnement remontent leurs mesures par un bus RS485.",coldroom:"Le tunnel de refroidissement des yaourts doit être tracé pour la qualité.",lora:"Les silos de lait, éloignés des bâtiments, sont équipés de capteurs de niveau.",filter:"La mesure de pesée des pots est bruitée par les vibrations.",rc:"Le signal du capteur de pression est perturbé par les variateurs.",cooling:"L’armoire électrique de la ligne est ventilée.",energy:"Le local serveur de l’usine fait l’objet d’un audit énergétique.",eib:"L’éclairage des ateliers est commandé par un bus KNX.",tdr:"Une liaison de capteur est intermittente.",parking:"",fiber:"",wifi:""},
  {id:"eau",name:"Station de traitement des eaux de l’Agglo",desc:"La station traite l’eau de 80 000 habitants. L’exploitant déploie de nouveaux capteurs et sécurise ses liaisons avant le renouvellement de son contrat.",
   parts:["lora","rs485","fiber","tdr","rc","filter","energy","parking","cooling","modulation","antenna","conveyor","pid","spectrum","current"],current:"Le départ des surpresseurs d’aération est instrumenté pour suivre sa consommation.",spectrum:"Les pompes de relevage sont surveillées par analyse vibratoire.",pid:"Le digesteur des boues est maintenu à 37 °C par une régulation PID.",conveyor:"Les boues déshydratées sont évacuées par un convoyeur à bande.",antenna:"Une passerelle LoRaWAN placée sur le château d’eau doit couvrir les postes de relevage de la ville.",modulation:"Les concentrateurs de télérelève des compteurs remontent les index par un modem radio UHF.",lora:"Les postes de relevage, dispersés sur 12 km, envoient leurs niveaux en LoRaWAN.",rs485:"Les pompes doseuses sont pilotées par des automates en RS485.",fiber:"Le poste de commande est relié au laboratoire d’analyse par fibre.",tdr:"Un câble coaxial de vidéosurveillance ne transmet plus d’image.",rc:"Le capteur de turbidité délivre un signal bruité.",filter:"La mesure de débit est lissée numériquement.",energy:"Le local informatique de supervision doit être alimenté et refroidi efficacement.",parking:"du parking des véhicules d’intervention",cooling:"L’armoire de télégestion est installée en extérieur.",coldroom:"",eib:"",wifi:""},
  {id:"datacenter",name:"Centre de données régional NordData",desc:"Un hébergeur régional agrandit sa salle et doit garantir un PUE inférieur à 1,5 à ses clients industriels.",
   parts:["energy","cooling","fiber","wifi","tdr","rs485","rc","eib","modulation","antenna","pid","spectrum","current"],current:"Chaque baie client est alimentée par un départ instrumenté qui sert à la refacturation de l’énergie.",spectrum:"Les groupes froids de la salle sont surveillés par analyse vibratoire.",pid:"La température d’eau glacée de la salle est régulée par une vanne pilotée en PID.",antenna:"Une passerelle LoRaWAN installée sur le toit surveille les capteurs de la zone d’activités voisine.",modulation:"Une liaison radio de secours relie le site au second bâtiment.",energy:"La nouvelle salle accueille des baies de clients.",cooling:"Les baies réseau de la salle sont ventilées par des ventilateurs régulés.",fiber:"Le site est relié à un second bâtiment de secours par fibre.",wifi:"Les techniciens utilisent un réseau Wi-Fi de maintenance.",tdr:"Une liaison de cuivre vers une baie cliente présente un défaut.",rs485:"Les onduleurs et la climatisation sont supervisés par un bus RS485.",rc:"La mesure de courant des PDU est filtrée par un circuit RC.",eib:"L’éclairage de la salle est géré par un bus KNX.",parking:"",lora:"",coldroom:"",filter:""}
 ];
 const SEEDS=65536;
 const code=(option,seed)=>option+"-"+seed.toString(16).toUpperCase().padStart(4,"0");
 const parse=s=>{const m=/^(IR|ER)-([0-9A-F]{4})$/i.exec(String(s).trim());return m?{option:m[1].toUpperCase(),seed:parseInt(m[2],16)}:null};
 const randomCode=(option,rand=Math.random)=>code(option,Math.floor(rand()*SEEDS));
 // Barème : 20 points répartis selon le temps estimé, par demi-points (méthode du plus fort reste).
 function scale(qs){const total=qs.reduce((a,q)=>a+q.min,0),raw=qs.map(q=>40*q.min/total),pts=raw.map(Math.floor);let left=40-pts.reduce((a,b)=>a+b,0);
  raw.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]).slice(0,left).forEach(([,i])=>pts[i]++);return pts.map(p=>p/2)}
 function build(input){
  const c=typeof input==="string"?parse(input):input;if(!c)return null;
  const opt=OPTIONS[c.option],r=rng(c.seed*2654435761+(c.option==="ER"?7:3));
  const sites=SITES.filter(s=>s.parts.filter(p=>PARTS[p].options.includes(c.option)).length>=opt.parts),site=r.pick(sites);
  const ids=r.shuffle(site.parts.filter(p=>PARTS[p].options.includes(c.option))).slice(0,opt.parts);
  // Signe moins typographique dans les textes (les réponses numériques restent des nombres).
  const minus=t=>String(t).replace(/(^|[\s(=:×+\/])-(?=\d)/g,"$1−");
  const parts=ids.map((id,k)=>{const g=PARTS[id].gen(r,site);g.qs.forEach(q=>{q.q=minus(q.q);q.sol=minus(q.sol)});return {id,letter:"ABCD"[k],title:PARTS[id].title,intro:minus(g.intro),dt:(g.dt||[]).map(([a,b])=>[a,minus(b)]),qs:g.qs}});
  // Ajuste le nombre de questions à la durée de l'épreuve : on retire des fins de partie tant que le temps dépasse la durée.
  const time=()=>parts.reduce((a,p)=>a+p.qs.reduce((b,q)=>b+q.min,0)+4,0);
  while(time()>opt.minutes){const p=parts.reduce((m,x)=>x.qs.length>m.qs.length?x:m);if(p.qs.length<=3)break;p.qs.pop()}
  const all=parts.flatMap(p=>p.qs),pts=scale(all);let n=0;
  parts.forEach(p=>p.qs.forEach(q=>{q.n=++n;q.pts=pts[n-1]}));
  return {code:code(c.option,c.seed),option:c.option,label:opt.label,minutes:opt.minutes,site,parts,questions:n,total:pts.reduce((a,b)=>a+b,0),time:time()}
 }
 // Correction d'une réponse saisie : tolérance relative (ou absolue pour les entiers et les petites valeurs).
 function check(q,given){
  if(q.type==="text"){const g=String(given||"").trim().toLowerCase();return g?g.startsWith(q.expect.toLowerCase().slice(0,3)):null}
  const v=Number(String(given??"").replace(/\s/g,"").replace("−","-").replace(",","."));if(String(given??"").trim()===""||!Number.isFinite(v))return null;
  const tol=Math.max(Math.abs(q.ans)*q.tol,q.tol===0?.5:10**-(q.dig)/2);return Math.abs(v-q.ans)<=tol
 }
 return {OPTIONS,PARTS,SITES,rng,build,parse,code,randomCode,check,scale,fr};
});

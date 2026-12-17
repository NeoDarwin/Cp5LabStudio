// Tests hors navigateur : moteur canvas natif + DOM factice, sans contrôle du CSS.
const assert=require("node:assert/strict");const vm=require("node:vm");const fs=require("node:fs");const path=require("node:path");const {createCanvas}=require("@napi-rs/canvas");const P=require("../Web/src/physics.js");
let checks=0;let els=new Map();let saved={};let dl=[];
class MockElement {
 constructor(id){this.id=id;this._html="";this._value="";this.style={};this.dataset={};this.classList={add(){},remove(){},toggle(){}};this.cv=createCanvas(900,258);this.disabled=false}
 get value(){return this._value}set value(v){this._value=String(v)}
 get innerHTML(){return this._html}set innerHTML(v){this._html=String(v)}
 get textContent(){return this._html}set textContent(v){this._html=String(v)}
 get width(){return this.cv.width}set width(v){this.cv.width=v}
 get height(){return this.cv.height}set height(v){this.cv.height=v}
 getBoundingClientRect(){return {width:900,height:258}}
 getContext(kind){return this.cv.getContext(kind)}
 replaceChildren(){this._html=""}
 addEventListener(){}
 showModal(){this.open=true}close(){this.open=false}
 click(){if(this.onclick)this.onclick();if(this.download)dl.push(this.download)}
 remove(){}
}
const get=id=>{if(!els.has(id))els.set(id,new MockElement(id));return els.get(id)};
const document={addEventListener(){},querySelector:s=>["#mode","#viewer","#audit","#export"].includes(s)&&!get("stage").innerHTML.includes('id="'+s.slice(1)+'"')?null:get(s.replace(/^#/,"")),querySelectorAll:()=>[],getElementById:get,createElement:()=>new MockElement("created"),body:{appendChild(){}}};
const context=vm.createContext({URLSearchParams,history:{replaceState(){}},location:{hash:""},window:{Physics:P,devicePixelRatio:1,addEventListener(){},scrollTo(){}},document,localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},console,URL,Blob,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){}});
for(const f of ["annales","sujets","catalog","lessons","app","serial","visuals","course","bank","local","epreuve","studio","boot"])vm.runInContext(fs.readFileSync(path.join(__dirname,"../Web/src/"+f+".js"),"utf8").replace(/boot\(\)\s*$/, ""),context);
vm.runInContext('clearSession();function take(sc){const r=session.draft;r.answers=r.keys.map((k,i)=>i%4<sc[i>>2]?k:3);submitAttempt()}take([3,1,1,3,1,2].concat(Array(domains.length-7).fill(0),[2]));session.draft=quizDraft(1);take([4,3,2,4,3,3].concat(Array(domains.length-7).fill(1),[3]));render();function navigate(id){location.hash="#tp/"+id;render()}',context);
const ev=s=>vm.runInContext(s,context);const ok=(c,m)=>{assert.ok(c,m);checks++};
const D=ev("domains.length"),M=ev("catalog.length");ok((get("stage").innerHTML.match(/class="tile"/g)||[]).length===M,"Accueil");ok(!get("stage").innerHTML.includes("remainder new")&&(get("stage").innerHTML.match(/class="remainder"/g)||[]).length===M,"Toutes les missions ont un anneau de positionnement");
for(const k of ['missions','cours','tp']){
 ev('location.hash="#'+k+'";render()');
 const view=get('stage').innerHTML;
 ok((view.match(/class="remainder"/g)||[]).length===M,'Anneaux '+k);
 ok([...view.matchAll(/<text x="32"[^>]+>(\d+)%/g)].map(t=>t[1]).join(',')===['25','50','0','25','25'].concat(Array(M-6).fill('75'),['25']).join(','),'Taux par tuile '+k);
}
for(let n=0;n<5;n++)ok(ev('(()=>{let tmp=session.attempts.at(-1).scores[0];session.attempts.at(-1).scores[0]='+n+';const s=remaining(0);session.attempts.at(-1).scores[0]=tmp;return s})()').includes('>'+((4-n)*25)+'%</text>'),'Pourcentage '+n);
for(const id of ev("catalog.map(c=>c.id)")){
 ev('location.hash="#cours/'+id+'";render()');ok(get("stage").innerHTML.includes("Exemple résolu"),"Cours "+id);
 const content=get("stage").innerHTML;ok(content.includes("<mfrac>")&&content.includes("CP5LabStudio_Cours.pdf#page="),"MathML et PDF "+id);
 const input=get("tryval");input.value="999";get("tryform").onsubmit({preventDefault(){}});ok(get("verdict").className==="retry","Erreur "+id);
 input.value=({rc:"5,8",filter:"0,15",wifi:"9",tdr:"10,8",eib:"67",parking:"168",rs485:"−5,3",lora:"32,768",coldroom:"0,031",energy:"1,5",fiber:"4,09",cooling:"4,2",modulation:"80",antenna:"1,5",conveyor:"0,6",pid:"7,5",spectrum:"300",current:"5,43",campus:"−0,3"})[id];
 get("tryform").onsubmit({preventDefault(){}});ok(get("verdict").className==="right","Correction "+id);

}
ev('navigate("campus")');ok(get("stage").innerHTML.includes("Vérifier mes décisions"),"Recette");
ev('location.hash="#carnet";render()');ok(get("stage").innerHTML.includes("Bilan de séance"),"Carnet");
for(const id of ev("catalog.map(c=>c.id).filter(k=>k!=='campus')")){
 ev('navigate("'+id+'")');ok(get("stage").innerHTML.includes("Réglages du banc"),id+" controls");ok(get("metrics").innerHTML.includes("metric strong")===false,id+" result layout");
 const canvas=id==="wifi"?"radioScene":id==="parking"?"loopScene":"scope1";ok(get(canvas).cv.toBuffer("image/png").length>1000,id+" chart drawn");
 if(process.env.SCREENSHOT_DIR)fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,id+"-chart.png"),get(canvas).cv.toBuffer("image/png"));
}
ev('navigate("rc");state.data.rc.r=20000;update()');ok(get("metrics").innerHTML.includes("79,58"),"RC control result");
ev('state.answers.rc={0:"1",1:"95",2:"159"};grade(getMod())');ok(get("quiz-score").innerHTML==="3 / 3","Quiz grade");
ev('navigate("filter");state.data.filter.b=1.01;update()');ok(get("scope2-sub").innerHTML.includes("non BIBO"),"Filter unstable");
ev('navigate("wifi");state.data.wifi.p=30;update()');ok(get("metrics").innerHTML.includes("24,99"),"Wifi obstacle result");
ok(get("stage").innerHTML.includes("CIEL · Transporter l’information"),"Référence CIEL");ok(get("wifiDetails").innerHTML.includes("PIRE = PE + GE")&&get("wifiDetails").innerHTML.includes("20 dBm"),"PIRE affichée");
ev('state.data.wifi.ge=2;update()');ok(get("wifiDetails").innerHTML.includes("22 dBm"),"Gain émetteur");ev('state.data.wifi.ge=0;update()');
ev('navigate("tdr");state.data.tdr.termination="open";update()');ok(get("metrics").innerHTML.includes("Réflexion Γ"),"TDR open");ev('state.data.tdr.hiddenFault=true;update()');ok(get("metrics").innerHTML.includes("—"),"Mystery hides result");
ev('navigate("parking");update()');ok(get("metrics").innerHTML.includes("139,2")&&get("metrics").innerHTML.includes("42,66"),"Boucle : L0 et f0");ok(get("scope2").cv.toBuffer("image/png").length>1000,"Fréquence mesurée tracée");
ev('state.data.parking.vehicle="0.2";update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Δf / f0'),"Moto détectée au seuil 0,1 %");ev('state.data.parking.threshold=.2;update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Δf / f0'),"Moto non détectée au seuil 0,2 %");
ev('state.data.parking.turns=5;update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Inductance'),"Hors plage à 5 spires");
ev('state.answers.parking={0:"11,6",1:"139,2",2:"42,66",3:"0,1",4:"Augmente"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM boucle");
ev('navigate("rs485");update()');ok(get("metrics").innerHTML.includes("104,17")&&get("metrics").innerHTML.includes("600"),"RS485 : Tb et défaut à 600 m");ok(get("rs485Decode").innerHTML.includes("0 1 0 0 0 0 0 1 0 1")&&get("rs485Decode").innerHTML.includes("0x41"),"Trame de la lettre A");ok(/Γ = [−-]1$/.test(get("scope2-sub").textContent),"Écho inversé");
ev('state.data.rs485.baud=10200;update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Débit'),"Débit hors tolérance");ev('state.data.rs485.baud=9900;state.data.rs485.fault="matched";update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Débit')&&get("scope2-sub").innerHTML.includes("Aucun écho"),"Débit toléré, ligne adaptée");
ev('state.data.rs485.parity="even";update()');ok(get("rs485Decode").innerHTML.includes("0 1 0 0 0 0 0 1 0 0 1"),"Parité paire");
ev('state.answers.rs485={0:"104,17",1:"4,17",2:"400",3:"Un court-circuit",4:"Le parasite commun s’annule dans A − B"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM RS485");
ev('state.data.rs485.mystery=true;update()');ok(get("metrics").innerHTML.includes("<strong>—</strong>"),"Panne mystère masquée");ev('state.data.rs485.mystery=false');
ev('navigate("lora");update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Puissance reçue')&&get("metrics").innerHTML.includes("61,7"),"LoRa : trame reçue à SF7, 61,7 ms");ok(get("loraDetails").innerHTML.includes("105,2 dB")&&get("loraDetails").innerHTML.includes("8,64 cm"),"Bilan et antenne λ/4");ok(!get("metrics").innerHTML.includes('metric ok"><label>Marge'),"Marge SF7 inférieure à 10 dB");
ev('state.data.lora.obstacles=40;state.data.lora.d=15;update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Puissance reçue'),"SF7 perdu à 15 km");ev('state.data.lora.sf="12";update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Puissance reçue')&&get("scope1-sub").innerHTML.includes("32,768"),"SF12 rétablit la liaison");
ev('state.answers.lora={0:"1,024",1:"293",2:"105,2",3:"8,64",4:"augmente la portée mais allonge le temps d’émission"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM LoRa");
ev('navigate("coldroom");update()');ok(get("metrics").innerHTML.includes("12,64")&&get("metrics").innerHTML.includes("647")&&get("metrics").innerHTML.includes('metric bad"><label>Résolution'),"Chaîne : 12,64 mA, N = 647, 10 bits insuffisants");ok(get("coldDetails").innerHTML.includes("4,883 mV")&&get("coldDetails").innerHTML.includes("T = 4,00 ± 0,39 °C"),"Quantum et résultat T ± U");
ev('state.data.coldroom.bits="12";update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Résolution')&&/2\s?588/.test(get("metrics").textContent),"12 bits conformes");ev('state.data.coldroom.shunt="500";state.data.coldroom.t=20;update()');ok(get("metrics").innerHTML.includes("saturé"),"CAN saturé avec 500 Ω");
ev('state.data.coldroom.shunt="250";state.data.coldroom.t=4;state.data.coldroom.wire="broken";update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Courant de boucle')&&get("coldDetails").innerHTML.includes("Mesure invalide"),"Coupure de boucle détectée");ev('state.data.coldroom.wire="ok"');
ev('state.answers.coldroom={0:"92,3",1:"12,64",2:"4,88",3:"0,122",4:"Une coupure de la boucle"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM chaîne de mesure");
ev('navigate("energy");update()');ok(get("metrics").innerHTML.includes('metric ok"><label>PUE')&&get("metrics").innerHTML.includes("1,47")&&get("metrics").innerHTML.includes('metric ok"><label>Autonomie'),"Énergie : PUE 1,47 et autonomie conforme");ok(get("energyDetails").innerHTML.includes("12,95 W")&&get("energyDetails").innerHTML.includes("29,3 µA"),"PoE et courant moyen");
ev('state.data.energy.cams=13;state.data.energy.cop=2;state.data.energy.sf="12";update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Budget PoE')&&get("metrics").innerHTML.includes('metric bad"><label>PUE')&&get("metrics").innerHTML.includes('metric bad"><label>Autonomie'),"Dépassements PoE, PUE et autonomie");
ev('state.answers.energy={0:"1,5",1:"262,8",2:"301,6",3:"29,3",4:"améliorer le COP de la climatisation"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM énergie");
ev('navigate("fiber");update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Puissance reçue')&&get("scope1-sub").textContent.includes("6,4")&&get("fiberDetails").innerHTML.includes("5,7 dB"),"Fibre : cassure à 6,4 km, pertes 5,7 dB");
ev('state.data.fiber.fault="none";update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Marge')&&get("metrics").innerHTML.includes("6,3"),"Fibre réparée : marge 6,3 dB");ev('state.data.fiber.type="850";update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Marge'),"Multimode sur 10 km refusé");
ev('state.answers.fiber={0:"5,7",1:"-10,7",2:"0,24",3:"6,41",4:"n1 > n2 permet la réflexion totale"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM fibre");
ev('navigate("cooling");update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Température')&&get("metrics").innerHTML.includes("40,9")&&get("metrics").innerHTML.includes('metric bad"><label>Dissipation'),"Baie : 40,9 °C avec Kp = 0,05, régulateur à 3,5 W");
ev('state.data.cooling.kp=.1;state.data.cooling.iload=.25;update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Température')&&get("metrics").innerHTML.includes('metric ok"><label>Dissipation'),"Kp = 0,1 et carte sobre conformes");ev('state.data.cooling.r2=200;update()');ok(get("coolingDetails").innerHTML.includes("saturée"),"AOP saturé");
ev('state.answers.cooling={0:"7,2",1:"5,7",2:"2,166",3:"3,5",4:"reste au-dessus de la consigne : erreur statique"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM baie ventilée");
ev('navigate("lora");state.data.lora.tilt=0;update()');const m0=ev('loraCalc(state.data.lora).margin');ok(get("stage").innerHTML.includes('id="antennaScene"'),"Diagramme de rayonnement présent");ev('state.data.lora.tilt=90;update()');ok(Math.abs(m0-ev('loraCalc(state.data.lora).margin')-20)<1e-9,"Antenne couchée : 20 dB perdus vers la passerelle");ev('state.data.lora.tilt=0;update()');
ev('navigate("rc");state.data.rc.r=100000;state.data.rc.cap=1000;update()');ok(get("stage").innerHTML.includes('id="realScope"')&&get("stage").innerHTML.includes("Materiel/arduino/rc_charge")&&get("stage").innerHTML.includes("Simuler une carte"),"Panneau Web Serial RC");
ok(get("realConnect").disabled!==undefined&&get("stage").innerHTML.includes('id="realConnect" disabled'),"Sans Web Serial : bouton désactivé, simulation possible");
ev('realLines("rc",state.data.rc).forEach(l=>realFeed(l,false));realDraw()');ok(get("realResult").innerHTML.includes("conforme aux tolérances")&&/τ mesuré[^]*?(99|100|101),\d ms/.test(get("realResult").innerHTML),"RC réel : τ mesuré ≈ 100 ms à 63 %");
ev('state.data.rc.r=47000;update()');ok(get("realResult").innerHTML.includes("hors tolérance"),"RC réel : écart détecté si le banc ne correspond pas");
ok(ev('realFeed("# start")===false&&real.points.length===0&&realFeed("12,5;3,2")&&realFeed("abc")===false&&real.points.length===1'),"Lignes série : commentaires, décimales à virgule, rejet");
ev('navigate("coldroom");realLines("coldroom",state.data.coldroom).forEach(l=>realFeed(l,false));realDraw()');ok(get("realResult").innerHTML.includes("Mesures reçues n")&&/21,\d ± 0,\d °C/.test(get("realResult").innerHTML),"Chambre froide réelle : résultat T ± U");
ev('navigate("cooling");state.data.cooling.kp=.1;update();realLines("cooling",state.data.cooling).forEach(l=>realFeed(l,false));realDraw()');ok(get("realResult").innerHTML.includes("sous 40 °C")&&get("realResult").innerHTML.includes("α attendu"),"Ventilation réelle : température et rapport cyclique");
ev('navigate("fiber")');ok(!get("stage").innerHTML.includes('id="realScope"'),"Pas de panneau série hors missions instrumentées");
ev('const keep=session;clearSession();location.hash="";render()');ok(get("stage").innerHTML.includes('id="skipQ"'),"Bouton Passer le diagnostic");
ev('session.skipped=true;location.hash="#missions";render()');ok((get("stage").innerHTML.match(/class="tile"/g)||[]).length===M&&!get("stage").innerHTML.includes('class="remainder'),"Missions accessibles sans diagnostic");
ev('location.hash="#progression";render()');ok(get("stage").innerHTML.includes("Faire le diagnostic"),"Progression sans diagnostic");
ev('location.hash="#tp/rc";render()');ok(get("stage").innerHTML.includes('id="metrics"'),"TP sans diagnostic");
ev('location.hash="#diagnostic";render()');ok(get("stage").innerHTML.includes("Retour aux missions")&&!get("stage").innerHTML.includes('id="skipQ"'),"Diagnostic repris plus tard");
ev('session=keep;location.hash="";render()');
ev('location.hash="#sujets";render()');ok(get("stage").innerHTML.includes("Sujets d’entraînement")&&get("mast").innerHTML.includes("Sujets E4"),"Page Sujets E4");
ev('location.hash="#sujets/IR-7F3A";render()');ok(get("stage").innerHTML.includes("Sujet <b>IR-7F3A</b>")&&get("stage").innerHTML.includes("Partie C")&&!get("stage").innerHTML.includes("Partie D"),"Sujet IR en 3 parties");
ev('const sj=SJ.build("IR-7F3A");sj.parts.forEach(p=>p.qs.forEach(q=>exam.answers[q.n]=q.type==="num"?SJ.fr(q.ans,q.dig+1):q.expect));exam.graded=true;drawExam()');ok(get("stage").innerHTML.includes("<b>20 / 20</b>")&&!get("stage").innerHTML.includes('examans wrong'),"Correction : 20 / 20 avec les réponses attendues");
ev('exam.answers[1]="999";exam.key=true;drawExam()');ok(get("stage").innerHTML.includes('examans wrong')&&get("stage").innerHTML.includes("Corrigé et barème")&&!get("stage").innerHTML.includes("<b>20 / 20</b>"),"Erreur signalée et corrigé affiché");
ev('location.hash="#sujets/ER-0042";render()');ok(get("stage").innerHTML.includes("Partie D")&&get("stage").innerHTML.includes("Durée 2 h")&&ev('exam.graded===false&&!Object.keys(exam.answers).length'),"Sujet ER en 4 parties, réponses remises à zéro");
ev('location.hash="#sujets";render()');ok(get("stage").innerHTML.includes("Annales officielles adaptées")&&get("stage").innerHTML.includes("#sujets/CIEL25-IR")&&get("stage").innerHTML.includes("#sujets/SN16-EC"),"Liste des annales officielles");
ev('location.hash="#sujets/CIEL25-IR";render()');ok(get("stage").innerHTML.includes("Sujet <b>CIEL25-IR</b>")&&get("stage").innerHTML.includes("CC BY-NC-SA")&&get("stage").innerHTML.includes("Partie C"),"Annale BTS CIEL 2025 IR");
ev('location.hash="#sujets/sn22-ec";render()');ok(get("stage").innerHTML.includes("Systèmes numériques")&&get("stage").innerHTML.includes("DAB"),"Annale BTS SN, code en minuscules");
ev('location.hash="#sujets/ZZ-1";render()');ok(get("stage").innerHTML.includes("Nouveau sujet")&&!get("stage").innerHTML.includes("Partie A"),"Code invalide ignoré");
ev('navigate("modulation");update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Débit binaire')&&get("metrics").innerHTML.includes('metric ok"><label>Marge de S/B')&&get("modDetails").innerHTML.includes("40 kbit/s"),"Modulation : QPSK à 20 kBd insuffisante (40 kbit/s)");
ev('state.data.modulation.type="qam16";update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Débit binaire')&&get("metrics").innerHTML.includes('metric ok"><label>Bande occupée')&&get("modDetails").innerHTML.includes("57,4 Mbit/s"),"16-QAM retenue, Wi-Fi 6 à 57,4 Mbit/s");
ev('state.data.modulation.type="qam64";update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Marge de S/B'),"64-QAM trop exigeante à 22 dB");ev('state.data.modulation.rs=30;update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Bande occupée'),"Débordement du canal");
ev('state.data.modulation.type="fsk";update()');ok(get("modDetails").innerHTML.includes("non utilisée"),"FSK hors Wi-Fi 6");
ev('state.answers.modulation={0:"6",1:"80",2:"166,5",3:"143,4",4:"augmente le débit de 50 % mais exige un meilleur S/B"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM modulation");
ev('navigate("antenna");update()');ok(get("metrics").innerHTML.includes('metric bad"><label>ROS')&&get("metrics").innerHTML.includes('metric bad"><label>Marge')&&get("antennaDetails").innerHTML.includes("7,5 dB"),"Antenne : installation d’origine non conforme (ROS 1,6, RG58 7,5 dB)");
ev('Object.assign(state.data.antenna,{thH:90,thV:14,za:50,coax:"lmr400"});update()');ok(get("metrics").innerHTML.includes('metric ok"><label>ROS')&&get("metrics").innerHTML.includes('metric ok"><label>Marge')&&get("metrics").innerHTML.includes("13,6")&&get("antennaDetails").innerHTML.includes("142,4 dB"),"Sectorielle 13,6 dBi, LMR-400, 50 Ω : conforme");
ev('state.data.antenna.n="4";update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Marge'),"Urbain dense : marge insuffisante");
ev('state.answers.antenna={0:"13,6",1:"1,33",2:"1,5",3:"142,4",4:"entre les deux directions où la puissance rayonnée vaut la moitié du maximum"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM antenne");
ev('navigate("conveyor");update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Vitesse du tapis')&&get("metrics").innerHTML.includes('metric bad"><label>Ondulation')&&get("metrics").innerHTML.includes('metric bad"><label>Aiguillage')&&get("conveyorDetails").innerHTML.includes("0,834"),"Convoyeur : réglage d’origine hors consigne, α nécessaire 0,834");
ev('Object.assign(state.data.conveyor,{alpha:.83,fc:"20",fstep:200});update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Vitesse du tapis')&&get("metrics").innerHTML.includes('metric ok"><label>Ondulation')&&get("metrics").innerHTML.includes('metric ok"><label>Aiguillage'),"α = 0,83, 20 kHz, 200 Hz : conforme");
ev('state.data.conveyor.dir="-1";update()');ok(/[−-]0,8/.test(get("metrics").innerHTML)&&ev("conveyorCalc(state.data.conveyor).v<0"),"Pont en H : marche arrière");
ev('state.answers.conveyor={0:"36",1:"37,6",2:"0,3",3:"60",4:"on commande l’autre diagonale de transistors"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM convoyeur");
ev('navigate("pid");update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Erreur statique')&&get("metrics").innerHTML.includes('metric bad"><label>Dépassement')&&get("pidDetails").innerHTML.includes("6 °C"),"PID : P seul, erreur de 6 °C et dépassement");
ev('Object.assign(state.data.pid,{mode:"PID",kp:2.4,ti:27,td:7});update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Dépassement')&&get("metrics").innerHTML.includes('metric ok"><label>Erreur statique'),"Ziegler-Nichols : erreur nulle, dépassement excessif");
ev('Object.assign(state.data.pid,{mode:"PID",kp:1,ti:60,td:8});update()');ok(["Dépassement","Temps de réponse à 5 %","Erreur statique","Marge de phase"].every(l=>get("metrics").innerHTML.includes('metric ok"><label>'+l))&&get("pidDetails").innerHTML.includes("respecté"),"PID 1 / 60 s / 8 s conforme");
ev('state.answers.pid={0:"6",1:"2,4",2:"50",3:"30",4:"annule l’erreur statique"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM PID");
ev('navigate("spectrum");update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Résolution')&&get("metrics").innerHTML.includes('metric bad"><label>Raie repliée')&&get("spectrumDetails").innerHTML.includes("repliée à 358,7 Hz"),"Spectre : réglage d’origine, Δf 1,95 Hz et raie repliée à 358,7 Hz");
ev('Object.assign(state.data.spectrum,{fe:"2000",n:"2048"});update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Résolution')&&get("metrics").innerHTML.includes('metric ok"><label>Raie repliée')&&get("metrics").innerHTML.includes('metric bad"><label>Raie de roulement')&&get("spectrumDetails").innerHTML.includes("usure"),"fe 2 kHz, N 2 048 : pas de repliement, roulement de P2 en alarme");
ev('Object.assign(state.data.spectrum,{fe:"1000",n:"1024",aa:"on",fc:250,pump:"p1"});update()');ok(get("metrics").innerHTML.includes('metric ok"><label>Raie repliée')&&get("metrics").innerHTML.includes('metric ok"><label>Raie de roulement'),"Filtre anti-repliement, pompe P1 saine");
ev('state.answers.spectrum={0:"0,977",1:"359",2:"88,3",3:"-12,3",4:"filtrer le signal analogique avant l’échantillonnage"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM spectre");
ev('navigate("current");update()');ok(get("metrics").innerHTML.includes('metric bad"><label>Courant efficace')&&get("metrics").innerHTML.includes('metric bad"><label>Tension crête au CAN')&&get("currentDetails").innerHTML.includes("28,13 A"),"Courant : départ d’origine surchargé, AOP saturé");
ev('Object.assign(state.data.current,{pf:"0.98",mode:"diff",k:.82});update()');ok(["Courant efficace","Facteur de puissance","Tension crête au CAN","Résolution"].every(l=>get("metrics").innerHTML.includes('metric ok"><label>'+l))&&get("currentDetails").innerHTML.includes("départ conforme"),"Courant : PFC et soustracteur conformes");
ev('state.answers.current={0:"22,18",1:"3,6",2:"3,3",3:"0,806",4:"amplifie la différence entre ses deux entrées"};grade(getMod())');ok(get("quiz-score").innerHTML==="5 / 5","QCM courant");
ev('navigate("eib");state.data.eib.value=188;update()');ok(get("eibDecode").innerHTML.includes("10111100"),"Eib decoding");ev('state.data.eib.value^=32;update()');ok(get("eibDecode").innerHTML.includes("Non conforme"),"Eib bit check");
ev('state.mode="assessment";render()');ok(get("metrics").innerHTML.includes("<strong>—</strong>"),"Evaluation masks results");ev('state.mode="guided";state.notes.eib="test";store()');ok(ev('state.notes.eib==="test"'),"Notes");ok(dl.length===0,"Aucun export");
ev('location.hash="#progression";render()');
ok(get("stage").innerHTML.includes((D+15)+" / "+4*D)&&get("stage").innerHTML.includes("13 / "+4*D)&&get("stage").innerHTML.includes("/ 19")===false,'Progression');
ok((get("stage").innerHTML.match(/class="remainder compact"/g)||[]).length===D,"Un anneau par domaine");
ok(get('stage').innerHTML.includes('cours/filter?etape='),'Accès ciblé');
ev('showReport()');ok(get('dialogContent').innerHTML.includes('4 3 2 4 3 3 '+'1 '.repeat(D-7)+'3')&&get('dialogContent').innerHTML.includes(D+' scores pour PRONOTE'),'Report de tous les scores');
ev('resetView()');ok(ev('session.attempts.length===0 && !session.reference && !state.notes.eib && !Object.keys(practice).length && !real.points.length && exam.code===null'),'Fin de séance');
ok(ev("baseline('3113122').total===13 && baseline('4 3 2 4 3 3 3').total===22 && !baseline('1111115') && !baseline('123') && baseline('311312'+'0'.repeat(domains.length-7)+'2').total===13 && !baseline('311312'+'0'.repeat(domains.length-7)+'2').legacy && baseline('3113122').legacy && baseline('3113122').scores[domains.length-1]===2 && baseline('3113122').scores[6]===null && baseline('31131220000003').legacy && baseline('31131220000003').total===16 && baseline('31131220000003').scores[domains.length-1]===3 && baseline('31131220000003').scores[domains.length-2]===null"),'Reprise manuelle (code actuel, anciens codes à 7 et 14 chiffres)');
ev("session.reference=baseline('3113122');session.draft=quizDraft(1);take([4,3,2,4,3,3].concat(Array(domains.length-7).fill(1),[3]));render()");ok(get('stage').innerHTML.includes('+9 pts')&&get('stage').innerHTML.includes('Départ non mesuré')&&get('stage').innerHTML.includes('13 / 28')&&get('stage').innerHTML.includes('Recopié depuis PRONOTE'),'Comparaison');
ev('clearSession();session.attempts=[];session.draft={questions:Array(4*domains.length).fill(["Question",["A","B","C"]]),form:"A",answers:Array(4*domains.length).fill(null),pos:0};render()');
ok(get('stage').innerHTML.includes('Mon diagnostic')&&get('stage').innerHTML.includes('name="q3"'),'Diagnostic');
ev('session.draft.pos=4*domains.length;render()');
ok(get('stage').innerHTML.includes('id="submitQ" disabled'),'Réponses manquantes');
console.log(checks+" contrôles de rendu et logique UI hors navigateur PASS");

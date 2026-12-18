// Moteur pédagogique déterministe de l'espace E4 : analyseur, unités, validation, et les 58 modèles d'exercices
// instanciés sur de nombreuses graines (réponse calculable, solution acceptée, erreurs classiques distinctes, aide complète).
const assert=require('node:assert/strict');
const M=require('../e4/web/moteur.js');
const data=require('../resources/exercices/modeles.json');
const notions=require('../resources/referentiel/notions.json').notions;
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
const near=(a,b,t=1e-9)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
// Analyseur et évaluation
for(const [e,v] of [['2+3*4',14],['(2+3)*4',20],['2^3^2',512],['-2^2',-4],['2pi',2*Math.PI],['sqrt(16)+log(1000)',7],['ln(exp(2))',2],['3,5e3/7',500],['10^(-3)',0.001],['2(3+1)',8],['cosd(60)',0.5],['1/(2*pi*1000*1e-6)',159.15494309189535]])
 ok(near(M.evaluer(e),v),e);
for(const bad of ['2+','(3','3)','x=2','2**3','alert(1)','constructor']) {let threw=false;try{M.evaluer(bad)}catch{threw=true}ok(threw,'refusé : '+bad)}
ok(near(M.evaluer('R*C',{R:1e3,C:1e-6}),1e-3),'variables');
// Équivalences
for(const [a,b,eq] of [['1/(2*pi*R*C)','(2 pi R C)^-1',true],['R1*R2/(R1+R2)','1/(1/R1+1/R2)',true],['E*R2/(R1+R2)','E/(1+R1/R2)',true],['R*C','R+C',false],['20*log(U2/U1)','10*log((U2/U1)^2)',true],['sqrt(L*C)','L*C',false]])
 ok(M.equivalentes(a,b).ok===eq,`${a} ≡ ${b}`);
// Unités et validation
const A={valeur:12500,unite:'Hz',erreurs:[{valeur:78539.8,message:'oubli de 2π'}]};
for(const [s,e] of [['12,5 kHz','juste'],['12500 Hz','juste'],['0,0125 MHz','juste'],['12500','partiel'],['12,5 Hz','faux'],['78,5 kHz','faux'],['12,5 kV','faux'],['abc','illisible'],['','illisible']])
 ok(M.valider(s,A).etat===e,`${s} → ${e} (${M.valider(s,A).etat})`);
ok(M.valider('78,5 kHz',A).message==='oubli de 2π','erreur classique reconnue');
ok(M.valider('25 °C',{valeur:298.15,unite:'K'}).etat==='juste','°C → K');
ok(M.valider('-3 dBm',{valeur:-3,unite:'dBm'}).etat==='juste'&&M.valider('-3 dB',{valeur:-3,unite:'dBm'}).etat==='faux','dB et dBm distincts');
ok(M.valider('2 kbit/s',{valeur:2000,unite:'bit/s'}).etat==='juste'&&M.valider('250 o/s',{valeur:2000,unite:'bit/s'}).etat==='juste','débits');
ok(M.formater(12500,'Hz')==='12,5 kHz'&&M.formater(4.7e-7,'F')==='470 nF'&&M.formater(-3.25,'dBm')==='-3,25 dBm','mise en forme');
// Modèles d'exercices
const ids=new Set(notions.map(x=>x.id));const vus=new Set();
for(const m of data.modeles){
 ok(ids.has(m.notion)&&[1,2,3].includes(m.niveau)&&m.etapes.length===7&&m.contexte.length>40,`${m.id} : en-tête`);
 assert.ok(!vus.has(m.id),'id unique '+m.id);vus.add(m.id);
 const confondues={};
 for(let g=0;g<60;g++){
  const x=M.instancier(m,g);
  ok(isFinite(x.attendu.valeur),`${m.id}#${g} : réponse finie`);
  const sol=M.valider(x.solution,x.attendu);
  ok(sol.etat==='juste',`${m.id}#${g} : solution « ${x.solution} » acceptée (${sol.message})`);
  x.attendu.erreurs.forEach((e,k)=>{if(Math.abs(e.valeur-x.attendu.valeur)<=x.attendu.tolerance*Math.abs(x.attendu.valeur))confondues[k]=(confondues[k]||0)+1});
  const txt=[x.contexte,x.question,...x.etapes].join(' ');
  ok(!/\{|NaN|undefined|Infinity/.test(txt),`${m.id}#${g} : texte complet`);
  ok(!/\d[.,]\d{7,}/.test(txt),`${m.id}#${g} : pas de nombre brut à rallonge : ${txt.match(/\S*\d[.,]\d{7,}\S*/)}`);
 }
 for(const [k,c] of Object.entries(confondues)) ok(c<=6,`${m.id} : l’erreur classique ${k} coïncide avec la réponse pour ${c} graines sur 60`);
 const a=M.instancier(m,7),b=M.instancier(m,7);ok(JSON.stringify(a)===JSON.stringify(b),`${m.id} : graine reproductible`);
}
const parNotion=new Set(data.modeles.map(m=>m.notion));ok(parNotion.size===26,'au moins un exercice par notion');
for(const k of ['N13','N16','N10','N11','N24']) ok([1,2,3].every(l=>data.modeles.some(m=>m.notion===k&&m.niveau===l))||[1,2].every(l=>data.modeles.some(m=>m.notion===k&&m.niveau===l)),`${k} : plusieurs niveaux`);
console.log(`PASS • moteur pédagogique E4 : ${data.modeles.length} modèles, ${n} contrôles`);

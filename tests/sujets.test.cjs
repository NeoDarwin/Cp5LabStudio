// Générateur de sujets E4 : reproductibilité, barème, durée, réponses calculées et cohérentes, sur des milliers de graines.
const assert=require('node:assert/strict');const S=require('../Web/src/sujets.js');
let checks=0;const ok=(c,m)=>{assert.ok(c,m);checks++};
ok(S.parse('ir-7f3a').option==='IR'&&S.parse('IR-7F3A').seed===0x7F3A&&!S.parse('IR-7F3')&&!S.parse('XX-0000')&&!S.parse('IR-7F3G'),'Codes de sujet');
ok(S.code('ER',10)==='ER-000A'&&S.parse(S.randomCode('ER',()=>.5)).seed===32768,'Code ↔ graine');
ok(JSON.stringify(S.scale([{min:3},{min:3},{min:4}]))==='[6,6,8]','Barème par demi-points');
const seen={IR:new Set(),ER:new Set()};
for(const option of ['IR','ER']){
 const opt=S.OPTIONS[option];
 for(let seed=0;seed<1500;seed++){
  const s=S.build({option,seed}),again=S.build(S.code(option,seed));
  if(seed<50)ok(JSON.stringify(s)===JSON.stringify(again),'Même code, même sujet '+s.code);
  ok(Math.abs(s.total-20)<1e-9,'Barème sur 20 '+s.code);
  ok(s.time<=opt.minutes&&s.time>=.6*opt.minutes,'Durée estimée '+s.time+' min '+s.code);
  ok(s.parts.length===opt.parts&&new Set(s.parts.map(p=>p.id)).size===opt.parts,'Parties distinctes '+s.code);
  ok(s.questions>=12,'Nombre de questions '+s.code);
  const text=JSON.stringify(s);ok(!/NaN|undefined|Infinity|\[object/.test(text),'Textes sans valeur invalide '+s.code);
  for(const p of s.parts){
   seen[option].add(p.id);ok(S.PARTS[p.id].options.includes(option),'Partie compatible avec l’option');
   ok(s.site.parts.includes(p.id)&&s.site[p.id],'Partie contextualisée dans le site');
   for(const q of p.qs){
    ok(q.pts>0&&q.pts*2===Math.round(q.pts*2),'Points par demi-point');
    if(q.type==='num'){
     ok(Number.isFinite(q.ans),'Réponse numérique '+p.id+' Q'+q.n);
     ok(S.check(q,S.fr(q.ans,q.dig+1))===true,'Réponse attendue acceptée '+p.id+' Q'+q.n+' '+q.ans);
     ok(S.check(q,String(q.ans*1.3+(q.ans>=0?2:-2)))===false,'Réponse fausse refusée '+p.id+' Q'+q.n);
     ok(S.check(q,'')===null,'Réponse vide non notée');
    }else{
     ok(q.expect.length>0&&S.check(q,q.expect)===true&&S.check(q,q.expect==='Oui'?'Non':'Oui')!==true,'Réponse textuelle '+p.id+' Q'+q.n);
    }
   }
  }
  // Réalisme : quelques bornes physiques.
  for(const p of s.parts)for(const q of p.qs){if(q.type!=='num')continue;
   if(/kHz/.test(q.unit))ok(q.ans>5&&q.ans<500,'Fréquence LC réaliste');
   if(q.unit==='dBm'&&/reçue/.test(q.q))ok(q.ans<0&&q.ans>-160,'Puissance reçue réaliste');
   if(q.unit==='mA'&&!/résolution/i.test(q.q))ok(q.ans>=4&&q.ans<=20,'Courant 4–20 mA');
   if(q.unit==='mA'&&/résolution/i.test(q.q))ok(q.ans>0&&q.ans<200,'Résolution de courant réaliste');}
 }
}
for(const o of ['IR','ER'])ok(Object.keys(S.PARTS).filter(id=>S.PARTS[id].options.includes(o)).every(id=>seen[o].has(id)),'Toutes les parties '+o+' tirées');
console.log(checks+' contrôles du générateur de sujets PASS');

'use strict';
// Page « Sujets E4 » : génère, affiche, corrige et imprime un sujet d'entraînement (voir sujets.js).
const SJ=window.Subjects;
// Les réponses restent dans l'onglet ; « Fin de séance » les efface.
let exam={code:null,answers:{},graded:false,key:false,option:'IR'};
function examReset(){exam={code:null,answers:{},graded:false,key:false,option:'IR'}}
const examPts=p=>SJ.fr(p,1)+' pt'+(p>1?'s':'');
function examSubject(s,training){
 return '<div class="exampaper"><div class="examhead"><div><b>BTS Cybersécurité, Informatique et réseaux, Électronique</b><br>Épreuve E4 · Physique appliquée · '+esc(s.label)+'</div><div>Durée '+(s.minutes/60|0)+' h'+(s.minutes%60?' '+s.minutes%60:'')+'<br>Sujet <b>'+s.code+'</b> · /20</div></div>'+
 '<p class="examnote">Sujet d’entraînement généré par CP5LabStudio. Calculatrice autorisée en mode examen. Les parties sont indépendantes. Toute réponse doit être justifiée.</p>'+
 '<h2>'+esc(s.site.name)+'</h2><p>'+esc(s.site.desc)+'</p>'+
 s.parts.map(p=>{const pts=p.qs.reduce((a,q)=>a+q.pts,0);
  return '<section class="exampart"><h3>Partie '+p.letter+' · '+esc(p.title)+' <span>'+examPts(pts)+'</span></h3><p>'+esc(p.intro)+'</p>'+
  (p.dt.length?'<table class="examdt">'+p.dt.map(([k,v],i)=>'<tr><th>DT '+p.letter+(i+1)+' · '+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</table>':'')+
  '<ol class="examqs">'+p.qs.map(q=>{const a=exam.answers[q.n]??'',res=exam.graded?SJ.check(q,a):null;
   return '<li value="'+q.n+'"><span class="q">Q'+q.n+'. '+esc(q.q)+' <em>('+examPts(q.pts)+')</em></span>'+(training?'<label class="examans '+(res===true?'good':res===false?'wrong':'')+'"><input data-exam="'+q.n+'" autocomplete="off" spellcheck="false" '+(q.type==='num'?'inputmode="decimal" placeholder="Valeur"':'placeholder="Oui, Non…"')+' value="'+esc(a)+'">'+(q.unit?'<span>'+esc(q.unit)+'</span>':'')+(exam.graded?'<b>'+(res===true?'✓':res===false?'✗':'—')+'</b>':'')+'</label>':'')+'</li>'}).join('')+'</ol></section>'}).join('')+'</div>'
}
function examKey(s){
 return '<div class="exampaper examkey"><div class="examhead"><div><b>Corrigé et barème</b><br>'+esc(s.label)+'</div><div>Sujet <b>'+s.code+'</b><br>'+s.questions+' questions · 20 points</div></div>'+
 s.parts.map(p=>'<section class="exampart"><h3>Partie '+p.letter+' · '+esc(p.title)+'</h3><table class="examdt"><thead><tr><th>Question</th><th>Réponse attendue</th><th>Points</th></tr></thead><tbody>'+
  p.qs.map(q=>'<tr><td>Q'+q.n+'</td><td><b>'+(q.type==='num'?SJ.fr(q.ans,q.dig).replace('-','−')+(q.unit?' '+esc(q.unit):''):esc(q.expect))+'</b><br><small>'+esc(q.sol)+'</small></td><td>'+SJ.fr(q.pts,1)+'</td></tr>').join('')+'</tbody></table></section>').join('')+
 '<p class="examnote">Valeurs numériques acceptées à quelques pour cent près (arrondis). Le barème répartit 20 points selon le temps estimé de chaque question. Une réponse « Oui / Non » sans justification ne rapporte pas la totalité des points.</p></div>'
}
function examScore(s){let got=0,done=0;s.parts.forEach(p=>p.qs.forEach(q=>{const r=SJ.check(q,exam.answers[q.n]);if(r!==null)done++;if(r)got+=q.pts}));return {got,done}}
function examPrint(html){const area=$('#hardcopy');document.body.classList.add('printingResult');area.innerHTML=html;window.print();document.body.classList.remove('printingResult');area.replaceChildren()}
function drawExam(){
 const c=location.hash.split('/')[1]||'',s=c?SJ.build(c):null;
 if(s&&exam.code!==s.code){exam.code=s.code;exam.answers={};exam.graded=false;exam.key=false}
 if(s)exam.option=s.option;
 const opts=Object.entries(SJ.OPTIONS).map(([k,o])=>'<option value="'+k+'"'+(exam.option===k?' selected':'')+'>'+k+' · '+(o.minutes/60|0)+' h'+(o.minutes%60?' '+o.minutes%60:'')+'</option>').join('');
 const sc=s&&exam.graded?examScore(s):null;
 const tools='<div class="paper examtools"><div class="row"><label>Option <select id="examOpt" autocomplete="off">'+opts+'</select></label><button id="examNew" class="button">Nouveau sujet</button><label>Code <input id="examCode" autocomplete="off" spellcheck="false" placeholder="IR-7F3A" maxlength="7" value="'+(s?s.code:'')+'"></label><button id="examOpen" class="button secondary">Ouvrir</button></div>'+
 (s?'<div class="row"><button id="examGrade" class="button">Corriger mes réponses</button><button id="examKeyBtn" class="button secondary">'+(exam.key?'Masquer':'Afficher')+' le corrigé</button><button id="examPrintS" class="button secondary">'+icon('print',17)+' Imprimer le sujet</button><button id="examPrintK" class="button secondary">'+icon('print',17)+' Imprimer le corrigé</button></div>'+(sc?'<p class="examscore">Note indicative : <b>'+SJ.fr(sc.got,1)+' / 20</b> · '+sc.done+' réponse(s) sur '+s.questions+'. Les justifications restent à évaluer par l’enseignant.</p>':''):'')+
 '<p id="examError" class="hint" role="status"></p></div>';
 const intro='<div class="welcome"><div><div class="eyebrow">Préparation à l’épreuve E4</div><h1>Sujets d’entraînement</h1><p>Chaque sujet place plusieurs missions dans un même site industriel, au format de l’épreuve : option IR en 1 h 30, option ER en 2 h, barème sur 20. Le code du sujet permet de le redonner à l’identique à toute la classe, puis d’en retrouver le corrigé.</p></div></div>';
 $('#stage').innerHTML='<div class="wrap local">'+intro+tools+(s?examSubject(s,true)+(exam.key?examKey(s):''):'<div class="paper"><p>Choisissez une option puis « Nouveau sujet », ou saisissez le code donné par votre professeur.</p></div>')+'<footer>CP5LabStudio · Sujets d’entraînement générés : ils ne reproduisent aucun sujet officiel.</footer></div>';
 sessionBanner();
 $('#examOpt').onchange=e=>{exam.option=e.target.value};
 $('#examNew').onclick=()=>{location.hash='#sujets/'+SJ.randomCode($('#examOpt').value)};
 $('#examOpen').onclick=()=>{const v=$('#examCode').value.trim().toUpperCase();if(SJ.parse(v))location.hash='#sujets/'+v;else $('#examError').textContent='Code attendu : IR ou ER, un tiret et 4 caractères de 0 à 9 et A à F (ex. IR-7F3A).'};
 if(!s)return;
 document.querySelectorAll('[data-exam]').forEach(el=>el.oninput=()=>{exam.answers[el.dataset.exam]=el.value});
 $('#examGrade').onclick=()=>{exam.graded=true;drawExam()};
 $('#examKeyBtn').onclick=()=>{exam.key=!exam.key;drawExam()};
 $('#examPrintS').onclick=()=>examPrint(examSubject(s,false));
 $('#examPrintK').onclick=()=>examPrint(examKey(s));
}

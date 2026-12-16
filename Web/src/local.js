'use strict';
let session,practice={},resume='';
function quizDraft(v=0){
 const keys=[],questions=pool.map(q=>{
  const [prompt,opts]=q.variants[v],order=[0,1,2];
  for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  keys.push(order.indexOf(0));return [prompt,order.map(k=>opts[k])]
 });
 return {version:v,form:'AB'[v],keys,questions,pos:0,answers:Array(pool.length).fill(null)}
}
function clearSession(){
 session={groups:domains,attempts:[],review:[],draft:quizDraft(),reference:null};realReset();examReset();
 practice={};resume='';freshState()
}
function submitAttempt(){
 const r=session.draft;
 if(!r||r.answers.length!==pool.length||r.answers.some(x=>!Number.isInteger(x)||x<0||x>3))return false;
 const bits=r.answers.map((x,i)=>Number(x===r.keys[i]));
 const scores=domains.map((_,j)=>bits.slice(j*4,j*4+4).reduce((a,b)=>a+b,0));
 const result={form:r.form,at:new Date().toISOString(),scores,total:bits.reduce((a,b)=>a+b,0),bits};
 session.attempts.push(result);
 session.review=pool.map((q,i)=>({key:q.key,step:q.step,page:q.page,skill:q.skill,question:r.questions[i][0],right:r.questions[i][1][r.keys[i]],given:r.questions[i][1][r.answers[i]]??'Je ne sais pas',why:q.variants[r.version][2]}));
 session.draft=null;
 return true
}
// Code PRONOTE : un chiffre par domaine. L'ancien code à 7 chiffres (avant 4.2) reste accepté : les domaines ajoutés depuis sont « non mesurés ».
function oldLengths(){return Object.keys(legacy).map(Number).sort((a,b)=>a-b).map(nb).join(' ou ')}
function baseline(value){
 const code=value.replace(/[\s-]/g,'');
 const old=legacy[code.length];
 if(!/^[0-4]+$/.test(code)||(code.length!==domains.length&&!old))return null;
 const digits=Array.from(code,Number),scores=code.length===domains.length?digits:domains.map((_,j)=>{const k=old.indexOf(j);return k<0?null:digits[k]});
 return {scores,total:scores.reduce((a,b)=>a+(b??0),0),manual:true,legacy:code.length!==domains.length};
}
// Points sur les domaines mesurés dans la référence ; écart calculé sur ces seuls domaines.
const outOf=a=>4*a.scores.filter(x=>x!=null).length;
const gain=(a,z)=>a.scores.reduce((s,u,j)=>u==null?s:s+z.scores[j]-u,0);
const digit=x=>x==null?'—':x;
const nb=n=>['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf','vingt'][n]??String(n);
function sessionBanner(){
 const spot=$('#sync');
 if(spot){spot.innerHTML='<button id="finish" type="button" title="Effacer les réponses et le carnet de cet onglet">Fin de séance</button>';
 const end=$('#finish');if(end)end.onclick=()=>{
  if(!window.confirm('Les réponses et le carnet de cet onglet seront effacés. Le résultat a-t-il été présenté au professeur ? Confirmez pour terminer.'))return;
  leave();leave=()=>{};clearSession();$('#dialogContent').innerHTML='';history.replaceState(null,'','#diagnostic');render();window.scrollTo(0,0)
 }}
}
function store(){}
const infoData='<details class="privacy"><summary>Comment conserver mes résultats ?</summary><p>Les réponses, scores et notes restent en mémoire dans cet onglet. Un rechargement, la fermeture ou « Fin de séance » les efface. Présentez le bilan à votre professeur pour la saisie manuelle dans PRONOTE. Ne saisissez aucun identifiant.</p></details>';
function referenceBox(){
 return '<details class="privacy sourcebox"><summary>J’ai déjà mes scores de départ dans PRONOTE</summary><p>Pour comparer votre nouveau QCM au diagnostic initial, saisissez les '+nb(domains.length)+' scores sur 4 dans cet ordre. Un ancien code à '+oldLengths()+' chiffres reste accepté.</p><ol>'+domains.map(g=>'<li>'+esc(g[1])+'</li>').join('')+'</ol><div class="row"><label>'+domains.length+' chiffres de 0 à 4 <input id="refCode" autocomplete="off" spellcheck="false" inputmode="numeric" placeholder="Ex. '+'31131223122312'.slice(0,domains.length)+'" maxlength="30"></label><button type="button" id="applyRef" class="button">Utiliser ma référence</button></div><p id="refError" role="status"></p><p>Les valeurs sont recopiées à la main. Aucun accès à votre compte PRONOTE.</p></details>'
}
function bindReference(){
 const apply=$('#applyRef');
 if(apply)apply.onclick=()=>{
  const ref=baseline($('#refCode').value);
  if(!ref){$('#refError').textContent='Il faut '+domains.length+' chiffres de 0 à 4 (ou un ancien code à '+oldLengths()+' chiffres). Une note globale ne suffit pas.';return}
  if(session.draft.answers.some(x=>x!=null)&&!window.confirm('Passer à la série B effacera les réponses de cette série. Continuer ?'))return;
  session.reference=ref;session.draft=quizDraft(1);survey();window.scrollTo(0,0)
 };
 if($('#cancelRef'))$('#cancelRef').onclick=()=>{
  if(session.draft.answers.some(x=>x!=null)&&!window.confirm('Revenir au diagnostic effacera les réponses en cours. Continuer ?'))return;
  session.reference=null;session.draft=quizDraft(0);survey()
 };
}
function jump(where){if(location.hash==='#'+where){render();window.scrollTo(0,0)}else location.hash='#'+where}
const dateOf=a=>new Date(a.at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'UTC'})+' UTC';
const plus=x=>(x>0?'+':'')+x;
const band=s=>['À reprendre','À reprendre','En cours','À consolider','Réussi au QCM'][s];
const logoSmall=()=>'<div class="wrap head"><div class="logo"><span class="mark">'+icon('pulse',29)+'</span>CP5Lab<span>Studio</span></div><div id="sync"></div></div>';
function drawLocal(content){
 $('#stage').innerHTML='<div class="wrap local">'+content+'</div>';sessionBanner();
}
function survey(){
 const r=session.draft,first=!session.attempts.length;
 if(!r){jump('progression');return}
 if(first&&!session.skipped)$('#mast').innerHTML=logoSmall();else{page='progression';header()}
 const G=session.groups.length,g=Math.floor(r.pos/4),N=r.answers.length,n=r.answers.filter(a=>a!=null).length;
 const hero='<div class="welcome"><div><div class="eyebrow">BTS CIEL IR &nbsp; / &nbsp; '+(first&&!session.reference?'Premier lancement':'Nouvel essai')+' · Série '+r.form+'</div><h1>'+(first&&!session.reference?'Mon diagnostic de départ':'Mesurer mes progrès')+'</h1><p>'+(first&&!session.reference?'Répondez sans aide. Vos résultats serviront de référence pour la suite.':'Le premier diagnostic reste votre référence. Seul un essai terminé modifie le bilan. Gardez cet onglet ouvert.')+'</p></div>'+(first?(session.skipped?link('missions','Retour aux missions','button secondary'):'<button id="skipQ" class="button secondary" title="Accéder aux missions, aux cours, aux TP et aux sujets sans positionnement">Passer le diagnostic</button>'):link('progression','Retour au suivi','button secondary'))+'</div>';
 const side='<aside class="paper navigator"><b>'+n+' / '+N+' réponses</b><div class="meter"><i style="width:'+100*n/N+'%"></i></div>'+session.groups.map(([,name],i)=>'<button data-group="'+i+'" class="'+(g===i?'sel':'')+'">'+(i+1)+' · '+name+'<span>'+r.answers.slice(4*i,4*i+4).filter(x=>x!=null).length+'/4</span></button>').join('')+'<button data-group="'+G+'" class="'+(g===G?'sel':'')+'">Vérification finale</button><p>1 point par bonne réponse. Une erreur ou « Je ne sais pas » vaut 0. La fermeture ou le rechargement de cet onglet efface la séance.</p>'+infoData+'</aside>';
 const body=g===G?'<h2>Vérifier mes réponses</h2><p>'+(n===N?'Les '+N+' réponses sont renseignées. Vous pouvez encore les modifier avant de valider.':'Il manque '+(N-n)+' réponse(s). Sélectionnez une rubrique pour la compléter.')+'</p>'+session.groups.map(([,name],i)=>'<button data-group="'+i+'" class="verify">'+name+'<b>'+r.answers.slice(i*4,i*4+4).filter(x=>x!=null).length+'/4 &nbsp; Modifier ›</b></button>').join('')+'<p>'+(first&&!session.reference?'Ce premier essai restera la référence de cette séance.':'Le dernier bilan sera actualisé et le précédent restera visible pendant cette séance.')+'</p><button class="button" id="submitQ" '+(n<N?'disabled':'')+'>Valider '+(first&&!session.reference?'mon diagnostic':'mon bilan')+'</button>':
 '<div class="eyebrow">Domaine '+(g+1)+' sur '+G+'</div><h2>'+esc(session.groups[g][1])+'</h2>'+r.questions.slice(4*g,4*g+4).map(([q,opts],j)=>{
 const i=g*4+j;
 return '<fieldset><legend><span>'+(i+1)+'.</span> '+esc(q)+'</legend><div class="choices">'+[...opts,'Je ne sais pas'].map((a,k)=>'<label><input autocomplete="off" spellcheck="false" type="radio" name="q'+i+'" value="'+k+'" '+(r.answers[i]===k?'checked':'')+'>'+esc(a)+'</label>').join('')+'</div></fieldset>'
 }).join('')+'<div class="nextrow">'+(g?'<button data-group="'+(g-1)+'" class="button secondary">Précédent</button>':'<span></span>')+'<button data-group="'+(g+1)+'" class="button">'+(g===G-1?'Vérifier mes réponses':'Domaine suivant')+' →</button></div>';
 const note=first?'<div class="sessionTip"><b>Séance temporaire</b> · Gardez cet onglet ouvert. Présentez le bilan avant de le fermer ou de le recharger.'+(session.reference?'<p>Départ recopié depuis PRONOTE · '+session.reference.scores.map(digit).join(' · ')+' &nbsp; <button id="cancelRef" class="toc">Revenir au premier diagnostic</button></p>':referenceBox())+'</div>':'';
 drawLocal(hero+note+'<div class="diagnose">'+side+'<article class="paper testbody">'+body+'</article></div>');
 
 bindReference();
 document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{r.pos=4*+b.dataset.group;survey();window.scrollTo(0,0)});
 document.querySelectorAll('.choices input').forEach(el=>el.onchange=()=>{
  r.answers[+el.name.slice(1)]=+el.value;
  const done=r.answers.filter(a=>a!=null).length;
  $('.navigator b').textContent=done+' / '+N+' réponses';$('.navigator i').style.width=100*done/N+'%';
  $('.navigator .sel span').textContent=r.answers.slice(4*g,4*g+4).filter(x=>x!=null).length+'/4';
 });
 if($('#submitQ'))$('#submitQ').onclick=()=>{if(submitAttempt())jump('progression')};
 if($('#skipQ'))$('#skipQ').onclick=()=>{session.skipped=true;jump('missions')};
}
function target(q){
 return q.key==='base'?'cours/rc?base='+q.step:'cours/'+q.key+'?etape='+q.step
}
function chapter(q){return lessons[q.key][q.step-1].title}
function dashboard(){
 if(!session.attempts.length){drawLocal('<div class="welcome"><div><div class="eyebrow">Suivi individuel · BTS CIEL</div><h1>Ma progression</h1><p>Vous avez passé le diagnostic de départ. Faites-le pour situer vos acquis sur les '+domains.length+' domaines et obtenir vos priorités de révision.</p></div>'+link('diagnostic','Faire le diagnostic','button')+'</div>');return}
 const list=session.attempts,a=session.reference||list[0],z=list.at(-1),more=a!==z;
 const wrong=z.bits.map((b,i)=>i).filter(i=>!z.bits[i]).sort((i,j)=>z.scores[i>>2]-z.scores[j>>2]||i-j);
 const N=pool.length,d=gain(a,z);
 const cards=[['Diagnostic initial',a.total+' / '+outOf(a),a.manual?'Recopié depuis PRONOTE'+(a.legacy?' (ancien code)':''):dateOf(a)],['Dernier QCM',z.total+' / '+N,'Soit '+fr(z.total*20/N,2)+' / 20 à confirmer'],['Évolution',more?plus(d)+' pt'+(Math.abs(d)>1?'s':''):'À mesurer',more?'Sur '+outOf(a)+' · depuis le départ':'Après le prochain QCM'],['Travaux pratiques',count()+' / '+total,'Étapes déclarées réalisées']];
 const next=wrong.length?session.review[wrong[0]]:null;
 const topic=(q)=>link(target(q),esc(chapter(q))+' ↗','toc');
 const tasks=wrong.map(i=>{let q=session.review[i];return '<details class="fix"><summary>'+esc(q.skill)+' <span>p. '+q.page+'</span></summary><p>'+esc(q.question)+'</p><p>Votre réponse · '+esc(q.given)+'</p><b>Réponse attendue · '+esc(q.right)+'</b><p>'+esc(q.why)+'</p>'+topic(q)+'</details>'});
 const rows=session.groups.map(([key,title],j)=>{
 const v=z.scores[j],u=a.scores[j],m=modules.find(b=>b.id===key),c=state.scores[key];
 const tb=m?completed(m)+'/'+m.tasks.length+' étapes'+(c?' · Quiz '+c.score+'/'+c.total:''):key==='campus'?'Décisions '+(extra.score??'—')+'/5':'Socle commun';
 const k=Object.values(practice[key]||{}).filter(x=>x.ok).length;
 const rec=[...new Set(wrong.filter(i=>i>>2===j).map(i=>session.review[i].step))];
 return '<section class="skill"><div><b>'+esc(title)+'</b><small>'+esc(tb)+'</small></div><div class="cmp"><small>Départ '+(u==null?'non mesuré':u+'/4')+'</small><div class="meter before"><i style="width:'+25*(u??0)+'%"></i></div><small>Actuel '+v+'/4 '+(more&&u!=null?'('+plus(v-u)+')':'')+'</small><div class="meter"><i style="width:'+25*v+'%"></i></div></div><div><b class="'+(v<3?'rust':'great')+'">'+band(v)+'</b>'+(key==='base'?'':'<small>Entraînement '+k+'/'+(knowledge[key].length+1)+' réussis</small>')+'</div><div>'+(rec.length?rec.map(step=>{const q=session.review.find(q=>q.key===key&&q.step===step);return '<div>'+topic(q)+'</div>'}).join(''):link(key==='base'?'cours/rc':'tp/'+key,key==='base'?'Passer au circuit RC →':'Confirmer en TP →','toc'))+'</div>'+remaining(j,true)+'</section>'
 }).join('');
 const trail=list.slice().reverse().map((t,i)=>'<tr><td>'+(list.length-i)+' · '+t.form+'</td><td>'+dateOf(t)+'</td><td>'+t.total+'/'+pool.length+'</td><td>'+fr(t.total*20/pool.length,2)+'</td><td>'+(t===a?'Départ':plus(gain(a,t)))+'</td></tr>').join('');
 const top='<div class="welcome"><div><div class="eyebrow">Suivi individuel · BTS CIEL</div><h1>Ma progression</h1><p>Dernier bilan du '+dateOf(z)+'</p></div><div class="row"><button id="again" class="button secondary">'+(session.draft?'Reprendre le QCM':'Me réévaluer')+'</button><button id="pdf" class="button">'+icon('print')+' Présenter le bilan</button></div></div>';
 drawLocal(top+'<p class="sessionTip">Aucun enregistrement local. Présentez le bilan pour la saisie manuelle dans PRONOTE avant de fermer ou de recharger cet onglet.</p><div class="numbers">'+cards.map(([h,v,sub])=>'<div class="paper"><b>'+h+'</b><strong>'+v+'</strong><small>'+sub+'</small></div>').join('')+'</div>'+
 '<section class="plan"><div><div class="eyebrow">'+(next?'Première priorité · Page '+next.page:'Prochaine mission')+'</div><h2>'+esc(next?next.skill:'Valider les cinq contrôles du campus')+'</h2><p>'+(next?'Relisez « '+esc(chapter(next))+' », puis refaites l’exercice avant de repasser le QCM.':'Tous les items sont réussis. Vérifiez vos acquis en situation.')+'</p></div>'+link(next?target(next):'tp/campus',next?'Ouvrir le chapitre →':'Ouvrir le TP →','button')+'</section>'+
 '<article class="paper domains"><div class="secthead"><h2>Mes compétences</h2>' +link('missions','Voir mes missions →','toc')+'</div><p>Chaque domaine compte quatre questions. Les barres comparent la référence au dernier QCM validé. L’anneau indique la part à acquérir. Chaque réponse manquée représente 25 % du domaine. Les exercices et les TP sont suivis séparément.</p>'+rows+'<p class="fine">0 ou 1 sur 4 · À reprendre &nbsp; / &nbsp; 2 · En cours &nbsp; / &nbsp; 3 · À consolider &nbsp; / &nbsp; 4 · Réussi au QCM. Ces repères demandent une confirmation pratique.</p></article>'+
 (wrong.length?'<article class="paper"><h2>Mes corrections · '+wrong.length+'</h2><p>Les domaines les moins réussis viennent en premier. Ouvrez une ligne pour comprendre l’erreur et retrouver le cours.</p>'+tasks.join('')+'</article>':'')+
 '<article class="paper"><h2>QCM de cette séance</h2><p>Deux séries alternent. Chaque essai comporte '+pool.length+' questions, quatre par domaine. Le score sur 20 est un indicateur pour l’enseignant.</p><div class="scrolltab"><table><thead><tr><th>Essai</th><th>Date</th><th>Score</th><th>Sur 20</th><th>Écart</th></tr></thead><tbody>'+trail+'</tbody></table></div></article>'+
 '<article class="paper">'+infoData+'</article>');
 $('#again').onclick=()=>{if(!session.draft)session.draft=quizDraft(z.form==='A'?1:0);jump('diagnostic')};
 $('#pdf').onclick=showReport;
}
function showReport(){
 const a=session.reference||session.attempts[0],z=session.attempts.at(-1),delta=a!==z;
 const rows=domains.map(([key,title],i)=>{
  const m=modules.find(m=>m.id===key);
  return '<tr><th>'+esc(title)+'</th><td>'+(a.scores[i]==null?'—':a.scores[i]+'/4')+'</td><td>'+z.scores[i]+'/4</td><td>'+(delta&&a.scores[i]!=null?plus(z.scores[i]-a.scores[i]):'—')+'</td><td>'+25*(4-z.scores[i])+' %</td><td>'+(m?completed(m)+'/'+m.tasks.length:'—')+'</td></tr>'
 }).join('');
 const priorities=session.review.map((q,i)=>({...q,j:i>>2,i})).filter(q=>!z.bits[q.i]).sort((x,y)=>z.scores[x.j]-z.scores[y.j]||x.i-y.i);
 const form='<div class="slip"><div class="eyebrow">CP5LabStudio · BTS CIEL IR · Série '+z.form+' · '+dateOf(z)+'</div><h2>Bilan à présenter à l’enseignant</h2><p>Référence '+(a.manual?'recopiée depuis PRONOTE':'de cette séance')+' · '+a.total+'/'+outOf(a)+' &nbsp; | &nbsp; Dernier QCM · '+z.total+'/'+pool.length+' &nbsp; | &nbsp; Écart · '+(delta?plus(gain(a,z)):'—')+'</p>'+
 '<div class="scoreline">Score indicatif &nbsp; '+fr(z.total*20/pool.length,2)+' / 20</div><div class="scrolltab"><table><thead><tr><th>Domaine</th><th>Départ</th><th>Actuel</th><th>Écart</th><th>Reste</th><th>TP</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
 '<p><b>'+domains.length+' scores pour PRONOTE</b><br>Départ · '+a.scores.map(digit).join(' ')+' &nbsp; / &nbsp; Actuel · '+z.scores.join(' ')+'</p><p>Une bonne réponse vaut un point. Une question manquée représente 25 % de son domaine. Les étapes de TP sont déclarées par l’étudiant et exclues du score.</p><h3>Priorités de révision</h3>'+
 (priorities.length?'<ol>'+priorities.slice(0,5).map(q=>'<li>'+esc(domains[q.j][1])+' · '+esc(q.skill)+' · p. '+q.page+'</li>').join('')+'</ol>':'<p>Confirmer les acquis dans le TP de synthèse.</p>')+
 '<h3>Validation de l’enseignant</h3><p>Note retenue &nbsp; ______ / 20 &nbsp; &nbsp; Date &nbsp; ____________ &nbsp; &nbsp; Visa &nbsp; ______________</p><p>Autoévaluation à vérifier. Saisie manuelle dans PRONOTE.</p></div>';
 $('#dialogContent').innerHTML=form+'<div class="noprint"><p>Présentez cet écran au professeur. Imprimer ou enregistrer un PDF crée une copie hors PRONOTE. Pour une conservation exclusivement dans PRONOTE, ne créez pas de copie.</p><button id="printNow" class="button secondary">Imprimer le bilan</button></div>';
 const dlg=$('#dialog');dlg.classList.add('resultDialog');dlg.showModal();
 dlg.addEventListener('close',()=>{dlg.classList.remove('resultDialog');$('#dialogContent').replaceChildren()},{once:true});
 $('#printNow').onclick=()=>{
  const area=$('#hardcopy');document.body.classList.add('printingResult');
  dlg.close();
  area.innerHTML=form;window.print();
  document.body.classList.remove('printingResult');area.replaceChildren()
 }
}
function remaining(index,compact=false){
 if(!session.attempts.length)return '';
 const sc=session.attempts.at(-1).scores[index],pct=(4-sc)*25;
 const color=['#006f65','#1371a2','#995300','#ac410b','#9e3430'][pct/25];
 const desc=pct+' % à acquérir · '+sc+' bonnes réponses sur 4 au dernier QCM';
 return '<span class="remainder'+(compact?' compact':'')+'" role="img" aria-label="'+desc+'" title="'+desc+'" style="--ring:'+color+'"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" stroke="#e0e9ef"/><circle cx="32" cy="32" r="27" stroke="currentColor" pathLength="100" stroke-dasharray="'+pct+' 100" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" fill="#102741" font-size="'+(pct===100?14:16)+'" font-weight="700">'+pct+'%</text></svg><span>à acquérir</span></span>'
}

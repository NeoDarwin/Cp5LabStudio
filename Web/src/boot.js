'use strict';
function lessonPosition(){
 const query=new URLSearchParams(location.hash.split('?')[1]||'');
 const n=Number(query.get('etape')),base=Number(query.get('base'));
 if(base===1||base===2){
  $('#mathbase').open=true;document.querySelectorAll('#mathbase h2')[base-1]?.scrollIntoView();
 }else if(Number.isInteger(n)&&n>0)$('#part'+(n-1))?.scrollIntoView();
 document.querySelectorAll('[data-jump]').forEach(el=>el.addEventListener('click',()=>markStep(el.dataset.jump)));
 $('#jumpselect').addEventListener('change',e=>markStep(e.target.value),true);
 function markStep(id){
  if(!id.startsWith('part'))return;
  resume='cours/'+lab.id+'?etape='+(Number(id.slice(4))+1);
  history.replaceState(null,'','#'+resume);store()
 }
}
function rememberAnswer(id,obj){
 practice[lab.id]??={};practice[lab.id][id]=obj;store()
}
function restorePractice(){
 const record=practice[lab.id]||{};
 document.querySelectorAll('[data-chk]').forEach(el=>{
  const id=el.dataset.chk,item=record[id];
  if(item){
   const b=el.querySelectorAll('button')[item.choice];
   if(b)b.setAttribute('aria-pressed','true');
   el.querySelector('p').textContent=(item.ok?'Exact. ':'À revoir. ')+knowledge[lab.id][+id][5];
  }
 });
 if(record.calc){
  $('#tryval').value=record.calc.raw;
  $('#verdict').textContent=record.calc.feedback;
  $('#verdict').className=record.calc.ok?'right':'retry';
 }
}

function resetView(){
 leave();leave=()=>{};clearSession();$('#dialogContent').replaceChildren();$('#hardcopy').replaceChildren();
 $('#stage').replaceChildren();$('#mast').replaceChildren();
}
function boot(){
 // Dans la plateforme E4 (laboratoire servi sous /labo/), le positionnement est fait dans l'espace E4 :
 // un lien direct (cours, sujet blanc) s'ouvre sans repasser par le diagnostic du laboratoire.
 const direct=String(location.pathname||'').startsWith('/labo/')&&location.hash.length>1&&location.hash!=='#diagnostic';
 clearSession();if(direct)session.skipped=true;else history.replaceState(null,'','#diagnostic');
 window.addEventListener('hashchange',()=>{window.scrollTo(0,0);render()});
 window.addEventListener('pagehide',resetView);
 window.addEventListener('pageshow',e=>{if(e.persisted){history.replaceState(null,'','#diagnostic');render()}});
 render()
}
boot()

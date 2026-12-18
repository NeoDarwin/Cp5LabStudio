"use strict";
const paths={
 pulse:'M1 12h5l4-9 4 18 4-9h5',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',flask:'M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 journal:'M5 3h15v18H5z M3 7h4M3 12h4M3 17h4M10 8h6M10 12h6',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 cap:'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M22 10v7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.2',
 cube:'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10',
 check:'M4 13l5 5L20 6',bars:'M4 20v-6m6 6V9m6 11V4m5 16H2',
 reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6',eye:'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z'
};
function icon(k,n=19){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const nav=[['missions','grid','Missions'],['cours','book','Cours'],['tp','flask','TP'],['carnet','journal','Carnet'],['sujets','print','Sujets E4'],['progression','bars','Progression']];
const tabs=[['scene','cube','Scène 3D'],['cours','book','Cours'],['tp','flask','TP']];
let page,lab,mod,leave=()=>{};
const link=(href,label,c='')=>'<a class="'+c+'" href="#'+href+'">'+label+'</a>';
const count=()=>modules.reduce((n,m)=>n+completed(m),0),total=modules.reduce((n,m)=>n+m.tasks.length,0);
function header(){
 const select=page==='scene'?'missions':page;
 $("#mast").innerHTML='<div class="wrap head">'+link('missions','<span class="mark">'+icon('pulse',29)+'</span>CP5Lab<span>Studio</span>','logo')+'<nav>'+(String(location.pathname||'').startsWith('/labo/')?'<a href="/" class="e4">'+icon('book')+'Espace E4</a>':'')+nav.map(([key,i,title])=>link(key,icon(i)+title,key===select?'on':'')).join('')+'</nav><div class="account">'+icon('cap',20)+' <span id="sync"></span><button aria-label="Aide et sources" id="about">'+icon('help',22)+'</button></div></div>';$('#about').onclick=about
}
function home(){
 const info={missions:['Missions professionnelles','L’anneau indique la part à acquérir d’après votre dernier QCM. Cliquez sur une scène pour intervenir.'],cours:['Cours de physique appliquée','Retrouvez les notions, les formules et un exemple résolu pour chaque mission.'],tp:['Travaux pratiques','Réglez les instruments, relevez les mesures et justifiez vos choix dans le carnet.']}[page];
 const done=count(),pct=100*done/total;
 return '<div class="welcome"><div><h1>'+info[0]+'</h1><p>'+info[1]+'</p></div>'+link('progression','<span>Ma progression <strong>'+done+' / '+total+' étapes</strong></span><div class="progress-track"><i style="width:'+pct+'%"></i></div>','progress')+'</div><div class="tiles">'+catalog.map((m,i)=>{
 const b=modules.find(x=>x.id===m.id),k=domains.findIndex(g=>g[0]===m.id),dest=(page==='missions'?'scene':page)+'/'+m.id;
 return '<article class="tile">'+link(dest,'<div class="shot"><img alt="" src="models/'+m.id+'.png"><span class="duration">'+icon('time',15)+(b?b.duration:'60 min')+'</span>'+(k>0?remaining(k):'<span class="remainder new" title="Domaine pas encore inclus dans le QCM de positionnement">Nouveau</span>')+'</div><div class="meta"><h2>'+(page==='missions'?m.name:m.topic)+'</h2><p>'+(page==='missions'?m.topic:m.name)+'</p></div>','tileMain')+'<div class="actions">'+tabs.map(([k,a,t])=>link(k+'/'+m.id,icon(a,17)+t,(k==='scene'?'teal ':'')+(page===k?'current':''))).join('')+'</div></article>'
 }).join('')+'</div>'
}
function subnav(){return '<div class="subnav">'+link('missions',icon('grid',17)+' Toutes les missions','all')+'<div class="switch">'+tabs.map(([k,a,t])=>link(k+'/'+lab.id,icon(a,17)+t,k===page?'chosen':'')).join('')+'</div>'+(page==='tp'&&mod?'<select autocomplete="off" spellcheck="false" id="mode" aria-label="Mode pédagogique"><option value="guided">Mode guidé</option><option value="free">Mode libre</option><option value="assessment">Mode évaluation</option></select>':'<span></span>')+'</div>'}
function scene(){
 return '<h1>'+lab.name+'</h1><div class="inspect"><div><div id="viewer" style="background-image:url(models/'+lab.id+'.png)"><canvas aria-label="Maquette orientable au glisser ou au clavier" tabindex="0"></canvas><div id="pins"></div><div class="tools"><button id="minus" aria-label="Réduire">−</button><button id="plus" aria-label="Agrandir">+</button><button id="center" aria-label="Recentrer">'+icon('reset')+'</button><button id="xr">'+icon('eye')+' Rayons X</button></div></div><p id="gesture">Glissez pour tourner la scène. Sélectionnez un repère pour inspecter un équipement.</p></div><aside class="paper"><div class="eyebrow">'+lab.role+'</div><h2>'+lab.topic+'</h2><p>'+lab.job+'</p><div class="spotlist">'+lab.spots.map(([a,t],i)=>'<button data-spot="'+i+'"><b>'+(i+1)+'</b>'+a+'</button><p hidden id="spot'+i+'">'+t+'</p>').join('')+'</div><div class="row">'+link('cours/'+lab.id,icon('book')+' Cours','button secondary')+link('tp/'+lab.id,icon('flask')+' Ouvrir le TP','button')+'</div><p class="hint"><a href="models/'+lab.id+'.glb">Maquette 3D au format glTF (.glb)</a>'+(window.cp5Unity?' · <a href="unity/index.html#'+lab.id+'" target="_blank" rel="noopener">Ouvrir le jumeau numérique Unity</a>':'')+'</p></aside></div>'
}
function course(){return reader(lab)}
const audit=[
 ['Pour R = 10 kΩ et C = 100 nF, le délai à 95 % est-il inférieur à 5 ms ?',true,'Le délai vaut environ 3 ms.'],
 ['Avec a = 0,112 et b = 0,888 à 10 kHz, le gain à 2 kHz respecte-t-il la limite de 0,1 ?',false,'Le gain vaut 0,10059, légèrement supérieur à la limite.'],
 ['À 60 m, avec le bilan de référence à 2,4 GHz, la marge atteint-elle 6 dB ?',false,'La marge est voisine de 2,39 dB. Rapprochez la borne.'],
 ['Un écho négatif à 104 ns avec un PVF de 0,64 est-il compatible avec un court-circuit situé à 10 m du point de mesure ?',true,'Le signe est négatif et la distance calculée vaut 9,984 m.'],
 ['Sur le bus à 9 600 bit/s, la donnée 0xBC satisfait-elle le critère b5 = 1 demandé ?',true,'En notation usuelle 10111100, b5 vaut 1.']
];
function synthesis(){
 return '<div class="paper review"><h1>Recette du campus</h1><p>'+lab.job+' Rétablissez la référence BTS sur chaque banc avant de reproduire les essais.</p>'+audit.map(([q],i)=>'<section>'+link('tp/'+modules[i].id+'?audit',icon('flask')+modules[i].name,'jump')+'<p>'+q+'</p><select autocomplete="off" spellcheck="false" aria-label="Avis '+modules[i].name+'" data-audit="'+i+'"><option value="">Votre réponse</option><option value="oui">Oui</option><option value="non">Non</option></select><span id="feedback'+i+'"></span></section>').join('')+'<button id="audit" class="button">Vérifier mes décisions</button><p id="summary" aria-live="polite"></p><h2>Avis de mise en service</h2><textarea autocomplete="off" spellcheck="false" maxlength="12000" id="conclusion" class="notes" placeholder="Indiquer les réserves, corrections et essais à renouveler…">'+esc(extra.note||'')+'</textarea>'+link('carnet','Consulter le carnet','button secondary')+'</div>'
}
function notebook(){
 return '<div class="welcome"><div><h1>Mon carnet</h1><p>'+count()+' étapes réalisées sur '+total+' · Notes temporaires, effacées en fin de séance</p></div><div class="row">'+link('progression','Bilan de séance','button')+'</div></div><div class="notebook">'+catalog.map((c,i)=>{
 let b=modules[i],s=state.scores[c.id];return '<article class="paper"><h2>'+c.name+'</h2><p>'+(b?completed(b)+' / '+b.tasks.length+' étapes · '+(s?'Questionnaire '+s.score+' / '+s.total:'Questionnaire à valider'):'Recette · '+(extra.score??'—')+' / 5')+'</p><strong>'+c.topic+'</strong><p>'+c.deliver+'</p><p class="written">'+esc(b?state.notes[c.id]||'Aucune observation.':extra.note||'Avis à rédiger.')+'</p>'+link('tp/'+c.id,icon('flask')+' Reprendre le TP','jump')+'</article>'
 }).join('')+'</div>'
}
function render(){
 leave();leave=()=>{};
 if((!session.attempts.length&&!session.skipped)||location.hash==='#diagnostic'){survey();return}
 if(location.hash==='#progression'){page='progression';header();dashboard();return}
 if(location.hash.startsWith('#sujets')){page='sujets';header();drawExam();return}

 const [raw,id]=location.hash.slice(1).split('?')[0].split('/');page=['scene','cours','tp','carnet'].includes(raw)?raw:'missions';lab=catalog.find(c=>c.id===id);if(!lab&&page==='scene')page='missions';mod=modules.find(m=>m.id===id);state.active=page==='tp'&&mod?id:'home';header();
 const body=page==='carnet'?notebook():!lab?home():subnav()+(page==='scene'?scene():page==='cours'?course():!mod?synthesis():'<div class="brief">'+(location.hash.endsWith('?audit')?link('tp/campus','Retour à la recette','button secondary'):'')+'<b>'+lab.name+' · </b>'+lab.job+'<details><summary>Compte rendu attendu</summary>'+lab.deliver+'</details></div><div id="screen">'+bench(mod)+'</div>');
 $('#stage').innerHTML='<div class="wrap">'+body+'<footer>CP5LabStudio · BTS CIEL IR &nbsp; / &nbsp; Sciences physiques et réseaux · Simulation pédagogique</footer></div>';
 sessionBanner();if(page==='cours'&&lab){wireCourse();restorePractice();lessonPosition()}
 if($('#mode')){$('#mode').value=state.mode;$('#mode').onchange=e=>{state.mode=e.target.value;store();render()};bindBench();update()}
 if($('#viewer'))leave=viewer(lab);

 if($('#audit')){
 document.querySelectorAll('[data-audit]').forEach((el,i)=>{el.value=extra[i]||'';el.onchange=()=>{extra[i]=el.value;delete extra.score;$('#summary').textContent='';$('#feedback'+i).textContent='';store()}});
 $('#conclusion').oninput=e=>{extra.note=e.target.value;store()};
 $('#audit').onclick=()=>{let n=0;audit.forEach(([,a,t],i)=>{const ok=extra[i]===(a?'oui':'non');n+=+ok;$('#feedback'+i).textContent=extra[i]?(ok?' Correct. ':' À revoir. ')+t:' Réponse attendue.'});$('#summary').textContent=n+' / 5 décisions correctes';extra.score=n;store()}
 }
}
$('#closeDialog').onclick=()=>$('#dialog').close();

window.addEventListener('resize',()=>{if($('#metrics'))update()});

// Espace E4 dans un vrai navigateur (Chromium via Playwright) contre e4/serveur.py : rendu des vues, CSP,
// interactions (corpus, matrice → questions, corrigé masqué), accessibilité clavier, absence d'erreur JavaScript.
// Lancement : npm run test:e4
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const assert=require('node:assert/strict');
const PORT=8770+Math.floor(Math.random()*9),BASE=`http://localhost:${PORT}/`;
let checks=0;const ok=(c,m)=>{assert.ok(c,m);checks++};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const data=fs.mkdtempSync(path.join(os.tmpdir(),'e4-'));
 const dir=path.join(data,'annales','SNIR','2024','SN-IR-2024-MET');fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'17194-bts-sn-2024-e4-metropole-sujet-sciences-physiques-snir.pdf'),'%PDF-1.4\n');
 const srv=spawn('python3',['-B','e4/serveur.py'],{cwd:path.join(__dirname,'..'),env:{...process.env,E4_PORT:String(PORT),E4_DATA:data},stdio:'ignore'});
 let browser;
 try{
  for(let i=0;i<60;i++){try{const r=await fetch(BASE+'health');if(r.ok)break}catch{}await wait(250)}
  const D=await (await fetch(BASE+'api/donnees.json')).json();
  browser=await chromium.launch();
  const errors=[];
  const page=await browser.newPage({viewport:{width:1360,height:900}});
  page.on('pageerror',e=>errors.push('pageerror '+e.message));
  page.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push('console '+m.text())});
  await page.goto(BASE);await page.waitForSelector('.tuiles');

  // Tableau de bord : option IR par défaut, dénominateurs affichés, bascule tableau.
  const c=D.corpus[2];
  ok((await page.locator('.seg [aria-pressed="true"]').innerText()).includes('informatique'),'Corpus IR par défaut');
  ok(await page.locator('.panel').first().locator('.barres .ligne').count()===c.notions.filter(r=>r.questions_notion_principale>0).length,'Une barre par notion présente');
  ok((await page.locator('.tuile .val').nth(1).innerText())===String(c.questions),'Nombre de questions');
  ok((await page.locator('.barres .chiffre').first().innerText())===`${c.notions[0].sujets_notion_principale}/${c.sujets_depouilles} sujets`,'Dénominateur sur chaque barre');
  await page.locator('button',{hasText:'Voir le tableau'}).click();
  ok(await page.locator('.panel table tbody tr').count()===c.notions.filter(r=>r.questions_notion_principale>0).length,'Vue tableau');
  await page.locator('.seg button',{hasText:'BTS CIEL'}).click();
  ok((await page.locator('.tuile .val').first().innerText())==='4','Changement de corpus');
  await page.locator('.barres .ligne').first().hover();
  ok(await page.locator('#infobulle').isVisible(),'Infobulle au survol');

  // Matrice : une case colorée par couple non nul ; un clic ouvre les questions filtrées.
  await page.goto(BASE+'#matrice');await page.waitForSelector('table.carte');
  const nonNuls=D.matrice.valeurs.flat().filter(v=>v>0).length;
  ok(await page.locator('table.carte td[tabindex="0"]').count()===nonNuls,'Cases de la matrice');
  ok(await page.locator('table.carte tbody tr:not(.groupe)').count()===26,'26 sujets');
  const i=D.matrice.sujets.indexOf('SN-IR-2024-MET'),j=D.matrice.valeurs[i].findIndex(v=>v>0),n=D.matrice.notions[j];
  await page.locator('table.carte tr',{has:page.locator('a',{hasText:/^SN-IR-2024-MET$/})}).locator('td').nth(j).click();
  await page.waitForFunction(()=>location.hash.startsWith('#questions/'));
  ok(await page.evaluate(()=>location.hash)===`#questions/SN-IR-2024-MET/${n}`,'Lien matrice → questions');
  await page.waitForFunction(k=>document.querySelectorAll('.liste-q li').length===k,D.matrice.valeurs[i][j],{timeout:5000}).catch(()=>{});
  ok(await page.locator('.liste-q li').count()===D.matrice.valeurs[i][j],'Questions filtrées par sujet et notion : '+await page.locator('.liste-q li').count()+' ≠ '+D.matrice.valeurs[i][j]);

  // Fiche question : corrigé masqué jusqu'au clic, marqué « à vérifier ».
  await page.goto(BASE+'#questions/SN-IR-2024-MET/*');await page.waitForSelector('.detail .panel');
  ok(await page.locator('.corrige').count()===0,'Corrigé masqué par défaut');
  await page.locator('button',{hasText:'Afficher le corrigé'}).click();
  ok((await page.locator('.corrige').innerText()).includes('à vérifier'),'Réponse marquée à vérifier');
  await page.goto(BASE+'#questions/CIEL-IR-2025-MET/*');await page.waitForSelector('.detail .panel');
  await page.locator('button',{hasText:'Afficher le corrigé'}).click();
  ok((await page.locator('.corrige').innerText()).includes('Pas de corrigé officiel'),'Sujet sans corrigé : aucune réponse inventée');
  // Filtres et clavier.
  await page.selectOption('select[aria-label="Double lecture"]','désaccord');
  const nd=D.questions.filter(q=>q.sujet==='CIEL-IR-2025-MET'&&q.accord_lectures==='désaccord').length;
  ok(await page.locator('.liste-q li button').count()===nd,'Filtre double lecture');
  await page.locator('.liste-q li button').first().focus();await page.keyboard.press('Enter');
  ok(await page.locator('.liste-q li button[aria-current="true"]').count()===1,'Sélection au clavier');

  // Annales et lecteur : document importé dans un cadre, document absent signalé.
  await page.goto(BASE+'#annales');await page.waitForSelector('.sujets');
  ok(await page.locator('.sujets > section').count()===26,'26 sujets listés');
  ok(await page.locator('.sujets a[href^="#lecteur/"]').count()===1,'Seul le PDF importé est ouvrable');
  await page.goto(BASE+'#lecteur/SN-IR-2024-MET/17194-bts-sn-2024-e4-metropole-sujet-sciences-physiques-snir.pdf/3');
  ok((await page.locator('iframe').getAttribute('src')).endsWith('.pdf#page=3'),'Lecteur à la bonne page');
  await page.goto(BASE+'#lecteur/SN-IR-2024-MET/17194-24sn4snir1-correction.pdf/1');
  ok((await page.locator('main').innerText()).includes('pas encore importé'),'Corrigé absent signalé');

  // Notions : graphe des prérequis, fiche, exercice avec validation et aide en 7 étapes.
  await page.goto(BASE+'#notions');await page.waitForSelector('svg.graphe');
  ok(await page.locator('svg.graphe .noeud').count()===26,'26 notions dans le graphe');
  ok(await page.locator('svg.graphe .arete').count()===D.notions.reduce((a,x)=>a+x.prerequis.length,0),'Une arête par prérequis');
  await page.locator('svg.graphe .noeud[data-id="N13"]').click();await page.waitForSelector('.exos');
  ok(await page.locator('.exos li').count()===D.exercices.modeles.filter(m=>m.notion==='N13').length,'Exercices de la notion');
  await page.locator('.exos a').first().click();await page.waitForSelector('#reponse');
  const m=D.exercices.modeles.find(x=>x.notion==='N13'&&x.niveau===1);
  const X=await page.evaluate(([m])=>window.Moteur.instancier(m,1),[m]);
  await page.fill('#reponse',X.solution);await page.locator('button',{hasText:'Valider'}).click();
  ok((await page.locator('[role="status"]').innerText()).includes('Juste'),'Bonne réponse reconnue');
  await page.fill('#reponse','1');await page.keyboard.press('Enter');
  ok((await page.locator('[role="status"]').innerText()).includes('À revoir'),'Mauvaise réponse signalée');
  for(let k=0;k<7;k++)await page.locator('button',{hasText:/^Aide/}).click();
  ok(await page.locator('.aides li').count()===7&&await page.locator('button',{hasText:/^Aide/}).isDisabled(),'Aide en 7 étapes');
  ok((await page.locator('.aides li').last().innerText()).includes(X.solution.split(' ')[0]),'Dernière étape : solution');

  // Thème sombre et largeur mobile : aucune erreur, pas de débordement horizontal du tableau de bord.
  await page.emulateMedia({colorScheme:'dark'});await page.setViewportSize({width:390,height:800});
  await page.goto(BASE+'#tableau');await page.waitForSelector('.tuiles');
  ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Pas de débordement sur mobile');
  ok(errors.length===0,'Aucune erreur ni violation CSP : '+errors.join(' | '));
  console.log(`PASS • espace E4 en navigateur réel (${checks} contrôles)`);
 }finally{if(browser)await browser.close();srv.kill();fs.rmSync(data,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});

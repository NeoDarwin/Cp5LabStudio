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
  // Accueil : parcours de révision en étapes, une seule adresse (laboratoire et sujets blancs sous /labo/).
  await page.goto(BASE);await page.waitForSelector('.etapes');
  ok(await page.locator('.etapes .etape').count()===7,'Accueil : 7 étapes');
  ok(await page.locator('nav a[href="/labo/"]').count()===1&&await page.locator('nav a[href="/labo/#sujets"]').count()===1,'Laboratoire et sujets blancs dans la navigation');
  ok(!(await page.isChecked('#garder')),'Progression non gardée par défaut');
  await page.goto(BASE+'#tableau');await page.waitForSelector('.tuiles');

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
  // Brique de cours N13 : formules KaTeX (hors ligne, sans violation de CSP), exemple pas à pas, QCM corrigé.
  const BQ=(await (await fetch(BASE+'api/briques.json')).json()).briques.find(b=>b.notion==='N13');
  await page.waitForSelector('.brique .fiche .katex');
  ok(await page.locator('.brique .maths.bloc .katex-display').count()>=BQ.essentiel.filter(e=>e.formule).length&&await page.locator('.brique .formule').count()===0,'Formules de la brique rendues par KaTeX');
  ok(await page.evaluate(()=>document.fonts.check('16px KaTeX_Main')),'Polices KaTeX servies localement');
  ok(!/\$|\\frac/.test(await page.locator('.brique').innerText()),'Aucun code LaTeX brut affiché');
  for(let k=0;k<BQ.exemple.etapes.length;k++)await page.locator('.brique .actions button',{hasText:/étape/i}).click();
  ok(await page.locator('.etapes-ex li').count()===BQ.exemple.etapes.length&&await page.locator('.resultat').isVisible(),'Exemple résolu dévoilé étape par étape');
  for(const [i,q] of BQ.qcm.entries())await page.check(`input[name="qcm-N13-${i}"][value="${i===0?(q.bonne+1)%q.options.length:q.bonne}"]`);
  await page.locator('button',{hasText:'Corriger le QCM'}).click();
  ok((await page.locator('.score').innerText()).startsWith(`${BQ.qcm.length-1} / ${BQ.qcm.length}`)&&await page.locator('.qcm .badge.bad').count()===1,'QCM corrigé avec explications');
  ok(await page.locator('.remediation a[href^="#notion/"]').count()>0,'Remédiation avec renvois');
  const COURS=await (await fetch(BASE+'api/cours.json')).json();
  await page.waitForSelector('details.chapitre');
  ok(await page.locator('details.chapitre:not(.demo)').count()===COURS.chapitres.filter(c=>c.notions.includes('N13')).length,'Fiche notion : chapitres du cours du laboratoire');
  await page.locator('details.chapitre:not(.demo) summary').first().click();
  ok(await page.locator('details.chapitre a[href^="/labo/#cours/"]').first().isVisible()&&!/\\frac|\{,\}/.test(await page.locator('details.chapitre:not(.demo)').first().innerText())&&await page.locator('details.chapitre:not(.demo)').first().locator('.katex').count()>0,'Cours lisible (formules KaTeX), lien vers la mission');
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

  // Positionnement rapide, parcours avec anneaux, bilan imprimable, export puis reprise du fichier.
  await page.goto(BASE+'#positionnement');await page.locator('button',{hasText:'Positionnement rapide'}).click();
  for(let k=0;k<13;k++){
   await page.waitForSelector('#reponse');
   if(k%2===0)await page.locator('button',{hasText:'Je ne sais pas'}).click();
   else{await page.fill('#reponse','1');await page.locator('button',{hasText:'Valider et continuer'}).click();}
  }
  await page.waitForFunction(()=>location.hash==='#positionnement/resultats');await page.waitForSelector('table');
  ok(await page.locator('main tbody tr').count()===13,'13 notions au positionnement rapide');
  await page.goto(BASE+'#parcours');await page.waitForSelector('.anneaux');
  ok(await page.locator('.anneaux .carte-notion').count()===26,'Un anneau par notion');
  ok(!/\bnull\b|undefined|NaN/.test(await page.locator('main').innerText()),'Parcours sans valeur vide');
  ok(await page.locator('ol.parcours li').count()>=13,'Parcours : notions à travailler, prérequis inclus');
  const ordre=await page.locator('ol.parcours li > div > a').allInnerTexts();
  const pos=Object.fromEntries(ordre.map((t,i)=>[t.slice(0,3),i]));
  for(const nn of D.notions) for(const p of nn.prerequis) if(p in pos && nn.id in pos) ok(pos[p]<pos[nn.id],`${p} avant ${nn.id}`);
  // Sujet blanc ciblé : code IR reproductible, parties couvrant au moins une notion prioritaire, ouvert dans le laboratoire.
  await page.locator('button',{hasText:'Générer mon sujet blanc ciblé'}).click();
  await page.waitForSelector('a[href^="/labo/#sujets/IR-"]',{timeout:20000});
  const lienSujet=await page.locator('a[href^="/labo/#sujets/IR-"]').getAttribute('href');
  ok(/Notions prioritaires travaillées : N\d\d/.test(await page.locator('main').innerText()),'Sujet ciblé sur les notions prioritaires');
  await page.locator('button',{hasText:'Générer mon sujet blanc ciblé'}).click();await page.waitForSelector('a[href^="/labo/#sujets/IR-"]');
  ok(await page.locator('a[href^="/labo/#sujets/IR-"]').getAttribute('href')===lienSujet,'Sujet ciblé reproductible');
  await page.goto(BASE+'#bilan');await page.waitForSelector('#nom');await page.fill('#nom','Élève test');
  ok((await page.locator('h1').innerText()).includes('Élève test'),'Nom sur le bilan');
  await page.emulateMedia({media:'print'});ok(await page.locator('.ecran').evaluateAll(l=>l.length===2&&l.every(e=>getComputedStyle(e).display==='none')),'Commandes masquées à l’impression');await page.emulateMedia({media:'screen'});
  const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('button',{hasText:'Exporter le fichier'}).click()]);
  const fichier=await dl.path();const contenu=JSON.parse(fs.readFileSync(fichier,'utf8'));
  ok(contenu.format==='cp5-e4-bilan'&&contenu.positionnement.items.length===13&&/^[0-9a-f]{64}$/.test(contenu.empreinte),'Fichier de reprise exporté avec empreinte');
  await page.reload();await page.goto(BASE+'#bilan');await page.waitForSelector('#nom');
  ok((await page.locator('main').innerText()).includes('Positionnement non passé'),'Rechargement : séance effacée (aucun stockage)');
  await page.setInputFiles('input[type=file]',fichier);await page.waitForFunction(()=>/Bilan repris/.test(document.querySelector('[role=status]').textContent));
  ok((await page.locator('[role=status]').innerText()).includes('Fichier intact'),'Reprise du bilan, empreinte vérifiée');
  ok(await page.inputValue('#nom')==='Élève test','Nom repris');
  const altere=path.join(data,'altere.json');contenu.positionnement.items[0].etat='juste';fs.writeFileSync(altere,JSON.stringify(contenu));
  await page.setInputFiles('input[type=file]',altere);await page.waitForFunction(()=>/Bilan repris/.test(document.querySelector('[role=status]').textContent));
  ok((await page.locator('[role=status]').innerText()).includes('a pu être modifié'),'Fichier modifié signalé');
  fs.writeFileSync(altere,'{"format":"autre"}');await page.setInputFiles('input[type=file]',altere);
  await page.waitForFunction(()=>/Import impossible/.test(document.querySelector('[role=status]').textContent));ok(true,'Fichier étranger refusé');
  ok(await page.evaluate(()=>localStorage.length+sessionStorage.length)===0&&(await page.context().cookies()).length===0,'Aucun stockage navigateur');
  // Option « Garder ma progression » : stockage local seulement après accord, sans le nom, effaçable.
  await page.evaluate(()=>{location.hash='#accueil'});await page.waitForSelector('#garder');await page.check('#garder');
  const garde=await page.evaluate(()=>localStorage.getItem('cp5-e4-progression'));
  ok(garde&&JSON.parse(garde).positionnement.items.length===13&&!garde.includes('Élève test'),'Progression gardée sans le nom');
  await page.evaluate(()=>{location.hash='#parcours'});await page.waitForSelector('ol.parcours');const avant=await page.locator('ol.parcours li').allInnerTexts();
  await page.reload();await page.waitForSelector('ol.parcours');
  ok(avant.length>0&&JSON.stringify(await page.locator('ol.parcours li').allInnerTexts())===JSON.stringify(avant),'Progression retrouvée après rechargement');
  await page.goto(BASE+'#accueil');await page.waitForSelector('#garder');ok(await page.isChecked('#garder'),'Option cochée retrouvée');
  await page.locator('button',{hasText:'Effacer ma progression'}).click();
  ok(await page.evaluate(()=>localStorage.length)===0&&!(await page.isChecked('#garder')),'Progression effacée');
  await page.goto(BASE.replace(/\/$/,'')+lienSujet);await page.waitForFunction(c=>document.body.innerText.includes(c),lienSujet.split('/').pop(),{timeout:15000});
  ok(await page.locator('#mast a.e4[href="/"]').count()===1,'Laboratoire servi sur la même adresse, retour vers l’espace E4');

  // Assistant IA : facultatif ; sans profil « local », il se déclare indisponible sans gêner le reste.
  await page.goto(BASE+'#assistant');await page.waitForFunction(()=>/Assistant indisponible/.test(document.querySelector('.assistant').textContent));
  ok((await page.locator('.assistant').innerText()).includes('non installé'),'Assistant absent signalé');
  await page.goto(BASE+'#notions');await page.waitForSelector('svg.graphe');await page.goto(BASE+'#exercice/'+(await page.evaluate(()=>fetch('/api/donnees.json').then(r=>r.json()).then(d=>d.exercices.modeles[0].id)))+'/7');
  await page.waitForFunction(()=>/Assistant indisponible/.test((document.querySelector('.assistant')||{}).textContent||''));ok(true,'Assistant sous l’exercice');

  await page.goto(BASE+'#consommation');await page.waitForFunction(()=>/Passerelle IA absente/.test(document.querySelector('main').textContent));ok(true,'Consommation sans passerelle');

  // Assistant actif (faux Ollama et faux Mistral) : IA locale par défaut, IA en ligne cochée question par question.
  {
   const P2=PORT+20,PG=PORT+21,PO=PORT+22,PM=PORT+23,B2=`http://localhost:${P2}/`,root=path.join(__dirname,'..');
   fs.writeFileSync(path.join(data,'cle.txt'),'cleE2E0123456789abcdefXYZ');
   const fx=spawn('python3',['-B','tests/e4_faux_ia.py',String(PO),String(PM)],{cwd:root,stdio:'ignore'});
   const gw=spawn('python3',['-B','llm/passerelle.py'],{cwd:root,stdio:'ignore',env:{...process.env,LLM_PORT:String(PG),OLLAMA_URL:`http://127.0.0.1:${PO}`,LLM_MODELE:'modele-local:8b',LLM_CLOUD_AUTORISE:'oui',MISTRAL_URL:`http://127.0.0.1:${PM}`,MISTRAL_CLE_FICHIER:path.join(data,'cle.txt'),LLM_COMPTEURS:path.join(data,'compteurs.json'),LLM_TARIF_ENTREE:'0,1',LLM_TARIF_SORTIE:'0,3'}});
   const s2=spawn('python3',['-B','e4/serveur.py'],{cwd:root,stdio:'ignore',env:{...process.env,E4_PORT:String(P2),E4_DATA:data,E4_LLM_URL:`http://127.0.0.1:${PG}`}});
   try{
    for(let i=0;i<60;i++){try{const r=await fetch(B2+'api/assistant/etat');if(r.ok&&(await r.json()).en_ligne?.actif)break}catch{}await wait(250)}
    await page.goto(B2+'#assistant');await page.waitForSelector('#ia-en-ligne');
    ok(!(await page.isChecked('#ia-en-ligne')),'IA en ligne décochée par défaut');
    await page.fill('#ia-question','fréquence de coupure ?');await page.click('.assistant button.primaire');await page.waitForSelector('.ia-reponse');
    ok((await page.locator('.ia-reponse').innerText()).startsWith('Réponse locale'),'Sans case cochée : IA locale');
    await page.check('#ia-en-ligne');await page.click('.assistant button.primaire');await page.waitForFunction(()=>/en ligne/.test(document.querySelector('.ia-reponse')?.textContent||''));
    ok(!(await page.isChecked('#ia-en-ligne')),'Case décochée après envoi');
    ok(/Mistral/.test(await page.locator('.ia-sortie').innerText())&&await page.locator('.ia-sources li.citee').count()===1,'Réponse en ligne avec citation');
    ok(!/\bnull\b|undefined/.test(await page.locator('.assistant').innerText()),'Aucun « null » dans l’assistant');
    await page.goto(B2+'#consommation');await page.waitForSelector('table.donnees');
    const t=await page.locator('main').innerText();
    ok(/req-e2e/.test(t)&&/1\s050/.test(t)&&/estimation/.test(t),'Consommation : jetons, journal et coût estimé');
    ok(!/cleE2E/.test(t)&&!/fréquence de coupure/.test(t),'Ni clé ni contenu dans la consommation');
   }finally{fx.kill();gw.kill();s2.kill()}
  }

  // Thème sombre et largeur mobile : aucune erreur, pas de débordement horizontal du tableau de bord.
  await page.emulateMedia({colorScheme:'dark'});await page.setViewportSize({width:390,height:800});
  await page.goto(BASE+'#tableau');await page.waitForSelector('.tuiles');
  ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Pas de débordement sur mobile');
  ok(!/\bnull\b|undefined|NaN/.test(await page.locator('main').innerText()),'Aucun « null » affiché');
  ok(errors.length===0,'Aucune erreur ni violation CSP : '+errors.join(' | '));
  console.log(`PASS • espace E4 en navigateur réel (${checks} contrôles)`);
 }finally{if(browser)await browser.close();srv.kill();fs.rmSync(data,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});

// Tests de bout en bout dans un vrai navigateur (Chromium via Playwright) contre server.py.
// Ils vérifient ce que les tests hors navigateur ne voient pas : CSS, mise en page, CSP, WebGL, erreurs JavaScript.
// Lancement : npm run test:e2e (navigateur installé par « npx playwright install chromium »).
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const path=require('node:path');
const assert=require('node:assert/strict');
const PORT=8790+Math.floor(Math.random()*9),URL_=`http://localhost:${PORT}/index.html`;
let checks=0;const ok=(c,m)=>{assert.ok(c,m);checks++};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
 const srv=spawn('python3',['-B','server.py'],{cwd:path.join(__dirname,'..'),env:{...process.env,CP5_PORT:String(PORT)},stdio:'ignore'});
 let browser;
 try{
  for(let i=0;i<40;i++){try{const r=await fetch(`http://localhost:${PORT}/health`);if(r.ok)break}catch{}await wait(250)}
  browser=await chromium.launch();
  const errors=[];
  const open=async(viewport={width:1400,height:1000})=>{
   const page=await browser.newPage({viewport});
   page.on('pageerror',e=>errors.push('pageerror '+e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push('console '+m.text())});
   await page.goto(URL_);await page.waitForFunction(()=>typeof session==='object'&&session.draft);
   return page
  };
  const page=await open();
  const domains=await page.evaluate(()=>domains.length);

  // 1. Diagnostic : 14 domaines, navigation, validation.
  ok(await page.locator('.navigator [data-group]').count()===domains+1,'Diagnostic : un bouton par domaine + vérification');
  await page.locator('.navigator [data-group="7"]').click();
  ok((await page.locator('.testbody .eyebrow').innerText()).toUpperCase().includes('DOMAINE 8 SUR '+domains),'Navigation entre domaines');
  await page.locator('.testbody fieldset').first().locator('input').first().check();
  ok((await page.locator('.navigator b').first().innerText()).startsWith('1 / '+4*domains),'Réponse comptée');
  await page.evaluate(()=>{const r=session.draft;r.answers=r.keys.map((k,i)=>i%4<2?k:3);r.pos=4*domains.length;survey()});
  await page.locator('#submitQ').click();await page.waitForFunction(()=>location.hash==='#progression');

  // 2. Progression : la mise en page ne doit plus écraser la priorité et les compétences dans la grille des chiffres clés.
  const box=s=>page.locator(s).first().boundingBox();
  const numbers=await box('.numbers'),plan=await box('.plan'),skills=await box('.domains');
  ok(plan.width>.9*numbers.width&&skills.width>.9*numbers.width,'Progression : priorité et compétences en pleine largeur');
  ok(plan.y>=numbers.y+numbers.height,'Progression : priorité sous les chiffres clés');
  ok(await page.locator('.domains .skill').count()===domains,'Progression : une ligne par domaine');
  ok((await page.locator('.numbers').innerText()).includes((2*domains)+' / '+4*domains),'Progression : score total');
  await page.locator('#pdf').click();
  ok((await page.locator('#dialogContent').innerText()).includes(domains+' scores pour PRONOTE'),'Bilan imprimable');
  await page.keyboard.press('Escape');

  // 3. Chaque mission : scène 3D, cours et TP sans erreur ; instruments réellement dessinés.
  const ids=await page.evaluate(()=>catalog.map(c=>c.id));
  for(const id of ids){
   await page.evaluate(id=>{location.hash='#tp/'+id},id);await page.waitForTimeout(250);
   const drawn=await page.evaluate(()=>[...document.querySelectorAll('canvas.scope,canvas.canvas-light')].filter(c=>c.width>0).map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let set=new Set();for(let i=0;i<d.length;i+=397)set.add(d[i]+','+d[i+1]+','+d[i+2]);return set.size}));
   if(id!=='campus')ok(drawn.length>0&&drawn.every(n=>n>3),'TP '+id+' : instruments dessinés');
   if(id!=='campus')ok(await page.locator('#metrics .metric').count()>=3,'TP '+id+' : grandeurs mesurées');
   await page.evaluate(id=>{location.hash='#cours/'+id},id);await page.waitForTimeout(150);
   ok(await page.locator('.lesson h1').count()===1,'Cours '+id);
   await page.evaluate(id=>{location.hash='#scene/'+id},id);
   await page.waitForFunction(()=>document.querySelector('#viewer canvas'),null,{timeout:5000});
   await page.waitForTimeout(400);
   ok(await page.locator('#viewer').count()===1,'Scène 3D '+id);
  }
  ok(await page.evaluate(()=>!!window.CP5Three),'three.js chargé (WebGL)');

  // 4. Mesures réelles : la carte simulée passe par le même chemin que la liaison série.
  await page.evaluate(()=>{location.hash='#tp/rc'});await page.waitForTimeout(200);
  await page.evaluate(()=>{state.data.rc.r=100000;state.data.rc.cap=1000;render()});await page.waitForTimeout(200);
  await page.locator('#realDemo').click();
  await page.waitForFunction(()=>/conforme aux tolérances/.test(document.querySelector('#realResult').textContent),null,{timeout:8000});
  ok(true,'Web Serial : carte simulée et τ mesuré');
  ok(await page.evaluate(()=>'serial' in navigator),'Web Serial disponible sur localhost');
  ok(!(await page.locator('#realConnect').isDisabled()),'Bouton « Connecter la carte » actif');

  // 5. Sujets E4 : génération, saisie, correction.
  await page.evaluate(()=>{location.hash='#sujets'});await page.waitForTimeout(200);
  await page.selectOption('#examOpt','ER');await page.click('#examNew');await page.waitForFunction(()=>/^#sujets\/ER-[0-9A-F]{4}$/.test(location.hash));await page.waitForSelector('.exampart');
  ok(await page.locator('.exampart').count()===4,'Sujet ER : 4 parties');
  const first=await page.evaluate(()=>{const q=SJ.build(location.hash.split('/')[1]).parts[0].qs[0];return q.type==='num'?SJ.fr(q.ans,q.dig+1):q.expect});
  await page.locator('[data-exam="1"]').fill(first);await page.click('#examGrade');
  ok(await page.locator('.examans.good').count()===1,'Correction de la première réponse');
  await page.click('#examKeyBtn');ok(await page.locator('.examkey').count()===1,'Corrigé affiché');
  const paper=await page.locator('.exampaper').first().boundingBox();ok(paper.width>900,'Sujet en pleine largeur');

  // 6. Téléphone : pas de débordement horizontal.
  const phone=await open({width:390,height:844});
  await phone.evaluate(()=>{const r=session.draft;r.answers=r.keys.slice();submitAttempt();location.hash='#progression'});await phone.waitForTimeout(300);
  for(const h of ['#progression','#missions','#tp/cooling','#cours/fiber','#sujets/IR-7F3A','#sujets/CIEL26-ER','#sujets/SN19-IR']){
   await phone.evaluate(h=>{location.hash=h},h);await phone.waitForTimeout(250);
   const over=await phone.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
   ok(over<=1,'Mobile sans débordement '+h+' ('+over+' px)');
  }

  // Passer le diagnostic : accès direct aux sujets.
  const skip=await browser.newPage({viewport:{width:1300,height:900}});skip.on('pageerror',e=>errors.push('pageerror '+e.message));
  await skip.goto(URL_);await skip.click('#skipQ');await skip.waitForSelector('.tile');
  ok(await skip.locator('.tile').count()===await skip.evaluate(()=>catalog.length),'Diagnostic passé : missions affichées');
  await skip.evaluate(()=>{location.hash='#sujets/IR-7F3A'});await skip.waitForSelector('.exampart');ok(true,'Sujets accessibles sans diagnostic');

  // 7. Aucune erreur JavaScript ni violation de la politique de sécurité.
  ok(errors.length===0,'Erreurs navigateur :\n'+errors.join('\n'));
  console.log(checks+' contrôles en navigateur réel (Chromium) PASS');
 }finally{if(browser)await browser.close();srv.kill()}
})().catch(e=>{console.error(e);process.exit(1)});

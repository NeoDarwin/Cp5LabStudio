const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..','Web');
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(t=>t[1]);
function open(){
 const objects={},events={},loc={hash:''};
 const el=x=>objects[x]??={innerHTML:'',value:'',classList:{add(){},remove(){}},addEventListener(){},showModal(){},replaceChildren(){this.innerHTML=''}};
 const obj={console,URL,URLSearchParams,Math,location:loc,history:{replaceState(a,b,v){loc.hash=v}},confirm:()=>true,
 document:{querySelector:s=>el(s),querySelectorAll:()=>[]},scrollTo(){},addEventListener(n,f){events[n]=f}};
 obj.window=obj;vm.createContext(obj);const run=code=>vm.runInContext(code,obj);
 for(const file of files){
  const src=fs.readFileSync(path.join(root,file),'utf8');
  assert.doesNotMatch(src,/\b(localStorage|sessionStorage|indexedDB|fetch|WebSocket|XMLHttpRequest|sendBeacon|serviceWorker|download)\b|document\.cookie/);run(src)
 }
 return {run,el,events,loc}
}
const t=open();
const D=t.run('domains.length');assert.equal(D,t.run('catalog.length')+1);assert.equal(t.run('pool.length'),4*D);assert.equal(t.run('domains.at(-1)[0]'),'campus');
assert(t.run('domains.every(([k],j)=>k==="base"||catalog.some(m=>m.id===k)) && catalog.every(m=>domains.some(([k])=>k===m.id))'),'Chaque mission a son domaine');
assert(t.run('pool.every((q,i)=>q.key===domains[i>>2][0] && lessons[q.key][q.step-1] && q.page===pdfPage(q.key)+q.step-1 && q.variants.every(v=>v[1].length===3 && new Set(v[1]).size===3))'),'Questions rattachées au bon chapitre et à la bonne page');
assert.match(t.el('#stage').innerHTML,/Mon diagnostic/);
t.el('#refCode').value='3113122';t.el('#applyRef').onclick();
assert.equal(t.run('session.reference.total'),13);
assert.equal(t.run('session.draft.form'),'B');
assert(!t.run('submitAttempt()'));
t.run('session.draft.answers=session.draft.keys.slice();session.draft.pos=4*domains.length;survey()');
t.el('#submitQ').onclick();t.events.hashchange();
assert.ok(t.el('#stage').innerHTML.includes(4*D+' / '+4*D));
assert.match(t.el('#stage').innerHTML,/\+15 pts/);
t.el('#pdf').onclick();
assert.ok(t.el('#dialogContent').innerHTML.includes('Départ · 3 1 1 3 1 2 '+'— '.repeat(D-7)+'2 &nbsp; / &nbsp; Actuel · '+Array(D).fill(4).join(' ')));
assert.equal(open().run('session.attempts.length'),0);
t.run('state.notes.rc="test";practice.rc={x:true};extra.note="test"');
t.el('#finish').onclick();
assert(t.run('!session.attempts.length&&!session.reference&&!state.notes.rc&&!practice.rc&&!extra.note'));
t.run('state.notes.rc="test"');t.events.pagehide();t.events.pageshow({persisted:true});
assert(t.run('!state.notes.rc && !session.attempts.length'));
console.log('PASS • onglet indépendant, saisie manuelle, QCM, bilan, fin, changement de page');

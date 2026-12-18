// Briques de cours E4 : chaque formule (centrée ou en ligne entre $…$) doit être acceptée par KaTeX en mode strict,
// sans commande de lien ni HTML ; la copie de KaTeX servie par l'espace E4 doit être celle du paquet installé.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const katex=require('katex');
const root=path.join(__dirname,'..');
const d=JSON.parse(fs.readFileSync(path.join(root,'resources/referentiel/briques.json'),'utf8'));
const tex=[];
const walk=(o,n)=>{if(Array.isArray(o))o.forEach(x=>walk(x,n));else if(o&&typeof o==='object'){for(const [k,v] of Object.entries(o)){
 if(k==='controles')continue;
 if(k==='formule'){if(v)tex.push([n,v,true]);continue}
 if(typeof v==='string'){for(const m of v.matchAll(/\$([^$]+)\$/g))tex.push([n,m[1],false])}else walk(v,n)}}};
for(const b of d.briques)walk(b,b.notion);
const err=[];
for(const [n,t,dm] of tex){try{katex.renderToString(t,{displayMode:dm,throwOnError:true,strict:'error',trust:false})}catch(e){err.push(n+' : '+t+' → '+e.message)}}
assert.deepEqual(err,[],err.join('\n'));
const labo=JSON.parse(fs.readFileSync(path.join(root,'resources/referentiel/cours-labo.json'),'utf8'));let nl=0;
for(const c of labo.chapitres)for(const sc of c.sections)for(const f of sc.formules){katex.renderToString(f,{displayMode:true,throwOnError:true,strict:'ignore'});nl++}
const v=path.join(root,'e4/web/vendor/katex');
for(const f of ['katex.min.js','katex.min.css'])assert.ok(fs.readFileSync(path.join(v,f)).equals(fs.readFileSync(require.resolve('katex/dist/'+f))),f+' : copie différente du paquet');
const css=fs.readFileSync(path.join(v,'katex.min.css'),'utf8');
for(const m of css.matchAll(/url\(fonts\/([^)]+\.woff2)\)/g))assert.ok(fs.existsSync(path.join(v,'fonts',m[1])),'police manquante '+m[1]);
console.log(`PASS • briques de cours E4 : ${d.briques.length} notions, ${tex.length} formules acceptées par KaTeX ${katex.version} ; ${nl} formules du cours du laboratoire`);

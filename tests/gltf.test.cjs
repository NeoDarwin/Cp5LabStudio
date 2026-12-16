// Contrôle des maquettes glTF : chaque mission a un .glb.js lisible par le three.js embarqué,
// dont les objets couvrent les trois repères du modèle CPU (models/<id>.js).
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const web=path.join(__dirname,"..","Web"),ctx={window:{},self:{},console,TextDecoder,URL,Blob,AbortController,fetch:()=>Promise.reject(new Error("réseau interdit")),setTimeout,clearTimeout,performance,atob:s=>Buffer.from(s,"base64").toString("binary")};ctx.self=ctx.window;ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(web,"vendor/three-cp5.js"),"utf8"),ctx);
const T=ctx.window.CP5Three;assert.ok(T&&T.GLTFLoader,"three-cp5.js expose CP5Three.GLTFLoader");
const catalog=fs.readFileSync(path.join(web,"src/catalog.js"),"utf8"),ids=[...catalog.matchAll(/^\{"id":"([a-z0-9]+)"/gm)].map(m=>m[1]);
(async()=>{let n=0;
for(const id of ids){
 vm.runInContext(fs.readFileSync(path.join(web,"models",id+".glb.js"),"utf8"),ctx);
 const b64=ctx.window.modelGlb[id],bin=Buffer.from(b64,"base64");
 assert.deepEqual(bin,fs.readFileSync(path.join(web,"models",id+".glb")),id+" : .glb et .glb.js identiques");
 const model=vm.runInNewContext(fs.readFileSync(path.join(web,"models",id+".js"),"utf8")+";window.model",{window:{}});
 const zones=[...new Set(model.parts.map(p=>p[0]))].filter(z=>z!=="Socle");
 const gltf=await new Promise((ok,ko)=>new T.GLTFLoader().parse(vm.runInContext('Uint8Array.from(atob(window.modelGlb["'+id+'"]),c=>c.charCodeAt(0)).buffer',ctx),"",ok,ko));
 const names=new Set();let meshes=0;gltf.scene.traverse(o=>{if(o.isMesh){meshes++;let p=o,name="";while(p&&!name){name=(p.name||"").split(/[._]/)[0];p=p.parent}names.add(name)}});
 assert.ok(meshes>=10,id+" : maillages");for(const z of zones)assert.ok(names.has(z),id+" : groupe "+z+" absent du glTF");
 n++;
}
console.log(n+" maquettes glTF lisibles par three.js embarqué PASS");
})().catch(e=>{console.error(e);process.exit(1)});

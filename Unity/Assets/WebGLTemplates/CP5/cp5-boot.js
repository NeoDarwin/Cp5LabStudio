// Démarrage du build WebGL Unity sans script en ligne (CSP : script-src 'self' 'wasm-unsafe-eval').
(function(){
 var d=document.body.dataset,canvas=document.getElementById('unity-canvas'),status=document.getElementById('status'),progress=document.getElementById('progress');
 var s=document.createElement('script');s.src=d.loader;
 s.onload=function(){
  createUnityInstance(canvas,{dataUrl:d.data,frameworkUrl:d.framework,codeUrl:d.code,streamingAssetsUrl:'StreamingAssets',companyName:d.company,productName:d.product,productVersion:d.version},
   function(p){progress.textContent=Math.round(p*100)+' %'})
  .then(function(){status.hidden=true})
  .catch(function(e){status.textContent='Le jumeau numérique ne peut pas démarrer : '+e});
 };
 s.onerror=function(){status.textContent='Build WebGL absent. Dans Unity : menu CP5LabStudio > Compiler WebGL (jumeau numérique).'};
 document.body.appendChild(s);
})();

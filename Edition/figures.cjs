const fs=require('fs'),vm=require('vm');
const source=fs.readFileSync((process.env.SITE||'../Web')+'/src/visuals.js','utf8');
const {discovery,explain}=vm.runInNewContext(source+';({discovery,explain})');
for(const [id,d] of Object.entries(discovery)){
 let v=d[5];if(id==='filter')v=3;
 const figure=explain(id,v);
 fs.writeFileSync(id+'.svg',figure.svg);
}

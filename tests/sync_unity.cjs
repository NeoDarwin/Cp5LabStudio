const fs=require('fs'),vm=require('vm'),path=require('path');process.chdir(path.join(__dirname,'..'));
const load=f=>fs.readFileSync('Web/'+f,'utf8');
const missions=vm.runInNewContext(load('src/catalog.js')+';catalog');
for(const c of missions){
 const f='models/'+c.id,model=vm.runInNewContext(load(f+'.js'),{window:{}});
 c.groups=[...new Set(model.parts.map(p=>p[0]))].filter(n=>n!=='Socle');
 if(c.groups.length!==3||c.spots.length!==3||model.anchors.length!==3)throw new Error(c.id);
 c.course=c.lesson.map(([t,d])=>t+'\n'+d).join('\n\n')+'\n\nExemple\n'+c.example;
 c.names=c.spots.map(p=>p[0]);c.details=c.spots.map(p=>p[1]);delete c.spots;delete c.lesson;
 fs.copyFileSync('Web/'+f+'.png','Unity/Assets/Resources/tile_'+c.id+'.png');
 console.log(c.id,c.groups.join(' / '),model.parts.length);
}
fs.writeFileSync('Unity/Assets/Resources/catalog.json',JSON.stringify({missions},null,2))

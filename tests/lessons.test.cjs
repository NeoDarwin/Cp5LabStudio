const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const script=['lessons','visuals','course'].map(n=>fs.readFileSync(path.join(__dirname,'../Web/src/'+n+'.js'),'utf8')).join('\n');
const {lessons,mathML,knowledge,checks,objectives,discovery,explain}=vm.runInNewContext(script+';({lessons,mathML,knowledge,checks,objectives,discovery,explain})');
const figures=new Set();
let count=0,questions=0;
for(const [id,pages] of Object.entries(lessons)){
 if(id!=='base'){
  assert.equal(knowledge[id].length,pages.length-1);
  assert.equal(checks[id].length,5);
  assert.equal(objectives[id].length,4);
  for(const q of knowledge[id]){assert.ok(q[4]>=0&&q[4]<=2&&q[5].length>15);questions++}
 }
 for(const p of pages)for(const [kind,value] of p.blocks){
  if(kind==='image'){assert.ok(discovery[value]);figures.add(value)}
  if(kind==='='||kind==='*')assert.match(mathML[value],/^<math .*<\/math>$/);
  if(kind==='table')for(const row of value)assert.equal(row.length,value[0].length)
 }
}
for(const [id,[,,min,max,step]] of Object.entries(discovery)){
 assert.ok(figures.has(id));
 for(let k=0;k<=Math.round((max-min)/step);k++)for(const toggle of [true,false]){
  const a=explain(id,+(min+k*step).toFixed(4),toggle);
  assert.ok(a.svg.length>100 && a.reason && a.result,id);
  assert.doesNotMatch(JSON.stringify(a),/NaN|undefined|Infinity/);count++;
 }
}
assert.match(explain('filter',3).result,/ = 11$/);
assert.match(explain('memo',2).result,/4,88$/);
assert.match(explain('response',0).result,/3,01 dB.*45°/);
assert.match(explain('circuit',2).result,/0,3 mA/);
assert.match(explain('tdr',8).result,/80 ns/);
assert.match(explain('campus',4).result,/non respecté/);
assert.match(explain('campus',4,true).result,/Critère respecté/);
console.log(questions+' questions, '+mathML.length+' formules, '+figures.size+' figures, '+count+' configurations testées');

'use strict';
// Mesures réelles par Web Serial (Chrome ou Edge sur ordinateur, page servie par localhost).
// La carte (ESP32 ou Arduino, croquis dans Materiel/) envoie une ligne texte par mesure : « t;v » ou « t;v1;v2 », t en ms.
// Les points restent dans la mémoire de l'onglet : rien n'est enregistré ni transmis.
const realProfiles={
 rc:{board:'Arduino Uno ou ESP32',sketch:'Materiel/arduino/rc_charge',title:'Charge réelle du condensateur',x:'Temps (ms)',y:'V',series:['Tension uC mesurée'],
  wiring:'Sortie D7 → R → C → GND ; point milieu R-C sur A0. Composants conseillés : R = 100 kΩ, C = 1 µF (τ = 100 ms). Réglez le banc sur les mêmes valeurs pour comparer.',
  command:'GO'},
 coldroom:{board:'ESP32',sketch:'Materiel/esp32/temperature',title:'Température relevée par la carte',x:'Temps (s)',y:'°C',series:['Température mesurée'],xs:1000,
  wiring:'Sonde LM35 (10 mV/°C) : +Vs sur 5V (VIN), sortie sur GPIO34, masse sur GND. Une mesure toutes les 500 ms.',uB:.5},
 cooling:{board:'ESP32',sketch:'Materiel/esp32/ventilation',title:'Régulation réelle d’un ventilateur',x:'Temps (s)',y:'°C · %',series:['Température mesurée','Rapport cyclique (%)'],xs:1000,
  wiring:'LM35 (alimenté en 5V) sur GPIO34 ; ventilateur 12 V commandé par un MOSFET logique (IRLZ44N) sur GPIO25, diode de roue libre. La consigne et Kp du banc sont envoyés à la carte.',command:d=>'TC '+d.setpoint+'\nKP '+d.kp}
};
const real={mission:null,points:[],port:null,reader:null,closed:null,demo:null,info:'',last:0};
function realReset(){
 if(real.demo){clearInterval(real.demo);real.demo=null}
 realClose();real.points=[];real.info='';real.mission=null
}
function realPanel(m){
 const p=realProfiles[m.id];if(!p)return'';
 const able=typeof navigator!=='undefined'&&'serial' in navigator;
 return panel('Mesures réelles · '+p.board,`<div class="realbar"><button class="button small" id="realConnect" ${able?'':'disabled'}>Connecter la carte</button><button class="button small secondary" id="realGo">${p.command?'Lancer la mesure':'Reprendre'}</button><button class="button small secondary" id="realDemo">Simuler une carte</button><button class="button small secondary" id="realStop">Arrêter</button><button class="button small secondary" id="realClear">Effacer</button></div>
 <p class="hint" id="realStatus">${able?'Branchez la carte en USB puis cliquez sur « Connecter la carte ». 115 200 bauds.':'Ce navigateur ne propose pas Web Serial : utilisez Chrome ou Edge sur ordinateur, à l’adresse http://localhost. « Simuler une carte » reste disponible.'}</p>
 <canvas id="realScope" class="scope" role="img" aria-label="${esc(p.title)}"></canvas><div class="legend">${[...p.series,...(m.id==='rc'?['Modèle avec τ = R·C du banc']:[])].map((n,i)=>`<span style="--swatch:${[colors.a,colors.b,colors.c][m.id==='rc'&&i===1?2:i]}">${esc(n)}</span>`).join('')}</div><div id="realResult"></div>
 <details class="realwiring"><summary>Câblage et croquis</summary><p>${esc(p.wiring)}</p><p>Croquis à téléverser : <code>${esc(p.sketch)}</code> (dossier du dépôt). Format envoyé : une ligne par mesure, <code>temps_ms;valeur</code>.</p></details>`,p.title);
}
function realStatus(text){real.info=text;const el=$('#realStatus');if(el)el.textContent=text}
function realFeed(text,draw=true){
 const v=P.serialLine(text);
 if(!v){const t=String(text).trim();if(/^#\s*start/i.test(t)){real.points=[];realStatus('Acquisition en cours…')}else if(/^#\s*end/i.test(t)){realStatus('Acquisition terminée : '+real.points.length+' points.');realDraw()}else if(t.startsWith('#'))realStatus('Carte · '+t.slice(1).trim());return false}
 const row=v.length===1?[real.points.length?real.points.at(-1)[0]+1:0,v[0]]:v;
 real.points.push(row);if(real.points.length>4000)real.points.shift();
 if(draw&&Date.now()-real.last>120){real.last=Date.now();realDraw()}
 return true
}
function realLines(id,d){
 // Ce qu'enverrait la carte de démonstration, avec le bruit et le quantum d'un CAN 10 bits.
 const noise=k=>((Math.sin(k*12.9898)*43758.5453)%1)*.5;
 if(id==='rc'){const tau=d.r*d.cap*1e-6,out=['# start'];for(let t=0,k=0;t<=6*tau;t+=Math.max(.5,tau/50),k++)out.push(t.toFixed(2)+';'+(Math.round(1023*(1-Math.exp(-t/tau))+noise(k)*3)*5/1023).toFixed(3));out.push('# end');return out}
 if(id==='coldroom'){const out=[];for(let k=0;k<60;k++)out.push(k*500+';'+(21.4+noise(k)*.6+.1*Math.sin(k/9)).toFixed(2));return out}
 if(id==='cooling'){const out=[];const f=P.fanLoop({tamb:d.tamb,power:d.power,kp:d.kp,setpoint:d.setpoint,dmin:d.dmin,tmax:600,dt:5});for(const [t,T,duty] of f.series)out.push(Math.round(t*1000)+';'+(T+noise(t)*.3).toFixed(2)+';'+(100*duty).toFixed(1));return out}
 return []
}
function realAnalyse(id,d){
 const pts=real.points;if(!pts.length)return null;
 if(id==='rc'){const fit=P.rcTauFit(pts),theory=d.r*d.cap*1e-6;if(!fit)return {rows:[['Points reçus',pts.length]],ok:null};
  const gap=(fit.tau-theory)/theory;return {fit,theory,gap,ok:Math.abs(gap)<=.1,rows:[['Points reçus',pts.length],['Tension finale mesurée',fr(fit.vf,2)+' V'],['63 % de la variation',fr(fit.target,2)+' V'],['τ mesuré (à 63 %)',fr(fit.tau,1)+' ms'],['τ = R·C réglé sur le banc',fr(theory,1)+' ms'],['Écart relatif',fr(100*gap,1)+' % '+(Math.abs(gap)<=.1?'· conforme aux tolérances (± 10 %)':'· hors tolérance : vérifier R, C ou les réglages du banc')]]}}
 if(id==='coldroom'){const vals=pts.map(p=>p[1]);if(vals.length<2)return {rows:[['Points reçus',vals.length]],ok:null};
  const A=P.typeA(vals),uB=realProfiles.coldroom.uB/Math.sqrt(3),U=2*Math.sqrt(A.u**2+uB**2);
  return {A,U,ok:null,rows:[['Mesures reçues n',A.n],['Moyenne',fr(A.mean,2)+' °C'],['Écart-type s',fr(A.s,3)+' °C'],['uA = s/√n',fr(A.u,3)+' °C'],['uB sonde LM35 (± 0,5 °C)/√3',fr(uB,3)+' °C'],['Résultat (k = 2)',fr(A.mean,1)+' ± '+fr(U,1)+' °C']]}}
 if(id==='cooling'){const k=Math.max(1,Math.floor(pts.length/10)),tail=pts.slice(-k),T=tail.reduce((a,p)=>a+p[1],0)/k,duty=tail.reduce((a,p)=>a+(p[2]??0),0)/k,expect=Math.min(100,Math.max(100*d.dmin,100*d.kp*(T-d.setpoint)));
  return {T,duty,ok:T<=40,rows:[['Points reçus',pts.length],['Température stabilisée',fr(T,1)+' °C'+(T<=40?' · sous 40 °C':' · au-dessus de 40 °C')],['Erreur statique T − Tc',fr(T-d.setpoint,1)+' °C'],['Rapport cyclique mesuré',fr(duty,1)+' %'],['α attendu = Kp·(T − Tc)',fr(expect,1)+' %']]}}
 return null
}
function realDraw(){
 const m=getMod();if(!m||!realProfiles[m.id]||!$('#realScope'))return;
 const p=realProfiles[m.id],d=state.data[m.id],pts=real.points,xs=p.xs||1;
 const res=$('#realResult');const a=realAnalyse(m.id,d);
 if(res)res.innerHTML=a?'<table class="real">'+a.rows.map(([k,v])=>'<tr><th>'+esc(k)+'</th><td>'+esc(String(typeof v==='number'?fr(v,0):v))+'</td></tr>').join('')+'</table>':'<p class="muted">Aucune mesure reçue pour l’instant.</p>';
 const xmax=pts.length?Math.max(...pts.map(q=>q[0]))/xs:1,xmin=pts.length?pts[0][0]/xs:0;
 const ys=pts.flatMap(q=>q.slice(1)),ymin=ys.length?Math.min(0,...ys):0,ymax=ys.length?Math.max(...ys)*1.1||1:5;
 const series=p.series.map((_,i)=>({color:[colors.a,colors.b][i],points:pts.map(q=>[q[0]/xs,q[i+1]])}));
 if(m.id==='rc'&&a&&a.fit){const t0=pts[0][0];series.push({color:colors.c,dash:[6,4],points:pts.map(q=>[q[0],a.fit.v0+(a.fit.vf-a.fit.v0)*(1-Math.exp(-(q[0]-t0)/a.theory))])})}
 plot('realScope',{xmin,xmax:Math.max(xmax,xmin+1e-3),ymin,ymax,xLabel:p.x,yLabel:p.y,series});
}
async function realConnect(){
 try{
  const port=await navigator.serial.requestPort();await port.open({baudRate:115200});
  real.port=port;realStatus('Carte connectée · 115 200 bauds. En attente des mesures…');realRead(port)
 }catch(e){realStatus(e&&e.name==='NotFoundError'?'Aucune carte choisie.':'Connexion impossible : '+(e&&e.message||e))}
}
async function realRead(port){
 const decoder=new TextDecoderStream();real.closed=port.readable.pipeTo(decoder.writable).catch(()=>{});
 const reader=decoder.readable.getReader();real.reader=reader;let buf='';
 try{for(;;){const {value,done}=await reader.read();if(done)break;buf+=value;let i;while((i=buf.indexOf('\n'))>=0){realFeed(buf.slice(0,i));buf=buf.slice(i+1)}}}
 catch(e){realStatus('Lecture interrompue : '+(e&&e.message||e))}
 finally{reader.releaseLock();realDraw()}
}
async function realSend(text){
 if(!real.port||!real.port.writable)return false;
 const w=real.port.writable.getWriter();try{await w.write(new TextEncoder().encode(text+'\n'))}finally{w.releaseLock()}return true
}
async function realClose(){
 const {reader,port,closed}=real;real.reader=null;real.port=null;real.closed=null;
 try{if(reader)await reader.cancel()}catch{}
 try{if(closed)await closed}catch{}
 try{if(port)await port.close()}catch{}
}
function bindReal(m){
 if(!realProfiles[m.id]||!$('#realScope'))return;
 if(real.mission!==m.id){realReset();real.mission=m.id}
 const p=realProfiles[m.id];
 $('#realConnect').onclick=realConnect;
 $('#realGo').onclick=async()=>{const d=state.data[m.id];const cmd=typeof p.command==='function'?p.command(d):p.command;if(cmd&&await realSend(cmd))realStatus('Commande envoyée à la carte : '+cmd.replace(/\n/g,' · '));else if(!real.port)realStatus('Connectez d’abord une carte, ou utilisez « Simuler une carte ».')};
 $('#realDemo').onclick=()=>{
  if(real.demo)clearInterval(real.demo);real.points=[];
  const lines=realLines(m.id,state.data[m.id]);let k=0;realStatus('Carte simulée : '+lines.length+' lignes envoyées comme par la liaison série.');
  real.demo=setInterval(()=>{for(let n=0;n<8&&k<lines.length;n++)realFeed(lines[k++],false);realDraw();if(k>=lines.length){clearInterval(real.demo);real.demo=null}},40)
 };
 $('#realStop').onclick=()=>{if(real.demo){clearInterval(real.demo);real.demo=null}realClose().then(()=>realStatus('Acquisition arrêtée. Les points restent affichés jusqu’à « Effacer ».'))};
 $('#realClear').onclick=()=>{real.points=[];realDraw();realStatus('Mesures effacées.')};
 if(real.info)$('#realStatus').textContent=real.info;
 realDraw()
}

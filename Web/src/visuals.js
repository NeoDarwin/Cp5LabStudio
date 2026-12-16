"use strict";
// Même dessin de référence pour l'écran et le livret.
const discovery={
 circle:['Comment lire le sinus et le cosinus ?','Angle (°)',0,360,15,45],
 response:['Où lire la coupure sur un diagramme de Bode ?','Fréquence (échelle log)',-20,20,1,0],
 samples:['Que voit l’automate entre deux relevés ?','Horloge (Hz)',1000,8000,500,4000],
 frame:['Comment les bits se traduisent-ils sur le bus ?','Octet décimal',0,255,1,166],
 circuit:['Où se répartissent les 5 V du générateur ?','Tension de C (V)',0,5,.5,2],
 initial:['Quelle différence entre charge et décharge ?','Tension initiale (V)',0,5,.5,1],
 bode:['Le maximum de sortie se produit-il en même temps ?','Fréquence (Hz)',10,500,10,100],
 fourier:['Combien de sinus pour approcher un créneau ?','Nombre de sinus',1,12,1,3],
 spectrum:['Quel est l’effet de la coupure sur les harmoniques ?','Coupure (Hz)',20,500,10,100],
 rc:['Que devient la tension si R double ?','Résistance (kΩ)',1,20,1,10],
 filter:['Prévoyez le terme suivant.','Rang',0,6,1,2],
 memo:['Que mémorise le filtre à la fin de ce calcul ?','Rang',0,7,1,1],
 wifi:['Que perd-on en doublant la distance ?','Distance (m)',10,80,5,20],
 tdr:['Si le défaut s’éloigne, quel front se déplace ?','Distance (m)',2,16,1,8],
 eib:['Quel bit faut-il activer pour ajouter 8 ?','Valeur initiale',0,255,1,13],
 campus:['La limite est stricte. La valeur est-elle acceptable ?','Délai (ms)',2,6,.1,3.7]
};
function explain(id,n,variant=false){
 const ink='#152e4c',blue='#2c62a4',green='#00776e',aqua='#d6f1ec',pale='#e6edf9',orange='#a74914',warm='#ffead8',grey='#516b82';
 const fmt=(n,d=3)=>Number(n.toFixed(d)).toString().replace('.',',');
 const label=(x,y,s,c=ink,z=16,w=600,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+z+'" font-weight="'+w+'" text-anchor="'+anchor+'">'+s+'</text>';
 const rect=(x,y,w,h,c,r=8)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const path=(p,c,w=2,d='')=>'<path d="'+p+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'" stroke-linejoin="round" fill="none"/>';
 const dot=(x,y,c,r=5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 let b='',result='',reason='',height=190;
 if(id==='circle'){
  height=220;
  const t=n*Math.PI/180,x=134+83*Math.cos(t),y=108-83*Math.sin(t);
  b+=path('M25 108H245M134 9V207',grey,1.4)
   +'<circle cx="134" cy="108" r="83" fill="none" stroke="'+grey+'" stroke-width="1.5"/>'
   +path('M134 108H'+x,blue,4)+path('M'+x+' 108V'+y,orange,4)
   +path('M134 108L'+x+' '+y,green,2.4)+dot(x,y,green)
   +label(420,37,'Angle de rotation',ink,18)+label(420,72,n+'°  ≈  '+fmt(t,3)+' rad',green,19)
   +rect(268,91,306,43,pale)+label(421,119,'Réel   ·   cos θ  =  '+fmt(Math.cos(t)),blue,17)
   +rect(268,143,306,43,warm)+label(421,171,'Imaginaire   ·   sin θ  =  '+fmt(Math.sin(t)),orange,17);
  result='Un tour vaut 2π radians. Ici, θ représente '+fmt(n/360,3)+' tour.';
  reason='Le point vert tourne sur un cercle de rayon 1. Lisez sa position horizontale, puis sa hauteur. À 90°, on monte de 1 et on avance de 0. À 270°, le sinus devient négatif. Un retard d’un échantillon fait tourner dans le sens opposé.';
 }else if(id==='response'){
  height=218;
  const gain=x=>-10*Math.log10(1+x*x),phase=x=>-180/Math.PI*Math.atan(x),ratio=Math.pow(10,n/10);
  const x=k=>63+12.6*k,yg=r=>26-2.95*gain(r),yp=r=>117-.76*phase(r);
  for(const [k,v] of [[0,'1 Hz'],[10,'10 Hz'],[20,'100 Hz'],[30,'1 kHz'],[40,'10 kHz']])
   b+=path('M'+x(k)+' 21V189',grey,1,'4 5')+label(x(k),209,v,grey,14);
  for(const [y,v] of [[26,'0 dB'],[85,'−20'],[117,'0°'],[151.2,'−45°'],[185.4,'−90°']])
   b+=path('M62 '+y+'H568',grey,.8,'2 5')+label(51,y+5,v,grey,14,500,'end');
  for(const [fn,c] of [[yg,blue],[yp,green]]){
   b+=path(Array.from({length:161},(_,i)=>(i?'L':'M')+x(i/4)+' '+fn(Math.pow(10,i/40-2))).join(''),c,3);
  }
  b+=path('M'+x(n+20)+' 19V188',orange,1.8)+dot(x(n+20),yg(ratio),orange)+dot(x(n+20),yp(ratio),orange)
   +label(134,15,'Gain en dB',blue,15)+label(139,105,'Phase en degrés',green,15);
  result='Pour '+fmt(100*ratio,1)+' Hz, gain de '+fmt(gain(ratio),2)+' dB et phase de '+fmt(phase(ratio),1)+'°.';
  reason='Chaque grande division vers la droite multiplie la fréquence par dix. À la coupure de 100 Hz, l’amplitude vaut environ 71 % de celle de l’entrée. Cela correspond à −3,01 dB. Comparez les valeurs à 1 kHz et à 10 kHz.';
 }else if(id==='samples'){
  height=178;
  const g=t=>89-51*Math.sin(2*Math.PI*500*t/1000);
  b+=path('M30 89H570',grey)+path(Array.from({length:301},(_,i)=>(i?'L':'M')+(30+i*1.8)+' '+g(i*4/300)).join(''),blue,2.4);
  for(let i=0;i<=n*4/1000;i++)b+=dot(30+135*i*1000/n,g(i*1000/n),orange,5);
  b+=label(300,21,'Signal à 500 Hz     •     '+n+' relevés par seconde',ink,15);
  for(let i=0;i<=4;i++)b+=label(30+i*135,164,i+' ms',grey,15);
  result='Une période dure 2 ms. On compte '+fmt(n/500)+' intervalles d’échantillonnage par période.';
  reason='Les points orange sont les seules valeurs connues par l’automate. Réglez 1 000 Hz. Les points tombent tous sur zéro pour cette phase, alors que le signal oscille.';
 }else if(id==='frame'){
  height=175;
  const bits=Array.from({length:8},(_,k)=>(n>>k)&1),p=bits.reduce((a,b)=>a^b,0),cells=[0,...bits,p,1];
  cells.forEach((v,i)=>{const x=12+i*52;
   b+=rect(x,13,51,138,i===0||i>8?warm:pale,3)+label(x+25,36,i===0?'Déb.':i===9?'Par.':i===10?'Fin':'b'+(i-1),ink,14)
    +path('M'+x+' 78'+(v?'h52':'v31h17v-39l13 8h22'),v?blue:green,2.5)
    +label(x+25,140,v,ink,16)
  });
  result='De b0 à b7   '+bits.join('')+' · Valeur 0x'+n.toString(16).padStart(2,'0').toUpperCase()+' · Parité '+p;
  reason='Modifiez l’octet, puis repérez les cellules qui changent. Le niveau de repos représente 1. Le départ, la parité et l’arrêt sont repérés en orange.';
 }else if(id==='circuit'){

  height=230;
  const i=(5-n)/10;
  b+=path('M88 46H210M338 46H450V103M450 119V191H88V142M88 94V46M399 103H501M399 119H501M450 46H548M450 191H548',ink,3)
   +'<circle cx="88" cy="118" r="24" fill="white" stroke="'+ink+'" stroke-width="2.5"/><rect x="210" y="29" width="128" height="34" fill="'+pale+'" stroke="'+ink+'" stroke-width="2.5"/>'
   +label(274,52,'10 kΩ',ink,18)+label(88,112,'+',ink,16)+label(88,135,'−',ink,17)
   +dot(88,46,ink)+dot(450,46,ink)+dot(450,191,ink)+dot(548,46,green)+dot(548,191,green)
   +label(88,28,'A')+label(450,28,'B')+label(451,217,'M · 0 V',ink,15)
   +path('M126 46H182l-9 -6m9 6l-9 6M450 58V89l-6 -9m6 9l6 -9',blue,3)
   +label(155,30,'iR',blue)+label(472,82,'iC',blue)
   +path('M40 172V60l-6 10m6 -10l6 10M338 82H210l9 -6m-9 6l9 6M548 170V64l-6 9m6 -9l6 9',green,2.4)
   +label(35,116,'5 V',green,15,700,'end')+label(273,103,'uR = '+fmt(5-n)+' V',green,16)+label(573,119,'uC',green,14)
   +label(442,146,'100 nF',ink,14,600,'end')+rect(139,121,242,52,aqua)+label(260,143,'i = '+fmt(i,3)+' mA',blue,16)+label(260,163,'uC = '+fmt(n)+' V',green,16);
  result='Maille   5 − '+fmt(5-n)+' − '+fmt(n)+' = 0 V. Au nœud B, les deux courants valent '+fmt(i)+' mA.';
  reason='Faites varier la tension du condensateur. Les flèches vertes pointent vers le potentiel de référence positif de chaque tension. Les flèches bleues donnent le sens choisi pour les courants. La mesure entre B et M ne prélève aucun courant.';
 }else if(id==='initial'){
  height=206;const u=variant?0:5,volt=x=>u+(n-u)*Math.exp(-x);
  b+=path('M48 18V161H570',grey)+label(21,27,'5 V',grey,14)+label(21,163,'0 V',grey,14);
  for(let i=1;i<=5;i++)b+=path('M'+(48+100*i)+' 25v136',grey,1,'4 5')+label(48+i*100,186,i+'τ',grey,15);
  b+=path('M48 '+(161-27*u)+'H554',blue,2,'6 4');
  b+=path(Array.from({length:141},(_,k)=>(k?'L':'M')+(48+500*k/140)+' '+(161-27*volt(5*k/140))).join(''),green,3.8);
  b+=dot(48,161-27*n,orange)+dot(148,161-27*volt(1),orange)+rect(289,74,264,38,warm)+label(421,99,'Après τ     '+fmt(volt(1),2)+' V',orange);
  result='Départ à '+fmt(n)+' V · Valeur finale '+u+' V · Terme transitoire initial '+fmt(n-u)+' V.';
  reason='La courbe verte est la somme de la constante finale en bleu et du terme qui décroît vers zéro. Au départ, leur somme doit redonner la tension initiale.';
 }else if(id==='bode'){
  height=195;const ratio=n/100,gain=1/Math.hypot(1,ratio),phase=-Math.atan(ratio);
  b+=path('M22 96H580',grey,1.3)+label(147,19,'Entrée · crête 1 V',blue,15)+label(445,19,'Sortie · crête '+fmt(gain,3)+' V',green,15);
  for(let j=0;j<2;j++)b+=path(Array.from({length:220},(_,k)=>(k?'L':'M')+(23+k*2.52)+' '+(96-60*(j?gain:1)*Math.sin(4*Math.PI*k/219+(j?phase:0)))).join(''),j?green:blue,3);
  b+=label(300,186,'Temps     •     Deux périodes à '+n+' Hz',grey,15);
  result='Coupure 100 Hz · Gain '+fmt(gain,3)+' · '+fmt(20*Math.log10(gain),2)+' dB · Phase '+fmt(phase*180/Math.PI,1)+'°.';
  reason='Observez le décalage des sommets et la hauteur des courbes à 10, 100 puis 500 Hz. Chaque vue représente deux périodes, donc la durée totale change avec la fréquence.';
 }else if(id==='fourier'){
  height=202;const count=n,amp=t=>{let s=0;for(let k=1;k<=2*count-1;k+=2)s+=4*Math.sin(k*t)/(Math.PI*k);return s};
  b+=path('M28 103H573',grey,1)+path('M28 103V46H164V160H300V46H436V160H572V103',blue,2,'5 4');
  b+=path(Array.from({length:600},(_,k)=>(k?'L':'M')+(28+544*k/599)+' '+(103-57*amp(k*4*Math.PI/599))).join(''),green,3);
  b+=label(130,20,'Créneau idéal',blue,15)+label(435,20,'Somme de '+count+(count>1?' sinus':' sinus'),green,15)+label(300,196,'Deux périodes     •     Rangs impairs jusqu’à '+(count*2-1),grey,15);
  result=count===1?'Seule la fondamentale est présente.':'Dernier rang ajouté '+(2*count-1)+' · Amplitude de ce sinus '+fmt(4/((2*count-1)*Math.PI),3)+' V.';
  reason='Commencez avec un seul sinus, puis ajoutez des harmoniques. Les fronts deviennent plus raides. Les petites oscillations près des sauts sont attendues.';
 }else if(id==='spectrum'){
  height=170;b+=label(147,21,'Avant filtrage',blue,15)+label(412,21,'Après filtrage',green,15)+path('M27 137H572',grey,1);
  [1,3,5,7,9].forEach((k,i)=>{const a=4/Math.PI/k,b2=a/Math.hypot(1,50*k/n),x=70+i*114;
   b+=rect(x-25,137-70*a,23,70*a,blue,1)+rect(x+2,137-70*b2,23,70*b2,green,1)+label(x,158,k*50+' Hz',ink,14)+label(x+18,129-70*b2,fmt(b2,2),green,13)
  });
  result='Coupure '+n+' Hz · Fondamentale à 50 Hz · Amplitudes crêtes en volts.';
  reason='Chaque paire de barres compare une harmonique avant et après le circuit. Abaisser la coupure réduit d’abord les composantes élevées et finit aussi par diminuer la fondamentale.';
 }else if(id==='filter'){

  height=154;
  for(let i=0;i<7;i++){
   let x=47+84*i,on=i<=n;
   b+=label(x,32,'u['+i+']',on?ink:grey,16)+rect(x-29,62,58,50,i===n?green:on?aqua:pale)+label(x,95,on?2+3*i:'?',i===n?'white':on?green:grey,23);
   if(i<6)b+=label(x+42,54,'+3',i<n?green:grey,14)+path('M'+(x+30)+' 87h22m-6 -5l6 5-6 5',i<n?green:grey);
  }
  b+=label(300,141,'Départ à 2     •     Même règle à chaque étape',grey,15);
  result=n?'u['+n+'] = u['+(n-1)+'] + 3 = '+(3*n-1)+' + 3 = '+(3*n+2):'On donne u[0] = 2. Il n’y a encore aucun calcul à faire.';
  reason='Le rang avance de 1 et la valeur augmente de 3. Le résultat obtenu devient le point de départ du calcul suivant.';
 }else if(id==='memo'){
  height=208;
  const x=i=>variant&&i===3?20:10;
  let previous=0,y=0;
  for(let i=0;i<=n;i++){previous=y;y=.2*x(i)+.8*previous}
  const f=a=>fmt(a,6);
  b+=rect(10,9,180,61,pale)+label(100,31,'Mesure x['+n+']',blue,15)+label(100,56,f(x(n)),ink,21)
   +rect(10,92,180,61,aqua)+label(100,114,'Mémoire y['+(n-1)+']',green,15)+label(100,139,f(previous),ink,20);
  b+=path('M190 40H309V82H334M190 122H309V82',ink,2)+label(248,30,'× 0,2',blue,18)+label(248,111,'× 0,8',green,18)+dot(355,82,ink,21)+label(355,89,'+','white',22)+path('M376 82H404m-7 -6l7 6-7 6',ink,2);
  b+=rect(406,50,184,64,warm)+label(498,72,'Sortie y['+n+']',orange,15)+label(498,98,f(y),orange,20)+path('M498 114V170H101V154m-6 7l6 -7 6 7',green,2,'6 4')+label(300,195,'Cette sortie devient la mémoire du prochain calcul.',green,15);
  result='y['+n+'] = 0,2 × '+x(n)+' + 0,8 × '+f(previous)+' = '+f(y);
  reason=variant?'Au rang 3, la mesure passe à 20 pendant un seul calcul. Observez la trace de cette hausse aux rangs suivants. Les valeurs sont arrondies pour l’affichage.':'Gardez la mesure à 10. À chaque calcul, la sortie comble 20 % de l’écart qui la sépare de 10.';
 }else if(id==='rc'){
  const volts=(t,r)=>5*(1-Math.exp(-t/(r*.1)));
  b+=label(49,19,'V',grey,14)+path('M51 25V156H571',grey)+path('M51 36H566',grey,1,'4 4')+label(33,41,'5',grey,14)+label(32,160,'0',grey,14);
  for(let i=1;i<=5;i++)b+=label(51+100*i,178,i+' ms',grey,14,500);
  for(const [r,c,w] of [[5,blue,2.5],[n,green,3.5]])b+=path(Array.from({length:161},(_,i)=>(i?'L':'M')+(51+3.125*i)+' '+(156-24*volts(i/32,r))).join(''),c,w,r===5&&c===blue?'6 4':'');
  b+=label(190,21,'Référence 5 kΩ',blue,15)+label(430,21,'Réglage '+n+' kΩ',green,15)+path('M151 36V156',orange,1.5,'3 4')+dot(151,156-24*volts(1,n),orange,6)+rect(270,100,286,38,warm)+label(413,125,'À 1 ms     '+fmt(volts(1,n),2)+' V',orange,18);
  result='À 1 ms, le condensateur de 100 nF atteint '+fmt(volts(1,n),2)+' V sur 5 V.';
  reason='Essayez 5 puis 10 kΩ. À tension finale égale, une plus grande résistance réduit le courant de départ. Le condensateur se charge plus lentement.';
 }else if(id==='wifi'){
  const x=75+n*5.9,loss=20*Math.log10(n/10);
  b+=label(300,22,'Même puissance émise     •     Même fréquence',ink,16);
  for(let i=1;i<=5;i++)b+=path('M'+(63+i*13)+' '+(83-i*10)+'Q'+(70+i*21)+' 83 '+(63+i*13)+' '+(83+i*10),blue,2);
  b+=path('M59 83v41m-20 0h40',ink,4)+dot(59,83,green,8)+rect(x-15,52,30,58,ink,5)+rect(x-11,58,22,42,aqua,2)+dot(x,105,'white',2)+path('M72 134H'+x,grey)+label((72+x)/2,128,n+' m',green,15);
  b+=rect(26,146,548,34,pale)+label(300,169,'Perte supplémentaire par rapport à 10 m     '+fmt(loss,2)+' dB',blue,16);
  result='À '+n+' m, la puissance reçue vaut '+fmt(100*(10/n)**2,2)+' % de celle reçue à 10 m.';
  reason='Comparez 10, 20 puis 40 m. À chaque doublement de distance, la puissance reçue est divisée par quatre et la perte augmente d’environ 6 dB.';
 }else if(id==='tdr'){
  height=204;const t=2*n/.2,x=45+t*3;
  b+=label(12,21,'Départ',blue,15,600,'start')+label(580,21,'Défaut à '+n+' m',orange,15,600,'end');
  b+=path('M45 42H'+x+'m-8 -5l8 5-8 5',blue,3)+path('M'+x+' 57H45m8 -5l-8 5 8 5',orange,3)+dot(x,49,ink,6);
  b+=path('M20 133H575',grey,1.5)+path('M45 133v-36h25v36',blue,3)+path('M'+x+' 133v'+(variant?36:-36)+'h25v'+(variant?-36:36),orange,3);
  b+=label(44,190,'0 ns',blue,14)+label(x,190,t+' ns',orange,14)+label(300,84,'Aller + retour     '+2*n+' m',ink,16);
  result='À 200 millions de mètres par seconde, le trajet de '+2*n+' m dure '+t+' ns.';
  reason=variant?'Le court-circuit inverse le signe de l’écho. Sa position dans le temps dépend de la distance et de la vitesse.':'Le circuit ouvert renvoie un écho positif. Déplacez le défaut avant de changer la terminaison.';
 }else if(id==='eib'){
  const bits=Array.from({length:8},(_,i)=>n>>(7-i)&1);
  b+=label(300,21,'Écriture usuelle     •     Poids fort à gauche',ink,16);
  bits.forEach((v,i)=>{const x=48+72*i;b+=label(x,52,2**(7-i),v?green:grey,17)+rect(x-29,62,58,47,v?green:pale)+label(x,93,v,v?'white':ink,22)+label(x,130,'b'+(7-i),grey,15)});
  b+=label(300,167,(bits.map((v,i)=>v?2**(7-i):0).filter(Boolean).join(' + ')||'0')+' = '+n,green,19);
  result='Valeur '+n+' · Hexadécimal 0x'+n.toString(16).padStart(2,'0').toUpperCase()+' · Ordre reçu '+bits.slice().reverse().join('')+' · Parité '+bits.reduce((a,b)=>a+b,0)%2;
  reason='Activez ou désactivez un bit avec les boutons. Un bit à 1 ajoute son poids. Le premier bit qui part sur le bus est celui de droite.';
 }else{
  height=155;const x=55+(n-2)*122.5,ok=variant?n<=4:n<4;
  b+=rect(55,56,245,30,aqua,0)+rect(300,56,245,30,warm,0)+label(160,77,'Accepté',green)+label(430,77,'Refusé',orange)+path('M300 37V94',ink,2,'4 3');
  for(let i=0;i<=4;i++)b+=label(55+i*122.5,112,(2+i)+' ms',ink,15);
  b+=path('M'+x+' 32V86',ink,3)+dot(x,39,ok?green:orange,7)+label(x,20,fmt(n)+' ms',ink,15)+label(300,144,'À 4 ms exactement     '+(variant?'accepté':'refusé'),ink,15);
  result='Délai '+fmt(n)+' ms · '+(variant?'Au plus 4 ms':'Moins de 4 ms')+' · '+(ok?'Critère respecté':'Critère non respecté');
  reason='Placez le curseur à 4 ms et changez la consigne. Avec « moins de », l’égalité est refusée. Avec « au plus », elle est admise.';
 }
 return {svg:'<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+result+'" viewBox="0 0 600 '+height+'" font-family="DejaVu Sans, sans-serif">'+b+'</svg>',result,reason}
}
function diagram(id){
 const [question,caption,min,max,step,v]=discovery[id],seq=['filter','memo'].includes(id);
 const controls=seq?'<button data-op="prev">Précédent</button><button data-op="next">Étape suivante</button>':id==='eib'?Array.from({length:8},(_,i)=>'<button data-bitmask="'+(1<<(7-i))+'">b'+(7-i)+'</button>').join(''):'<label>'+caption+'<input autocomplete="off" spellcheck="false" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>';
 const alt={initial:'Décharger vers 0 V',campus:'Accepter aussi 4 ms',memo:'Pic au rang 3',tdr:'Court-circuit'}[id],a=explain(id,v);
 return '<figure data-demo="'+id+'"><figcaption>'+question+'</figcaption><div class="visual">'+a.svg+'</div><output>'+a.result+'</output><div class="democontrols">'+controls+(alt?'<label><input autocomplete="off" spellcheck="false" type="checkbox"> '+alt+'</label>':'')+'<button data-op="reset">Recommencer</button></div><p class="why">'+a.reason+'</p></figure>'
}
function wireDemos(){
 document.querySelectorAll('[data-demo]').forEach(el=>{
  const id=el.dataset.demo,[,,min,max,,init]=discovery[id],one=s=>el.querySelector(s),range=one('input[type=range]'),alt=one('input[type=checkbox]');
  let n=init;
  function show(){
   let a=explain(id,n,alt?.checked);
   one('.visual').innerHTML=a.svg;one('output').textContent=a.result;one('.why').textContent=a.reason;
   if(range)range.value=n;
   if(one('[data-op=prev]')){one('[data-op=prev]').disabled=n<=min;one('[data-op=next]').disabled=n>=max}
   el.querySelectorAll('[data-bitmask]').forEach(b=>b.setAttribute('aria-pressed',String(!!(n&Number(b.dataset.bitmask)))));
  }
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   if(b.dataset.bitmask)n^=Number(b.dataset.bitmask);
   else if(b.dataset.op==='reset'){n=['filter','memo'].includes(id)?0:init;if(alt)alt.checked=false}
   else n+=b.dataset.op==='next'?1:-1;
   show()
  });
  if(range)range.oninput=()=>{n=Number(range.value);show()};
  if(alt)alt.onchange=()=>{if(id==='memo'&&alt.checked)n=3;show()};
  show()
 })
}

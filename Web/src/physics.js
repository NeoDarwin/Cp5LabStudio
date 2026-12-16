(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.Physics=factory()})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  const c=3e8;
  const db=v=>20*Math.log10(Math.max(Math.abs(v),1e-12));
  const rc=(r,cap)=>({tau:r*cap,fc:1/(2*Math.PI*r*cap)});
  const rcGain=(f,tau)=>1/Math.sqrt(1+(2*Math.PI*f*tau)**2);
  const rcStep=(t,tau,v,initial=0)=>v+(initial-v)*Math.exp(-Math.max(t,0)/tau);
  const digitalGain=(a,b,f,fs)=>Math.abs(a)/Math.hypot(1-b*Math.cos(2*Math.PI*f/fs),b*Math.sin(2*Math.PI*f/fs));
  const threshold=(a,b,g,fs)=>{
    if(Math.abs(b)>=1||b<0)return null;
    if(b===0)return Math.abs(a)<=g?0:null;
    const q=(1+b*b-(a/g)**2)/(2*b);
    if(q>1)return 0;if(q< -1)return null;return Math.acos(q)*fs/(2*Math.PI);
  };
  const filter=(input,a,b,initial=0)=>{let y=initial;return input.map(x=>(y=a*x+b*y))};
  const dbm=mw=>10*Math.log10(mw);
  const mw=dbm=>10**(dbm/10);
  const wavelength=f=>c/f;
  const freeLoss=(f,d)=>20*Math.log10(4*Math.PI*d/wavelength(f));
  // Forme des sujets BTS CIEL : f en MHz, d en km (c arrondi à 3e8).
  const fsl=(fMHz,dKm)=>32.45+20*Math.log10(fMHz)+20*Math.log10(dKm);
  const link=({pe,ge=0,f,d,p,gr,sensitivity})=>{
    const pire=pe+ge,lambda=wavelength(f),alpha=freeLoss(f,d),pr=pire-alpha-p+gr,maxLoss=pire-p+gr-sensitivity;
    return {pire,lambda,alpha,pr,margin:pr-sensitivity,maxLoss,maxD:lambda/(4*Math.PI)*10**(maxLoss/20)};
  };
  const reflection=(z0,zl)=>zl===Infinity?1:(zl-z0)/(zl+z0);
  const tdr=({pvf,d,z0,zl})=>({v:c*pvf,delay:2*d/(c*pvf),gamma:reflection(z0,zl)});
  const bitsLSB=value=>Array.from({length:8},(_,i)=>(value>>i)&1);
  const eib=(value,baud=9600)=>{const bits=bitsLSB(value),parity=bits.reduce((a,b)=>a+b,0)%2;return {bits,parity,frame:[0,...bits,parity,1],quality:bits[5]===1,tb:1/baud,msb:value.toString(2).padStart(8,"0"),hex:value.toString(16).toUpperCase().padStart(2,"0")}};
  // Educational KNX TP1 waveform: idealized active negative pulse, recovery overshoot.
  const eibVoltage=(bit,frac)=>bit===1?29:frac<.333?24:frac<.666?29+5*Math.exp(-4*(frac-.333)):29;
  // Boucle inductive (sujet BTS CIEL 2025) : L = P·(N² + N) en µH, P périmètre en m.
  const loopL=(length,width,turns)=>2*(length+width)*(turns*turns+turns)*1e-6;
  const lcFreq=(l,cap)=>1/(2*Math.PI*Math.sqrt(l*cap));
  const loop=({length,width,turns,cap,drop=0})=>{
    const perimeter=2*(length+width),l0=loopL(length,width,turns),f0=lcFreq(l0,cap),l1=l0*(1-drop/100),f1=lcFreq(l1,cap);
    return {perimeter,l0,f0,l1,f1,df:f1-f0,rel:(f1-f0)/f0};
  };
  // Liaison série RS485 : trame UART (start, 8 bits LSB first, parité paire facultative, stop).
  const uartFrame=(value,parity=false)=>{const bits=bitsLSB(value),p=bits.reduce((a,b)=>a+b,0)%2;return [0,...bits,...(parity?[p]:[]),1]};
  // Convention du banc : 1 logique (repos) <=> A − B = +vd ; 0 logique <=> A − B = −vd ; mode commun 2,5 V.
  const rs485Levels=(bit,vd=2,common=2.5,noise=0)=>{const d=bit?vd:-vd;return {a:common+noise+d/2,b:common+noise-d/2,diff:d}};
  const baudCheck=(measuredTb,nominal=9600,tol=.05)=>{const rate=1/measuredTb,err=(rate-nominal)/nominal;return {rate,err,ok:Math.abs(err)<=tol}};
  const lineEcho=({d,v=2e8,z0=120,zl})=>({delay:2*d/v,gamma:reflection(z0,zl)});
  const loraSens={7:-123,8:-126,9:-129,10:-132,11:-134.5,12:-137};
  const loraSymbol=(sf,bw=125e3)=>2**sf/bw;
  const loraRate=(sf,bw=125e3,cr=1)=>sf*bw/2**sf*4/(4+cr);
  const loraAirtime=({sf,bw=125e3,cr=1,pl,preamble=8,crc=1,ih=0})=>{const ts=loraSymbol(sf,bw),de=ts>=16e-3?1:0,n=8+Math.max(Math.ceil((8*pl-4*sf+28+16*crc-20*ih)/(4*(sf-2*de)))*(cr+4),0);return {ts,de,symbols:n,preamble:(preamble+4.25)*ts,payload:n*ts,toa:(preamble+4.25)*ts+n*ts}};
  const quarterWave=f=>c/f/4;
  const lora=({pe,ge=0,cable=0,gr=0,obstacles=0,fMHz=868,dKm,sf,pl=25,duty=.01})=>{const pire=pe+ge-cable,loss=fsl(fMHz,dKm),pr=pire-loss-obstacles+gr,sens=loraSens[sf],margin=pr-sens,air=loraAirtime({sf,pl}),maxLoss=pire+gr-obstacles-sens;return {pire,loss,pr,sens,margin,ok:margin>=0,rate:loraRate(sf),...air,interval:air.toa/duty,maxD:10**((maxLoss-32.45-20*Math.log10(fMHz))/20),lambda:c/(fMHz*1e6),quarter:quarterWave(fMHz*1e6)}};
  const pt100=(t,r0=100,alpha=3.85e-3)=>r0*(1+alpha*t);
  const pt100Tol=(t,cls="B")=>cls==="A"?.15+.002*Math.abs(t):.3+.005*Math.abs(t);
  const loop420=(t,tmin,tmax)=>Math.min(20.5,Math.max(3.8,4+16*(t-tmin)/(tmax-tmin)));
  const adc=(u,vref,n)=>{const q=vref/2**n,code=Math.min(2**n-1,Math.max(0,Math.floor(u/q)));return {q,code,saturated:u>=vref}};
  const typeA=values=>{const n=values.length,mean=values.reduce((a,b)=>a+b,0)/n,s=Math.sqrt(values.reduce((a,v)=>a+(v-mean)**2,0)/(n-1));return {n,mean,s,u:s/Math.sqrt(n)}};
  const NOISE=[.8,-1.1,.3,1.6,-.4,-1.3,.6,-.2,1,-.9];
  const acquisition=({t,tmin=-50,tmax=50,shunt=250,bits=10,vref=5,broken=false,noise=0,cls="B"})=>{
   const sens=shunt*.016/(tmax-tmin),r=pt100(t),i=broken?0:loop420(t,tmin,tmax),u=i*1e-3*shunt,a=adc(u,vref,bits);
   const read=code=>tmin+((code+.5)*a.q/shunt*1e3-4)/16*(tmax-tmin);
   const readings=NOISE.map(k=>read(adc(loop420(t+k*noise,tmin,tmax)*1e-3*shunt,vref,bits).code));
   const A=typeA(readings),tol=pt100Tol(t,cls),uSensor=tol/Math.sqrt(3),uQ=a.q/Math.sqrt(12)/sens,uc=Math.sqrt(A.u**2+uSensor**2+uQ**2);
   return {r,i,u,...a,sens,resolution:a.q/sens,tRead:broken?NaN:read(a.code),fault:i<3.6,inRange:t>=tmin&&t<=tmax,readings,mean:A.mean,s:A.s,uA:A.u,tol,uSensor,uQ,uc,U:2*uc}};
  const dcPower=({it,eta=.94,cop=3,light=1})=>{const ups=it/eta,losses=ups-it,cooling=ups/cop,total=ups+cooling+light;return {ups,losses,cooling,light,total,pue:total/it}};
  const energyYear=(kw,price=.2,hours=8760)=>({kwh:kw*hours,cost:kw*hours*price});
  const poeBudget=({cams=0,aps=0,budget=370,camW=15.4,apW=30})=>{const used=cams*camW+aps*apW;return {used,free:budget-used,ratio:used/budget,ok:used<=budget}};
  const poeCable=(p=15.4,v=44,r=20)=>{const i=p/v,loss=r*i*i;return {i,loss,pd:p-loss}};
  const autonomy=({capacity,derate=.8,sleep,tx,ttx,interval})=>{const iavg=(tx*ttx+sleep*1e-3*(interval-ttx))/interval,hours=capacity*derate/iavg;return {iavg,hours,years:hours/8760,duty:ttx/interval}};
  const fiberTypes={"1310":{att:.35,n1:1.468,label:"Monomode OS2 · 1 310 nm"},"1550":{att:.22,n1:1.468,label:"Monomode OS2 · 1 550 nm"},"850":{att:3,n1:1.48,label:"Multimode OM3 · 850 nm"}};
  const fiberBudget=({pe,sens,km,att,connectors=2,splices=0,conLoss=.5,spliceLoss=.1,aging=3})=>{const fiber=km*att,con=connectors*conLoss,spl=splices*spliceLoss,loss=fiber+con+spl,pr=pe-loss,margin=pr-sens-aging;return {fiber,con,spl,loss,pr,margin,ok:margin>=0,maxKm:Math.max(0,(pe-sens-aging-con-spl)/att)}};
  const numAperture=(n1,n2)=>{const na=Math.sqrt(Math.max(0,n1*n1-n2*n2));return {na,accept:Math.asin(Math.min(1,na))*180/Math.PI,critical:Math.asin(Math.min(1,n2/n1))*180/Math.PI}};
  const otdr=(km,n=1.468)=>({v:c/n,delay:2*km*1e3*n/c});
  const pwm=(duty,u=12)=>({mean:duty*u,rms:Math.sqrt(duty)*u});
  const nonInverting=(r1,r2)=>1+r2/r1;
  const linearReg=(ue,us,i)=>({pd:(ue-us)*i,eta:us/ue,pin:ue*i});
  const fanLoop=({tamb=25,power=600,kp=.1,setpoint=35,rth0=.05,gain=3,tau=120,tmax=900,dt=1,dmin=.2})=>{const rth=d=>rth0/(1+gain*d);let t=tamb,series=[],duty=dmin;for(let k=0;k<=tmax;k+=dt){duty=Math.min(1,Math.max(dmin,kp*(t-setpoint)));const tinf=tamb+power*rth(duty);t+=(tinf-t)*dt/tau;series.push([k,t,duty])}const last=series[series.length-1];return {series,final:last[1],duty:last[2],error:last[1]-setpoint}};
  // Mesures réelles (Web Serial) : une ligne « t;v1;v2 » (séparateur ; tabulation ou virgule), décimales à point ou à virgule.
  const serialLine=text=>{const l=String(text).trim();if(!l||l[0]==="#")return null;const cells=/[;\t]/.test(l)?l.split(/[;\t]/).map(c=>c.trim().replace(",",".")):l.split(/,|\s+/);const v=cells.filter(c=>c!=="").map(Number);return v.length&&v.every(Number.isFinite)?v:null};
  const rcTauFit=points=>{if(points.length<8)return null;const t0=points[0][0],v0=points[0][1],k=Math.max(3,Math.floor(points.length/10)),vf=points.slice(-k).reduce((a,p)=>a+p[1],0)/k;if(Math.abs(vf-v0)<.05)return null;const target=v0+.632*(vf-v0),up=vf>v0;const i=points.findIndex(p=>up?p[1]>=target:p[1]<=target);if(i<1)return null;const [ta,va]=points[i-1],[tb,vb]=points[i],t63=ta+(target-va)*(tb-ta)/(vb-va);return {v0,vf,target,t63,tau:t63-t0}};
  // Diagramme de rayonnement d'un dipôle λ/2 (ou d'un monopôle λ/4 sur plan de masse, demi-espace supérieur) : θ angle par rapport à l'axe de l'antenne.
  const dipole=theta=>{const s=Math.sin(theta);return Math.abs(s)<1e-9?0:Math.abs(Math.cos(Math.PI/2*Math.cos(theta))/s)};
  const antennaTilt=(tiltDeg,floor=-20)=>{const theta=(90-tiltDeg)*Math.PI/180,f=dipole(theta);return {theta:90-tiltDeg,field:f,db:Math.max(floor,20*Math.log10(Math.max(f,1e-12)))}};
  // Modulations numériques : nombre de bits par symbole, débit, encombrement, constellation, capacité de Shannon, OFDM.
  // S/B minimal : valeurs indicatives pour un taux d'erreur faible, codage correcteur compris (ordre de grandeur Wi-Fi et modems radio).
  const modTypes={ask:{label:"ASK (tout ou rien)",bits:1,snr:14,kind:"ask"},fsk:{label:"2-FSK",bits:1,snr:11,kind:"fsk"},bpsk:{label:"BPSK",bits:1,snr:7,kind:"psk"},qpsk:{label:"QPSK",bits:2,snr:10,kind:"psk"},
   qam16:{label:"16-QAM",bits:4,snr:17,kind:"qam"},qam64:{label:"64-QAM",bits:6,snr:24,kind:"qam"},qam256:{label:"256-QAM",bits:8,snr:30,kind:"qam"},qam1024:{label:"1024-QAM",bits:10,snr:36,kind:"qam"}};
  const snrLin=dbv=>10**(dbv/10);
  const shannon=(bw,snrDb)=>bw*Math.log2(1+snrLin(snrDb));
  // Encombrement : filtre en cosinus surélevé de retombée β ; la FSK ajoute l'excursion 2Δf (Δf = R/2).
  const modBandwidth=(type,rs,beta=.25)=>modTypes[type].kind==="fsk"?rs+(1+beta)*rs:(1+beta)*rs;
  const modLink=({type,rs,bw,snr,beta=.25})=>{const m=modTypes[type],rate=m.bits*rs,occ=modBandwidth(type,rs,beta),cap=shannon(bw,snr);
   return {...m,states:2**m.bits,rate,occ,fits:occ<=bw,cap,eff:rate/occ,margin:snr-m.snr,ok:occ<=bw&&snr>=m.snr,maxRs:m.kind==="fsk"?bw/(2+beta):bw/(1+beta)}};
  // Constellation normalisée à une énergie moyenne par symbole de 1.
  const constellation=type=>{const m=modTypes[type];let p;
   if(m.kind==="ask")p=[[0,0],[1,0]];else if(m.kind==="fsk")p=[];else if(m.kind==="psk")p=Array.from({length:2**m.bits},(_,k)=>[Math.cos(Math.PI*(2*k+(m.bits===2?1:0))/2**m.bits),Math.sin(Math.PI*(2*k+(m.bits===2?1:0))/2**m.bits)]);
   else{const s=2**(m.bits/2);p=[];for(let i=0;i<s;i++)for(let q=0;q<s;q++)p.push([2*i-s+1,2*q-s+1])}
   const es=p.length?p.reduce((a,[i,q])=>a+i*i+q*q,0)/p.length:1;return p.map(([i,q])=>[i/Math.sqrt(es),q/Math.sqrt(es)])};
  // Nuage de points reçus : bruit gaussien de variance Es/(2·S/B) par axe (générateur reproductible).
  const noisyConstellation=(type,snrDb,n=400,seed=7)=>{const pts=constellation(type);if(!pts.length)return [];let a=seed>>>0;const u=()=>{a=(a*1664525+1013904223)>>>0;return (a+.5)/4294967296};
   const sd=Math.sqrt(1/(2*snrLin(snrDb))),g=()=>Math.sqrt(-2*Math.log(u()))*Math.cos(2*Math.PI*u());return Array.from({length:n},(_,k)=>{const [i,q]=pts[k%pts.length];return [i+sd*g(),q+sd*g()]})};
  // Signal modulé pour une suite de bits : s(t) = I·cos(2π·fc·t) − Q·sin(2π·fc·t) ; t en durées de symbole, fc = cycles par symbole.
  const modSymbols=(type,bits)=>{const m=modTypes[type],pts=constellation(type),out=[];for(let k=0;k+m.bits<=bits.length;k+=m.bits){const v=bits.slice(k,k+m.bits).reduce((a,b)=>2*a+b,0);out.push({v,iq:pts[v]||null})}return out};
  const modWave=(type,bits,t,fc=2)=>{const m=modTypes[type],syms=modSymbols(type,bits),k=Math.min(syms.length-1,Math.max(0,Math.floor(t))),s=syms[k];if(!s)return 0;
   if(m.kind==="fsk")return Math.sin(2*Math.PI*(s.v?fc+1:fc)*t);const [i,q]=s.iq;return i*Math.cos(2*Math.PI*fc*t)-q*Math.sin(2*Math.PI*fc*t)};
  // Débit OFDM (Wi-Fi 6, 802.11ax) : sous-porteuses de données × bits × rendement du code / durée de symbole (12,8 µs + 0,8 µs de garde).
  const ofdmCarriers={"20":234,"40":468,"80":980};
  const ofdmRate=({width="20",bits,code=5/6,ts=13.6e-6,streams=1})=>({nsc:ofdmCarriers[width],rate:ofdmCarriers[width]*bits*code*streams/ts});
  // Antenne directive : gain estimé depuis les angles d'ouverture à −3 dB (rendement η), atténuation hors axe (modèle parabolique plafonné).
  const beamGain=(thH,thV,eta=.7)=>10*Math.log10(eta*41253/(Math.min(thH,360)*thV));
  const offAxis=(phi,thH,floor=20)=>thH>=360?0:Math.min(floor,12*(phi/thH)**2);
  // Propagation : modèle log-distance, référence 1 m en espace libre ; n = 2 en espace libre, 3 à 4 en ville.
  const pathLoss=(dM,fHz,n=2)=>freeLoss(fHz,1)+10*n*Math.log10(Math.max(dM,1));
  const coaxTypes={rg58:{label:"RG58",att:50},rg213:{label:"RG213",att:22},lmr400:{label:"LMR-400",att:12.8}};
  // Adaptation d'impédance (charge résistive) : coefficient de réflexion, ROS, affaiblissement de réflexion, pertes de désadaptation.
  const mismatch=(zl,z0=50)=>{const g=Math.abs((zl-z0)/(zl+z0));return {gamma:g,vswr:(1+g)/(1-g),rl:g<1e-9?Infinity:-20*Math.log10(g),ml:g<1e-9?0:-10*Math.log10(1-g*g),reflected:g*g}};
  const urbanLink=({pe=14,ge=0,thH,thV,phi=0,dKm,f=868e6,n=3.5,zl=50,coax="lmr400",len=10,sf=7,margin=10})=>{const gr=beamGain(thH,thV),off=offAxis(phi,thH),mm=mismatch(zl),cable=coaxTypes[coax].att*len/100,
   pl=pathLoss(dKm*1e3,f,n),pr=pe+ge+gr-off-mm.ml-cable-pl,sens=loraSens[sf],m=pr-sens,budget=pe+ge+gr-off-mm.ml-cable-sens-margin,dmax=10**((budget-freeLoss(f,1))/(10*n))/1e3;
   return {gr,off,mm,cable,pl,pr,sens,margin:m,ok:m>=margin,dmax,fsl1:freeLoss(f,1)}};
  // Convoyeur : moteur à courant continu alimenté par un hacheur (pont en H), réducteur et tambour d'entraînement.
  const dcMotor=({u,k=.12,r=.8,torque})=>{const i=torque/k,e=u-r*i,w=e/k;return {i,e,w,rpm:w*60/(2*Math.PI),pa:u*i,pu:torque*Math.max(w,0),pj:r*i*i,eta:u*i>0?torque*Math.max(w,0)/(u*i):0}};
  const chopper=({alpha,u,l,f})=>({mean:alpha*u,ripple:alpha*(1-alpha)*u/(l*f),period:1/f});
  const conveyor=({alpha,ubus=48,mass,mu=.04,f0=10,radius=.05,ratio=20,etaG=.9,k=.12,r=.8,l=2e-3,fc=20e3,dir=1})=>{const force=mu*mass*9.81+f0,cDrum=force*radius,cm=cDrum/(ratio*etaG),ch=chopper({alpha,u:ubus,l,f:fc}),m=dcMotor({u:ch.mean,k,r,torque:cm}),v=Math.max(0,m.w)*radius/ratio;
   return {force,cDrum,cm,ch,m,v:dir*v,speed:v,pBelt:force*v,etaTot:ch.mean*m.i>0?force*v/(ch.mean*m.i):0,alphaFor:vt=>(k*vt*ratio/radius+r*cm/k)/ubus}};
  const stepper=({steps=200,micro=1,f})=>({angle:360/(steps*micro),rpm:60*f/(steps*micro),t90:steps*micro/4/f});
  const servo=pulseMs=>Math.max(0,Math.min(180,180*(pulseMs-1)));
  // Régulation PID d'une zone de four : procédé du 3e ordre G(p) = K/(1 + τp)³, correcteur C(p) = Kp(1 + 1/(Ti·p) + Td·p).
  // Simulation (Euler) d'un échelon de consigne, dérivée sur la mesure filtrée, commande limitée, anti-emballement de l'intégrale.
  const pidStep=({kp,ti=Infinity,td=0,K=2,tau=15,step=30,tmax=400,dt=.05,umin=-50,umax=50,nf=10})=>{let x1=0,x2=0,x3=0,integ=0,df=0,yPrev=0,series=[],u=0;
   for(let k=0,t=0;t<=tmax+1e-9;k++,t=k*dt){const y=x3,e=step-y,dy=(y-yPrev)/dt;yPrev=y;const tf=td>0?td/nf:0;df=tf>0?df+(dy-df)*dt/(tf+dt):0;
    const raw=kp*(e+(Number.isFinite(ti)?integ/ti:0)-td*df);u=Math.min(umax,Math.max(umin,raw));if(Number.isFinite(ti)&&(raw===u||Math.sign(e)!==Math.sign(raw)))integ+=e*dt;
    if(k%Math.round(.5/dt)===0)series.push([t,y,u]);x1+=(K*u-x1)*dt/tau;x2+=(x1-x2)*dt/tau;x3+=(x2-x3)*dt/tau}
   const ys=series.map(p=>p[1]),final=ys[ys.length-1],peak=Math.max(...ys),over=Math.max(0,100*(peak-step)/step);let t5=0;for(let i=series.length-1;i>=0;i--)if(Math.abs(series[i][1]-step)>.05*step){t5=series[Math.min(series.length-1,i+1)][0];break}
   return {series,final,error:step-final,peak,over,t5,settled:t5<tmax-1}};
  // Boucle ouverte L(jω) = C(jω)·G(jω), dérivée filtrée Td·p/(1 + Td·p/N) comme dans la simulation ; phase continue (déroulée).
  const pidLoop=({kp,ti=Infinity,td=0,K=2,tau=15,nf=10},w)=>{const iw=Number.isFinite(ti)?-1/(w*ti):0,dr=td>0?(w*td)/(1+(w*td/nf)**2):0,di=td>0?(w*td)**2/nf/(1+(w*td/nf)**2):0,cr=kp*(1+di),ci=kp*(iw+dr);
   const mag=K*Math.hypot(cr,ci)/(1+(w*tau)**2)**1.5,arg=Math.atan2(ci,cr)-3*Math.atan(w*tau);return {mag,db:20*Math.log10(mag),deg:arg*180/Math.PI}};
  const pidMargins=o=>{const bis=(lo,hi,f)=>{for(let k=0;k<60;k++){const m=Math.sqrt(lo*hi);f(m)?hi=m:lo=m}return Math.sqrt(lo*hi)};let wc=null,w180=null,prev=1e-4;
   for(let e=-4+.01;e<=1;e+=.01){const w=10**e,a=pidLoop(o,prev),b=pidLoop(o,w);
    if(wc===null&&a.mag>=1&&b.mag<1)wc=bis(prev,w,x=>pidLoop(o,x).mag<1);if(w180===null&&a.deg>-180&&b.deg<=-180)w180=bis(prev,w,x=>pidLoop(o,x).deg<=-180);prev=w}
   const pm=wc===null?null:180+pidLoop(o,wc).deg,gm=w180===null?Infinity:-pidLoop(o,w180).db;return {wc,w180,pm,gm,stable:(pm===null||pm>0)&&gm>0}};
  const zieglerNichols=({K=2,tau=15}={})=>{const ku=8/K,wu=Math.sqrt(3)/tau,tu=2*Math.PI/wu;return {ku,tu,pid:{kp:.6*ku,ti:tu/2,td:tu/8},pi:{kp:.45*ku,ti:tu/1.2}}};
  // Analyse vibratoire : signal d'une pompe, filtre anti-repliement de Butterworth du 2e ordre (Sallen-Key), moyenne glissante (RIF), FFT.
  const butter2=(f,fc,q=Math.SQRT1_2)=>{const x=f/fc;return 1/Math.sqrt((1-x*x)**2+(x/q)**2)};
  const sallenKey=(r,c1,c2)=>({fc:1/(2*Math.PI*r*Math.sqrt(c1*c2)),q:.5*Math.sqrt(c1/c2)});
  const movingAvg=(f,m,fe)=>{if(m<=1)return 1;const s=Math.sin(Math.PI*f/fe);return Math.abs(s)<1e-12?1:Math.abs(Math.sin(Math.PI*f*m/fe)/(m*s))};
  const aliasFreq=(f,fe)=>Math.abs(f-Math.round(f/fe)*fe);
  const pumpLines=({rpm=1480,blades=6,teeth=26,bpfo=3.58,fault=false})=>{const fr=rpm/60;return [{name:"Rotation 1×",f:fr,a:1},{name:"Désalignement 2×",f:2*fr,a:.4},{name:"Défaut de bague externe",f:bpfo*fr,a:fault?.6:.04,defect:true},{name:"Passage des aubes",f:blades*fr,a:.5},{name:"Engrènement du réducteur",f:teeth*fr,a:.3,gear:true}]};
  const fft=re=>{const n=re.length,im=new Float64Array(n),x=Float64Array.from(re);for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[x[i],x[j]]=[x[j],x[i]]}}
   for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const p=i+k,q=p+len/2,tr=x[q]*cr-im[q]*ci,ti=x[q]*ci+im[q]*cr;x[q]=x[p]-tr;im[q]=im[p]-ti;x[p]+=tr;im[p]+=ti;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}
   return Array.from({length:n/2},(_,k)=>Math.hypot(x[k],im[k]))};
  const vibration=({fe,n,lines,aa=false,fc=250,taps=1,hann=true,noise=.02})=>{let a=12345;const u=()=>{a=(a*1103515245+12345)>>>0;return a/4294967296-.5};
   const g=l=>(aa?butter2(l.f,fc):1),raw=Array.from({length:n+taps},(_,k)=>lines.reduce((s,l,i)=>s+l.a*g(l)*Math.sin(2*Math.PI*l.f*k/fe+i),0)+noise*u()),
    x=Array.from({length:n},(_,k)=>{let s=0;for(let j=0;j<taps;j++)s+=raw[k+taps-1-j];return s/taps}),w=x.map((v,k)=>hann?v*(.5-.5*Math.cos(2*Math.PI*k/(n-1))):v),
    mag=fft(w).map(v=>v*2/(hann?n*.5:n)),df=fe/n,peak=f=>{const k=Math.round(aliasFreq(f,fe)/df);let m=0;for(let j=Math.max(0,k-2);j<=Math.min(mag.length-1,k+2);j++)m=Math.max(m,mag[j]);return m};
   return {x,mag,df,nyq:fe/2,lines:lines.map(l=>({...l,seen:aliasFreq(l.f,fe),aliased:l.f>fe/2,gain:g(l)*movingAvg(l.f,taps,fe),amp:peak(l.f)}))}};
  // Mesure de courant d'un départ : puissances en régime sinusoïdal, capteur à effet Hall, conditionnement par AOP, CAN à approximations successives.
  const acPower=({p,v=230,pf=1})=>{const i=p/(v*pf),s=v*i,phi=Math.acos(Math.min(1,pf));return {i,s,q:s*Math.sin(phi),phi:phi*180/Math.PI,ipk:i*Math.SQRT2}};
  const hall=(i,{sens=.04,offset=2.5,vcc=5}={})=>Math.min(vcc,Math.max(0,offset+sens*i));
  // Montages : suiveur, non inverseur (G = 1 + R2/R1), soustracteur référé à 1,65 V : Vs = 1,65 + (R2/R1)(Ve − 2,5). Sortie limitée par l'alimentation 0–3,3 V.
  const opampOut=(ve,{mode="follower",k=1,vdd=3.3,vref=1.65,offset=2.5})=>{const raw=mode==="follower"?ve:mode==="noninv"?(1+k)*ve:vref+k*(ve-offset);return {raw,out:Math.min(vdd,Math.max(0,raw)),sat:raw>vdd||raw<0}};
  const opampGain=(mode,k)=>mode==="noninv"?1+k:mode==="diff"?k:1;
  const sar=(vin,{bits=12,vref=3.3}={})=>{let code=0;const steps=[];for(let b=bits-1;b>=0;b--){const trial=code|(1<<b),vt=trial*vref/2**bits,keep=vin>=vt;steps.push({bit:b,trial:vt,keep});if(keep)code=trial}return {code,steps,q:vref/2**bits,v:code*vref/2**bits}};
  const currentChain=({p,pf,mode,k,v=230,sens=.04,bits=12,vdd=3.3,breaker=32})=>{const a=acPower({p,v,pf}),g=opampGain(mode,k),hi=opampOut(hall(a.ipk,{sens}),{mode,k,vdd}),lo=opampOut(hall(-a.ipk,{sens}),{mode,k,vdd}),lsb=vdd/2**bits;
   return {...a,g,vmax:hi.raw,vmin:lo.raw,sat:hi.sat||lo.sat,lsb,res:lsb/(g*sens),limit:.8*breaker,ok:a.i<=.8*breaker}};
  return {acPower,hall,opampOut,opampGain,sar,currentChain,butter2,sallenKey,movingAvg,aliasFreq,pumpLines,fft,vibration,pidStep,pidLoop,pidMargins,zieglerNichols,dcMotor,chopper,conveyor,stepper,servo,beamGain,offAxis,pathLoss,coaxTypes,mismatch,urbanLink,modTypes,snrLin,shannon,modBandwidth,modLink,constellation,noisyConstellation,modSymbols,modWave,ofdmCarriers,ofdmRate,dipole,antennaTilt,serialLine,rcTauFit,fiberTypes,fiberBudget,numAperture,otdr,pwm,nonInverting,linearReg,fanLoop,dcPower,energyYear,poeBudget,poeCable,autonomy,pt100,pt100Tol,loop420,adc,typeA,acquisition,loraSens,loraSymbol,loraRate,loraAirtime,quarterWave,lora,uartFrame,rs485Levels,baudCheck,lineEcho,loopL,lcFreq,loop,c,db,rc,rcGain,rcStep,digitalGain,threshold,filter,dbm,mw,wavelength,freeLoss,fsl,link,reflection,tdr,bitsLSB,eib,eibVoltage};
});

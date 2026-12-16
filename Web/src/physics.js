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
  return {uartFrame,rs485Levels,baudCheck,lineEcho,loopL,lcFreq,loop,c,db,rc,rcGain,rcStep,digitalGain,threshold,filter,dbm,mw,wavelength,freeLoss,fsl,link,reflection,tdr,bitsLSB,eib,eibVoltage};
});

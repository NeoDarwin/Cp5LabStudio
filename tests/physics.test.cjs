const assert=require("node:assert/strict");const P=require("../Web/src/physics.js");let count=0;
const close=(actual,want,tol=1e-8)=>{assert.ok(Math.abs(actual-want)<=tol,actual+" != "+want);count++};
const eq=(a,b)=>{assert.deepEqual(a,b);count++};
let rc=P.rc(10000,100e-9);close(rc.tau,.001);close(rc.fc,159.154943,1e-5);close(P.rcStep(rc.tau,rc.tau,5),3.1606028,1e-6);close(P.rcGain(rc.fc,rc.tau),1/Math.sqrt(2));close(P.rcStep(0,.001,5,3),3);close(P.rcStep(.003,.001,1,5),1+4*Math.exp(-3));
close(P.digitalGain(.112,.888,0,10000),1);close(P.digitalGain(.112,.888,2000,10000),.1005899284);close(P.digitalGain(.112,.888,2500,10000),.0837467975);close(P.threshold(.112,.888,.1,10000),2013.803851,1e-5);eq(P.threshold(.1,1.01,.1,10000),null);close(P.filter([10,10],.112,.888)[0],1.12);close(P.filter([10,10],.112,.888)[1],2.11456);close(P.filter(Array(200).fill(10),.112,.888).at(-1),10,1e-8);
close(P.dbm(100),20);close(P.mw(20),100);close(P.wavelength(2.4e9),.125);let l=P.link({pe:20,f:2.4e9,d:79,p:20,gr:4,sensitivity:-74});close(l.maxLoss,78);close(l.maxD,79.0103,.02);close(l.pr,-74,.01);let l2=P.link({pe:20,f:5e9,d:79,p:20,gr:4,sensitivity:-74});assert.ok(l2.maxD<l.maxD);count++;
close(P.reflection(100,0),-1);close(P.reflection(100,Infinity),1);close(P.reflection(100,100),0);let t=P.tdr({pvf:.64,d:10,z0:100,zl:0});close(t.delay*1e9,104.166667,1e-6);close(t.v,192e6);close(t.v*104e-9/2,9.984);
let e=P.eib(188);eq(e.bits,[0,0,1,1,1,1,0,1]);eq(e.msb,"10111100");eq(e.hex,"BC");eq(e.parity,1);eq(e.quality,true);close(e.tb*1e6,104.166667,1e-6);eq(P.eib(0).quality,false);eq(P.eib(0).parity,0);eq(P.eibVoltage(1,0.2),29);eq(P.eibVoltage(0,0.1),24);
console.log(count+" contrôles physiques PASS");

// Orthographic CPU rasterizer, no network or graphics library required.
function viewer(lab){
 const box=$('#viewer'), cv=box.querySelector('canvas'), g=cv.getContext('2d'),pins=$('#pins'),s=document.createElement('script');
 let data,parts,angle=.33,pitch=.47,zoom=1,selected=0,xray=false,frame=0,dead=false,drag;
 const choose=i=>{selected=i;document.querySelectorAll('[data-spot]').forEach((btn,j)=>{btn.classList.toggle('picked',i===j);$('#spot'+j).hidden=i!==j});schedule()};
 pins.innerHTML=lab.spots.map(([n],i)=>'<button aria-label="'+n+'" class="pin">'+(i+1)+'</button>').join('');
 document.querySelectorAll('[data-spot]').forEach((el,i)=>el.onclick=pins.children[i].onclick=()=>choose(i));
 function schedule(){if(!frame&&!dead)frame=requestAnimationFrame(draw)}
 function draw(){
  frame=0;if(!data||dead)return;
  const w=cv.width=Math.min(1380,Math.round(box.clientWidth*1.7)),h=cv.height=Math.round(w*box.clientHeight/box.clientWidth);if(!w||!h)return;
  const ca=Math.cos(angle),sa=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch),scale=Math.min(w/8.9,h/6.4)*zoom,aim=data.anchors[selected],k=Math.min(.92,Math.max(0,zoom-1));
  function proj(x,y,z){x-=aim[0]*k;y-=aim[1]*k;z-=1.23+(aim[2]-1.23)*k;const d=-sa*x+ca*y;return [w*.5+scale*(ca*x+sa*y),h*.51-scale*(sp*d+cp*z),d*cp-z*sp]}
  const pixels=g.createImageData(w,h),colors=new Uint32Array(pixels.data.buffer),depth=new Float32Array(w*h).fill(1e5);
  for(const [zone,v,tris] of parts){
   const pts=[];for(let i=0;i<v.length;i+=3)pts.push(proj(v[i],v[i+1],v[i+2]));
   for(let j=0;j<tris.length;j+=4){
    let [x,y,z]=pts[tris[j]], [bx,by,bz]=pts[tris[j+1]], [cx,cy,cz]=pts[tris[j+2]];
    const left=Math.max(0,Math.ceil(Math.min(x,bx,cx))),right=Math.min(w-1,Math.floor(Math.max(x,bx,cx))),top=Math.max(0,Math.ceil(Math.min(y,by,cy))),bottom=Math.min(h-1,Math.floor(Math.max(y,by,cy)));
    bx-=x;by-=y;bz-=z;cx-=x;cy-=y;cz-=z;const det=bx*cy-cx*by;
    if(det>=-.00001)continue;
    const ghost=xray&&zone!==selected,col=ghost?0x477d614a:tris[j+3],offset=xray&&zone===selected?-30:0;
    for(let py=top;py<=bottom;py++){
     let u=((left-x)*cy-(py-y)*cx)/det,t=((py-y)*bx-(left-x)*by)/det;
     for(let px=left;px<=right;px++,u+=cy/det,t-=by/det){
      if(u<-.00001||t<-.00001||u+t>1.00001)continue;
      let p=py*w+px,q=z+u*bz+t*cz+offset;
      if(q<depth[p]){depth[p]=q;colors[p]=col}
     }
    }
   }
  }
  g.putImageData(pixels,0,0);
  data.anchors.forEach((v,i)=>{const [x,y]=proj(...v),a=pins.children[i];a.style.left=x/w*100+'%';a.style.top=y/h*100+'%';a.classList.toggle('picked',selected===i);a.hidden=(xray&&i!==selected)||x<0||x>w||y<0||y>h})
 }
 function turn(u,v,d){angle+=u;pitch=Math.max(.08,Math.min(1.48,pitch+v));zoom=Math.min(3,Math.max(.7,zoom+d));schedule()}
 cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(drag){turn((drag[0]-e.clientX)*.009,(e.clientY-drag[1])*.007,0);drag=[e.clientX,e.clientY]}};
 cv.onlostpointercapture=()=>drag=null;
 cv.onkeydown=e=>{const a={ArrowLeft:[-.12,0,0],ArrowRight:[.12,0,0],ArrowUp:[0,.09,0],ArrowDown:[0,-.09,0],'+':[0,0,.2],'-':[0,0,-.2]}[e.key];if(a){e.preventDefault();turn(...a)}};
 $('#plus').onclick=()=>turn(0,0,.3);$('#minus').onclick=()=>turn(0,0,-.3);
 $('#center').onclick=()=>{angle=.33;pitch=.47;zoom=1;xray=false;$('#xr').classList.remove('picked');schedule()};
 $('#xr').onclick=()=>{xray=!xray;$('#xr').classList.toggle('picked',xray);schedule()};
 const observer=new ResizeObserver(schedule);observer.observe(box);choose(0);
 s.onload=()=>{
  if(dead)return;data=window.model;const zones=[...new Set(data.parts.map(p=>p[0]))].filter(n=>n!=='Socle');
  parts=data.parts.map(([name,color,v,indices])=>{
   const tris=[],rgb=color.match(/../g).map(x=>parseInt(x,16));
   for(let j=0;j<indices.length;j+=3){
    const [a,b,c]=indices.slice(j,j+3),vec=i=>[0,1,2].map(n=>v[i*3+n]-v[a*3+n]),[x,y,z]=vec(b),[r,t,u]=vec(c);
    const nx=y*u-z*t,ny=z*r-x*u,nz=x*t-y*r,light=.72+.37*(-.34*nx-.5*ny+.84*nz)/(Math.hypot(nx,ny,nz)||1);
    const [R,G,B]=rgb.map(n=>Math.min(255,Math.round(n*light+4)));tris.push(a,b,c,0xff000000|(B<<16)|(G<<8)|R)
   }return [zones.indexOf(name),v,tris]
  });box.style.backgroundImage='radial-gradient(ellipse at 50% 63%,#526f8b,#14263e 79%)';schedule()
 };
 s.onerror=()=>{$('#gesture').textContent='Vue fixe. Consultez les équipements dans la liste.';pins.hidden=true;$('.tools').hidden=true};
 s.src='models/'+lab.id+'.js';document.body.appendChild(s);
 return ()=>{dead=true;observer.disconnect();cancelAnimationFrame(frame);s.remove()}
}

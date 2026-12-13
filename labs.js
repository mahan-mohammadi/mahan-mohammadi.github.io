/* Independent browser experiments. No third-party simulation runtime. */
(() => {
  'use strict';
  const W=720,H=420,TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rand=(a,b)=>a+Math.random()*(b-a);
  const colors=['#b5cbd0','#d3a887','#7c9a9d','#acb996','#e4b66f','#c17a69'];
  const dot=(g,x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
  const line=(g,x,y,X,Y,color,width=1)=>{g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();};
  const bg=g=>{g.fillStyle='#191b1a';g.fillRect(0,0,W,H);g.strokeStyle='#2c302d';g.lineWidth=1;g.beginPath();for(let x=0;x<W;x+=36){g.moveTo(x,0);g.lineTo(x,H);}for(let y=0;y<H;y+=36){g.moveTo(0,y);g.lineTo(W,y);}g.stroke();};
  const label=(g,s,x,y)=>{g.fillStyle='#a9b1d6';g.font='12px monospace';g.fillText(s,x,y);};
  function setup(key,create){
    const panel=document.getElementById('panel-'+key), c=document.getElementById('sim-'+key), g=c.getContext('2d');
    const el=s=>document.getElementById(key+'-'+s), reduced=matchMedia('(prefers-reduced-motion: reduce)'), p={x:W/2,y:H/2,inside:false,down:false,vx:0,vy:0};
    let paused=reduced.matches, visible=true, last=0, sim, dirty=true;
    const api={g,p,a:()=>+el('a').value,b:()=>+el('b').value,info:s=>{if(el('info').textContent!==s)el('info').textContent=s;}};
    const pause=()=>{el('pause').textContent=paused?'Resume':'Pause';el('pause').setAttribute('aria-pressed',String(paused));};
    function draw(){sim.draw();dirty=false;}
    function reset(){sim=create(api); dirty=true;draw();}
    function action(){sim.action?.();dirty=true;if(paused)draw();}
    function coords(e){const r=c.getBoundingClientRect(), x=clamp((e.clientX-r.left)*W/r.width,0,W), y=clamp((e.clientY-r.top)*H/r.height,0,H);p.vx=x-p.x;p.vy=y-p.y;p.x=x;p.y=y;}
    c.addEventListener('pointerenter',e=>{coords(e);p.inside=true;});
    c.addEventListener('pointerleave',()=>{p.inside=false;});
    c.addEventListener('pointerdown',e=>{coords(e);p.down=true;p.inside=true;p.vx=p.vy=0;c.setPointerCapture(e.pointerId);sim.down?.();dirty=true;if(paused)draw();});
    c.addEventListener('pointermove',e=>{coords(e);p.inside=true;sim.move?.();dirty=true;if(paused)draw();});
    function release(){if(p.down){p.down=false;sim.up?.();dirty=true;if(paused)draw();}}
    c.addEventListener('pointerup',release);c.addEventListener('pointercancel',release);c.addEventListener('lostpointercapture',release);
    c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action();}});
    for(const k of ['a','b'])el(k).addEventListener('input',()=>{el(k+'v').textContent=el(k).value;sim.change?.(k);dirty=true;if(paused)draw();});
    el('action').addEventListener('click',action);el('reset').addEventListener('click',()=>{if(sim.reset){sim.reset();draw();}else reset();});el('pause').addEventListener('click',()=>{paused=!paused;pause();last=0;});
    reduced.addEventListener?.('change',e=>{if(e.matches){paused=true;pause();}});
    if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;}).observe(c);
    reset();pause();
    function tick(now){requestAnimationFrame(tick);if(panel.hidden||document.hidden||!visible){last=0;return;}if(paused){if(dirty)draw();return;}if(last&&now-last<1000/45)return;const dt=last?Math.min((now-last)/16.667,2):1;last=now;sim.step(dt);draw();}
    requestAnimationFrame(tick);
  }
  const factories={
    momentum({g,p,a,b,info}){
      const disks=Array.from({length:9},(_,i)=>({x:110+(i%3)*240,y:75+Math.floor(i/3)*130,vx:rand(-2,2),vy:rand(-2,2),r:18+i%3*7,m:(18+i%3*7)**2,color:colors[i%6]}));let held=null;
      function kick(x,y){for(const d of disks){let dx=d.x-x,dy=d.y-y,r=Math.hypot(dx,dy);if(r<1){dx=1;r=1;}let f=a()*Math.max(0,1-r/300);d.vx+=dx/r*f;d.vy+=dy/r*f;}}
      return {down(){held=disks.find(d=>Math.hypot(d.x-p.x,d.y-p.y)<d.r+8);if(!held)kick(p.x,p.y);},move(){if(held&&p.down){held.x=clamp(p.x,held.r,W-held.r);held.y=clamp(p.y,held.r,H-held.r);}},up(){if(held){held.vx=clamp(p.vx,-18,18);held.vy=clamp(p.vy,-18,18);held=null;}},action(){kick(W/2,H/2);},step(dt){const e=b()/100;for(const d of disks){if(d===held)continue;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=.999**dt;d.vy*=.999**dt;if(d.x<d.r||d.x>W-d.r){d.x=clamp(d.x,d.r,W-d.r);d.vx*=-e;}if(d.y<d.r||d.y>H-d.r){d.y=clamp(d.y,d.r,H-d.r);d.vy*=-e;}}
        for(let i=0;i<disks.length;i++)for(let j=i+1;j<disks.length;j++){let A=disks[i],B=disks[j],dx=B.x-A.x,dy=B.y-A.y,r=Math.hypot(dx,dy)||.001,over=A.r+B.r-r;if(over<=0)continue;let nx=dx/r,ny=dy/r,imA=A===held?0:1/A.m,imB=B===held?0:1/B.m,total=imA+imB;if(!total)continue;A.x-=nx*over*imA/total;A.y-=ny*over*imA/total;B.x+=nx*over*imB/total;B.y+=ny*over*imB/total;let vn=(B.vx-A.vx)*nx+(B.vy-A.vy)*ny;if(vn<0){let J=-(1+e)*vn/total;A.vx-=J*nx*imA;A.vy-=J*ny*imA;B.vx+=J*nx*imB;B.vy+=J*ny*imB;}}},draw(){bg(g);for(const d of disks){g.globalAlpha=.18;dot(g,d.x,d.y,d.r+7,d.color);g.globalAlpha=1;dot(g,d.x,d.y,d.r,d.color);dot(g,d.x-5,d.y-5,3,'#e5e9ff');line(g,d.x,d.y,d.x+d.vx*8,d.y+d.vy*8,'#fff',1.5);}info('9 bodies · kinetic energy '+Math.round(disks.reduce((s,d)=>s+.5*d.m*(d.vx*d.vx+d.vy*d.vy),0)/1000)+' (scaled)');}};
    },
    disintegrate({g,p,a,b,info}){
      // Sample a tilted toroidal surface, preserving the original rest positions and depth order.
      const pts=[];let broken=false;
      for(let i=0;i<112;i++)for(let j=0;j<28;j++){
        const u=TAU*i/112,v=TAU*j/28,rr=1.6+.56*Math.cos(v),X=rr*Math.cos(u),Y=rr*Math.sin(u),Z=.56*Math.sin(v);
        const y=Y*.58-Z*.82,z=Y*.82+Z*.58,xx=X*.97-y*.24,yy=X*.24+y*.97;
        const nx=Math.cos(v)*Math.cos(u),ny=Math.cos(v)*Math.sin(u)*.58-Math.sin(v)*.82,nz=Math.cos(v)*Math.sin(u)*.82+Math.sin(v)*.58;
        const light=.25+.75*Math.max(0,-nx*.45-ny*.5+nz*.74),tone=Math.round(115+130*light),warm=j===0||j===1;
        const x=W/2+xx*116,py=H/2+yy*116;
        pts.push({x,y:py,X:x,Y:py,z,vx:0,vy:0,c:warm?`rgb(${tone},${Math.round(tone*.55)},${Math.round(tone*.34)})`:`rgb(${tone},${Math.round(tone*.98)},${Math.round(tone*.9)})`});
      }
      pts.sort((a,b)=>a.z-b.z);
      function scatter(x,y,all){broken=true;for(const d of pts){let dx=d.x-x,dy=d.y-y,r=Math.hypot(dx,dy)||1;if(all||r<150){let f=a()*(all?rand(.7,1.8):1-r/160);d.vx+=dx/r*f+rand(-2,2);d.vy+=dy/r*f+rand(-2,2);}}}
      return{down(){scatter(p.x,p.y,false);},action(){scatter(W/2,H/2,true);},reset(){broken=false;for(const d of pts){d.x=d.X;d.y=d.Y;d.vx=d.vy=0;}},step(dt){let k=.003+b()*.0006;for(const d of pts){d.vx=(d.vx+(d.X-d.x)*k*dt)*.94**dt;d.vy=(d.vy+(d.Y-d.y)*k*dt)*.94**dt;d.x+=d.vx*dt;d.y+=d.vy*dt;}},draw(){bg(g);for(const d of pts){g.fillStyle=d.c;g.beginPath();g.arc(d.x,d.y,1.35,0,TAU);g.fill();}info(pts.length+' fragments · '+(broken?'spring field active':'assembled'));}};
    },
    boids({g,p,a,b,info}){
      let agents=Array.from({length:110},()=>({x:rand(0,W),y:rand(0,H),vx:rand(-2,2),vy:rand(-2,2)}));
      return{action(){for(const d of agents){d.vx=rand(-5,5);d.vy=rand(-5,5);}},down(){for(const d of agents){let dx=d.x-p.x,dy=d.y-p.y,r=Math.hypot(dx,dy)||1;if(r<120){d.vx+=dx/r*5;d.vy+=dy/r*5;}}},step(dt){const next=agents.map(d=>{let cx=0,cy=0,ax=0,ay=0,sx=0,sy=0,n=0;for(const e of agents){if(e===d)continue;const dx=e.x-d.x,dy=e.y-d.y,r=dx*dx+dy*dy;if(r<55**2){cx+=dx;cy+=dy;ax+=e.vx;ay+=e.vy;n++;if(r<22**2){sx-=dx/(r+3);sy-=dy/(r+3);}}}let vx=d.vx,vy=d.vy;if(n){vx+=(cx/n*.002*a()+(ax/n-vx)*.035+sx*.55*b())*dt;vy+=(cy/n*.002*a()+(ay/n-vy)*.035+sy*.55*b())*dt;}if(p.inside){vx+=(p.x-d.x)*.0004*dt;vy+=(p.y-d.y)*.0004*dt;}const speed=Math.hypot(vx,vy)||1, target=clamp(speed,1.6,4);vx*=target/speed;vy*=target/speed;return{x:(d.x+vx*dt+W)%W,y:(d.y+vy*dt+H)%H,vx,vy};});agents=next;},draw(){bg(g);for(const d of agents){let t=Math.atan2(d.vy,d.vx);g.save();g.translate(d.x,d.y);g.rotate(t);g.fillStyle='#7dcfff';g.beginPath();g.moveTo(8,0);g.lineTo(-5,4);g.lineTo(-3,0);g.lineTo(-5,-4);g.closePath();g.fill();g.restore();}info(agents.length+' autonomous agents · local rules only');}};
    },
    spring({g,p,a,b,info}){
      const cols=18,rows=11,nodes=[],edges=[];let held=null;for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)nodes.push({x:70+x*34,y:42+y*33,X:70+x*34,Y:42+y*33,vx:0,vy:0,pin:x===0||y===0||x===cols-1||y===rows-1});for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let i=y*cols+x;if(x+1<cols)edges.push([i,i+1,34]);if(y+1<rows)edges.push([i,i+cols,33]);}
      function pluck(x,y){for(const d of nodes){let dx=d.x-x,dy=d.y-y,r=Math.hypot(dx,dy)||1;if(!d.pin&&r<110){d.vx+=dx/r*8*(1-r/110);d.vy+=dy/r*8*(1-r/110);}}}
      return{down(){held=nodes.filter(d=>!d.pin).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(Math.hypot(held.x-p.x,held.y-p.y)>42){held=null;pluck(p.x,p.y);}},move(){if(held&&p.down){held.x=p.x;held.y=p.y;}},up(){held=null;},action(){pluck(W/2,H/2);},step(dt){for(let sub=0;sub<3;sub++){let h=dt/3,k=.018*a();for(const [i,j,L] of edges){let A=nodes[i],B=nodes[j],dx=B.x-A.x,dy=B.y-A.y,r=Math.hypot(dx,dy)||1,f=(r-L)*k*h; if(!A.pin&&A!==held){A.vx+=dx/r*f;A.vy+=dy/r*f;}if(!B.pin&&B!==held){B.vx-=dx/r*f;B.vy-=dy/r*f;}}for(const d of nodes){if(d.pin||d===held){d.vx=d.vy=0;continue;}d.vx=(d.vx+(d.X-d.x)*.006*h)*(1-.005*b())**h;d.vy=(d.vy+(d.Y-d.y)*.006*h)*(1-.005*b())**h;d.x+=d.vx*h;d.y+=d.vy*h;}}},draw(){bg(g);for(const [i,j,L] of edges){let A=nodes[i],B=nodes[j],t=Math.abs(Math.hypot(A.x-B.x,A.y-B.y)-L);line(g,A.x,A.y,B.x,B.y,t>6?'#bb9af7':'#3d59a1',1.4);}for(const d of nodes)dot(g,d.x,d.y,d.pin?2:2.8,d.pin?'#565f89':'#7dcfff');info(nodes.length+' nodes · '+edges.length+' springs');}};
    },
    orbit({g,p,a,b,info}){
      const bodies=[];let trails=[];function add(x,y){let dx=x-W/2,dy=y-H/2,r=Math.hypot(dx,dy);if(r<25){dx=110;dy=0;r=110;}const v=Math.sqrt(a()*280/r);bodies.push({x:W/2+dx,y:H/2+dy,vx:-dy/r*v,vy:dx/r*v,c:colors[bodies.length%6]});trails.push([]);if(bodies.length>40){bodies.shift();trails.shift();}}
      for(let i=0;i<12;i++){let t=i*TAU/12,r=45+i*11;add(W/2+r*Math.cos(t),H/2+r*Math.sin(t));}
      return{down(){add(p.x,p.y);},action(){add(W/2+rand(-230,230),H/2+rand(-160,160));},step(dt){for(let i=0;i<bodies.length;i++){let d=bodies[i];for(let j=0;j<3;j++){let dx=W/2-d.x,dy=H/2-d.y,r2=dx*dx+dy*dy+250,f=a()*280/(r2*Math.sqrt(r2));d.vx+=dx*f*dt/3;d.vy+=dy*f*dt/3;d.x+=d.vx*dt/3;d.y+=d.vy*dt/3;}let t=trails[i];t.push([d.x,d.y]);while(t.length>Math.floor(b()*1.6))t.shift();}},draw(){bg(g);dot(g,W/2,H/2,22,'#51466d');dot(g,W/2,H/2,10,'#ffcb8b');bodies.forEach((d,i)=>{g.beginPath();trails[i].forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=d.c+'88';g.lineWidth=1.5;g.stroke();dot(g,d.x,d.y,3.8,d.c);});info(bodies.length+' orbiting particles · softened gravity');}};
    },
    ripple({g,p,a,b,info}){
      const w=180,h=105,N=w*h,off=document.createElement('canvas');off.width=w;off.height=h;const o=off.getContext('2d'),im=o.createImageData(w,h);let prev=new Float32Array(N),cur=new Float32Array(N),next=new Float32Array(N);
      function pulse(X,Y){let cx=clamp(Math.round(X/W*w),5,w-6),cy=clamp(Math.round(Y/H*h),5,h-6);for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)cur[(cy+y)*w+cx+x]+=Math.exp(-(x*x+y*y)/7)*1.8;}
      pulse(W/2-90,H/2);pulse(W/2+90,H/2);
      return{down(){pulse(p.x,p.y);},move(){if(p.down)pulse(p.x,p.y);},action(){pulse(W/2,H/2);},step(){let k=.045+a()*.035,damp=1-b()*.002;for(let sub=0;sub<2;sub++){for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x;next[i]=(2*cur[i]-prev[i]+k*(cur[i-1]+cur[i+1]+cur[i-w]+cur[i+w]-4*cur[i]))*damp;}[prev,cur,next]=[cur,next,prev];}},draw(){for(let i=0;i<N;i++){let v=clamp(cur[i]*1.3,-1,1),t=Math.abs(v),j=i*4;im.data[j]=17+t*(v>0?90:145);im.data[j+1]=20+t*(v>0?170:55);im.data[j+2]=32+t*200;im.data[j+3]=255;}o.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(off,0,0,W,H);info(w+' × '+h+' wave grid · fixed edges');}};
    },
    reaction({g,p,a,b,info}){
      const w=144,h=84,N=w*h,off=document.createElement('canvas');off.width=w;off.height=h;const o=off.getContext('2d'),im=o.createImageData(w,h);let A=new Float32Array(N).fill(1),B=new Float32Array(N),C=new Float32Array(N),D=new Float32Array(N);function seed(X,Y){let cx=Math.round(X/W*w),cy=Math.round(Y/H*h);for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){let i=((cy+y+h)%h)*w+(cx+x+w)%w;A[i]=.5;B[i]=.25+rand(0,.15);}}for(let i=0;i<8;i++)seed(rand(100,W-100),rand(60,H-60));
      return{down(){seed(p.x,p.y);},move(){if(p.down)seed(p.x,p.y);},action(){for(let i=0;i<5;i++)seed(rand(0,W),rand(0,H));},step(){const f=a()/1000,k=b()/1000;for(let sub=0;sub<7;sub++){for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=y*w+x,l=y*w+(x+w-1)%w,r=y*w+(x+1)%w,u=((y+h-1)%h)*w+x,d=((y+1)%h)*w+x,la=A[l]+A[r]+A[u]+A[d]-4*A[i],lb=B[l]+B[r]+B[u]+B[d]-4*B[i],v=A[i]*B[i]*B[i];C[i]=clamp(A[i]+.16*la-v+f*(1-A[i]),0,1);D[i]=clamp(B[i]+.08*lb+v-(k+f)*B[i],0,1);}[A,C]=[C,A];[B,D]=[D,B];}},draw(){for(let i=0;i<N;i++){let v=clamp(B[i]*3,0,1),j=i*4;im.data[j]=17+v*143;im.data[j+1]=20+v*183;im.data[j+2]=33+v*220;im.data[j+3]=255;}o.putImageData(im,0,0);g.drawImage(off,0,0,W,H);info('Feed '+(a()/1000).toFixed(3)+' · kill '+(b()/1000).toFixed(3));}};
    },
    flow({g,p,a,b,info}){
      let t=0,seed=rand(0,100),pts=Array.from({length:1800},()=>({x:rand(0,W),y:rand(0,H),c:colors[Math.floor(rand(0,3))]}));bg(g);
      return{action(){seed=rand(0,100);bg(g);},down(){seed+=.8;},step(dt){t+=.009*dt;g.fillStyle='#11131e18';g.fillRect(0,0,W,H);for(const d of pts){let x=d.x,y=d.y,k=.002*a(),theta=2*Math.sin(x*k+Math.sin(y*k*.6+t)+seed)+2*Math.cos(y*k-t);let vx=Math.cos(theta)*b()*.34,vy=Math.sin(theta)*b()*.34;if(p.inside){let dx=x-p.x,dy=y-p.y,r=Math.hypot(dx,dy)||1;if(r<130){vx+=-dy/r*(1-r/130)*2;vy+=dx/r*(1-r/130)*2;}}d.x+=vx*dt;d.y+=vy*dt;if(d.x<0||d.x>W||d.y<0||d.y>H){d.x=(d.x+W)%W;d.y=(d.y+H)%H;}else line(g,x,y,d.x,d.y,d.c+'70',.8);}},draw(){info(pts.length+' tracers · procedural vector field');}};
    },
    life({g,p,a,b,info}){
      const w=120,h=70,N=w*h;let cur=new Uint8Array(N),next=new Uint8Array(N),acc=0,generation=0;function randomize(){generation=0;for(let i=0;i<N;i++)cur[i]=Math.random()<b()/100?1:0;}function paint(){let x=clamp(Math.floor(p.x/W*w),0,w-1),y=clamp(Math.floor(p.y/H*h),0,h-1);cur[y*w+x]=1;}randomize();return{action:randomize,reset(){cur.fill(0);generation=0;},down:paint,move(){if(p.down)paint();},step(dt){acc+=dt*a()/60;if(acc<1)return;acc-=1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)n+=cur[((y+dy+h)%h)*w+(x+dx+w)%w];let i=y*w+x;next[i]=(n===3||(cur[i]&&n===2))?1:0;}[cur,next]=[next,cur];generation++;},draw(){g.fillStyle='#11131e';g.fillRect(0,0,W,H);g.fillStyle='#7dcfff';let count=0;for(let i=0;i<N;i++)if(cur[i]){count++;g.fillRect(i%w*6,Math.floor(i/w)*6,5,5);}info('Generation '+generation+' · '+count+' living cells');}};
    },
    voronoi({g,p,a,b,info}){
      const w=240,h=140,off=document.createElement('canvas');off.width=w;off.height=h;const o=off.getContext('2d'),im=o.createImageData(w,h);let sites=[];function add(x=rand(0,W),y=rand(0,H)){sites.push({x,y,vx:rand(-1,1),vy:rand(-1,1),c:[rand(35,110),rand(55,150),rand(90,190)]});}function adjust(){while(sites.length<a())add();while(sites.length>a())sites.pop();}adjust();return{change(k){if(k==='a')adjust();},down(){if(sites.length<60)add(p.x,p.y);},action(){if(sites.length<60)add();},step(dt){for(const s of sites){s.x+=s.vx*b()*.25*dt;s.y+=s.vy*b()*.25*dt;if(s.x<0||s.x>W){s.x=clamp(s.x,0,W);s.vx*=-1;}if(s.y<0||s.y>H){s.y=clamp(s.y,0,H);s.vy*=-1;}}},draw(){for(let y=0;y<h;y++)for(let x=0;x<w;x++){let d1=Infinity,d2=Infinity,best=sites[0];for(const s of sites){let d=(x*3-s.x)**2+(y*3-s.y)**2;if(d<d1){d2=d1;d1=d;best=s;}else if(d<d2)d2=d;}let edge=Math.sqrt(d2)-Math.sqrt(d1)<3?1.6:1,j=(y*w+x)*4;for(let k=0;k<3;k++)im.data[j+k]=Math.min(255,best.c[k]*edge);im.data[j+3]=255;}o.putImageData(im,0,0);g.drawImage(off,0,0,W,H);for(const s of sites)dot(g,s.x,s.y,3,'#edf2ff');info(sites.length+' sites · Euclidean metric');}};
    },
    lens({g,p,a,b,info}){
      let cy=H/2,on=true;return{down(){cy=clamp(p.y,100,H-100);},move(){if(p.down)cy=clamp(p.y,100,H-100);},action(){on=!on;},step(){},draw(){bg(g);let x=W*.48,f=a();if(Math.abs(f)<15)f=f<0?-15:15;line(g,0,cy,W,cy,'#565f89');if(on){g.fillStyle='#7dcfff28';g.fillRect(x-9,cy-100,18,200);line(g,x,cy-105,x,cy+105,'#7dcfff',3);dot(g,x+f,cy,4,'#ff9e64');label(g,'F',x+f+7,cy-7);}for(let i=0;i<b();i++){let y=cy-92+184*i/Math.max(1,b()-1),slope=on?-(y-cy)/f:0;line(g,18,y,x,y,'#bb9af7',1.2);line(g,x,y,W,y+slope*(W-x),'#7dcfff',1.4);}label(g,'OPTICAL AXIS',15,cy+18);info(on?'Focal length '+f+' px · '+(f>0?'converging':'diverging'):'Lens bypassed');}};
    },
    bvh({g,p,a,b,info}){
      let pts=[],tree,angle=.25,origin={x:35,y:H/2};function build(list){let x0=Math.min(...list.map(p=>p.x))-5,x1=Math.max(...list.map(p=>p.x))+5,y0=Math.min(...list.map(p=>p.y))-5,y1=Math.max(...list.map(p=>p.y))+5,node={x0,x1,y0,y1};if(list.length<=b()){node.pts=list;return node;}let axis=x1-x0>y1-y0?'x':'y',sorted=[...list].sort((a,b)=>a[axis]-b[axis]),m=Math.floor(sorted.length/2);node.left=build(sorted.slice(0,m));node.right=build(sorted.slice(m));return node;}function scene(){pts=Array.from({length:a()},()=>({x:rand(80,W-35),y:rand(30,H-30)}));tree=build(pts);}scene();function intersects(n,dx,dy){let lo=0,hi=Infinity;for(const [o,d,l,h] of [[origin.x,dx,n.x0,n.x1],[origin.y,dy,n.y0,n.y1]]){if(Math.abs(d)<1e-8){if(o<l||o>h)return false;continue;}let u=(l-o)/d,v=(h-o)/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));if(hi<lo)return false;}return true;}
      return{change(k){if(k==='a')scene();else tree=build(pts);},action:scene,down(){angle=Math.atan2(p.y-origin.y,p.x-origin.x);},move(){if(p.inside)angle=Math.atan2(p.y-origin.y,p.x-origin.x);},step(){},draw(){bg(g);let dx=Math.cos(angle),dy=Math.sin(angle),visited=0,candidates=0;function walk(n,active){let hit=active&&intersects(n,dx,dy);if(active)visited++;g.strokeStyle=hit?'#7dcfff':'#3b426188';g.lineWidth=hit?1.4:1;g.strokeRect(n.x0,n.y0,n.x1-n.x0,n.y1-n.y0);if(n.pts){if(hit)candidates+=n.pts.length;for(const d of n.pts)dot(g,d.x,d.y,2.5,hit?'#ff9e64':'#565f89');}else{walk(n.left,hit);walk(n.right,hit);}}walk(tree,true);line(g,origin.x,origin.y,origin.x+dx*1200,origin.y+dy*1200,'#bb9af7',2);dot(g,origin.x,origin.y,5,'#bb9af7');info(visited+' tested boxes · '+candidates+' candidate points / '+pts.length);}};
    }
  };
  window.extraLabInitializers=Object.fromEntries(Object.entries(factories).map(([k,f])=>[k,()=>setup(k,f)]));
})();

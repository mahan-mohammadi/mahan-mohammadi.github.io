/* Scroll-driven camera: world-space wireframe corridors + perspective DOM planes. */
(() => {
  'use strict';
  const root = document.documentElement;
  const media = matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
  const button = document.querySelector('#flightToggle');
  const chapters = [...document.querySelectorAll('.flight-chapter')].map(shell => ({shell,plane:shell.firstElementChild}));
  const corridors = [...document.querySelectorAll('.flight-corridor')].map(el => ({el,canvas:el.querySelector('canvas'),counter:el.querySelector('.flight-distance span'),index:+el.dataset.flight}));
  const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x));
  const smooth = x => { x=clamp(x); return x*x*(3-2*x); };
  let preference=true, enabled=false, raf=0;
  try { preference=localStorage.getItem('mahan-flight-motion')!=='off'; } catch {}
  const schedule=()=>{if(enabled&&!raf)raf=requestAnimationFrame(render);};
  function neutral(plane) { plane.removeAttribute('data-moving'); }
  function updateMode(){
    enabled=media.matches&&preference;
    root.classList.toggle('flight-enabled',enabled);
    button.hidden=!media.matches;
    button.setAttribute('aria-pressed',String(enabled));
    button.querySelector('span').textContent=enabled?'on':'off';
    if(!enabled){if(raf)cancelAnimationFrame(raf);raf=0;chapters.forEach(c=>neutral(c.plane));}
    else schedule();
  }
  button.addEventListener('click',()=>{preference=!preference;try{localStorage.setItem('mahan-flight-motion',preference?'on':'off');}catch{}updateMode();});
  media.addEventListener?.('change',updateMode);
  function setPlane(chapter,r,h,i){
    const plane=chapter.plane;
    // At the reading position, restore the normal DOM transform entirely.
    if(r.bottom<0||r.top>h||plane.contains(document.activeElement)){neutral(plane);return;}
    const enter=i===0?0:smooth((r.top-h*.28)/(h*.72));
    const exit=i===chapters.length-1?0:smooth((h*.35-r.bottom)/(h*.35));
    const t=Math.max(enter,exit);
    if(t<.001){neutral(plane);return;}
    const incoming=enter>=exit, side=i%2?1:-1;
    const values={x:side*(incoming?1:-1)*56*t,y:(incoming?-1:1)*12*t,z:-460*t,pitch:(incoming?-1:1)*12*t,yaw:side*8*t};
    plane.style.setProperty('--flight-origin',incoming?'0%':'100%');
    for(const [k,v] of Object.entries(values))plane.style.setProperty('--flight-'+k,v.toFixed(3)+(['pitch','yaw'].includes(k)?'deg':'px'));
    plane.setAttribute('data-moving','');
  }
  function draw(c,r,h){
    if(r.bottom<=0||r.top>=h)return;
    const w=c.el.clientWidth, height=c.el.clientHeight;if(!w||!height)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    if(c.canvas.width!==Math.round(w*dpr)||c.canvas.height!==Math.round(height*dpr)){c.canvas.width=Math.round(w*dpr);c.canvas.height=Math.round(height*dpr);}
    const g=c.canvas.getContext('2d');if(!g)return;
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,height);
    const t=clamp((h-r.top)/(h+r.height));
    // Camera moves through 3D portal geometry along Z, with a shallow lateral curve.
    const zCam=t*1750, xCam=Math.sin(t*Math.PI*2)*42, yCam=Math.sin(t*Math.PI)*18;
    const f=Math.min(w*.74,height*1.35), near=75, far=2300;
    const centerX=w*.5, centerY=height*.5;
    const project=(x,y,z)=>{const d=z-zCam;return [centerX+(x-xCam)*f/d,centerY+(y-yCam)*f/d];};
    const palette=c.index===2?'125,207,255':c.index===3?'158,206,106':'122,162,247';
    function segment(a,b,alpha,width=1){g.strokeStyle=`rgba(${palette},${alpha})`;g.lineWidth=width;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();}
    const corners=[[-620,-270],[620,-270],[620,270],[-620,270]];
    // Longitudinal rails converge at the real perspective vanishing point.
    for(const [x,y] of corners){segment(project(x,y,zCam+near),project(x,y,zCam+far),.25);}
    for(const x of [-410,-205,0,205,410])segment(project(x,270,zCam+near),project(x,270,zCam+far),.13);
    // Far-to-near drawing order keeps depth cues consistent in reverse scrolling.
    const spacing=225;
    for(let z=Math.floor((zCam+far)/spacing)*spacing;z>zCam+near;z-=spacing){
      const d=z-zCam, alpha=clamp(1-d/far)*.48*clamp((d-near)/110), pts=corners.map(([x,y])=>project(x,y,z));
      for(let j=0;j<4;j++)segment(pts[j],pts[(j+1)%4],alpha,z%675===0?1.5:.7);
      if(z%675===0){const inset=[[-580,-235],[580,-235],[580,235],[-580,235]].map(([x,y])=>project(x,y,z));for(let j=0;j<4;j++)segment(inset[j],inset[(j+1)%4],alpha*.55,.8);}
    }
    // Subtle vanishing-point light, not a second animated overlay.
    const grad=g.createRadialGradient(centerX,centerY,0,centerX,centerY,Math.min(w,height)*.58);grad.addColorStop(0,`rgba(${palette},.10)`);grad.addColorStop(1,`rgba(${palette},0)`);g.fillStyle=grad;g.fillRect(0,0,w,height);
    c.counter.textContent=String(Math.round(zCam)).padStart(4,'0');
  }
  function render(){raf=0;if(!enabled)return;const h=innerHeight;
    // Read layout first, then write transforms to avoid repeated forced layouts.
    const rects=chapters.map(c=>c.shell.getBoundingClientRect());const gaps=corridors.map(c=>c.el.getBoundingClientRect());
    chapters.forEach((c,i)=>setPlane(c,rects[i],h,i));corridors.forEach((c,i)=>draw(c,gaps[i],h));
  }
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
  document.addEventListener('focusin',schedule);document.addEventListener('focusout',schedule);
  if('ResizeObserver'in window){const ro=new ResizeObserver(schedule);chapters.forEach(c=>ro.observe(c.shell));corridors.forEach(c=>ro.observe(c.el));}
  updateMode();
})();

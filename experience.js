/* Scroll choreography, local motion agents, and public repository catalog. */
(() => {
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const motion=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover: hover) and (pointer: fine)');
  const root=document.documentElement;
  let observer;
  function reveal(el,index=0){
    if(!observer||motion.matches||el.classList.contains('reveal-ready'))return;
    el.style.setProperty('--reveal-delay',Math.min(index%3,2)*65+'ms');
    el.classList.add('reveal-ready');
    el.addEventListener('animationend',e=>{if(e.target===el&&e.animationName==='section-reveal')el.classList.add('reveal-complete');});
    if(el.getBoundingClientRect().top<innerHeight*.96)el.classList.add('revealed');else observer.observe(el);
  }
  if('IntersectionObserver' in window&&!motion.matches){
    observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}}, {threshold:.10,rootMargin:'0px 0px -24px 0px'});
    $$('.hero > *, .index-strip > *, .section-head, .filters, .project, .tabs, #panel-slit, .repo-tools, footer .foot').forEach(reveal);
  }
  // Focus must never land on visually concealed content.
  document.addEventListener('focusin',e=>{const el=e.target.closest('.reveal-ready');if(el){el.classList.add('revealed');observer?.unobserve(el);}});
  document.addEventListener('click',e=>{if(e.target.closest('[data-filter]'))requestAnimationFrame(()=>$$('.project:not([hidden])').forEach(reveal));});
  motion.addEventListener?.('change',e=>{if(e.matches)$$('.reveal-ready').forEach(el=>{el.classList.add('revealed');observer?.unobserve(el);});});
  let scrollPending=false;function progress(){root.style.setProperty('--scroll-progress',String(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));scrollPending=false;}
  addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(progress);}},{passive:true});addEventListener('resize',progress);progress();
  if('IntersectionObserver' in window){const links=$$('.navlinks a[href^="#"]');const navObs=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){links.forEach(l=>{if(l.hash==='#'+e.target.id)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');});}},{rootMargin:'-20% 0px -60% 0px'});$$('main > section[id]').forEach(s=>navObs.observe(s));}
  // Each card has its own spring state. Only active/settling cards consume frames.
  const active=new Set();let raf=0;
  function animate(){raf=0;for(const a of active){if(motion.matches||!fine.matches){a.el.style.removeProperty('--rx');a.el.style.removeProperty('--ry');a.el.style.removeProperty('--lift');active.delete(a);continue;}let moving=false;for(const k of ['x','y','z']){a.v[k]=(a.v[k]+(a.target[k]-a.pos[k])*.105)*.71;a.pos[k]+=a.v[k];if(Math.abs(a.v[k])+Math.abs(a.target[k]-a.pos[k])>.015)moving=true;}a.el.style.setProperty('--rx',a.pos.x.toFixed(3)+'deg');a.el.style.setProperty('--ry',a.pos.y.toFixed(3)+'deg');a.el.style.setProperty('--lift',a.pos.z.toFixed(3)+'px');if(!moving){active.delete(a);}}
    if(active.size)raf=requestAnimationFrame(animate);
  }
  function wake(a){active.add(a);if(!raf)raf=requestAnimationFrame(animate);}
  function agent(el){if(el.dataset.agent)return;el.dataset.agent='true';const a={el,pos:{x:0,y:0,z:0},v:{x:0,y:0,z:0},target:{x:0,y:0,z:0}};el.addEventListener('pointermove',e=>{if(!fine.matches||motion.matches)return;const r=el.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));a.target={x:(.5-y)*5,y:(x-.5)*5,z:-3};el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');wake(a);});el.addEventListener('pointerleave',()=>{a.target={x:0,y:0,z:0};wake(a);});}
  $$('.project,.hero-art,.index-strip > *').forEach(agent);
  // Gentle click micro-interaction; no competing continuous bounce or text movement.
  document.addEventListener('pointerdown',e=>{const b=e.target.closest('button,.btn');if(!b||motion.matches||!b.animate)return;b.animate([{scale:1},{scale:.975},{scale:1}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});});

  const owner='mahan-mohammadi', storage='mahan-repo-catalog-v5', grid=$('#repoGrid'), status=$('#repoStatus'), refresh=$('#loadRepos');
  const known=$$('#projectGrid .project').map(el=>{const link=el.querySelector('.project-links a');return {name:decodeURIComponent(new URL(link.href).pathname.split('/').pop()),description:el.querySelector('.project-body > p:not(.kind)').textContent,language:el.querySelector('.tags li').textContent,topics:[el.dataset.category],featured:true};});
  const featured=new Set(known.map(r=>r.name.toLowerCase()));
  let data=known, source='featured fallback', busy=false;
  const library=/\b(lib(?:rary|raries)?|tool(?:kit|s)?|framework|sdk|api|header.only|parser|compiler|allocator|utility|utilities|bindings|math|linear.algebra|container|vector|benchmark|serialization|thread.pool|data.structure|algorithm|filter|engine)\b/i;
  const graphics=/render|raster|graphics|optics|wave|fractal|shader|opengl|image|terrain|chroma|kuwahara|mandel|raytrac|pixel|vision|noise/i;
  const words=r=>[r.name,r.description,r.language,...(r.topics||[])].filter(Boolean).join(' ').replace(/[_-]/g,' ');
  const category=r=>library.test(words(r))||/^lib[A-Z_]/.test(r.name)?'library':graphics.test(words(r))?'graphics':'other';
  const rank=r=>(category(r)==='library'?100:category(r)==='graphics'?45:0)+(r.featured?10:0)+Math.min(20,Number(r.stargazers_count)||0)+(r.description?5:0)-(r.archived?100:0);
  function clean(items){return items.filter(r=>r&&typeof r.name==='string'&&r.name.toLowerCase()!==owner+'.github.io'&&r.name.toLowerCase()!==owner&&r.private!==true&&!r.fork).map(r=>({name:r.name,description:typeof r.description==='string'?r.description:'',language:typeof r.language==='string'?r.language:'',topics:Array.isArray(r.topics)?r.topics.filter(x=>typeof x==='string'):[],stargazers_count:Number.isFinite(r.stargazers_count)?r.stargazers_count:null,pushed_at:typeof r.pushed_at==='string'?r.pushed_at:'',archived:!!r.archived,featured:featured.has(r.name.toLowerCase())}));}
  function render(){const term=$('#repoSearch').value.toLowerCase().trim(),cat=$('#repoCategory').value,sort=$('#repoSort').value;let list=data.filter(r=>(cat==='all'||category(r)===cat)&&words(r).toLowerCase().includes(term));list.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):sort==='stars'?(b.stargazers_count??-1)-(a.stargazers_count??-1)||a.name.localeCompare(b.name):sort==='updated'?(b.pushed_at||'').localeCompare(a.pushed_at||'')||a.name.localeCompare(b.name):rank(b)-rank(a)||a.name.localeCompare(b.name));grid.replaceChildren();let frag=document.createDocumentFragment();for(const [i,r] of list.entries()){const card=document.createElement('article');card.className='repo-card';const meta=document.createElement('div');meta.className='repo-meta';const num=document.createElement('span');num.textContent=String(i+1).padStart(2,'0');const typ=document.createElement('span');typ.textContent=category(r)==='library'?'LIBRARY / TOOL':category(r)==='graphics'?'GRAPHICS':'REPOSITORY';meta.append(num,typ);const a=document.createElement('a');a.href='https://github.com/'+owner+'/'+encodeURIComponent(r.name);a.textContent=r.name+' ↗';const p=document.createElement('p');p.textContent=r.description||'View the source and documentation on GitHub.';const small=document.createElement('small');small.textContent=[r.language||'Source',r.stargazers_count==null?null:r.stargazers_count+' stars',r.featured?'Featured':null,r.archived?'Archived':null].filter(Boolean).join(' · ');card.append(meta,a,p,small);frag.append(card);}grid.append(frag);[...grid.children].forEach((el,i)=>{reveal(el,i);agent(el);});if(!list.length){const empty=document.createElement('p');empty.textContent='No repositories match these filters.';grid.append(empty);}status.textContent=`${list.length} of ${data.length} repositories · ${source}${busy?' · refreshing…':''}`;progress();}
  function loadCache(){try{const cache=JSON.parse(localStorage.getItem(storage)||'null');if(cache&&Array.isArray(cache.items)&&cache.items.length){data=clean(cache.items);source='cached GitHub catalog';return Date.now()-cache.time<6*60*60*1000;}}catch{}return false;}
  async function load(force=false){if(busy)return;busy=true;refresh.disabled=true;render();try{let items=[],page=1;for(;;page++){const res=await fetch('https://api.github.com/users/'+owner+'/repos?per_page=100&sort=updated&page='+page,{headers:{Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(10000),cache:force?'no-cache':'default'});if(!res.ok)throw Error('GitHub API '+res.status);const part=await res.json();if(!Array.isArray(part))throw Error('Invalid response');items.push(...part);if(part.length<100)break;if(page>=50)throw Error('Catalog pagination limit');}data=clean(items);source='live GitHub catalog';try{localStorage.setItem(storage,JSON.stringify({time:Date.now(),items:data}));}catch{}}catch{source=source==='live GitHub catalog'?'previous GitHub catalog · refresh failed':source+' · GitHub unavailable';}finally{busy=false;refresh.disabled=false;render();}}
  refresh.addEventListener('click',()=>load(true));for(const id of ['#repoSearch','#repoCategory','#repoSort'])$(id).addEventListener(id==='#repoSearch'?'input':'change',render);
  (async()=>{const fresh=loadCache();render();if(fresh)return; if(source==='featured fallback'){try{const r=await fetch('repositories.json',{signal:AbortSignal.timeout(4000)});if(r.ok){const snapshot=await r.json();if(Array.isArray(snapshot.items)&&snapshot.items.length){data=clean(snapshot.items);source='bundled catalog snapshot';render();}}}catch{}}load();})();
})();

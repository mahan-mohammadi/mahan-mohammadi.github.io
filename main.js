'use strict';
const q = s => document.querySelector(s);

/* ---------- Tokyo Night colour helpers ---------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const T = {
  deep: hex('#16161e'), bg: hex('#1a1b26'), mid: hex('#3d59a1'), blue: hex('#7aa2f7'),
  cyan: hex('#7dcfff'), purple: hex('#bb9af7'), green: hex('#9ece6a'), red: hex('#f7768e'),
  fg: hex('#c0caf5'), plum: hex('#52408a')
};
function ramp(f, stops) {
  f = Math.min(1, Math.max(0, f));
  const n = stops.length - 1, i = Math.min(n - 1, Math.floor(f * n)), t = f * n - i, a = stops[i], b = stops[i + 1];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
const COOL = [T.deep, T.mid, T.blue, T.cyan];
const VIOLET = [T.deep, T.plum, T.purple, T.fg];
const LEAF = [T.deep, [46, 74, 60], T.green, T.cyan];

/* ---------- Static project thumbnails ---------- */
function field(canvas, mode) {
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height, im = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x - w / 2) / w, v = (y - h / 2) / h, r = Math.hypot(u, v), p = 4 * (y * w + x);
    let c = T.deep;
    switch (mode) {
      case 'wave': {
        const d1 = Math.hypot(u + .16, v), d2 = Math.hypot(u - .16, v);
        c = ramp(((Math.cos(100 * (d1 - d2)) + 1) / 2) * Math.exp(-2.8 * r * r) * 1.15, COOL); break;
      }
      case 'terrain': {
        const k = Math.sin(u * 19 + Math.sin(v * 13) * 2) + .55 * Math.cos(u * 37 + v * 23) + .7 * Math.sin(v * 18 - u * 5);
        const line = Math.pow(Math.abs(Math.cos(k * 11)), 24);
        c = ramp((k + 2.25) / 4.5 * .8 + line * .35, VIOLET); break;
      }
      case 'fractal': {
        const X = u * 3.1 - .35, Y = v * 1.9; let zx = 0, zy = 0, i = 0;
        for (; i < 70 && zx * zx + zy * zy < 4; i++) { const t = zx * zx - zy * zy + X; zy = 2 * zx * zy + Y; zx = t; }
        c = i === 70 ? T.deep : ramp(Math.pow(i / 70, .48) * 1.1, COOL); break;
      }
      case 'chroma': {
        const d = s => Math.pow(Math.abs(Math.sin((u + s) * 24) * Math.cos(v * 18)), 9);
        const a = d(.026), b = d(0), e = d(-.026);
        c = [22 + 225 * a + 40 * b, 22 + 190 * b + 20 * e, 30 + 200 * e + 60 * a * 0]; // red / green / blue channels, offset
        c = [c[0] * .95 + T.red[0] * a * .2, c[1], c[2]]; break;
      }
      case 'kuwahara': {
        const U = Math.floor((u + .5) * 27) / 27, V = Math.floor((v + .5) * 18) / 18;
        const k = .5 + .5 * Math.sin(U * 17 + 2 * Math.cos(V * 11)), l = .5 + .5 * Math.cos(V * 13 + U * 6);
        c = ramp(k * .55 + l * .45, LEAF); break;
      }
      case 'raster': {
        const radius = .29, xx = u * 1.8, yy = v, rr = xx * xx + yy * yy;
        if (rr < radius * radius) {
          const z = Math.sqrt(radius * radius - rr) / radius, nx = xx / radius, ny = -yy / radius;
          const d = Math.max(0, .35 * nx + .5 * ny + .79 * z), spec = Math.pow(Math.max(0, -.25 * nx + .4 * ny + .88 * z), 35);
          c = ramp(d * .85 + spec * .6, VIOLET);
        } else { const f = .5 + .5 * Math.cos(50 * r); c = [22 + 6 * f, 22 + 6 * f, 34 + 10 * f]; }
        break;
      }
    }
    im.data[p] = c[0]; im.data[p + 1] = c[1]; im.data[p + 2] = c[2]; im.data[p + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
}
document.querySelectorAll('canvas[data-art]').forEach(c => field(c, c.dataset.art));

/* Live interference surface: orthographic projection of a damped two-source field. */
(function hero() {
  const c=q('#heroCanvas'), g=c.getContext('2d'), btn=q('#heroPause'), W=c.width,H=c.height;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduced.matches,visible=true,phase=.5,last=0,raf=0;
  function sync(){btn.innerHTML=paused?'Play <span aria-hidden="true">▷</span>':'Pause <span aria-hidden="true">Ⅱ</span>';btn.setAttribute('aria-pressed',String(paused));btn.setAttribute('aria-label',(paused?'Play':'Pause')+' wave animation');}
  function height(x,y){const a=Math.hypot(x-1.35,y),b=Math.hypot(x+1.35,y);return .55*(Math.sin(5.2*a-phase)/Math.sqrt(a+.5)+Math.sin(5.2*b-phase)/Math.sqrt(b+.5));}
  const project=(x,y,z)=>[W*.5+(x-y)*65,H*.52+(x+y)*26-z*75];
  function draw(){
    g.fillStyle='#191b1a';g.fillRect(0,0,W,H);
    // Frame and sparse coordinate rules, drawn below the surface.
    g.lineWidth=1;g.strokeStyle='#495048';g.beginPath();for(let x=-3.6;x<=3.61;x+=1.2){let a=project(x,-3.6,-1.05),b=project(x,3.6,-1.05);g.moveTo(...a);g.lineTo(...b);let d=project(-3.6,x,-1.05),e=project(3.6,x,-1.05);g.moveTo(...d);g.lineTo(...e);}g.stroke();
    const n=72,steps=110,range=3.6;
    // Back-to-front filled strips hide occluded segments, providing a real surface silhouette.
    for(let i=0;i<n;i++){let y=-range+2*range*i/n,Y=-range+2*range*(i+1)/n;g.beginPath();for(let j=0;j<=steps;j++){let x=-range+2*range*j/steps;let p=project(x,y,height(x,y));if(!j)g.moveTo(...p);else g.lineTo(...p);}for(let j=steps;j>=0;j--){let x=-range+2*range*j/steps;g.lineTo(...project(x,Y,height(x,Y)));}g.closePath();g.fillStyle='#202420';g.fill();g.beginPath();for(let j=0;j<=steps;j++){let x=-range+2*range*j/steps,p=project(x,Y,height(x,Y));if(!j)g.moveTo(...p);else g.lineTo(...p);}g.strokeStyle=i===Math.floor(n/2)?'#e59b72':`rgba(225,229,212,${.52+.32*i/n})`;g.lineWidth=i===Math.floor(n/2)?2.6:1.6;g.stroke();}
    g.fillStyle='#a5afa1';g.font='17px monospace';for(const [x,y,t] of [[-3.6,3.6,'Y'],[3.6,-3.6,'X']]){let p=project(x,y,-1.05);g.fillText(t,p[0]+5,p[1]+24);}g.fillStyle='#e59b72';for(const x of [-1.35,1.35]){const p=project(x,0,height(x,0));g.beginPath();g.arc(...p,4,0,Math.PI*2);g.fill();}
  }
  function loop(now){raf=0;if(!visible||paused||document.hidden){last=0;return;}if(!last||now-last>=45){phase+=(last?Math.min(now-last,100):45)*.00075;last=now;draw();}raf=requestAnimationFrame(loop);}
  function update(){if(!raf&&!paused&&visible&&!document.hidden)raf=requestAnimationFrame(loop);}
  btn.addEventListener('click',()=>{paused=!paused;sync();update();});reduced.addEventListener?.('change',e=>{if(e.matches){paused=true;sync();}});document.addEventListener('visibilitychange',update);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;update();}).observe(c);sync();draw();update();
})();

/* ---------- Project filters ---------- */
const filters = [...document.querySelectorAll('[data-filter]')];
filters.forEach(b => b.addEventListener('click', () => {
  filters.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  document.querySelectorAll('.project').forEach(p => {
    p.hidden = b.dataset.filter !== 'all' && p.dataset.category !== b.dataset.filter;
  });
}));

/* ---------- Double-slit model ---------- */
function wavelengthRGB(w) {
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = (440 - w) / 40; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; }
  else if (w < 510) { g = 1; b = (510 - w) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; }
  else if (w < 645) { r = 1; g = (645 - w) / 65; } else { r = 1; }
  return [r, g, b];
}
function slit() {
  const nm = Number(q('#wavelength').value), d = Number(q('#spacing').value), c = q('#slit'), ctx = c.getContext('2d');
  const w = c.width, h = c.height, im = ctx.createImageData(w, h), color = wavelengthRGB(nm), curve = [];
  q('#waveValue').textContent = nm + ' nm';
  q('#spacingValue').textContent = d + ' µm';
  for (let x = 0; x < w; x++) {
    const s = (x / w - .5) * .045, alpha = Math.PI * 12 * s / (nm / 1000), beta = Math.PI * d * s / (nm / 1000);
    const I = Math.pow(alpha === 0 ? 1 : Math.sin(alpha) / alpha, 2) * Math.cos(beta) ** 2;
    curve.push(I);
    for (let y = 0; y < h; y++) {
      const f = Math.pow(I, .55) * Math.exp(-(((y / h - .38) / .3) ** 8)), p = (y * w + x) * 4;
      im.data[p] = 22 + 233 * f * color[0]; im.data[p + 1] = 22 + 233 * f * color[1]; im.data[p + 2] = 30 + 225 * f * color[2]; im.data[p + 3] = 255;
    }
  }
  ctx.putImageData(im, 0, 0);
  ctx.fillStyle = '#16161e'; ctx.fillRect(0, h * .73, w, h * .27);
  ctx.strokeStyle = '#7aa2f7'; ctx.lineWidth = 2; ctx.beginPath();
  curve.forEach((v, x) => { const y = h * .97 - v * h * .21; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.stroke();
}
q('#wavelength').addEventListener('input', slit);
q('#spacing').addEventListener('input', slit);
slit();

/* ---------- Lab: tabs (experiments start rendering when first opened) ---------- */
const labInit = { film: initFilm, ca: initCA, noise: initNoise, fractal: initFractal, kuw: initKuw, rt: initRT, ...window.extraLabInitializers };
const tabs = [...document.querySelectorAll('[role="tab"]')];
function showTab(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    const panel = q('#' + t.getAttribute('aria-controls'));
    const wasHidden = panel.hidden;
    panel.hidden = !on;
    if (on && wasHidden) { panel.classList.add('lab-enter'); panel.addEventListener('animationend', () => panel.classList.remove('lab-enter'), { once: true }); }
  });
  const key = tab.id.replace('tab-', '');
  q('#activeExperiment').textContent = String(tabs.indexOf(tab)+1).padStart(2,'0') + ' / ' + tab.textContent.trim().replace(/^\d+\s*/, '');
  if (labInit[key]) { labInit[key](); delete labInit[key]; }
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => showTab(t));
  t.addEventListener('keydown', e => {
    const d = ['ArrowRight','ArrowDown'].includes(e.key) ? 1 : ['ArrowLeft','ArrowUp'].includes(e.key) ? -1 : 0;
    if (!d) return;
    const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); showTab(n); e.preventDefault();
  });
});

/* ---------- Thin-film interference ---------- */
function initFilm() {
  const c = q('#film'), ctx = c.getContext('2d'), w = c.width, h = c.height;
  const lams = []; for (let l = 400; l <= 700; l += 10) lams.push(l);
  const cols = lams.map(wavelengthRGB), white = [0, 1, 2].map(k => cols.reduce((s, v) => s + v[k], 0));
  function draw() {
    const d = Number(q('#filmD').value), n = Number(q('#filmN').value) / 100;
    q('#filmDValue').textContent = d + ' nm'; q('#filmNValue').textContent = n.toFixed(2);
    ctx.fillStyle = '#16161e'; ctx.fillRect(0, 0, w, h);
    const stripH = h * .66;
    for (let x = 0; x < w; x++) {
      const th = (x / w) * 80 * Math.PI / 180, st = Math.sin(th) / n, ct = Math.sqrt(1 - st * st), acc = [0, 0, 0];
      lams.forEach((l, i) => {
        const R = Math.sin(2 * Math.PI * n * d * ct / l) ** 2;
        for (let k = 0; k < 3; k++) acc[k] += R * cols[i][k];
      });
      const rgb = acc.map((v, k) => Math.round(255 * Math.min(1, Math.pow(2 * v / white[k], .85))));
      ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`; ctx.fillRect(x, 0, 1, stripH);
    }
    const top = stripH + 18, base = h - 14;
    ctx.strokeStyle = '#7aa2f7'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const l = 400 + 300 * x / w, R = Math.sin(2 * Math.PI * n * d / l) ** 2, y = base - R * (base - top);
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  q('#filmD').addEventListener('input', draw); q('#filmN').addEventListener('input', draw); draw();
}

/* ---------- Chromatic aberration ---------- */
function initCA() {
  const c = q('#ca'), ctx = c.getContext('2d'), w = c.width, h = c.height;
  const src = document.createElement('canvas'); src.width = w; src.height = h;
  const s = src.getContext('2d');
  s.fillStyle = '#16161e'; s.fillRect(0, 0, w, h);
  s.strokeStyle = '#c0caf5'; s.lineWidth = 2;
  for (let x = 0; x <= w; x += 40) { s.beginPath(); s.moveTo(x, 0); s.lineTo(x, h); s.stroke(); }
  for (let y = 0; y <= h; y += 40) { s.beginPath(); s.moveTo(0, y); s.lineTo(w, y); s.stroke(); }
  s.lineWidth = 3;
  [60, 120, 180].forEach(r => { s.beginPath(); s.arc(w / 2, h / 2, r, 0, 7); s.stroke(); });
  s.fillStyle = '#c0caf5'; s.font = '700 72px "JetBrains Mono", monospace'; s.textAlign = 'center'; s.textBaseline = 'middle';
  s.fillText('Aa', w / 2, h / 2);
  const sd = s.getImageData(0, 0, w, h).data, im = ctx.createImageData(w, h);
  function draw() {
    const amt = Number(q('#caAmount').value), radial = q('#caRadial').checked, cx = w / 2, cy = h / 2;
    q('#caValue').textContent = amt + ' px';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ox = radial ? (x - cx) / cx * amt : amt, oy = radial ? (y - cy) / cy * amt : 0, p = 4 * (y * w + x);
      const xr = Math.min(w - 1, Math.max(0, Math.round(x - ox))), yr = Math.min(h - 1, Math.max(0, Math.round(y - oy)));
      const xb = Math.min(w - 1, Math.max(0, Math.round(x + ox))), yb = Math.min(h - 1, Math.max(0, Math.round(y + oy)));
      im.data[p] = sd[4 * (yr * w + xr)]; im.data[p + 1] = sd[p + 1]; im.data[p + 2] = sd[4 * (yb * w + xb) + 2]; im.data[p + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }
  q('#caAmount').addEventListener('input', draw); q('#caRadial').addEventListener('change', draw); draw();
}

/* ---------- fBm terrain noise ---------- */
function initNoise() {
  const c = q('#noise'), ctx = c.getContext('2d'), w = c.width, h = c.height, im = ctx.createImageData(w, h), hm = new Float32Array(w * h);
  let seed = 7;
  const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const sm = t => t * t * (3 - 2 * t);
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c2 = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * fx + (c2 - a) * fy + (a - b - c2 + d) * fx * fy;
  }
  const STOPS = [T.deep, T.mid, T.blue, T.purple, T.fg];
  function draw() {
    const oct = Number(q('#octaves').value), pers = Number(q('#persistence').value) / 100, ridged = q('#ridged').checked;
    q('#octavesValue').textContent = oct; q('#persistenceValue').textContent = pers.toFixed(2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let amp = 1, freq = 3, sum = 0, norm = 0;
      for (let o = 0; o < oct; o++) {
        let n = vnoise(x / w * freq, y / w * freq);
        if (ridged) { n = 1 - Math.abs(2 * n - 1); n *= n; }
        sum += amp * n; norm += amp; amp *= pers; freq *= 2;
      }
      hm[y * w + x] = sum / norm;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, hv = hm[i];
      const nw = hm[Math.max(0, y - 1) * w + Math.max(0, x - 1)], se = hm[Math.min(h - 1, y + 1) * w + Math.min(w - 1, x + 1)];
      const shade = Math.min(1.3, Math.max(.5, .85 + (nw - se) * 14)), col = ramp((hv - .2) / (ridged ? .7 : .6), STOPS), p = 4 * i;
      im.data[p] = col[0] * shade; im.data[p + 1] = col[1] * shade; im.data[p + 2] = col[2] * shade; im.data[p + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }
  ['octaves', 'persistence'].forEach(id => q('#' + id).addEventListener('input', draw));
  q('#ridged').addEventListener('change', draw);
  q('#reseed').addEventListener('click', () => { seed = Math.floor(Math.random() * 1e6); draw(); });
  draw();
}

/* ---------- Mandelbrot explorer ---------- */
function initFractal() {
  const c = q('#fractal'), ctx = c.getContext('2d'), w = c.width, h = c.height, im = ctx.createImageData(w, h);
  const HOME = { x: -.55, y: 0, s: 3.2 };
  let view = { ...HOME }, queued = false;
  const STOPS = [T.deep, T.mid, T.blue, T.purple, T.fg];
  function render() {
    queued = false;
    const max = Number(q('#iters').value), scale = view.s / w;
    q('#itersValue').textContent = max;
    q('#zoomValue').textContent = 'Zoom ×' + (HOME.s / view.s).toLocaleString('en', { maximumFractionDigits: HOME.s / view.s < 10 ? 1 : 0 });
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const X = view.x + (px - w / 2) * scale, Y = view.y + (py - h / 2) * scale;
      let zx = 0, zy = 0, i = 0;
      while (i < max && zx * zx + zy * zy < 65536) { const t = zx * zx - zy * zy + X; zy = 2 * zx * zy + Y; zx = t; i++; }
      const p = 4 * (py * w + px);
      let col = T.deep;
      if (i < max) { const nu = i + 1 - Math.log2(Math.log(Math.hypot(zx, zy))); col = ramp(.5 - .5 * Math.cos(nu * .12), STOPS); }
      im.data[p] = col[0]; im.data[p + 1] = col[1]; im.data[p + 2] = col[2]; im.data[p + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(render); } };
  function zoomAt(f, px, py) {
    const sc = view.s / w, X = view.x + (px - w / 2) * sc, Y = view.y + (py - h / 2) * sc;
    view.s = Math.min(4, Math.max(1e-12, view.s * f));
    const ns = view.s / w; view.x = X - (px - w / 2) * ns; view.y = Y - (py - h / 2) * ns; schedule();
  }
  let drag = null;
  c.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => {
    if (!drag) return;
    const r = c.getBoundingClientRect(), k = w / r.width, sc = view.s / w;
    view.x -= (e.clientX - drag.x) * k * sc; view.y -= (e.clientY - drag.y) * k * sc;
    drag = { x: e.clientX, y: e.clientY }; schedule();
  });
  ['pointerup', 'pointercancel'].forEach(ev => c.addEventListener(ev, () => { drag = null; }));
  c.addEventListener('wheel', e => {
    e.preventDefault();
    const r = c.getBoundingClientRect();
    zoomAt(Math.exp(e.deltaY * .0015), (e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height);
  }, { passive: false });
  q('#zoomIn').addEventListener('click', () => zoomAt(.5, w / 2, h / 2));
  q('#zoomOut').addEventListener('click', () => zoomAt(2, w / 2, h / 2));
  q('#resetView').addEventListener('click', () => { view = { ...HOME }; schedule(); });
  q('#iters').addEventListener('input', schedule);
  render();
}

/* ---------- Links from project cards into the lab ---------- */
document.querySelectorAll('[data-tab]').forEach(a => a.addEventListener('click', () => showTab(q('#tab-' + a.dataset.tab))));

/* ---------- Kuwahara filter ---------- */
function initKuw() {
  const c = q('#kuw'), ctx = c.getContext('2d'), w = c.width, h = c.height;
  const orig = document.createElement('canvas'); orig.width = w; orig.height = h;
  const o = orig.getContext('2d', { willReadFrequently: true });
  const fc = document.createElement('canvas'); fc.width = w; fc.height = h;
  const fctx = fc.getContext('2d');
  let src, lum, timer = 0;

  function sampleImage() {
    const g = o.createLinearGradient(0, 0, 0, h * .62);
    g.addColorStop(0, '#1a1b26'); g.addColorStop(.35, '#3d59a1'); g.addColorStop(.72, '#bb9af7'); g.addColorStop(1, '#ff9e64');
    o.fillStyle = g; o.fillRect(0, 0, w, h);
    const sun = o.createRadialGradient(230, 108, 4, 230, 108, 70);
    sun.addColorStop(0, 'rgba(255,230,180,.9)'); sun.addColorStop(1, 'rgba(255,158,100,0)');
    o.fillStyle = sun; o.fillRect(0, 30, w, 120);
    o.fillStyle = '#ffd7a1'; o.beginPath(); o.arc(230, 108, 22, 0, 7); o.fill();
    const poly = (pts, col) => { o.fillStyle = col; o.beginPath(); pts.forEach((p, i) => i ? o.lineTo(p[0], p[1]) : o.moveTo(p[0], p[1])); o.closePath(); o.fill(); };
    poly([[0, 124], [0, 106], [48, 80], [94, 112], [150, 64], [212, 118], [262, 90], [320, 114], [320, 124]], '#394b70');
    poly([[0, 124], [0, 116], [70, 98], [140, 118], [200, 104], [320, 122], [320, 124]], '#2a3350');
    const lake = o.createLinearGradient(0, 124, 0, h); lake.addColorStop(0, '#565f89'); lake.addColorStop(1, '#16161e');
    o.fillStyle = lake; o.fillRect(0, 124, w, h - 124);
    for (let i = 0; i < 14; i++) { o.fillStyle = `rgba(255,215,161,${.55 - i * .035})`; o.fillRect(212 + Math.sin(i * 1.7) * 9, 127 + i * 5, 36 - i * 1.7, 2.5); }
    poly([[0, 200], [0, 156], [40, 148], [92, 170], [124, 200]], '#16161e');
    [[18, 148, 34], [44, 144, 38], [72, 156, 30]].forEach(([x, y, hh]) => poly([[x, y - hh], [x - 11, y + 4], [x + 11, y + 4]], '#16161e'));
    const im = o.getImageData(0, 0, w, h);
    for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - .5) * 36; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; }
    o.putImageData(im, 0, 0);
  }
  function prepare() {
    src = o.getImageData(0, 0, w, h); lum = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) lum[i] = (.299 * src.data[4 * i] + .587 * src.data[4 * i + 1] + .114 * src.data[4 * i + 2]) / 255;
  }

  function classic(r, out) {
    const d = src.data, o2 = out.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let best = 1e9, br = 0, bg = 0, bb = 0;
      for (let k = 0; k < 4; k++) {
        const x0 = k & 1 ? x : x - r, x1 = k & 1 ? x + r : x, y0 = k & 2 ? y : y - r, y1 = k & 2 ? y + r : y;
        let n = 0, sr = 0, sg = 0, sb = 0, sl = 0, sl2 = 0;
        for (let yy = Math.max(0, y0); yy <= Math.min(h - 1, y1); yy++) for (let xx = Math.max(0, x0); xx <= Math.min(w - 1, x1); xx++) {
          const i = yy * w + xx, l = lum[i]; sr += d[4 * i]; sg += d[4 * i + 1]; sb += d[4 * i + 2]; sl += l; sl2 += l * l; n++;
        }
        const v = sl2 / n - (sl / n) ** 2;
        if (v < best) { best = v; br = sr / n; bg = sg / n; bb = sb / n; }
      }
      const p = 4 * (y * w + x); o2[p] = br; o2[p + 1] = bg; o2[p + 2] = bb; o2[p + 3] = 255;
    }
  }

  function boxBlur(a, rad) {
    const t = new Float32Array(a.length), out = new Float32Array(a.length), n = 2 * rad + 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = -rad; k <= rad; k++) s += a[y * w + Math.min(w - 1, Math.max(0, x + k))]; t[y * w + x] = s / n; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = -rad; k <= rad; k++) s += t[Math.min(h - 1, Math.max(0, y + k)) * w + x]; out[y * w + x] = s / n; }
    return out;
  }
  function aniso(r, out) {
    const d = src.data, o2 = out.data, E = new Float32Array(w * h), F = new Float32Array(w * h), G = new Float32Array(w * h);
    const L = (x, y) => lum[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const gx = (L(x + 1, y - 1) + 2 * L(x + 1, y) + L(x + 1, y + 1)) - (L(x - 1, y - 1) + 2 * L(x - 1, y) + L(x - 1, y + 1));
      const gy = (L(x - 1, y + 1) + 2 * L(x, y + 1) + L(x + 1, y + 1)) - (L(x - 1, y - 1) + 2 * L(x, y - 1) + L(x + 1, y - 1));
      const i = y * w + x; E[i] = gx * gx; F[i] = gx * gy; G[i] = gy * gy;
    }
    const Eb = boxBlur(boxBlur(E, 2), 2), Fb = boxBlur(boxBlur(F, 2), 2), Gb = boxBlur(boxBlur(G, 2), 2);
    const acc = new Float64Array(8 * 6), TWO_PI = Math.PI * 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, e = Eb[i], f = Fb[i], g = Gb[i];
      const disc = Math.sqrt((e - g) * (e - g) + 4 * f * f), l1 = (e + g + disc) / 2, l2 = (e + g - disc) / 2;
      const phi = Math.atan2(-f, l1 - e), A = l1 + l2 > 1e-9 ? (l1 - l2) / (l1 + l2) : 0;
      const a = (1 + A) * r, b = r / (1 + A), cs = Math.cos(phi), sn = Math.sin(phi);
      const hx = Math.ceil(Math.sqrt(a * a * cs * cs + b * b * sn * sn)), hy = Math.ceil(Math.sqrt(a * a * sn * sn + b * b * cs * cs));
      acc.fill(0);
      for (let sy = -hy; sy <= hy; sy++) {
        const yy = Math.min(h - 1, Math.max(0, y + sy));
        for (let sx = -hx; sx <= hx; sx++) {
          const u = (cs * sx + sn * sy) / a, v = (-sn * sx + cs * sy) / b, rr = u * u + v * v;
          if (rr > 1) continue;
          const xx = Math.min(w - 1, Math.max(0, x + sx)), j = yy * w + xx, wt = Math.exp(-3 * rr);
          let s = Math.floor((Math.atan2(v, u) + Math.PI) / (TWO_PI / 8)); if (s > 7) s = 7;
          const k = s * 6, l = lum[j];
          acc[k] += wt; acc[k + 1] += wt * d[4 * j]; acc[k + 2] += wt * d[4 * j + 1]; acc[k + 3] += wt * d[4 * j + 2]; acc[k + 4] += wt * l; acc[k + 5] += wt * l * l;
        }
      }
      let W = 0, R = 0, Gc = 0, B = 0;
      for (let s = 0; s < 8; s++) {
        const k = s * 6, sw = acc[k]; if (sw <= 0) continue;
        const m = acc[k + 4] / sw, sd = Math.sqrt(Math.max(0, acc[k + 5] / sw - m * m)), wk = 1 / (1 + Math.pow(sd * 255, 6));
        W += wk; R += wk * acc[k + 1] / sw; Gc += wk * acc[k + 2] / sw; B += wk * acc[k + 3] / sw;
      }
      const p = 4 * i; o2[p] = R / W; o2[p + 1] = Gc / W; o2[p + 2] = B / W; o2[p + 3] = 255;
    }
  }

  const filt = ctx.createImageData(w, h);
  function compose() {
    const split = Number(q('#kuwSplit').value) / 100, sx = Math.round(split * w);
    q('#kuwSplitValue').textContent = Math.round(split * 100) + '%';
    ctx.drawImage(orig, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, 0, w - sx, h); ctx.clip(); ctx.drawImage(fc, 0, 0); ctx.restore();
    ctx.fillStyle = '#7aa2f7'; ctx.fillRect(sx - 1, 0, 2, h);
  }
  function run() {
    const r = Number(q('#kuwR').value), cap = q('#kuwCaption');
    q('#kuwRValue').textContent = r + ' px';
    cap.textContent = 'Filtering…';
    setTimeout(() => {
      const t0 = performance.now();
      (q('#kuwMode').value === 'classic' ? classic : aniso)(r, filt);
      fctx.putImageData(filt, 0, 0); compose();
      cap.textContent = `Original on the left, filtered on the right (${Math.round(performance.now() - t0)} ms). Runs entirely in your browser.`;
    }, 20);
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(run, 120); };
  q('#kuwR').addEventListener('input', later); q('#kuwMode').addEventListener('change', run);
  q('#kuwSplit').addEventListener('input', compose);
  q('#kuwFile').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.max(w / img.width, h / img.height);
      o.fillStyle = '#16161e'; o.fillRect(0, 0, w, h);
      o.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
      URL.revokeObjectURL(url); prepare(); run();
    };
    img.onerror = () => { q('#kuwCaption').textContent = 'That file could not be read as an image.'; URL.revokeObjectURL(url); };
    img.src = url;
  });
  sampleImage(); prepare(); run();
}

/* ---------- Real-time renderer (WebGL raymarcher) ---------- */
function initRT() {
  const c = q('#rt'), cap = q('#rtCaption');
  const gl = c.getContext('webgl', { antialias: false, alpha: false }) || c.getContext('experimental-webgl');
  if (!gl) { cap.textContent = 'WebGL is not available in this browser, so the renderer cannot run.'; return; }
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 uRes, uCam; uniform float uRough, uMetal, uLight, uShadow, uAO;
float sdSphere(vec3 p,float r){return length(p)-r;}
float sdTorus(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);return length(q)-t.y;}
float sdRBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec2 map(vec3 p){
  vec2 res=vec2(p.y,0.);
  float d=sdSphere(p-vec3(-1.75,.8,.2),.8); if(d<res.x) res=vec2(d,1.);
  vec3 q=p-vec3(0.,.62,0.); float cc=cos(.6),ss=sin(.6); q.xz=mat2(cc,-ss,ss,cc)*q.xz;
  d=sdRBox(q,vec3(.5),.12); if(d<res.x) res=vec2(d,2.);
  d=sdTorus(p-vec3(1.85,.3,-.1),vec2(.72,.28)); if(d<res.x) res=vec2(d,3.);
  return res;
}
vec3 calcNormal(vec3 p){vec2 e=vec2(1.,-1.)*.0005;return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float softShadow(vec3 ro,vec3 rd){float res=1.,t=.03;for(int i=0;i<48;i++){float h=map(ro+rd*t).x;res=min(res,10.*h/t);t+=clamp(h,.02,.4);if(res<.002||t>10.)break;}res=clamp(res,0.,1.);return res*res*(3.-2.*res);}
float calcAO(vec3 p,vec3 n){float occ=0.,sca=1.;for(int i=0;i<5;i++){float hr=.01+.14*float(i)/4.;float dd=map(p+n*hr).x;occ+=(hr-dd)*sca;sca*=.85;}return clamp(1.-2.2*occ,0.,1.);}
const vec3 HOR=vec3(.20,.18,.33);
vec3 sky(vec3 rd,vec3 L){
  vec3 col=mix(HOR,vec3(.05,.06,.14),pow(clamp(rd.y,0.,1.),.45));
  if(rd.y<0.) col=mix(HOR,vec3(.03,.03,.06),clamp(-rd.y*4.,0.,1.));
  float s=max(dot(rd,L),0.); col+=vec3(1.,.78,.5)*(pow(s,96.)*2.5+pow(s,8.)*.18);
  return col;
}
float D_GGX(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d);}
float G_Smith(float nv,float nl,float r){float k=(r+1.)*(r+1.)/8.;return (nv/(nv*(1.-k)+k))*(nl/(nl*(1.-k)+k));}
void main(){
  vec2 uv=(2.*gl_FragCoord.xy-uRes)/uRes.y;
  vec3 ta=vec3(0.,.55,0.);
  vec3 ro=ta+6.4*vec3(cos(uCam.y)*sin(uCam.x),sin(uCam.y),cos(uCam.y)*cos(uCam.x));
  vec3 ww=normalize(ta-ro),uu=normalize(cross(ww,vec3(0.,1.,0.))),vv=cross(uu,ww);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+2.*ww);
  vec3 L=normalize(vec3(cos(uLight)*.7,.75,sin(uLight)*.7));
  float t=0.; vec2 h=vec2(1.,-1.); bool hit=false;
  for(int i=0;i<110;i++){h=map(ro+rd*t);if(h.x<.0006*t){hit=true;break;}t+=h.x;if(t>40.)break;}
  vec3 col;
  if(hit){
    vec3 p=ro+rd*t,n=calcNormal(p),v=-rd,alb;float rough=uRough,metal=uMetal;
    if(h.y<.5){float ck=mod(floor(p.x)+floor(p.z),2.);alb=mix(vec3(.02,.022,.045),vec3(.055,.06,.1),ck);alb=mix(alb,vec3(.04,.045,.08),smoothstep(8.,20.,t));rough=.55;metal=0.;}
    else if(h.y<1.5) alb=vec3(.195,.361,.929);
    else if(h.y<2.5) alb=vec3(.497,.323,.929);
    else alb=vec3(.342,.617,.144);
    vec3 F0=mix(vec3(.04),alb,metal),diffc=alb*(1.-metal);
    float sh=uShadow>.5?softShadow(p+n*.002,L):1.,ao=uAO>.5?calcAO(p,n):1.;
    vec3 H=normalize(L+v);
    float nl=max(dot(n,L),0.),nv=max(dot(n,v),.001),nh=max(dot(n,H),0.),vh=max(dot(v,H),0.);
    vec3 F=F0+(1.-F0)*pow(1.-vh,5.); float a=max(rough*rough,.02);
    vec3 spec=D_GGX(nh,a)*G_Smith(nv,nl,rough)*F/(4.*nv*max(nl,.001)+.001);
    col=(diffc/3.14159*(1.-F)+spec)*vec3(1.,.9,.75)*3.2*nl*sh;
    vec3 amb=mix(vec3(.025,.025,.05),vec3(.12,.12,.2),n.y*.5+.5);
    col+=diffc*amb*ao;
    vec3 env=mix(sky(reflect(rd,n),L),amb*2.,rough*rough*.8);
    vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
    col+=env*Fe*ao;
    col=mix(col,HOR*.6,(1.-exp(-.02*t))*.45);
  } else col=sky(rd,L);
  col=1.-exp(-col*1.4);
  col=pow(col,vec3(1./2.2));
  col*=1.-.25*dot(uv*.5,uv*.5);
  gl_FragColor=vec4(col,1.);
}`;
  function shader(type, srcText) {
    const s = gl.createShader(type); gl.shaderSource(s, srcText); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  } catch (err) { console.error(err); cap.textContent = 'The renderer failed to compile its shader on this device.'; return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const u = { res: U('uRes'), cam: U('uCam'), rough: U('uRough'), metal: U('uMetal'), light: U('uLight'), shadow: U('uShadow'), ao: U('uAO') };

  let yaw = .6, pitch = .38, drag = null, prev = 0, frames = 0, t0 = 0;
  function resize() {
    const s = Number(q('#rtScale').value) / 100;
    c.width = Math.round(640 * s); c.height = Math.round(400 * s); gl.viewport(0, 0, c.width, c.height);
    q('#rtScaleValue').textContent = Math.round(s * 100) + '%';
  }
  function labels() {
    q('#rtRoughValue').textContent = (q('#rtRough').value / 100).toFixed(2);
    q('#rtMetalValue').textContent = (q('#rtMetal').value / 100).toFixed(2);
    q('#rtLightValue').textContent = q('#rtLight').value + '°';
  }
  ['rtRough', 'rtMetal', 'rtLight'].forEach(id => q('#' + id).addEventListener('input', labels));
  q('#rtScale').addEventListener('input', resize);
  c.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => {
    if (!drag) return;
    yaw -= (e.clientX - drag.x) * .008; pitch = Math.min(1.35, Math.max(.08, pitch + (e.clientY - drag.y) * .006));
    drag = { x: e.clientX, y: e.clientY };
  });
  ['pointerup', 'pointercancel'].forEach(ev => c.addEventListener(ev, () => { drag = null; }));
  c.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, .06], ArrowDown: [0, -.06] }[e.key];
    if (!k) return; yaw += k[0]; pitch = Math.min(1.35, Math.max(.08, pitch + k[1])); e.preventDefault();
  });
  let rtVisible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { rtVisible = e.isIntersecting; }).observe(c);
  function loop(now) {
    requestAnimationFrame(loop);
    if (q('#panel-rt').hidden || document.hidden || !rtVisible) { prev = 0; frames = 0; t0 = now; return; }
    const dt = prev ? now - prev : 0; prev = now;
    if (q('#rtSpin').checked && !drag && !matchMedia('(prefers-reduced-motion: reduce)').matches) yaw += dt * .0003;
    gl.uniform2f(u.res, c.width, c.height); gl.uniform2f(u.cam, yaw, pitch);
    gl.uniform1f(u.rough, q('#rtRough').value / 100); gl.uniform1f(u.metal, q('#rtMetal').value / 100);
    gl.uniform1f(u.light, q('#rtLight').value * Math.PI / 180);
    gl.uniform1f(u.shadow, q('#rtShadow').checked ? 1 : 0); gl.uniform1f(u.ao, q('#rtAO').checked ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frames++;
    if (now - t0 > 500) { q('#rtFps').textContent = Math.round(frames * 1000 / (now - t0)) + ' fps'; frames = 0; t0 = now; }
  }
  resize(); labels(); requestAnimationFrame(loop);
}

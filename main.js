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

/* ---------- Hero: live two-source interference ---------- */
(function hero() {
  const c = q('#heroCanvas'), ctx = c.getContext('2d'), w = c.width, h = c.height, im = ctx.createImageData(w, h);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0, px = 0, visible = true, last = 0;
  function frame() {
    const sep = .17 + px * .09, k = 62;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x - w / 2) / w, v = (y - h / 2) / w;
      const d1 = Math.hypot(u + sep, v), d2 = Math.hypot(u - sep, v);
      const s = Math.cos(k * d1 - t) / (1 + 3.2 * d1) + Math.cos(k * d2 - t) / (1 + 3.2 * d2);
      const f = .5 + .5 * s * 1.15, col = ramp(f * f * 1.1, COOL), p = 4 * (y * w + x);
      im.data[p] = col[0]; im.data[p + 1] = col[1]; im.data[p + 2] = col[2]; im.data[p + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }
  function loop(now) {
    if (visible && now - last > 33) { t += .09; last = now; frame(); }
    requestAnimationFrame(loop);
  }
  c.parentElement.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5;
    if (reduce) frame();
  });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(c);
  frame();
  if (!reduce) requestAnimationFrame(loop);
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

/* ---------- Optional live repository list ---------- */
const featured = new Set(['opengl_rasterizer', 'wave_tracer', 'chroma_key', 'procedural-terrain-generator', 'mandelbulb', 'kuwahara-filter', 'chromatic_aberration']);
q('#loadRepos').addEventListener('click', async () => {
  const btn = q('#loadRepos'), status = q('#repoStatus'), grid = q('#repoGrid');
  btn.disabled = true; status.textContent = 'Loading public repositories…';
  try {
    let repos = [];
    for (let page = 1; page <= 10; page++) {
      const res = await fetch('https://api.github.com/users/mahan-mohammadi/repos?per_page=100&sort=updated&page=' + page);
      if (!res.ok) throw Error('GitHub API unavailable');
      const items = await res.json();
      if (!Array.isArray(items)) throw Error('Unexpected response');
      repos.push(...items);
      if (items.length < 100) break;
    }
    repos = repos.filter(r => !featured.has(r.name.toLowerCase()) && !r.fork && r.name.toLowerCase() !== 'mahan-mohammadi.github.io');
    grid.replaceChildren();
    for (const r of repos) {
      const card = document.createElement('article'); card.className = 'repo-card';
      const a = document.createElement('a'); a.href = 'https://github.com/mahan-mohammadi/' + encodeURIComponent(r.name); a.textContent = r.name + ' ↗';
      const p = document.createElement('p'); p.textContent = r.description || 'View source and documentation on GitHub.';
      const small = document.createElement('small'); small.textContent = [r.language || 'Repository', `${r.stargazers_count} stars`].join(' · ');
      card.append(a, p, small); grid.append(card);
    }
    status.textContent = `${repos.length} additional public, non-fork repositories.`;
    btn.textContent = 'Refresh repositories';
  } catch (e) {
    status.textContent = 'Could not load repositories. Use the full GitHub index link above.';
  } finally { btn.disabled = false; }
});

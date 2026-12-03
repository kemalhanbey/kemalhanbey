{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR = Math.min(window.devicePixelRatio || 1, 1.5);

/* ---------- yardımcılar ---------- */
function rng(seed) { // mulberry32
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function hash(a, b) { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ================================================================
   1) DRONE UÇUŞU – canvas üzerinde akşam saatinde İstanbul
   ================================================================ */
const sky = document.getElementById('sky');
const g = sky.getContext('2d');
const hero = document.querySelector('.hero');
const altEl = document.getElementById('alt'), spdEl = document.getElementById('spd');
const phases = [...document.querySelectorAll('.phase')];
let W = 0, H = 0, camZ = 0, prog = 0, smoothProg = 0, last = performance.now(), heroVisible = true;

const CELL = 60, COLS = 10, ROWS = 34;
const HAZE = [233, 150, 120], NIGHT = [13, 31, 58];
const waterC = z => 300 * Math.sin(z / 1100) + 120 * Math.sin(z / 430); // Boğaz'ın kıvrımı
const waterHalf = z => 95 + 35 * Math.sin(z / 700);

function resize() {
  W = sky.clientWidth; H = sky.clientHeight;
  sky.width = W * DPR; sky.height = H * DPR;
}

function cam() {
  const p = smoothProg;
  const cy = 300 - 210 * p;               // irtifa: 300 → 90
  const pitch = 0.5 - 0.3 * p;            // aşağı bakış açısı
  const cx = waterC(camZ + 500) * 0.55 + 120;
  return { cx, cy, cz: camZ, pitch, sp: Math.sin(pitch), cp: Math.cos(pitch), F: Math.max(W, H) * 0.75 };
}
function proj(c, x, y, z) {
  const dx = x - c.cx, dy = y - c.cy, dz = z - c.cz;
  const zc = -dy * c.sp + dz * c.cp;
  const yc = dy * c.cp + dz * c.sp;
  return zc < 8 ? null : [W / 2 + dx * c.F / zc, H / 2 - yc * c.F / zc, zc];
}
function poly(pts, fill) {
  if (pts.some(p => !p)) return;
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); g.fillStyle = fill; g.fill();
}
function fogged(c, z, far) { return rgb(mix(c, HAZE, Math.min(1, Math.max(0, z / far)) ** 1.6 * 0.85)); }

function box(c, b, far) {
  const { x0, x1, z0, z1, y0 = 0, y1, col } = b;
  const P = (x, y, z) => proj(c, x, y, z);
  const fz = (z0 - c.cz) * c.cp;
  // yan yüzler
  if (c.cx < x0) poly([P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], fogged(mix(col, [255, 190, 140], .35), fz, far));
  if (c.cx > x1) poly([P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0)], fogged(mix(col, [0, 0, 0], .35), fz, far));
  // ön yüz
  const f = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)];
  poly(f, fogged(mix(col, [0, 0, 0], .15), fz, far));
  // pencere ışıkları
  if (b.win && f.every(Boolean) && fz < far * 0.55) {
    const hpx = f[0][1] - f[3][1], wpx = f[1][0] - f[0][0];
    if (hpx > 18 && wpx > 8) {
      g.fillStyle = `rgba(255,214,150,${0.55 * (1 - fz / (far * 0.55))})`;
      const floors = Math.min(14, Math.floor(hpx / 7));
      for (let i = 1; i < floors; i++) {
        if (hash(b.id, i) < 0.45) continue;
        const yy = f[0][1] - hpx * i / floors;
        g.fillRect(f[0][0] + wpx * .15, yy, wpx * .7 * (0.4 + hash(i, b.id) * .6), Math.max(1, hpx / floors * .35));
      }
    }
  }
  // çatı
  if (c.cy > y1) poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], fogged(mix(col, [255, 220, 190], .25), fz, far));
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  smoothProg += (prog - smoothProg) * Math.min(1, dt * 4);
  const speed = 160 - 90 * smoothProg;
  if (!reduce) camZ += speed * dt;
  const c = cam();
  const far = ROWS * CELL;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);

  // hafif yatış (bank)
  const bank = (waterC(camZ + 900) - waterC(camZ + 500)) * 0.0004;
  g.save(); g.translate(W / 2, H / 2); g.rotate(bank); g.translate(-W / 2, -H / 2);

  // gökyüzü
  const hy = H / 2 - c.F * Math.tan(c.pitch);
  const sk = g.createLinearGradient(0, hy - H, 0, hy);
  sk.addColorStop(0, '#0d1f3a'); sk.addColorStop(.55, '#5a3d6b'); sk.addColorStop(.85, '#e0816a'); sk.addColorStop(1, rgb(HAZE));
  g.fillStyle = sk; g.fillRect(-W, -H, W * 3, hy + H + 2);
  const sun = g.createRadialGradient(W * .28, hy - 10, 4, W * .28, hy - 10, H * .5);
  sun.addColorStop(0, 'rgba(255,236,200,.95)'); sun.addColorStop(.06, 'rgba(255,190,120,.7)'); sun.addColorStop(1, 'rgba(255,150,100,0)');
  g.fillStyle = sun; g.fillRect(-W, -H, W * 3, hy + H);
  // zemin
  const gr = g.createLinearGradient(0, hy, 0, H);
  gr.addColorStop(0, rgb(HAZE)); gr.addColorStop(.25, '#6a5a63'); gr.addColorStop(1, '#2a2f3d');
  g.fillStyle = gr; g.fillRect(-W, hy, W * 3, H * 2);

  const r0 = Math.floor(camZ / CELL);
  const cc = Math.round(c.cx / CELL);
  for (let r = r0 + ROWS; r > r0; r--) {
    const z0 = r * CELL, z1 = z0 + CELL;
    // su (Boğaz)
    const a = waterC(z0), b = waterC(z1), ha = waterHalf(z0), hb = waterHalf(z1);
    const dep = (z0 - camZ) * c.cp;
    const wq = [proj(c, a - ha, 0, z0), proj(c, a + ha, 0, z0), proj(c, b + hb, 0, z1), proj(c, b - hb, 0, z1)];
    poly(wq, fogged([30, 60, 98], dep, far));
    if (wq.every(Boolean) && hash(r, 7) > .5) { // güneş yansıması
      g.fillStyle = `rgba(255,200,150,${.35 * (1 - dep / far)})`;
      const m = proj(c, (a + b) / 2 - 20 + hash(r, 3) * 40, 0, (z0 + z1) / 2);
      if (m) g.fillRect(m[0] - 30 * c.F / m[2], m[1], 60 * c.F / m[2], Math.max(1, 3 * c.F / m[2]));
    }
    // köprü
    if (r % 55 === 0) {
      const wc = (a + b) / 2, hw = (ha + hb) / 2 + 40;
      const col = [190, 190, 200];
      box(c, { x0: wc - hw - 12, x1: wc - hw - 2, z0, z1: z0 + 10, y1: 170, col }, far);
      box(c, { x0: wc + hw + 2, x1: wc + hw + 12, z0, z1: z0 + 10, y1: 170, col }, far);
      box(c, { x0: wc - hw - 60, x1: wc + hw + 60, z0: z0 + 1, z1: z0 + 9, y0: 55, y1: 62, col: [220, 220, 228] }, far);
      const t1 = proj(c, wc - hw - 7, 170, z0 + 5), t2 = proj(c, wc + hw + 7, 170, z0 + 5), mid = proj(c, wc, 70, z0 + 5);
      if (t1 && t2 && mid) {
        g.strokeStyle = 'rgba(240,240,250,.7)'; g.lineWidth = 1.2; g.beginPath();
        g.moveTo(t1[0], t1[1]); g.quadraticCurveTo(mid[0], mid[1] + (mid[1] - t1[1]) * .6, t2[0], t2[1]); g.stroke();
      }
    }
    // binalar: uzaktan yakına, kenardan merkeze
    const order = [];
    for (let k = -COLS; k <= COLS; k++) order.push(cc + k);
    order.sort((p, q) => Math.abs(q - cc) - Math.abs(p - cc));
    for (const i of order) {
      const h1 = hash(i, r);
      const x0 = i * CELL + 6 + hash(r, i) * 8, x1 = x0 + 32 + hash(i * 3, r) * 14;
      const wcz = waterC(z0 + CELL / 2), hwz = waterHalf(z0 + CELL / 2) + 18;
      if (x1 > wcz - hwz && x0 < wcz + hwz) continue;
      if (h1 < .18) { // park / yeşil alan
        poly([proj(c, x0, 0, z0 + 4), proj(c, x1 + 10, 0, z0 + 4), proj(c, x1 + 10, 0, z1 - 4), proj(c, x0, 0, z1 - 4)], fogged([52, 82, 60], dep, far));
        continue;
      }
      const tower = h1 > .965;
      const hgt = tower ? 140 + hash(r, i * 7) * 140 : 12 + hash(i * 5, r) ** 2 * 55;
      const palette = [[214, 196, 178], [188, 170, 160], [170, 160, 166], [220, 210, 196], [150, 150, 165]];
      const col = tower ? [120, 140, 170] : palette[Math.floor(hash(i, r * 3) * palette.length)];
      box(c, { x0, x1, z0: z0 + 8, z1: z0 + 8 + 30 + hash(r * 5, i) * 14, y1: hgt, col, win: true, id: i * 131 + r }, far);
    }
  }
  g.restore();

  altEl.textContent = Math.round(c.cy * 0.6);
  spdEl.textContent = Math.round(speed * 0.3);
  if (heroVisible) requestAnimationFrame(frame); else running = false;
}
let running = false;
function start() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

function onScroll() {
  const r = hero.getBoundingClientRect();
  prog = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  const ph = prog < .33 ? 0 : prog < .66 ? 1 : 2;
  phases.forEach((el, i) => el.classList.toggle('on', i === ph));
  document.getElementById('nav').classList.toggle('solid', r.bottom < 80);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', resize);
resize(); onScroll();
const heroObs = new IntersectionObserver(e => { heroVisible = e[0].isIntersecting; if (heroVisible) start(); });
heroObs.observe(hero);
start();

// Gerçek drone videosu varsa (assets/drone-hero.mp4) onu kullan
const vid = document.getElementById('heroVideo');
if (!reduce) {
  vid.addEventListener('canplay', () => { vid.classList.add('on'); vid.play().catch(() => {}); }, { once: true });
  vid.addEventListener('error', () => vid.remove(), { once: true });
  vid.preload = 'auto'; vid.src = 'assets/drone-hero.mp4';
}

/* ================================================================
   2) KUŞ BAKIŞI (tepeden drone) çizimleri – bölgeler ve ilanlar
   ================================================================ */
function aerial(ctx, w, h, o, t) {
  const R = rng(o.seed);
  ctx.save();
  ctx.fillStyle = o.ground; ctx.fillRect(0, 0, w, h);
  ctx.translate(w / 2, h / 2);
  ctx.rotate(t * 0.04 + o.seed % 7 * .3);
  const s = 1.15 + 0.08 * Math.sin(t * .3);
  ctx.scale(s, s);
  const span = Math.hypot(w, h) * .75, step = o.block;
  // su
  if (o.water) {
    ctx.fillStyle = '#1f3d63';
    ctx.beginPath(); ctx.moveTo(span * .25, -span);
    for (let y = -span; y <= span; y += 20) ctx.lineTo(span * .25 + Math.sin(y / 90) * 40, y);
    ctx.lineTo(span, span); ctx.lineTo(span, -span); ctx.fill();
  }
  for (let x = -span; x < span; x += step) for (let y = -span; y < span; y += step) {
    if (o.water && x > span * .25 + Math.sin(y / 90) * 40 - step * .8) continue;
    const r = R();
    const bw = step - 10, bx = x + 5, by = y + 5;
    if (r < o.green) { // ağaçlık
      ctx.fillStyle = '#3f6b4a'; ctx.fillRect(bx, by, bw, bw);
      ctx.fillStyle = '#58875f';
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(bx + R() * bw, by + R() * bw, 4 + R() * 5, 0, 7); ctx.fill(); }
      continue;
    }
    const n = r > 1 - o.tower ? 1 : 2 + Math.floor(R() * 3);
    for (let k = 0; k < n; k++) {
      const ww = n === 1 ? bw * .8 : bw / 2 - 4, hh = n === 1 ? bw * .8 : bw / 2 - 4;
      const xx = bx + (n === 1 ? bw * .1 : (k % 2) * (bw / 2 + 2)), yy = by + (n === 1 ? bw * .1 : Math.floor(k / 2) * (bw / 2 + 2));
      const sh = n === 1 ? 14 : 5;
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(xx + sh, yy + sh, ww, hh);
      ctx.fillStyle = n === 1 ? '#9fb3cc' : o.roofs[Math.floor(R() * o.roofs.length)];
      ctx.fillRect(xx, yy, ww, hh);
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(xx, yy, ww, 2);
    }
  }
  if (o.pin) {
    ctx.strokeStyle = '#d7262e'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.strokeRect(-step / 2, -step / 2, step, step); ctx.setLineDash([]);
  }
  ctx.restore();
  if (o.pin) { // sabit hedef işareti
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5;
    const m = 18; [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(([x, y, a, b]) => {
      ctx.beginPath(); ctx.moveTo(x, y + 16 * b); ctx.lineTo(x, y); ctx.lineTo(x + 16 * a, y); ctx.stroke(); });
  }
}
const ROOFS = ['#c98d6b', '#d9cbb8', '#b9a596', '#e4dccf', '#a86f56'];

/* ================================================================
   3) VERİ, BİÇİMLER
   ================================================================ */
const LIST = Array.isArray(window.LISTINGS) ? window.LISTINGS : [];
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const nf = new Intl.NumberFormat('tr-TR');
const money = l => l.tip === 'Kiralık' ? `${nf.format(l.fiyat)} ₺ <small>/ ay</small>` : `${nf.format(l.fiyat)} ₺`;
const moneyTxt = l => l.tip === 'Kiralık' ? `${nf.format(l.fiyat)} ₺ / ay` : `${nf.format(l.fiyat)} ₺`;
const short = v => v >= 1e6 ? `${(v / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} milyon ₺` : `${nf.format(Math.round(v / 1000) * 1000)} ₺`;
const photo = (n, k) => `assets/foto/${String(n).padStart(2, '0')}${k ? '-k' : ''}.jpg`;
const lower = s => s.toLocaleLowerCase('tr-TR');

const REGIONS = [
  { ad: 'Göktürk', not: 'Orman içinde villalar, uluslararası okullar', k: '41.18° K · 28.88° D', water: 0, green: .5, tower: 0, block: 75, m2: 95000 },
  { ad: 'Kemerburgaz', not: 'Golf, doğa ve prestijli site yaşamı', k: '41.16° K · 28.91° D', water: 0, green: .45, tower: .02, block: 80, m2: 110000 },
  { ad: 'Başakşehir', not: 'Yeni projeler, aileler için geniş daireler', k: '41.09° K · 28.80° D', water: 0, green: .22, tower: .1, block: 70, m2: 62000 },
  { ad: 'Kağıthane', not: 'Vadi İstanbul komşuluğu, kentsel dönüşüm', k: '41.08° K · 28.97° D', water: 0, green: .08, tower: .25, block: 58, m2: 85000 },
  { ad: 'Eyüpsultan', not: 'Haliç kıyısı, metro ve tramvay hattı', k: '41.05° K · 28.93° D', water: 1, green: .2, tower: .03, block: 60, m2: 58000 },
  { ad: 'Sultangazi', not: 'Uygun giriş fiyatı, dönüşümle yenilenen stok', k: '41.10° K · 28.86° D', water: 0, green: .12, tower: .04, block: 55, m2: 45000 },
  { ad: 'Fatih', not: 'Tarihi yarımada, kira ve turizm talebi', k: '41.01° K · 28.97° D', water: 1, green: .06, tower: 0, block: 48, m2: 70000 }
];

/* ================================================================
   4) PORTFÖY: filtre + akıllı arama
   ================================================================ */
const state = { tip: 'all', bolge: '', q: null };
const grid = $('#grid'), resultLine = $('#resultLine');
$('#sampleNote').hidden = !window.ORNEK_NOTU;

function parseQuery(text) {
  const t = lower(text);
  const q = { raw: text };
  for (const r of REGIONS) if (t.includes(lower(r.ad).slice(0, 5))) q.bolge = r.ad;
  if (/kemer|country/.test(t)) q.bolge = 'Kemerburgaz';
  if (/kirali|kiralı|kira/.test(t)) q.tip = 'Kiralık'; else if (/satılı|satili|satın|satin/.test(t)) q.tip = 'Satılık';
  const types = { villa: 'Villa', daire: 'Daire', ofis: 'Ofis', 'iş yeri': 'Ofis', işyeri: 'Ofis', arsa: 'Arsa', arazi: 'Arsa', rezidans: 'Rezidans', dubleks: 'Dubleks' };
  for (const k in types) if (t.includes(k)) q.tur = types[k];
  const oda = t.match(/(\d)\s*\+\s*(\d)/); if (oda) q.oda = `${oda[1]}+${oda[2]}`;
  const feats = []; if (t.includes('havuz')) feats.push('havuz'); if (t.includes('bahçe') || t.includes('bahce')) feats.push('bahçe'); if (t.includes('manzara')) feats.push('manzara'); if (t.includes('eşya')) feats.push('eşyalı'); if (/metro|ulaşım/.test(t)) feats.push('metro');
  q.feats = feats;
  if (/yatırım/.test(t)) q.yatirim = true;
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(milyon|mn|m\b|bin|k\b)/);
  if (m) {
    const v = parseFloat(m[1].replace(',', '.')) * (/bin|k/.test(m[2]) ? 1e3 : 1e6);
    if (/üstü|ustu|üzeri|en az|min/.test(t)) q.min = v; else q.max = v;
  }
  return q;
}
function matches(l, q) {
  if (!q) return true;
  if (q.bolge && l.bolge !== q.bolge) return false;
  if (q.tip && l.tip !== q.tip) return false;
  if (q.tur && !(l.tur === q.tur || (q.tur === 'Daire' && /Rezidans|Dubleks/.test(l.tur)))) return false;
  if (q.oda && l.oda !== q.oda) return false;
  if (q.max && l.fiyat > q.max) return false;
  if (q.min && l.fiyat < q.min) return false;
  const hay = lower([l.baslik, l.aciklama, ...l.ozellik].join(' '));
  if (q.feats.some(f => !hay.includes(f))) return false;
  if (q.yatirim && !/yatırım|getiri|kira|kat karşılığı/.test(hay)) return false;
  return true;
}
function describe(q) {
  const p = [q.bolge, q.oda, q.tur, q.tip, ...q.feats, q.max && `${short(q.max)} altı`, q.min && `${short(q.min)} üstü`, q.yatirim && 'yatırımlık'].filter(Boolean);
  return p.length ? p.join(' · ') : 'tüm ilanlar';
}

let cycleTimer = null;
function renderCards(animate = true) {
  const items = LIST.filter(l => (state.tip === 'all' || l.tip === state.tip) && (!state.bolge || l.bolge === state.bolge) && matches(l, state.q));
  resultLine.innerHTML = state.q
    ? `Akıllı arama: <b>${esc(describe(state.q))}</b> → ${items.length} ilan <button class="linkbtn" id="clearQ" type="button">Temizle</button>`
    : `${items.length} ilan${state.bolge ? ' · ' + esc(state.bolge) : ''}`;
  $('#clearQ')?.addEventListener('click', () => { state.q = null; $('#askIn').value = ''; renderCards(); });
  if (!items.length) {
    grid.innerHTML = `<div class="empty"><b>Bu kriterde şu an ilan yok.</b><br>Aradığınızı yazın, portföy dışındaki fırsatları da sizin için tarayalım.<br><a class="btn red" href="#talep" data-tab="danis">Talep bırak</a></div>`;
    return;
  }
  grid.innerHTML = items.map((l, i) => {
    const imgs = l.fotolar.slice(0, 5).map((n, k) => `<img src="${photo(n, true)}" alt="" loading="lazy" ${k ? '' : 'class="cur"'}>`).join('');
    const facts = [l.m2 && `<span><b>${nf.format(l.m2)}</b> m²</span>`, l.oda && `<span><b>${esc(l.oda)}</b></span>`, l.banyo && `<span><b>${l.banyo}</b> banyo</span>`].filter(Boolean).join('');
    return `<button type="button" class="card rise" data-id="${esc(l.id)}" style="--d:${(i % 3) * 120}ms" aria-label="${esc(l.baslik)} detayını aç">
      <div class="shot"><span class="${l.tip === 'Kiralık' ? 'tag kira' : 'tag'}">${esc(l.tip)}</span><div class="par">${imgs}</div>
        <span class="dots">${l.fotolar.slice(0, 5).map((_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</span>
        <span class="pcount">▣ ${l.fotolar.length}</span><span class="peek">İncele →</span></div>
      <div class="body"><span class="price">${money(l)}</span><h3>${esc(l.baslik)}</h3><p class="loc">${esc(l.konum)}</p><div class="facts">${facts}</div></div></button>`;
  }).join('');
  grid.querySelectorAll('.card').forEach(card => {
    const imgs = card.querySelectorAll('.shot img'), dots = card.querySelectorAll('.dots i');
    let k = 0;
    const step = () => { imgs[k].classList.remove('cur'); dots[k].classList.remove('on'); k = (k + 1) % imgs.length; imgs[k].classList.add('cur'); dots[k].classList.add('on'); };
    card.addEventListener('mouseenter', () => { clearInterval(cycleTimer); if (imgs.length > 1) cycleTimer = setInterval(step, 1100); });
    card.addEventListener('mouseleave', () => clearInterval(cycleTimer));
    card.addEventListener('click', () => openListing(card.dataset.id, card));
    card.addEventListener('pointermove', e => { if (reduce || e.pointerType !== 'mouse') return; const r = card.getBoundingClientRect(); card.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -6 + 'deg'); card.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg'); });
    card.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
    riseObs.observe(card);
  });
  if (!animate) grid.querySelectorAll('.card').forEach(c => { if (c.getBoundingClientRect().top < innerHeight) c.classList.add('up'); });
  parallax();
}
const riseObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('up'); riseObs.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
function parallax() {
  if (reduce) return;
  for (const c of grid.querySelectorAll('.card')) {
    const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
    c.style.setProperty('--py', ((r.top + r.height / 2) / innerHeight - .5) * -28 + 'px');
  }
}
addEventListener('scroll', () => requestAnimationFrame(parallax), { passive: true });
$$('.tabs button').forEach(b => b.addEventListener('click', () => {
  $$('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  state.tip = b.dataset.f; renderCards();
}));
const regionChips = $('#regionChips');
regionChips.innerHTML = ['Tümü', ...REGIONS.map(r => r.ad)].map((r, i) => `<button type="button" aria-pressed="${i === 0}" data-r="${i ? esc(r) : ''}">${esc(r)}</button>`).join('');
function setRegion(r) {
  state.bolge = r;
  regionChips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === r));
  renderCards();
}
regionChips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setRegion(b.dataset.r); });

function runAsk(text) {
  if (!text.trim()) return;
  state.q = parseQuery(text);
  state.tip = 'all'; state.bolge = '';
  $$('.tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.f === 'all'));
  regionChips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === ''));
  dive('#portfoy', 'Aranıyor…');
  setTimeout(renderCards, 450);
}
$('#ask').addEventListener('submit', e => { e.preventDefault(); runAsk($('#askIn').value); });
$('#askChips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { $('#askIn').value = b.textContent; runAsk(b.textContent); } });
// yer tutucu yazısı kendini yazar
const tips = ["Göktürk'te havuzlu villa…", "Kağıthane'de 2+1 rezidans…", "Fatih'te kiralık eşyalı daire…", "Başakşehir'de 15 milyon altı 3+1…", "Kat karşılığına uygun arsa…"];
if (!reduce) {
  let ti = 0, ci = 0, del = false;
  setInterval(() => {
    const inp = $('#askIn'); if (document.activeElement === inp || inp.value) return;
    const s = tips[ti];
    ci += del ? -1 : 1;
    inp.placeholder = s.slice(0, ci) + (del ? '' : '▍');
    if (!del && ci >= s.length + 12) del = true;
    if (del && ci <= 0) { del = false; ti = (ti + 1) % tips.length; }
  }, 70);
}

/* ================================================================
   5) İLAN DETAYI: galeri + drone karesi
   ================================================================ */
const modal = $('#modal'), strip = $('#mStrip'), thumbs = $('#mThumbs');
let current = null, droneCv = null, droneRaf = 0;
function openListing(id) {
  const l = LIST.find(x => x.id === id); if (!l) return;
  current = l;
  const items = l.fotolar.map(n => `<img src="${photo(n)}" alt="${esc(l.baslik)}" loading="lazy">`);
  if (l.drone) items.push(`<div class="dronebox"><canvas></canvas><span>● Canlı drone görünümü</span></div>`);
  strip.innerHTML = items.join('');
  thumbs.innerHTML = l.fotolar.map((n, i) => `<button type="button" data-i="${i}" aria-label="Fotoğraf ${i + 1}"><img src="${photo(n, true)}" alt=""></button>`).join('') + (l.drone ? `<button type="button" data-i="${l.fotolar.length}">DRONE</button>` : '');
  $('#mTag').textContent = l.tip; $('#mTag').className = 'mtag' + (l.tip === 'Kiralık' ? ' kira' : '');
  $('#mTitle').textContent = l.baslik; $('#mLoc').textContent = l.konum;
  $('#mPrice').innerHTML = money(l);
  const specs = [['Tür', l.tur], ['Brüt alan', l.m2 && nf.format(l.m2) + ' m²'], ['Oda', l.oda], ['Banyo', l.banyo], ['Kat', l.kat], ['Bina yaşı', l.yas === 0 ? 'Sıfır' : l.yas], ['m² fiyatı', l.tip === 'Satılık' && l.m2 && nf.format(Math.round(l.fiyat / l.m2)) + ' ₺']].filter(s => s[1] !== null && s[1] !== undefined && s[1] !== '');
  $('#mSpecs').innerHTML = specs.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('#mDesc').textContent = l.aciklama;
  $('#mFeats').innerHTML = l.ozellik.map(f => `<li>${esc(f)}</li>`).join('');
  $('#mWa').href = 'https://wa.me/905301704149?text=' + encodeURIComponent(`Merhaba Yakup Bey, "${l.baslik}" (${moneyTxt(l)}) ilanı hakkında bilgi almak istiyorum.`);
  $('#mCopy').textContent = 'Linki kopyala';
  if (!modal.open) modal.showModal();
  strip.scrollLeft = 0; updateCount();
  if (location.hash !== '#ilan-' + l.id) history.replaceState(null, '', '#ilan-' + l.id);
  droneCv = strip.querySelector('.dronebox canvas');
  cancelAnimationFrame(droneRaf);
  if (droneCv) {
    const seed = [...l.id].reduce((a, c) => a + c.charCodeAt(0), 0);
    const arsa = l.tur === 'Arsa', villa = l.tur === 'Villa';
    const o = { seed, ground: arsa ? '#7d7a5e' : villa ? '#4f6650' : '#55565c', roofs: ROOFS, green: arsa ? .65 : villa ? .45 : .12, tower: l.tur === 'Ofis' || l.tur === 'Rezidans' ? .4 : .03, block: arsa ? 90 : 64, water: l.bolge === 'Fatih' || l.bolge === 'Eyüpsultan', pin: true };
    const loop = now => {
      if (!modal.open) return;
      const w = droneCv.clientWidth, h = droneCv.clientHeight;
      if (w) {
        if (droneCv.width !== Math.round(w * DPR)) { droneCv.width = Math.round(w * DPR); droneCv.height = Math.round(h * DPR); }
        const ctx = droneCv.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        aerial(ctx, w, h, o, reduce ? 0 : now / 1000);
      }
      if (!reduce) droneRaf = requestAnimationFrame(loop);
    };
    droneRaf = requestAnimationFrame(loop);
  }
}
function updateCount() {
  const n = strip.children.length, i = Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth));
  $('#mCount').textContent = `${Math.min(n, i + 1)} / ${n}`;
  thumbs.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === i));
  thumbs.children[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
const goTo = i => { const cur = Math.round(strip.scrollLeft / strip.clientWidth); strip.scrollTo({ left: i * strip.clientWidth, behavior: reduce || Math.abs(i - cur) > 1 ? 'auto' : 'smooth' }); };
strip.addEventListener('scroll', () => requestAnimationFrame(updateCount), { passive: true });
$$('.gnav').forEach(b => b.addEventListener('click', () => {
  const n = strip.children.length, i = Math.round(strip.scrollLeft / strip.clientWidth);
  goTo((i + (+b.dataset.g) + n) % n);
}));
thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goTo(+b.dataset.i); });
modal.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); $(`.gnav.${e.key === 'ArrowRight' ? 'next' : 'prev'}`).click(); } });
const closeModal = () => modal.close();
$('#mClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
modal.addEventListener('close', () => { cancelAnimationFrame(droneRaf); if (location.hash.startsWith('#ilan-')) history.replaceState(null, '', location.pathname + location.search); });
$('#mCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href.split('#')[0] + '#ilan-' + current.id); $('#mCopy').textContent = 'Kopyalandı ✓'; }
  catch { $('#mCopy').textContent = 'Kopyalanamadı'; }
});
$('#mBook').addEventListener('click', e => {
  e.preventDefault(); closeModal();
  $('#ilanSel').value = current.id;
  showTab('randevu'); dive('#talep', 'Randevu');
});
function fromHash() { if (location.hash.startsWith('#ilan-')) openListing(location.hash.slice(6)); }
addEventListener('hashchange', fromHash);

/* ================================================================
   6) BÖLGELER – canlı kuş bakışı kareler
   ================================================================ */
const rail = $('#rail');
rail.innerHTML = REGIONS.map(r => {
  const n = LIST.filter(l => l.bolge === r.ad).length;
  return `<button type="button" class="reg" data-r="${esc(r.ad)}"><canvas></canvas><span class="coord">${esc(r.k)}</span><span class="live">● CANLI</span><div class="txt"><h3>${esc(r.ad)}</h3><p>${esc(r.not)}</p><span class="n">${n ? n + ' ilan' : 'Talep bırakın'} →</span></div></button>`;
}).join('');
const regCanvases = [...rail.querySelectorAll('canvas')].map((cv, i) => ({ cv, o: { ...REGIONS[i], seed: 11 + i * 97, ground: REGIONS[i].green > .4 ? '#4f6650' : '#55565c', roofs: ROOFS, pin: false }, on: false }));
const regObs = new IntersectionObserver(es => es.forEach(e => { const it = regCanvases.find(x => x.cv === e.target); it.on = e.isIntersecting; }), { threshold: .05 });
regCanvases.forEach(it => regObs.observe(it.cv));
function regLoop(now) {
  for (const it of regCanvases) {
    if (!it.on && it.drawn) continue;
    const w = it.cv.clientWidth, h = it.cv.clientHeight;
    if (!w) continue;
    if (it.cv.width !== Math.round(w * DPR)) { it.cv.width = Math.round(w * DPR); it.cv.height = Math.round(h * DPR); }
    const ctx = it.cv.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    aerial(ctx, w, h, it.o, reduce ? 0 : now / 1000);
    it.drawn = true;
  }
  if (!reduce) requestAnimationFrame(regLoop);
}
requestAnimationFrame(regLoop);
rail.addEventListener('click', e => {
  const b = e.target.closest('.reg'); if (!b) return;
  const r = b.dataset.r;
  if (LIST.some(l => l.bolge === r)) { state.q = null; setRegion(r); dive('#portfoy', r); }
  else { showTab('danis'); dive('#talep', r); }
});
$$('.arr').forEach(b => b.addEventListener('click', () => {
  const card = rail.querySelector('.reg'); rail.scrollBy({ left: (+b.dataset.d) * (card.offsetWidth + 20), behavior: 'smooth' });
}));
rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); $(`.arr[data-d="${e.key === 'ArrowRight' ? 1 : -1}"]`).click(); } });

/* ================================================================
   7) DEĞER ANALİZİ
   ================================================================ */
const cB = $('#cBolge');
cB.innerHTML = REGIONS.map((r, i) => `<option value="${i}">${esc(r.ad)}</option>`).join('');
$('#satBolge').innerHTML = REGIONS.map(r => `<option>${esc(r.ad)}</option>`).join('') + '<option>Diğer</option>';
let shown = 0;
function calc() {
  const r = REGIONS[+cB.value], f = +$('#cTur').value, m2 = +$('#cM2').value, yas = +$('#cYas').value;
  $('#cM2o').textContent = m2; $('#cYasO').textContent = yas;
  const unit = r.m2 * f * Math.max(.68, 1 - yas * .009);
  const v = unit * m2, lo = v * .92, hi = v * 1.08;
  const rent = v * .045 / 12;
  $('#cUnit').textContent = nf.format(Math.round(unit / 100) * 100) + ' ₺';
  $('#cRent').textContent = short(rent);
  $('#cYield').textContent = '%4,5';
  $('#cBar').style.width = Math.min(100, v / 600000) + '%';
  const from = shown, to = v, t0 = performance.now();
  const tick = now => {
    const k = reduce ? 1 : Math.min(1, (now - t0) / 600), e = 1 - (1 - k) ** 3, cur = from + (to - from) * e;
    $('#cOut').textContent = `${short(cur * .92)} – ${short(cur * 1.08)}`;
    if (k < 1) requestAnimationFrame(tick); else shown = to;
  };
  requestAnimationFrame(tick);
}
$('#calc').addEventListener('input', calc);
calc();

/* ================================================================
   8) HİZMETLER
   ================================================================ */
const FLOW = [['Tanışma', 'İhtiyacı dinliyoruz'], ['Analiz', 'Bölge ve fiyat raporu'], ['Pazarlama', 'Drone, foto ve dijital reklam'], ['Görüşme', 'Pazarlık ve sözleşme'], ['Tapu', 'Devir ve teslim']];
$('#flow').innerHTML = FLOW.map(([a, b]) => `<li>${a}<span>${b}</span></li>`).join('');
const SVC = [
  ['Konut', 'Satılık ve kiralık daire, villa ve rezidanslarda doğru fiyat, hızlı ve güvenli süreç.', 'M4 20V10l8-6 8 6v10h-6v-6h-4v6z'],
  ['Ticari gayrimenkul', 'Ofis, plaza katı, cadde mağazası ve kira getirili yatırımlar.', 'M4 21V3h10v18M14 9h6v12M7 7h2M7 11h2M7 15h2M17 13h1M17 17h1'],
  ['Arsa ve proje geliştirme', 'İmar analizi, fizibilite ve proje geliştirmeye uygun arsa seçimi.', 'M3 20h18M5 20l4-9 4 5 3-4 4 8'],
  ['Kat karşılığı', 'Arsa sahibi ile müteahhit arasında adil, şeffaf ve güvenli anlaşma.', 'M4 12h16M12 4v16M7 7l10 10M17 7 7 17'],
  ['Yatırım danışmanlığı', 'Bölge verisi, kira getirisi ve uzun vadeli değer analizi.', 'M4 19 10 13l4 4 6-8M15 9h5v5'],
  ['Drone ile pazarlama', 'Mülkünüz havadan çekim, profesyonel foto ve hedefli reklamla öne çıkar.', 'M5 7h4M15 7h4M7 7v3h10V7M12 10v4M9 17l3-3 3 3']
];
$('#svc').innerHTML = SVC.map(([t, p, d]) => `<div class="reveal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg><h3>${t}</h3><p>${p}</p></div>`).join('');

/* ================================================================
   9) TALEP MERKEZİ
   ================================================================ */
const panes = $$('.pane'), done = $('#done');
function showTab(t) {
  $$('.dtabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
  panes.forEach(p => p.hidden = p.dataset.t !== t);
  done.hidden = true;
}
$$('.dtabs button').forEach(b => b.addEventListener('click', () => showTab(b.dataset.t)));
document.addEventListener('click', e => { const a = e.target.closest('[data-tab]'); if (a) showTab(a.dataset.tab); });

$('#ilanSel').innerHTML += LIST.map(l => `<option value="${esc(l.id)}">${esc(l.bolge)} · ${esc(l.oda || l.tur)} · ${esc(moneyTxt(l))}</option>`).join('');
const GUN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const days = []; { const d = new Date(); d.setHours(12, 0, 0, 0); while (days.length < 12) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) days.push(new Date(d)); } }
let pickDay = 0, pickSlot = null;
$('#days').innerHTML = days.map((d, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}"><span>${GUN[d.getDay()]}</span><b>${d.getDate()}</b><span>${AY[d.getMonth()]}</span></button>`).join('');
function renderSlots() {
  const hours = ['10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30'];
  const seed = pickDay === null ? 0 : days[pickDay].getDate();
  $('#slots').innerHTML = hours.map((h, i) => { const busy = pickDay !== null && hash(seed, i) < .25; return `<button type="button" aria-pressed="${pickSlot === h}" ${busy || pickDay === null ? 'disabled' : ''}>${h}</button>`; }).join('');
}
renderSlots();
$('#days').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pickDay = +b.dataset.i; pickSlot = null; $$('#days button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderSlots(); });
$('#slots').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; pickSlot = b.textContent; $$('#slots button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
const TOPICS = ['Yatırım amaçlı alım', 'Arsa / proje geliştirme', 'Kat karşılığı', 'Ticari gayrimenkul', 'Kira getirisi analizi', 'Yabancı yatırımcı'];
$('#topics').innerHTML = TOPICS.map((t, i) => `<button type="button" aria-pressed="${i === 0}">${t}</button>`).join('');
$('#topics').addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
const BUD = ['5 milyon ₺ altı', '5 – 10 milyon ₺', '10 – 25 milyon ₺', '25 – 50 milyon ₺', '50 – 100 milyon ₺', '100 milyon ₺ üzeri'];
$('#bud').addEventListener('input', e => $('#budO').textContent = BUD[e.target.value]);

function finish(text) {
  panes.forEach(p => p.hidden = true);
  done.hidden = false;
  $('#doneText').textContent = text;
  $('#doneWa').href = 'https://wa.me/905301704149?text=' + encodeURIComponent('Merhaba Yakup Bey,\n' + text);
  done.querySelector('svg').replaceWith(done.querySelector('svg').cloneNode(true)); // animasyonu yeniden başlat
}
$('#doneBack').addEventListener('click', () => showTab('randevu'));
$('#f-randevu').addEventListener('submit', e => {
  e.preventDefault();
  if (pickDay === null || !pickSlot) { $('#slots').closest('fieldset').querySelector('legend').textContent = 'Saat seçin – lütfen gün ve saat seçin'; return; }
  const f = new FormData(e.target), d = days[pickDay];
  const ilan = LIST.find(l => l.id === f.get('ilan'));
  finish(`Randevu talebi: ${d.getDate()} ${AY[d.getMonth()]} ${GUN[d.getDay()]}, saat ${pickSlot}\nŞekil: ${f.get('sekil')}${ilan ? `\nİlan: ${ilan.baslik}` : ''}\n${f.get('ad')} · ${f.get('tel')}`);
});
$('#f-sat').addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(e.target);
  finish(`Mülkümü ${lower(f.get('islem'))} istiyorum.\n${f.get('bolge')} · ${f.get('tur')}${f.get('m2') ? ' · ' + f.get('m2') + ' m²' : ''}${f.get('oda') ? ' · ' + f.get('oda') : ''}${f.get('fiyat') ? '\nBeklenen fiyat: ' + f.get('fiyat') + ' ₺' : ''}${f.get('not') ? '\nNot: ' + f.get('not') : ''}\n${f.get('ad')} · ${f.get('tel')}`);
});
$('#f-danis').addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(e.target);
  const topics = $$('#topics button[aria-pressed=true]').map(b => b.textContent).join(', ') || 'Genel';
  finish(`Danışmanlık talebi: ${topics}\nBütçe: ${BUD[$('#bud').value]}${f.get('mesaj') ? '\n' + f.get('mesaj') : ''}\n${f.get('ad')} · ${f.get('tel')}`);
});

/* ================================================================
   10) GEÇİŞLER: dalış, belirme, sayaçlar, menü
   ================================================================ */
const diveEl = $('#dive');
function dive(sel, label, ev) {
  const target = $(sel); if (!target) return;
  if (reduce) { target.scrollIntoView(); return; }
  if (ev) { diveEl.style.setProperty('--x', ev.clientX + 'px'); diveEl.style.setProperty('--y', ev.clientY + 'px'); }
  $('#diveT').textContent = label || '';
  diveEl.classList.remove('on'); void diveEl.offsetWidth; diveEl.classList.add('on');
  setTimeout(() => { document.documentElement.style.scrollBehavior = 'auto'; target.scrollIntoView(); document.documentElement.style.scrollBehavior = ''; }, 500);
  setTimeout(() => diveEl.classList.remove('on'), 1150);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.closest('#modal')) return;
  const id = a.getAttribute('href'); if (id === '#' || id.startsWith('#ilan-')) return;
  e.preventDefault();
  closeMenu();
  if (id === '#top') { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
  dive(id, a.textContent.trim().length < 28 ? a.textContent.trim() : '', e);
});

const revealObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } }), { threshold: .12 });
$$('.reveal').forEach(el => revealObs.observe(el));

const countObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; countObs.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, plus = el.hasAttribute('data-plus'), t0 = performance.now();
  const tick = now => { const k = reduce ? 1 : Math.min(1, (now - t0) / 1400); el.textContent = Math.round(to * (1 - (1 - k) ** 3)) + (plus && k === 1 ? '+' : ''); if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: .5 });
$$('[data-count]').forEach(el => countObs.observe(el));
$$('[data-count]')[0].dataset.count = LIST.length;

const flowObs = new IntersectionObserver(es => { if (es[0].isIntersecting) { const f = $('#flow'); f.classList.add('go'); f.style.setProperty('--fp', 1); flowObs.disconnect(); } }, { threshold: .6 });
flowObs.observe($('#flow'));

const burger = $('#burger'), links = $('#links');
function closeMenu() { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
burger.addEventListener('click', () => { const o = !links.classList.contains('open'); links.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); });

const progBar = $('#progress');
addEventListener('scroll', () => { const h = document.documentElement; progBar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - innerHeight)})`; }, { passive: true });
$('#yr').textContent = new Date().getFullYear();

renderCards(false);
fromHash();
}

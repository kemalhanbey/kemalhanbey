{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- yardımcılar ---------- */
function hash(a, b) { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


/* ================================================================
   1) DRONE GİRİŞİ – gerçek Boğaz videoları, kaydırdıkça kamera alçalır
   ================================================================ */
const hero = document.querySelector('.hero');
const heroMedia = document.getElementById('heroMedia');
const layers = [...heroMedia.querySelectorAll('.layer')];
const phases = [...document.querySelectorAll('.phase')];
const altEl = document.getElementById('alt'), hudLoc = document.getElementById('hudLoc');
const LOCS = ['15 Temmuz Şehitler Köprüsü', 'Boğaz kıyısı · Yalılar', 'Gün batımı · Boğaz'];
let prog = 0, smooth = 0, curPhase = 0, heroOn = true;

function setPhase(ph) {
  if (ph === curPhase) return;
  curPhase = ph;
  phases.forEach((el, i) => el.classList.toggle('on', i === ph));
  layers.forEach((l, i) => {
    l.classList.toggle('on', i === ph);
    const v = l.querySelector('video');
    if (v) { if (i === ph) { v.play().catch(() => {}); } else if (Math.abs(i - ph) > 1) v.pause(); }
  });
  hudLoc.textContent = LOCS[ph];
}
function onScroll() {
  const r = hero.getBoundingClientRect();
  prog = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  setPhase(prog < .34 ? 0 : prog < .67 ? 1 : 2);
  document.getElementById('nav').classList.toggle('solid', r.bottom < 80);
}
function heroFrame() {
  smooth += (prog - smooth) * .12;
  // her katman kendi aralığında drone gibi ileri-aşağı süzülür
  layers.forEach((l, i) => {
    const local = Math.min(1, Math.max(0, smooth * 3 - i));
    l.style.setProperty('--s', (1.18 - local * .14).toFixed(4));
    l.style.setProperty('--y', (local * -3).toFixed(3) + '%');
    l.style.setProperty('--r', ((i % 2 ? -1 : 1) * (1 - local) * .6).toFixed(3) + 'deg');
  });
  heroMedia.style.setProperty('--blur', (smooth > .97 ? (smooth - .97) * 200 : 0).toFixed(2) + 'px');
  altEl.textContent = Math.round(180 - smooth * 120);
  if (heroOn && !reduce) requestAnimationFrame(heroFrame);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
const heroObs = new IntersectionObserver(e => {
  heroOn = e[0].isIntersecting;
  layers.forEach((l, i) => { const v = l.querySelector('video'); if (v) { if (heroOn && i === curPhase) v.play().catch(() => {}); else if (!heroOn) v.pause(); } });
  if (heroOn && !reduce) requestAnimationFrame(heroFrame);
});
heroObs.observe(hero);
if (reduce) { layers.forEach(l => { const v = l.querySelector('video'); if (v) { v.removeAttribute('autoplay'); v.pause(); } }); heroFrame(); }
// tarayıcı otomatik oynatmayı engellerse ilk dokunuşta başlat
addEventListener('pointerdown', () => { const v = layers[curPhase].querySelector('video'); if (v && v.paused && !reduce) v.play().catch(() => {}); }, { once: true });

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

const CC = 'https://commons.wikimedia.org/wiki/File:', PX = 'https://www.pexels.com/photo/';
const REGIONS = [
  { ad: 'Göktürk', not: 'Orman içinde villalar, uluslararası okullar', m2: 95000,
    uzun: 'Belgrad Ormanı\'nın kıyısında, şehrin gürültüsünden uzak ama merkeze 25 dakika. Bahçeli villalar, güvenlikli siteler ve uluslararası okullarla İstanbul\'un en çok tercih edilen aile semtlerinden.',
    arti: ['Orman ve temiz hava', 'Uluslararası okullar', 'Müstakil villa stoku'], kime: 'Bahçeli ev isteyen aileler',
    foto: [{ d: 'gokturk-1.jpg', t: 'Konutlar ve orman', y: 'Maurice07', l: 'CC BY-SA 3.0', u: CC + 'G%C3%B6kt%C3%BCrk,Ey%C3%BCp.JPG' },
           { d: 'gokturk-2.jpg', t: 'Site arası cadde', y: 'Maurice07', l: 'CC BY-SA 3.0', u: CC + 'G%C3%B6kt%C3%BCrk_1.jpg' }] },
  { ad: 'Kemerburgaz', not: 'Golf, doğa ve prestijli site yaşamı', m2: 110000,
    uzun: 'Osmanlı su kemerlerinin gölgesinde, golf sahaları ve geniş yeşil alanlarla çevrili prestijli site yaşamı. Kuzey Marmara Otoyolu ile havalimanına ve şehre hızlı bağlantı.',
    arti: ['Tarihi su kemerleri', 'Golf ve doğa', 'Havalimanına yakın'], kime: 'Prestij ve sessizlik arayanlar',
    foto: [{ d: 'kemerburgaz-1.jpg', t: 'Tarihi su kemeri', y: 'Aziz Akbiyik', l: 'CC BY-SA 3.0', u: CC + 'Kemerburgaz_Bentler_-_panoramio.jpg' },
           { d: 'kemerburgaz-2.jpg', t: 'Mimar Sinan Camii', y: 'Aziz Akbiyik', l: 'CC BY-SA 3.0', u: CC + 'Kemerburgaz_Mimar_Sinan_Cami_-_panoramio.jpg' }] },
  { ad: 'Başakşehir', not: 'Yeni projeler, aileler için geniş daireler', m2: 62000,
    uzun: 'Planlı yapılaşma, geniş caddeler ve sosyal donatılı yeni projeler. Şehir hastanesi, metro hattı ve Olimpiyat Stadı çevresiyle hem oturum hem yatırım için güçlü bir seçenek.',
    arti: ['Yeni ve planlı yapı stoku', 'Metro ve şehir hastanesi', 'Site içi sosyal alanlar'], kime: 'Genç aileler ve yatırımcılar',
    foto: [{ d: 'basaksehir-1.jpg', t: 'Olimpiyat Stadı ve konutlar, havadan', y: 'qwesy qwesy', l: 'CC BY 3.0', u: CC + '%C4%B0stanbul_-_panoramio_(88).jpg' },
           { d: 'basaksehir-2.jpg', t: 'Bahçeşehir genel görünüm', y: 'Kayhan ERTUGRUL', l: 'CC BY-SA 3.0', u: CC + 'BAHCESEHIR,GENEL_-_panoramio.jpg' }] },
  { ad: 'Kağıthane', not: 'Vadi İstanbul komşuluğu, kentsel dönüşüm', m2: 85000,
    uzun: 'Levent ve Maslak iş merkezlerinin hemen yanı başında, kentsel dönüşümle yükselen rezidanslar ve ofis projeleri. Kira getirisi ve değer artışı en hızlı semtlerden biri.',
    arti: ['İş merkezlerine yürüme mesafesi', 'Güçlü kira talebi', 'Rezidans ve ofis projeleri'], kime: 'Plaza çalışanları ve yatırımcılar',
    foto: [{ d: 'kagithane-1.jpg', t: 'İstanbul Sapphire\'den panorama', y: 'VikiPicture', l: 'CC BY-SA 4.0', u: CC + '%C4%B0stanbul_view_from_%C4%B0stanbul_Sapphire_observation_deck_Aug_2014,_p2.JPG' },
           { d: 'kagithane-2.jpg', t: 'Konutlar', y: 'Maurice Flesier', l: 'CC BY-SA 4.0', u: CC + 'Ka%C4%9F%C4%B1thane,_Istanbul.jpg' }] },
  { ad: 'Eyüpsultan', not: 'Haliç kıyısı, metro ve tramvay hattı', m2: 58000,
    uzun: 'Haliç\'in kıyısında, Pierre Loti tepesinin manzarasıyla tarihi doku ve yeni projeler bir arada. Tramvay ve metro hattıyla şehrin merkezine kolay ulaşım.',
    arti: ['Haliç manzarası', 'Tarihi ve manevi doku', 'Raylı sistem bağlantısı'], kime: 'Manzara ve merkeziyet isteyenler',
    foto: [{ d: 'eyupsultan-1.jpg', t: 'Pierre Loti\'den Haliç', y: 'Aleksandr Zykov', l: 'CC BY-SA 2.0', u: CC + 'Istanbul_(7266900582).jpg' },
           { d: 'eyupsultan-2.jpg', t: 'Eyüp iskelesi', y: 'Mister No', l: 'CC BY 3.0', u: CC + 'Ey%C3%BCp_-_panoramio_(1).jpg' }] },
  { ad: 'Sultangazi', not: 'Uygun giriş fiyatı, dönüşümle yenilenen stok', m2: 45000 },
  { ad: 'Fatih', not: 'Tarihi yarımada, kira ve turizm talebi', m2: 70000,
    uzun: 'Süleymaniye\'den Sultanahmet\'e, dünyanın en değerli tarihi yarımadası. Kısa ve uzun dönem kiralamada yüksek talep, restore edilmiş daireler ve yatırımlık fırsatlar.',
    arti: ['Tarihi yarımada adresi', 'Turizm ve kira talebi', 'Toplu ulaşımın merkezi'], kime: 'Kira geliri hedefleyenler',
    foto: [{ d: 'fatih-1.jpg', t: 'Süleymaniye Camii, havadan', y: 'fahri tokcan', l: 'Pexels', u: PX + 'aerial-view-of-suleymaniye-mosque-in-istanbul-at-sunset-30881839/' },
           { d: 'fatih-2.jpg', t: 'Tarihi yarımada, havadan', y: 'Julien Goettelmann', l: 'Pexels', u: PX + 'aerial-view-of-historic-istanbul-landmarks-30327033/' }] }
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
function cardHTML(l, i, big) {
  const imgs = l.fotolar.slice(0, 5).map((n, k) => `<img src="${photo(n, true)}" srcset="${photo(n, true)} 640w, ${photo(n)} 1400w" sizes="${big ? '(max-width: 1000px) 100vw, 55vw' : '(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 420px'}" alt="" loading="lazy" ${k ? '' : 'class="cur"'}>`).join('');
  const facts = [l.m2 && `<span><b>${nf.format(l.m2)}</b> m²</span>`, l.oda && `<span><b>${esc(l.oda)}</b></span>`, l.banyo && `<span><b>${l.banyo}</b> banyo</span>`].filter(Boolean).join('');
  return `<button type="button" class="card rise${big ? ' big' : ''}" data-id="${esc(l.id)}" style="--d:${(i % 3) * 120}ms" aria-label="${esc(l.baslik)} detayını aç">
    <div class="shot"><span class="${l.tip === 'Kiralık' ? 'tag kira' : 'tag'}">${esc(l.tip)}</span><div class="par">${imgs}</div>
      <span class="dots">${l.fotolar.slice(0, 5).map((_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</span>
      <span class="pcount">▣ ${l.fotolar.length}</span><span class="peek">İncele →</span></div>
    <div class="body"><span class="rgn">${esc(l.bolge)}</span><span class="price">${money(l)}</span><h3>${esc(l.baslik)}</h3><p class="loc">${esc(l.konum)}</p><div class="facts">${facts}</div></div></button>`;
}
function bindCards(root) {
  root.querySelectorAll('.card').forEach(card => {
    const imgs = card.querySelectorAll('.shot img'), dots = card.querySelectorAll('.dots i');
    let k = 0;
    const step = () => { imgs[k].classList.toggle('cur', false); dots[k].classList.toggle('on', false); k = (k + 1) % imgs.length; imgs[k].classList.add('cur'); dots[k].classList.add('on'); };
    card.addEventListener('mouseenter', () => { clearInterval(cycleTimer); if (imgs.length > 1) cycleTimer = setInterval(step, 1100); });
    card.addEventListener('mouseleave', () => clearInterval(cycleTimer));
    card.addEventListener('click', () => openListing(card.dataset.id, card));
    card.addEventListener('pointermove', e => { if (reduce || e.pointerType !== 'mouse') return; const r = card.getBoundingClientRect(); card.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -6 + 'deg'); card.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg'); });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    riseObs.observe(card);
  });
}
function renderCards() {
  const items = LIST.filter(l => (state.tip === 'all' || l.tip === state.tip) && (!state.bolge || l.bolge === state.bolge) && matches(l, state.q));
  resultLine.innerHTML = state.q
    ? `Akıllı arama: <b>${esc(describe(state.q))}</b> → ${items.length} ilan <button class="linkbtn" id="clearQ" type="button">Temizle</button>`
    : `${items.length} ilan${state.bolge ? ' · ' + esc(state.bolge) : ''}`;
  $('#clearQ')?.addEventListener('click', () => { state.q = null; $('#askIn').value = ''; renderCards(); });
  if (!items.length) {
    grid.innerHTML = `<div class="empty"><b>Bu kriterde şu an ilan yok.</b><br>Aradığınızı yazın, portföy dışındaki fırsatları da sizin için tarayalım.<br><a class="btn red" href="#talep" data-tab="danis">Talep bırak</a></div>`;
    return;
  }
  grid.innerHTML = items.map((l, i) => cardHTML(l, i)).join('');
  bindCards(grid);
  parallax();
}
// vitrin: her bölgeden farklı amaca göre seçilmiş 4 ilan
const VITRIN = ['gokturk-havuzlu-villa', 'kagithane-rezidans-2-1', 'fatih-tarihi-yarimada-1-1', 'basaksehir-site-3-1'];
const vitrin = $('#vitrin');
const riseObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('up'); riseObs.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
vitrin.innerHTML = VITRIN.map(id => LIST.find(l => l.id === id)).filter(Boolean).map((l, i) => cardHTML(l, i, i === 0)).join('');
bindCards(vitrin);
const tumu = $('#tumu'), allBtn = $('#allBtn');
const allTxt = `Tüm portföyü gör (${LIST.length} ilan)`;
allBtn.textContent = allTxt;
function openAll() {
  if (!tumu.hidden) return;
  tumu.hidden = false; allBtn.textContent = 'Portföyü daralt'; allBtn.setAttribute('aria-expanded', 'true');
  renderCards();
}
allBtn.addEventListener('click', () => {
  if (tumu.hidden) { openAll(); tumu.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  else { tumu.hidden = true; allBtn.textContent = allTxt; allBtn.setAttribute('aria-expanded', 'false'); }
});
function parallax() {
  if (reduce) return;
  for (const c of $$('#grid .card, #vitrin .card')) {
    const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
    c.style.setProperty('--py', ((r.top + r.height / 2) / innerHeight - .5) * -28 + 'px');
  }
}
addEventListener('scroll', () => requestAnimationFrame(parallax), { passive: true });
$$('.tabs button').forEach(b => b.addEventListener('click', () => {
  $$('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  state.tip = b.dataset.f; openAll(); renderCards();
}));
const regionChips = $('#regionChips');
regionChips.innerHTML = ['Tümü', ...REGIONS.map(r => r.ad)].map((r, i) => `<button type="button" aria-pressed="${i === 0}" data-r="${i ? esc(r) : ''}">${esc(r)}</button>`).join('');
function setRegion(r) {
  openAll();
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
  openAll();
  dive('#tumu', 'Aranıyor…');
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
   5) İLAN DETAYI: karttan büyüyen galeri, hikâye çubukları, kademeli içerik
   ================================================================ */
const modal = $('#modal'), strip = $('#mStrip'), thumbs = $('#mThumbs'), bars = $('#mBars');
let current = null, autoT = 0, autoOn = true, slideIdx = 0;
const SLIDE_MS = 4500;
function openListing(id, card) {
  const l = LIST.find(x => x.id === id); if (!l) return;
  current = l;
  strip.innerHTML = l.fotolar.map((n, i) => `<figure class="slide"><img src="${photo(n)}" alt="${esc(l.baslik)} – fotoğraf ${i + 1}" ${i > 1 ? 'loading="lazy"' : ''}></figure>`).join('');
  thumbs.innerHTML = l.fotolar.map((n, i) => `<button type="button" data-i="${i}" aria-label="Fotoğraf ${i + 1}"><img src="${photo(n, true)}" alt=""></button>`).join('');
  bars.innerHTML = l.fotolar.map(() => '<i><b></b></i>').join('');
  $('#mTag').textContent = l.tip; $('#mTag').className = 'mtag' + (l.tip === 'Kiralık' ? ' kira' : '');
  $('#mTitle').textContent = l.baslik; $('#mLoc').textContent = l.konum;
  const specs = [['Tür', l.tur], ['Brüt alan', l.m2 && nf.format(l.m2) + ' m²'], ['Oda', l.oda], ['Banyo', l.banyo], ['Kat', l.kat], ['Bina yaşı', l.yas === 0 ? 'Sıfır' : l.yas], ['m² fiyatı', l.tip === 'Satılık' && l.m2 && nf.format(Math.round(l.fiyat / l.m2)) + ' ₺']].filter(s => s[1] !== null && s[1] !== undefined && s[1] !== '' && s[1] !== false);
  $('#mSpecs').innerHTML = specs.map(([a, b], i) => `<div class="pop" style="--i:${i}"><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('#mDesc').textContent = l.aciklama;
  $('#mFeats').innerHTML = l.ozellik.map((f, i) => `<li class="pop" style="--i:${i + specs.length}">${esc(f)}</li>`).join('');
  $('#mWa').href = 'https://wa.me/905301704149?text=' + encodeURIComponent(`Merhaba Yakup Bey, "${l.baslik}" (${moneyTxt(l)}) ilanı hakkında bilgi almak istiyorum.`);
  $('#mCopy').textContent = 'Linki kopyala';
  modal.classList.remove('show');
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  strip.scrollLeft = 0; autoOn = true; setSlide(0);
  if (location.hash !== '#ilan-' + l.id) history.replaceState(null, '', '#ilan-' + l.id);
  // fiyat sayarak gelir
  const t0 = performance.now(), to = l.fiyat, unit = l.tip === 'Kiralık' ? ' ₺ <small>/ ay</small>' : ' ₺', step = to > 1e6 ? 1000 : 1;
  const tick = now => {
    const k = reduce ? 1 : Math.min(1, Math.max(0, (now - t0 - 250) / 1100));
    $('#mPrice').innerHTML = nf.format(Math.round(to * (1 - (1 - k) ** 4) / step) * step) + unit;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // kart fotoğrafı büyüyerek galeriye dönüşür
  const src = card && card.querySelector('.shot img.cur');
  if (src && !reduce) {
    const from = src.getBoundingClientRect(), dest = strip.getBoundingClientRect();
    const ghost = document.createElement('img'); ghost.src = photo(l.fotolar[0]); ghost.className = 'ghost'; ghost.alt = '';
    Object.assign(ghost.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
    modal.appendChild(ghost); modal.classList.add('flying');
    requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(ghost.style, { left: dest.left + 'px', top: dest.top + 'px', width: dest.width + 'px', height: dest.height + 'px', borderRadius: '0px' })));
    setTimeout(() => { ghost.parentNode && ghost.parentNode.removeChild(ghost); modal.classList.remove('flying'); modal.classList.add('show'); }, 640);
  } else requestAnimationFrame(() => modal.classList.add('show'));
}
function setSlide(i) {
  const n = strip.children.length; if (!n) return;
  slideIdx = (i + n) % n;
  $$('#mStrip .slide').forEach((f, k) => f.classList.toggle('on', k === slideIdx));
  $('#mCount').textContent = `${slideIdx + 1} / ${n}`;
  thumbs.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === slideIdx));
  thumbs.children[slideIdx] && thumbs.children[slideIdx].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  bars.style.setProperty('--ms', SLIDE_MS + 'ms');
  bars.querySelectorAll('i').forEach((b, k) => { b.className = ''; void b.offsetWidth; b.className = k < slideIdx ? 'full' : k === slideIdx ? (autoOn && !reduce ? 'run' : 'full') : ''; });
  clearTimeout(autoT);
  if (autoOn && !reduce && modal.open) autoT = setTimeout(() => goTo(slideIdx + 1), SLIDE_MS);
}
function goTo(i, user) {
  if (user) autoOn = false;
  const n = strip.children.length; i = (i + n) % n;
  const cur = Math.round(strip.scrollLeft / strip.clientWidth);
  strip.scrollTo({ left: i * strip.clientWidth, behavior: reduce || Math.abs(i - cur) > 1 ? 'auto' : 'smooth' });
  setSlide(i);
}
let scrollT = 0;
strip.addEventListener('scroll', () => {
  clearTimeout(scrollT);
  // paralaks: kaydırırken fotoğraflar kendi çerçevesinde hafifçe kayar
  if (!reduce) $$('#mStrip .slide').forEach((f, k) => f.style.setProperty('--sx', ((strip.scrollLeft - k * strip.clientWidth) / strip.clientWidth) * 30 + '%'));
  scrollT = setTimeout(() => { const i = Math.round(strip.scrollLeft / strip.clientWidth); if (i !== slideIdx) { autoOn = false; setSlide(i); } }, 140);
}, { passive: true });
$$('.gnav').forEach(b => b.addEventListener('click', () => goTo(slideIdx + (+b.dataset.g), true)));
thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goTo(+b.dataset.i, true); });
strip.addEventListener('pointerdown', () => { autoOn = false; clearTimeout(autoT); const r = bars.querySelector('.run'); if (r) r.className = 'full'; });
modal.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goTo(slideIdx + (e.key === 'ArrowRight' ? 1 : -1), true); } });
const closeModal = () => modal.close();
$('#mClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
modal.addEventListener('close', () => { clearTimeout(autoT); modal.classList.remove('show'); if (location.hash.startsWith('#ilan-')) history.replaceState(null, '', location.pathname + location.search); });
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
   6) SAHNELER: sabitlenen ekranlar, kaydırma = zaman çizelgesi
   ================================================================ */
const clamp01 = v => Math.min(1, Math.max(0, v));
const ease = t => 1 - (1 - t) ** 3;
const seg = (p, a, b) => clamp01((p - a) / (b - a)); // p, [a,b] aralığında 0→1
function sceneP(el) { // sahnenin kaydırma ilerlemesi 0→1
  const r = el.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return null;
  return clamp01(-r.top / Math.max(1, r.height - innerHeight));
}

/* ---------- SEMTLER: her semt başka yönden gelir ---------- */
const RG = REGIONS.filter(r => r.foto);
const DIRS = ['c', 'r', 'b', 'l', 't', 'r'];
const semt = $('#bolgeler'), semtPanels = $('#semtPanels'), semtIndex = $('#semtIndex');
semt.style.height = (RG.length * 100 + 60) + 'vh';
semtPanels.innerHTML = RG.map((r, i) => {
  const n = LIST.filter(l => l.bolge === r.ad).length, f = r.foto;
  return `<article class="sp" data-dir="${DIRS[i % DIRS.length]}" style="z-index:${i + 1}">
    <img class="sp-bg" src="assets/bolge/${f[0].d}" alt="${esc(r.ad)}: ${esc(f[0].t)}" ${i ? 'loading="lazy"' : ''}>
    <div class="sp-shade"></div>
    <figure class="sp-card"><img src="assets/bolge/${f[1].d}" alt="${esc(r.ad)}: ${esc(f[1].t)}" loading="lazy"><figcaption>${esc(f[1].t)}</figcaption></figure>
    <div class="sp-txt">
      <span class="sp-no">${String(i + 1).padStart(2, '0')} / ${String(RG.length).padStart(2, '0')}</span>
      <h3 class="sp-name">${esc(r.ad)}</h3>
      <p>${esc(r.uzun)}</p>
      <div class="sp-meta"><span>Ort. m²* <b>${nf.format(r.m2)} ₺</b></span><span>Kime uygun <b>${esc(r.kime)}</b></span></div>
      <button type="button" class="btn ${n ? 'red' : 'glass'}" data-r="${esc(r.ad)}">${n ? `${n} ilanı gör →` : 'Bu bölgede ev arıyorum →'}</button>
    </div>
    <small class="credit">Foto: ${esc(f[0].y)} · ${esc(f[0].l)}</small>
  </article>`;
}).join('');
semtIndex.innerHTML = RG.map((r, i) => `<li><button type="button" data-i="${i}">${esc(r.ad)}</button></li>`).join('') + '<li class="also">+ Sultangazi</li>';
const sps = [...semtPanels.children], sIdx = [...semtIndex.querySelectorAll('button')];
const HOLD = .35; // her semt biriminin ilk %35'i bekleme, kalanı bir sonrakinin gelişi
function semtFrame() {
  const p = sceneP(semt); if (p === null) return;
  const P = p * (RG.length - 1 + .5);
  let active = 0;
  sps.forEach((el, i) => {
    const e = i === 0 ? 1 : ease(clamp01((P - (i - 1) - HOLD) / (1 - HOLD)));
    const next = i + 1 < sps.length ? ease(clamp01((P - i - HOLD) / (1 - HOLD))) : 0;
    if (e > .5) active = i;
    const d = el.dataset.dir, u = (1 - e) * 100;
    el.style.clipPath = reduce ? '' : d === 'r' ? `inset(0 0 0 ${u}%)` : d === 'l' ? `inset(0 ${u}% 0 0)` : d === 'b' ? `inset(${u}% 0 0 0)` : d === 't' ? `inset(0 0 ${u}% 0)` : `circle(${e * 80}% at 50% 50%)`;
    el.style.visibility = e <= 0 ? 'hidden' : '';
    const [dx, dy] = { r: [1, 0], l: [-1, 0], b: [0, 1], t: [0, -1], c: [0, 0] }[d];
    el.style.setProperty('--ix', (dx * (1 - e) * 30) + '%');   // fotoğraf geldiği yönden kayar
    el.style.setProperty('--iy', (dy * (1 - e) * 30) + '%');
    el.style.setProperty('--tx', (-dx * (1 - e) * 60) + 'vw'); // yazı ters yönden gelir
    el.style.setProperty('--ty', (-dy * (1 - e) * 40) + 'vh');
    el.style.setProperty('--e', e.toFixed(3));
    el.style.setProperty('--hold', clamp01(P - i + 1).toFixed(3));
    el.style.setProperty('--out', next.toFixed(3));           // sonraki gelirken geri çekilir
  });
  sIdx.forEach((b, i) => b.classList.toggle('on', i === active));
}
semtIndex.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = +b.dataset.i, span = semt.offsetHeight - innerHeight;
  const P = i === 0 ? 0 : (i - 1) + 1; // gelişin bittiği an
  scrollTo({ top: semt.offsetTop + span * Math.min(1, (P + .05) / (RG.length - 1 + .5)), behavior: reduce ? 'auto' : 'smooth' });
});
semtPanels.addEventListener('click', e => {
  const b = e.target.closest('button[data-r]'); if (!b) return;
  const r = b.dataset.r;
  if (LIST.some(l => l.bolge === r)) { state.q = null; setRegion(r); dive('#tumu', r); }
  else { showTab('danis'); dive('#talep', r); }
});

/* ---------- EV: yaklaş, kapı kapanır, açılır, odaları gez ---------- */
const VILLA = LIST.find(l => l.id === 'gokturk-havuzlu-villa');
const ROOMS = [[26, 'Salon', 'Şömineli, çift cepheli yaşam alanı'], [0, 'Mutfak', 'Ada tezgâh, ankastre cihazlar'], [38, 'Yatak odası', 'Ebeveyn banyolu, giyinme odalı'], [24, 'Banyo', 'Doğal taş, yağmur duşu'], [31, 'Teras', 'Havuza ve ormana açılan cam cephe']];
const ev = $('#ev'), evTrack = $('#evTrack'), evEnd = $('#evEnd');
evTrack.innerHTML = ROOMS.map(([n, t, s], i) => `<figure class="room"><picture><source media="(max-aspect-ratio: 4/5)" srcset="${photo(n).replace('.jpg', '-m.jpg')}"><img src="${photo(n)}" alt="${esc(VILLA.baslik)}: ${t}" loading="lazy"></picture><figcaption><span>${String(i + 1).padStart(2, '0')}</span><b>${t}</b><small>${s}</small></figcaption></figure>`).join('');
evEnd.innerHTML = `<p class="eyebrow">Göktürk · ${esc(VILLA.tur)}</p><h3>${esc(VILLA.baslik)}</h3>
  <div class="ev-specs"><span><b>${VILLA.m2}</b> m²</span><span><b>${esc(VILLA.oda)}</b> oda</span><span><b>${VILLA.banyo}</b> banyo</span><span><b>900</b> m² bahçe</span></div>
  <b class="ev-price">${money(VILLA)}</b>
  <div class="hero-actions"><button type="button" class="btn red" id="evOpen">Villayı incele</button><a class="btn glass" href="#talep" data-tab="randevu" id="evBook">Gezmek için randevu al</a></div>`;
$('#evOpen').addEventListener('click', () => openListing(VILLA.id));
$('#evBook').addEventListener('click', () => { $('#ilanSel').value = VILLA.id; });
const rooms = [...evTrack.children], leafL = ev.querySelector('.leaf.l'), leafR = ev.querySelector('.leaf.r');
function evFrame() {
  const p = sceneP(ev); if (p === null) return;
  const zoom = ease(seg(p, 0, .24)), close = ease(seg(p, .14, .28)), turn = seg(p, .28, .34), open = ease(seg(p, .34, .5));
  const pan = seg(p, .52, .88), end = ease(seg(p, .88, .97));
  ev.style.setProperty('--zoom', zoom.toFixed(3));
  ev.style.setProperty('--close', close.toFixed(3));
  ev.style.setProperty('--turn', turn.toFixed(3));
  ev.style.setProperty('--open', open.toFixed(3));
  ev.style.setProperty('--end', end.toFixed(3));
  ev.style.setProperty('--rc', seg(p, .55, .6).toFixed(3));
  ev.style.setProperty('--cap1', (1 - seg(p, .1, .18)).toFixed(3));
  ev.style.setProperty('--cap2', (seg(p, .36, .42) * (1 - seg(p, .48, .53))).toFixed(3));
  const x = pan * (rooms.length - 1);
  evTrack.style.transform = `translate3d(${-x * 100}vw,0,0)`;
  rooms.forEach((r, i) => r.style.setProperty('--k', (i - x).toFixed(3)));
  ev.classList.toggle('ev-fin', end > .5);
}

/* ---------- bölüm çubuğu ---------- */
const chapLinks = [...$('#chap').querySelectorAll('a')];
const chapSecs = chapLinks.map(a => $(a.getAttribute('href')));
function chapFrame() {
  let cur = 0;
  chapSecs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .5) cur = i; });
  chapLinks.forEach((a, i) => a.classList.toggle('on', i === cur));
}

function scenesFrame() { semtFrame(); evFrame(); chapFrame(); }
addEventListener('scroll', () => requestAnimationFrame(scenesFrame), { passive: true });
addEventListener('resize', scenesFrame);
scenesFrame();

// görsel kaynakları (lisans gereği yazar adları)
const CREDITS = [
  ['Boğaz drone videoları', 'Kenan Turguç', 'Pexels', 'https://www.pexels.com/video/aerial-view-of-15-july-martyrs-bridge-istanbul-33991511/'],
  ['Boğaz gün batımı', 'yavuz pancareken', 'Pexels', 'https://www.pexels.com/photo/an-aerial-photography-of-bosphorus-bridge-near-the-city-buildings-9614922/'],
  ...RG.flatMap(r => r.foto.map(f => [`${r.ad} – ${f.t}`, f.y, f.l, f.u])),
  ['İlan fotoğrafları', 'çeşitli', 'Unsplash', 'https://unsplash.com/license']
];
$('#credits').innerHTML = '<ul>' + CREDITS.map(([t, y, l, u]) => `<li>${esc(t)}: ${esc(y)} · <a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join('') + '</ul>';

/* ================================================================
   6b) BEN KİMİM: kaydırdıkça kelime kelime aydınlanan manifesto
   ================================================================ */
const manifest = $('#manifest'), manWrap = $('#hakkimda');
manifest.innerHTML = manifest.textContent.trim().split(/\s+/).map((w, i) => `<span style="--w:${i}">${esc(w)}</span> `).join('');
const words = [...manifest.children];
function manScroll() {
  const r = manWrap.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (r.height - innerHeight * .4)));
  const lit = p * words.length * 1.08;
  words.forEach((w, i) => w.style.setProperty('--o', Math.min(1, Math.max(.12, lit - i)).toFixed(2)));
  manWrap.style.setProperty('--kd', clamp01(p * 2.2).toFixed(3));
  manWrap.style.setProperty('--kr', ease(seg(p, .45, .8)).toFixed(3));
}
// portre: perde açılır gibi belirir, kaydırınca hafif paralaks
const portraitImg = $('#portrait img');
function portraitScroll() {
  if (reduce) return;
  const r = portraitImg.parentNode.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  portraitImg.style.setProperty('--py', (((r.top + r.height / 2) / innerHeight) - .5) * -40 + 'px');
}

/* ================================================================
   6c) YATIRIM FIRSATLARI: dikey kaydırma yatay yolculuğa dönüşür
   ================================================================ */
const m2 = ad => nf.format(REGIONS.find(r => r.ad === ad).m2);
const OPPS = [
  { t: 'Kira geliri', h: 'Her ay düzenli gelir', img: 'assets/bolge/fatih-1.jpg',
    p: 'Tarihi yarımadada turizm, Kağıthane\'de plaza çalışanları: kiracı bulmanın en kolay olduğu iki bölge. Doğru daireyi doğru fiyattan alıp kiracısıyla birlikte teslim ediyoruz.',
    r: ['Fatih', 'Kağıthane'], li: ['Kısa ve uzun dönem kiralama', 'Kiracı bulma ve sözleşme', 'Getiri hesabı alım öncesi'], go: { t: 'Kiralık ilanlar', tip: 'Kiralık' } },
  { t: 'Değer artışı', h: 'Bugün alın, yarın kazanın', img: 'assets/bolge/basaksehir-1.jpg',
    p: 'Yeni metro hatları, şehir hastanesi ve planlı projeler. Başakşehir ve Eyüpsultan\'da altyapı geldikçe yükselen değeri, erken girerek yakalıyoruz.',
    r: ['Başakşehir', 'Eyüpsultan'], li: ['Proje aşamasında fırsatlar', 'Raylı sisteme yakın adresler', 'Orta vadeli yatırım planı'], go: { t: 'Başakşehir ilanları', bolge: 'Başakşehir' } },
  { t: 'Prestijli yaşam', h: 'Ormanın içinde, şehrin yanında', img: 'assets/bolge/gokturk-1.jpg',
    p: 'Göktürk ve Kemerburgaz\'da bahçeli villalar, güvenlikli siteler ve uluslararası okullar. Hem aileniz için bir yaşam alanı hem de değerini koruyan bir varlık.',
    r: ['Göktürk', 'Kemerburgaz'], li: ['Müstakil villa ve köşkler', 'Okul ve sosyal yaşam analizi', 'Gizlilikle yürütülen satışlar'], go: { t: 'Göktürk villaları', bolge: 'Göktürk' } },
  { t: 'Arsa & kat karşılığı', h: 'Toprağınızı projeye dönüştürün', img: 'assets/bolge/kemerburgaz-1.jpg',
    p: 'Arsa sahipleriyle müteahhitleri buluşturuyor, kat karşılığı ve kentsel dönüşüm görüşmelerini baştan sona yönetiyoruz. İmar durumu, emsal ve değer analizi bizden.',
    r: ['Başakşehir', 'Sultangazi'], li: ['İmar ve emsal analizi', 'Müteahhit eşleştirme', 'Kat karşılığı müzakeresi'], go: { t: 'Danışmanlık iste', tab: 'danis' } }
];
const oppsTrack = $('#oppsTrack'), opps = $('#firsatlar'), oppsBar = $('#oppsBar');
oppsTrack.innerHTML = OPPS.map((o, i) => `<article class="opp" style="--i:${i}">
  <div class="opp-img"><img src="${o.img}" alt="" loading="lazy"></div>
  <div class="opp-txt">
    <span class="opp-no">${String(i + 1).padStart(2, '0')} / ${String(OPPS.length).padStart(2, '0')}</span>
    <p class="opp-t">${esc(o.t)}</p>
    <h3>${esc(o.h)}</h3>
    <p>${esc(o.p)}</p>
    <ul>${o.li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="opp-m2">${o.r.map(ad => `<span><small>${esc(ad)} · ort. m²*</small><b>${m2(ad)} ₺</b></span>`).join('')}</div>
    <button type="button" class="btn red" data-o="${i}">${esc(o.go.t)} →</button>
  </div></article>`).join('');
oppsTrack.addEventListener('click', e => {
  const b = e.target.closest('button[data-o]'); if (!b) return;
  const g = OPPS[+b.dataset.o].go;
  if (g.tab) { showTab(g.tab); dive('#talep', g.t); return; }
  state.q = null;
  if (g.tip) { state.tip = g.tip; state.bolge = ''; $$('.tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.f === g.tip)); regionChips.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.r === '')); openAll(); renderCards(); }
  if (g.bolge) setRegion(g.bolge);
  dive('#tumu', g.t);
});
const wide = matchMedia('(min-width: 861px)');
function oppsSize() {
  opps.style.height = wide.matches && !reduce ? (oppsTrack.scrollWidth - innerWidth + innerHeight * 1.15) + 'px' : '';
  oppsScroll();
}
function oppsScroll() {
  const r = opps.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  if (!wide.matches || reduce) { oppsTrack.style.transform = ''; return; }
  const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  oppsTrack.style.transform = `translate3d(${-p * (oppsTrack.scrollWidth - innerWidth)}px,0,0)`;
  oppsBar.style.transform = `scaleX(${p})`;
  oppsTrack.querySelectorAll('.opp').forEach((o, i) => {
    const b = o.getBoundingClientRect(), k = (b.left + b.width / 2) / innerWidth - .5; // -: solda, +: sağda
    o.style.setProperty('--k', k.toFixed(3));
    o.classList.toggle('on', Math.abs(k) < .45);
  });
}
addEventListener('resize', oppsSize);
addEventListener('load', oppsSize);
oppsSize();
const oppObs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('on')), { threshold: .25 });
if (!wide.matches) oppsTrack.querySelectorAll('.opp').forEach(o => oppObs.observe(o));

addEventListener('scroll', () => requestAnimationFrame(() => { manScroll(); portraitScroll(); oppsScroll(); }), { passive: true });
manScroll();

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

fromHash();
}

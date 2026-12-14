/* Książka Kucharska 2.0, sonda: spis, przegląd, tryb gotowania, timery, koniec gotowania */
(() => {
'use strict';

// ── Narzędzia ─────────────────────────────────────────
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pad = n => String(n).padStart(2, '0');
const LS = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.22,1,.36,1)';

const ICON = {
  back: '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  close: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  list: '<svg class="i" viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>',
  timer: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/></svg>',
  cart: '<svg class="i" viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2a1 1 0 001 .8h9.2a1 1 0 001-.8L20 8H6.2"/><circle cx="9" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/></svg>',
  prev: '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  pause: '<svg class="i" viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>',
  play: '<svg class="i" viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z"/></svg>',
  pen: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  tick: '<svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5"/></svg>'
};

const settings = Object.assign({ font: 'fraunces', variant: 'slide', fast: false, wake: true, muted: false }, LS.get('sonda_settings', {}));
const scale = () => (settings.fast ? 60 : 1);
function applySettings() {
  document.documentElement.dataset.font = settings.font;
  const st = $('#stage');
  if (st) { st.className = 'stage anim v-' + settings.variant; place(0); }
  LS.set('sonda_settings', settings);
}

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
}

function fmtDur(sec) {
  const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
  return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`;
}
function fmtClock(ms) {
  const s = Math.ceil(Math.max(0, ms) / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`;
}
const hhmm = t => { const d = new Date(t); return `${d.getHours()}:${pad(d.getMinutes())}`; };
const ORD = ['', 'pierwszy', 'drugi', 'trzeci', 'czwarty', 'piąty', 'szósty', 'siódmy', 'ósmy', 'dziewiąty', 'dziesiąty'];

// ── Liczby przewijane jak w liczniku ──────────────────
const DIG = Array.from({ length: 30 }, (_, i) => `<span>${i % 10}</span>`).join('');
const RH = 1.15; // wysokość jednej cyfry w em (bęben)
function setY(col, i, anim, delay = 0) {
  if (!anim) { col.style.transition = 'none'; col.style.transform = `translateY(${-i * RH}em)`; col.offsetHeight; col.style.transition = ''; return; }
  col.style.transitionDelay = delay + 'ms';
  col.style.transform = `translateY(${-i * RH}em)`;
  const rd = col.parentNode; rd.classList.add('moving');
}
function roll(el, str) {
  if (el._v === str) return;
  const prev = el._v; el._v = str;
  if (prev == null || prev.length !== str.length) {
    el.innerHTML = [...str].map(c => /\d/.test(c) ? `<span class="rd"><span class="rd-col">${DIG}</span></span>` : `<span class="rs">${esc(c)}</span>`).join('');
    [...el.children].forEach((s, i) => {
      if (!s.classList.contains('rd')) return;
      s._i = +str[i] + 10; setY(s.firstChild, s._i, false);
      s.firstChild.addEventListener('transitionend', () => {
        s.classList.remove('moving');
        if (s._i < 10 || s._i > 19) { s._i = (s._i % 10) + 10; setY(s.firstChild, s._i, false); }
      });
    });
    return;
  }
  // Zmienione cyfry ruszają od prawej do lewej, jak przeniesienie w liczniku
  const kids = [...el.children];
  let order = 0;
  for (let i = kids.length - 1; i >= 0; i--) {
    const s = kids[i];
    if (!s.classList.contains('rd')) { s.textContent = str[i]; continue; }
    const d = +str[i];
    const best = [d, d + 10, d + 20].reduce((a, b) => Math.abs(b - s._i) < Math.abs(a - s._i) ? b : a);
    if (best !== s._i) { s._i = best; setY(s.firstChild, best, !RM, order * 70); order++; }
  }
  if (order > 1 && !RM) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
}

// ── Dane ──────────────────────────────────────────────
let recipes = [];
function fromV1(r) {
  let n = 0; const ingredients = [], steps = [];
  (r.ingredients || []).forEach(g => g.items.forEach(it => ingredients.push({ id: 'i' + (n++), group: g.group, qty: '', name: it })));
  // Stare przepisy nie mają tytułów kroków: tytułem jest pierwsze zdanie, reszta zostaje treścią
  (r.steps || []).forEach(g => g.items.forEach(it => {
    const m = String(it).match(/^(.+?[.!?])(\s+|$)([\s\S]*)$/);
    const title = (m ? m[1] : it).replace(/[.!]$/, '').trim();
    steps.push({ phase: g.group, title, text: m ? m[3].trim() : '', uses: [], timers: [] });
  }));
  return { id: r.id, title: r.title, category: r.category, image: r.image, description: r.description,
    time: { total: String(r.time || '').replace(/^ok\.\s*/, '') }, difficulty: r.difficulty, portions: r.portions,
    equipment: [], ingredients, steps, secrets: r.secrets || [], serving: r.serving || [], notes: r.notes || [], legacy: true };
}
async function loadRecipes() {
  let raw = [];
  try { raw = await (await fetch('/api/recipes')).json(); } catch {}
  recipes = raw.map(r => {
    if (r.id === window.GULASZ_V2.id) return { ...window.GULASZ_V2, image: r.image };
    if (r.v2) return { ...fromV1(r), ...r.v2, legacy: false };
    return fromV1(r);
  });
  if (!recipes.length) recipes = [window.GULASZ_V2];
}
const byId = id => recipes.find(r => r.id === id);
async function api(path, body) {
  try {
    const res = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    if (!res.ok) throw new Error(res.status);
    return await res.json();
  } catch { return null; }
}

// ── View transitions ──────────────────────────────────
function vt(update) {
  if (!document.startViewTransition || RM) { update(); return Promise.resolve(); }
  // Zabezpieczenie: gdy przeglądarka nie wyrenderuje klatki, zmiana i tak się wykona
  let ran = false; const u = () => { if (!ran) { ran = true; update(); } };
  const t = document.startViewTransition(u);
  setTimeout(() => { if (!ran) { try { t.skipTransition(); } catch {} u(); } }, 400);
  return Promise.race([t.finished.catch(() => {}), new Promise(r => setTimeout(r, 1200))]);
}

// Okładka: zdjęcie albo typograficzny zamiennik, gdy przepis nie ma zdjęcia
function cover(r, loading, attrs = '') {
  if (r.image) return `<img class="vt-hero" src="/${esc(r.image)}" alt="" loading="${loading}" ${attrs}>`;
  return `<div class="ph vt-hero" ${attrs}><span>${esc(r.title.trim()[0] || '·')}</span><small>${esc(r.category)}</small></div>`;
}

// ── Spis ──────────────────────────────────────────────
let cat = 'Wszystkie', spisY = 0;
function renderSpis() {
  const cats = ['Wszystkie', ...new Set(recipes.map(r => r.category))];
  $('#v-spis').innerHTML = `
    <header class="cover">
      <div class="cover-text">
        <p class="eyebrow reveal" style="--d:0">Kolekcja przepisów · ${recipes.length}</p>
        <h1 class="reveal" style="--d:1">Książka<br><em>Kucharska</em></h1>
        <p class="lede reveal" style="--d:2">Przepisy zbierane z pasją</p>
      </div>
      <img class="cover-chef reveal" style="--d:2" src="/images/kucharz-ink.png" alt="">
    </header>
    <nav class="cats reveal" style="--d:3">${cats.map(c => `<button class="chip" aria-pressed="${c === cat}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</nav>
    <ol class="cards">${recipes.map((r, i) => `
      <li class="reveal" style="--d:${i + 4}" data-cat="${esc(r.category)}" data-id="${esc(r.id)}">
        <a class="card" href="#/przepis/${encodeURIComponent(r.id)}">
          <figure class="card-img">${cover(r, 'lazy')}</figure>
          <div class="card-row"><span class="card-no">${pad(i + 1)}</span><h2 class="card-title">${esc(r.title)}</h2></div>
          <p class="card-meta">${esc(r.category)} · ${esc(r.time.total)}</p>
        </a>
      </li>`).join('')}
    </ol>`;
  filterCards(false);
}
function filterCards(animate) {
  const lis = $$('#v-spis .cards li');
  const run = () => lis.forEach(li => { li.hidden = !(cat === 'Wszystkie' || li.dataset.cat === cat); });
  if (!animate) return run();
  lis.forEach(li => { li.style.viewTransitionName = 'c-' + li.dataset.id; });
  vt(run).then(() => lis.forEach(li => { li.style.viewTransitionName = ''; }));
}
$('#v-spis').addEventListener('click', e => {
  const chip = e.target.closest('[data-cat]');
  if (chip && chip.classList.contains('chip')) {
    cat = chip.dataset.cat;
    $$('#v-spis .chip').forEach(c => c.setAttribute('aria-pressed', c === chip));
    filterCards(true);
  }
});

// ── Przegląd przepisu ─────────────────────────────────
let current = null;
function groupBy(list, key) {
  const m = new Map(); list.forEach(x => { if (!m.has(x[key])) m.set(x[key], []); m.get(x[key]).push(x); }); return m;
}
function phases(r) {
  const out = []; r.steps.forEach((s, i) => { const last = out[out.length - 1]; if (last && last.name === s.phase) last.count++; else out.push({ name: s.phase, from: i, count: 1 }); }); return out;
}
function renderPrzepis(r) {
  current = r;
  const cook = LS.get('sonda_cook', null);
  const resume = cook && cook.id === r.id && cook.started && cook.step > 0 && cook.step < r.steps.length;
  let d = 0;
  const groups = groupBy(r.ingredients, 'group');
  const ph = phases(r);
  $('#v-przepis').innerHTML = `
    <div class="topbar" id="topbar"><a class="icon-btn" href="#/" aria-label="Wróć do spisu">${ICON.back}</a><span class="topbar-title">${esc(r.title)}</span></div>
    <header class="hero${r.image ? '' : ' hero-ph'}">${cover(r, 'eager', 'id="hero-img" style="view-transition-name:hero"')}<a class="icon-btn" href="#/" aria-label="Wróć do spisu">${ICON.back}</a></header>
    <div class="r-body">
      <p class="eyebrow reveal" style="--d:${d++}">${esc(r.category)}</p>
      <h1 class="r-title" id="r-title" style="view-transition-name:rtitle">${esc(r.title)}</h1>
      <p class="r-desc reveal" style="--d:${d++}">${esc(r.description)}</p>
      <dl class="meta reveal" style="--d:${d++}">
        <div><dt>Czas</dt><dd>${esc(r.time.total)}</dd></div>
        <div><dt>Porcje</dt><dd>${esc(r.portions)}</dd></div>
        <div><dt>Poziom</dt><dd>${esc(r.difficulty)}</dd></div>
        <div><dt>Składniki</dt><dd>${r.ingredients.length}</dd></div>
      </dl>
      ${resume ? `<button class="resume reveal" style="--d:${d++}" id="btn-resume">${ICON.timer}<div><b>Wróć do gotowania</b><br><span>krok ${cook.step + 1} z ${r.steps.length}</span></div></button>` : ''}
      <section class="sec reveal" style="--d:${d++}">
        <div class="sec-h"><h2>Składniki</h2><span>${esc(r.portions)} porcji</span></div>
        ${[...groups].map(([g, items]) => `<h3 class="eyebrow grp">${esc(g)}</h3><ul class="ing">${items.map(i => `<li><span class="qty">${esc(i.qty)}</span><span class="name">${esc(i.name)}${i.note ? ` <span class="note">· ${esc(i.note)}</span>` : ''}</span></li>`).join('')}</ul>`).join('')}
      </section>
      <section class="sec reveal" style="--d:${d++}">
        <div class="sec-h"><h2>Przebieg</h2><span>${r.steps.length} kroków</span></div>
        <ol class="flow">${ph.map(p => `<li><div class="ph"><span class="eyebrow">${esc(p.name)}</span></div><ol>${r.steps.slice(p.from, p.from + p.count).map(s => `<li><span>${esc(s.title)}${(s.timers || []).map(t => `<span class="tchip">${ICON.timer}${t.pick ? `${t.pick.min}–${t.pick.max} min` : (t.min ? 'min. ' : '') + fmtDur(t.seconds)}</span>`).join('')}</span></li>`).join('')}</ol></li>`).join('')}</ol>
      </section>
      ${r.secrets.length ? `<section class="sec reveal" style="--d:${d++}"><div class="sec-h"><h2>Sekrety</h2></div><div class="secrets">${r.secrets.map(s => `<div class="secret"><b>${esc(s.title)}</b><p>${esc(s.text)}</p></div>`).join('')}</div></section>` : ''}
      ${r.serving.length ? `<section class="sec reveal" style="--d:${d++}"><div class="sec-h"><h2>Podanie</h2></div><ul class="plain">${r.serving.map(s => `<li><b>${esc(s.name)}</b><span>${esc(s.desc)}</span></li>`).join('')}</ul></section>` : ''}
      ${r.notes.length ? `<section class="sec reveal" style="--d:${d++}"><div class="sec-h"><h2>Notatki</h2></div><ul class="plain">${r.notes.map(n => `<li><span>${esc(n)}</span></li>`).join('')}</ul></section>` : ''}
      <section class="sec" id="r-feedback" hidden></section>
    </div>
    <div class="cta"><button class="btn-cook" id="btn-cook">Gotuj <small>${r.steps.length} kroków</small></button><button class="btn-round" id="btn-cart" aria-label="Lista zakupów">${ICON.cart}</button></div>`;
  loadFeedbackInto(r);
}
async function loadFeedbackInto(r) {
  const all = await api('/api/feedback');
  const mine = (all || []).filter(f => f.recipeId === r.id);
  const box = $('#r-feedback');
  if (!box || !mine.length || current !== r) return;
  box.hidden = false;
  box.innerHTML = `<div class="sec-h"><h2>Twoje uwagi</h2><span>${mine.length}</span></div><ul class="plain">${mine.map(f => `<li><b>${esc(f.type)}</b><span>${esc(f.text)}</span></li>`).join('')}</ul>`;
}
$('#v-przepis').addEventListener('click', e => {
  if (e.target.closest('#btn-cook')) openCook('prep', e.target.closest('#btn-cook'));
  else if (e.target.closest('#btn-resume')) openCook('resume', e.target.closest('#btn-resume'));
  else if (e.target.closest('#btn-cart')) openSheet('cart');
});

let ticking = false;
addEventListener('scroll', () => {
  if (ticking || $('#v-przepis').hidden) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const y = scrollY, img = $('#hero-img'), title = $('#r-title');
    if (img && !RM && innerWidth < 900) { img.style.transform = `translateY(${y * 0.35}px) scale(${1 + Math.min(y, 400) / 4000})`; img.style.opacity = 1 - Math.min(1, y / 700) * 0.5; }
    if (title) $('#topbar')?.classList.toggle('on', title.getBoundingClientRect().bottom < 60);
  });
}, { passive: true });

// ── Routing ───────────────────────────────────────────
function setDockBase() {
  const v = $('#cook').classList.contains('open') ? 86 : (!$('#v-przepis').hidden ? 94 : 20);
  document.documentElement.style.setProperty('--dock-b', v + 'px');
}
async function route() {
  const m = location.hash.match(/^#\/przepis\/(.+)$/);
  const spis = $('#v-spis'), prz = $('#v-przepis');
  if (m) {
    const r = byId(decodeURIComponent(m[1]));
    if (!r) { location.hash = '#/'; return; }
    const li = spis.hidden ? null : spis.querySelector(`li[data-id="${CSS.escape(r.id)}"]`);
    if (li) { spisY = scrollY; li.querySelector('.vt-hero').style.viewTransitionName = 'hero'; li.querySelector('.card-title').style.viewTransitionName = 'rtitle'; }
    await vt(() => { spis.hidden = true; renderPrzepis(r); prz.hidden = false; scrollTo(0, 0); setDockBase(); });
    if (li) { li.querySelector('.vt-hero').style.viewTransitionName = ''; li.querySelector('.card-title').style.viewTransitionName = ''; }
  } else {
    if (spis.hidden && current) {
      const li = spis.querySelector(`li[data-id="${CSS.escape(current.id)}"]`);
      if (li) { li.querySelector('.vt-hero').style.viewTransitionName = 'hero'; li.querySelector('.card-title').style.viewTransitionName = 'rtitle'; }
      $$('.reveal', spis).forEach(el => el.classList.remove('reveal'));
      await vt(() => { prz.hidden = true; spis.hidden = false; scrollTo(0, spisY); setDockBase(); });
      if (li) { li.querySelector('.vt-hero').style.viewTransitionName = ''; li.querySelector('.card-title').style.viewTransitionName = ''; }
    } else { prz.hidden = true; spis.hidden = false; setDockBase(); }
  }
}
addEventListener('hashchange', route);

// ── Dźwięk, ekran, błysk ──────────────────────────────
let actx = null;
function unlockAudio() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    actx.resume();
    const b = actx.createBuffer(1, 1, 22050), s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.start(0);
  } catch {}
}
document.addEventListener('pointerdown', unlockAudio, { once: true });
// ── Dźwięki: miękkie, stłumione, wszystko przez wspólny filtr; wycisza je przełącznik ──
let bus = null;
function out() {
  if (bus) return bus;
  const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900; lp.Q.value = 0.5;
  const g = actx.createGain(); g.gain.value = 0.8;
  lp.connect(g).connect(actx.destination);
  return (bus = lp);
}
function tone(f, at, dur, vol, f2, attack = 0.012) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f, at);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur * 0.7);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(out()); o.start(at); o.stop(at + dur + 0.05);
}
function bell(f, at, vol) {                     // miękki dzwonek: ton + cichy alikwot, długie wybrzmienie
  tone(f, at, 1.1, vol, null, 0.006);
  tone(f * 2, at, 0.5, vol * 0.12, null, 0.006);
}
let noiseBuf = null;
function swish(at, vol) {                       // szurnięcie: szum przez wąski filtr, który przesuwa się w górę
  if (!noiseBuf) { noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.3, actx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const src = actx.createBufferSource(); src.buffer = noiseBuf;
  const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(500, at); bp.frequency.exponentialRampToValueAtTime(1500, at + 0.2);
  const g = actx.createGain();
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.24);
  src.connect(bp).connect(g).connect(out()); src.start(at); src.stop(at + 0.26);
}
const DONE_TUNES = [[523, 659, 784], [587, 740, 880], [659, 523, 659], [440, 554, 659, 880]];
let lastTick = 0;
function sfx(kind, arg) {
  if (!actx || settings.muted) return;
  const t = actx.currentTime;
  if (kind === 'tick') {                       // kreska suwaka: stłumione „tok”
    const now = performance.now(); if (now - lastTick < 40) return; lastTick = now;
    tone(240, t, 0.045, 0.05, 170, 0.003);
  } else if (kind === 'start') {               // start timera: dwa miękkie tony
    tone(523, t, 0.32, 0.06, null, 0.02); tone(784, t + 0.1, 0.4, 0.05, null, 0.02);
  } else if (kind === 'ack') {                 // potwierdzenie albo usunięcie: łagodnie w dół
    tone(587, t, 0.22, 0.045, 392, 0.015);
  } else if (kind === 'step') {                // zmiana kroku: lekkie szurnięcie kartki
    swish(t, 0.035);
  } else if (kind === 'done') {                // koniec timera: melodia zależna od timera
    DONE_TUNES[(arg || 0) % DONE_TUNES.length].forEach((f, i) => bell(f, t + i * 0.22, 0.11));
  }
}
function tuneFor(t) { let h = 0; for (const c of t.key) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
function chime(t) { sfx('done', t ? tuneFor(t) : 0); }
function flash() { const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
let wl = null;
async function wakeOn() {
  if (!settings.wake || wl) return;
  if (!('wakeLock' in navigator)) { toast('Ta przeglądarka nie potrafi trzymać włączonego ekranu'); return; }
  try { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; syncToggles(); }); }
  catch { toast('Telefon nie pozwolił zablokować wygaszania'); }
  syncToggles();
}
function wakeOff() { try { wl?.release(); } catch {} wl = null; syncToggles(); }
const ICON_SUN = '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>';
const ICON_MOON = '<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>';
const ICON_BELL = '<svg class="i" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/></svg>';
const ICON_MUTE = '<svg class="i" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 019-5.2M18 11v5l1.5 2H8"/><path d="M10 20.5a2 2 0 004 0M3.5 3.5l17 17"/></svg>';
function syncToggles() {
  $$('[data-tg="wake"]').forEach(b => {
    b.setAttribute('aria-pressed', settings.wake);
    b.innerHTML = (settings.wake ? ICON_SUN : ICON_MOON) + `<span>${settings.wake ? 'Ekran nie gaśnie' : 'Ekran gaśnie'}</span>`;
    b.setAttribute('aria-label', settings.wake ? 'Ekran nie gaśnie. Stuknij, żeby pozwolić mu gasnąć' : 'Ekran może gasnąć. Stuknij, żeby go trzymać');
  });
  $$('[data-tg="sound"]').forEach(b => {
    b.setAttribute('aria-pressed', !settings.muted);
    b.innerHTML = (settings.muted ? ICON_MUTE : ICON_BELL) + `<span>${settings.muted ? 'Cisza' : 'Dźwięk'}</span>`;
    b.setAttribute('aria-label', settings.muted ? 'Dźwięk timerów wyciszony' : 'Dźwięk timerów włączony');
  });
}
function toggle(kind) {
  if (kind === 'wake') {
    settings.wake = !settings.wake; LS.set('sonda_settings', settings);
    if (settings.wake) { wakeOn(); toast('Ekran nie zgaśnie podczas gotowania'); } else { wakeOff(); toast('Ekran może teraz gasnąć'); }
  } else {
    settings.muted = !settings.muted; LS.set('sonda_settings', settings);
    if (!settings.muted) { unlockAudio(); sfx('start'); }
    toast(settings.muted ? 'Timery bez dźwięku, zostaje mignięcie' : 'Dźwięk timerów włączony');
  }
  syncToggles();
}
document.addEventListener('click', e => { const t = e.target.closest('[data-tg]'); if (t) toggle(t.dataset.tg); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && $('#cook').classList.contains('open')) wakeOn(); });

// ── Timery ────────────────────────────────────────────
let timers = LS.get('sonda_timers', []);
let dockOpen = false;
const saveTimers = () => LS.set('sonda_timers', timers);
const tLeft = t => (t.paused != null ? t.paused : t.endAt - Date.now());
const ringing = () => timers.some(t => t.done && !t.ack);
function startTimer(o) {
  const live = timers.find(t => t.key === o.key);
  if (live && !live.done) { setDock(true); return; }
  timers = timers.filter(t => t.key !== o.key);
  timers.push({ key: o.key, label: o.label, total: o.ms, endAt: Date.now() + o.ms, paused: null, done: false, ack: false, min: !!o.min, more: o.more || 0 });
  saveTimers(); layoutDock(); tick(); sfx('start');
}
function sortedTimers() {
  const rank = t => (t.done && !t.ack ? 0 : !t.done ? 1 : 2);
  return [...timers].sort((a, b) => (rank(a) - rank(b)) || (rank(a) === 1 ? tLeft(a) - tLeft(b) : b.endAt - a.endAt));
}
function setDock(open) { dockOpen = open; layoutDock(); }
function pillEl(t) {
  const el = document.createElement('div');
  el.className = 'tp'; el.dataset.key = t.key;
  el.innerHTML = `<div class="fill"></div><div class="tl"><b>${esc(t.label)}</b><small></small></div><span class="tv roll"></span>
    <div class="ctl"><button data-a="more" hidden></button><button data-a="plus">+1 min</button><button data-a="pause"></button><button data-a="del">${ICON.close}<span>Usuń</span></button></div>`;
  return el;
}
function layoutDock() {
  const dock = $('#dock'), list = sortedTimers(), open = dockOpen;
  $$('.tp', dock).forEach(el => {
    if (el.dataset.dead || timers.find(t => t.key === el.dataset.key)) return;
    el.dataset.dead = 1; el.style.opacity = 0; el.style.transform += ' translateY(24px) scale(.92)';
    setTimeout(() => el.remove(), 450);
  });
  list.forEach((t, i) => {
    let el = $$('.tp', dock).find(p => p.dataset.key === t.key && !p.dataset.dead);
    if (!el) { el = pillEl(t); dock.appendChild(el); roll($('.tv', el), fmtClock(0).replace(/\d/g, '0')); el.style.transform = 'translateY(36px) scale(.9)'; el.style.opacity = 0; el.offsetWidth; }
    el.style.zIndex = 20 - i;
    el.style.opacity = open ? 1 : (i > 2 ? 0 : 1);
    el.style.transform = open ? `translateY(${-i * 132}px)` : `translateY(${-i * 10}px) scale(${1 - i * 0.05})`;
    el.style.pointerEvents = !open && i > 0 ? 'none' : 'auto';
  });
  const q = $('#quick');
  q.style.transform = open ? `translateY(${-(list.length * 132)}px)` : '';
  dock.classList.toggle('open', open);
  $('#dock-scrim').classList.toggle('on', open);
  dock.style.display = list.length || open ? '' : 'none';
  updatePills();
}
function updatePills() {
  const now = Date.now();
  $$('#dock .tp').forEach(el => {
    const t = timers.find(x => x.key === el.dataset.key); if (!t) return;
    const left = tLeft(t);
    roll($('.tv', el), fmtClock(left));
    $('.tv', el).classList.toggle('urgent', !t.done && t.paused == null && left <= 10000);
    $('.fill', el).style.width = (t.done ? 100 : clamp((1 - left / t.total) * 100, 0, 100)) + '%';
    let sub;
    if (t.done) {
      const ago = Math.floor((now - t.endAt) / 60000);
      sub = ago >= 1 ? `skończył się ${ago} min temu` : (t.min ? 'Sprawdź, czy już gotowe' : 'Gotowe!');
    } else sub = t.paused != null ? 'pauza' : `gotowe o ${hhmm(t.endAt)}`;
    $('.tl small', el).textContent = sub;
    el.classList.toggle('done', t.done); el.classList.toggle('acked', t.ack);
    const more = $('[data-a="more"]', el);
    more.hidden = !(t.done && t.more); more.textContent = `+${Math.round(t.more / 60)} min`;
    const pz = $('[data-a="pause"]', el), pl = t.paused != null ? 'Wznów' : 'Pauza';
    if (pz.dataset.l !== pl) { pz.dataset.l = pl; pz.innerHTML = (t.paused != null ? ICON.play : ICON.pause) + `<span>${pl}</span>`; }
    $('[data-a="pause"]', el).hidden = t.done;
  });
  $$('.tpick').forEach(pk => {
    const t = timers.find(x => x.key === pk.dataset.key);
    pk.hidden = !!t;
    const b = pk.nextElementSibling; if (b && b.classList.contains('pick-run')) b.hidden = !t;
    const v = $('.tpick-val .roll', pk); if (v && !v._v) roll(v, pad(+v.dataset.v));
  });
  $$('.tbtn[data-key]').forEach(b => {
    const t = timers.find(x => x.key === b.dataset.key);
    b.classList.toggle('running', !!t);
    if (t) { roll($('.tv', b), fmtClock(tLeft(t))); $('.tl small', b).textContent = t.done ? 'Gotowe' : (t.paused != null ? 'pauza' : `gotowe o ${hhmm(t.endAt)}`); }
    else { roll($('.tv', b), fmtClock(+b.dataset.sec * 1000)); $('.tl small', b).textContent = b.dataset.base; }
  });
}
function tick() {
  let changed = false;
  timers.forEach(t => {
    if (!t.done && t.paused == null && t.endAt <= Date.now()) { t.done = true; t.ack = false; changed = true; }
  });
  if (changed) { saveTimers(); layoutDock(); chime(timers.find(t => t.done && !t.ack)); flash(); }
  else updatePills();
}
setInterval(tick, 250);
setInterval(() => { const r = timers.find(t => t.done && !t.ack); if (r) { chime(r); flash(); } }, 2800);

$('#dock').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (btn && btn.dataset.tg) return;
  if (btn && btn.closest('#quick')) {
    const m = wakeValue($('#quick .wake')); LS.set('pick:own', m);
    startTimer({ key: 'own:' + Date.now(), label: `Własny · ${m} min`, ms: m * 60000 / scale() });
    return;
  }
  const el = e.target.closest('.tp'); if (!el) return;
  const t = timers.find(x => x.key === el.dataset.key); if (!t) return;
  if (!dockOpen && !(t.done && !t.ack)) { setDock(true); return; }
  const a = btn?.dataset.a, step = 60000 / scale();
  if (a === 'plus') {
    if (t.done) Object.assign(t, { done: false, ack: false, total: step, endAt: Date.now() + step, paused: null });
    else if (t.paused != null) { t.paused += step; t.total += step; } else { t.endAt += step; t.total += step; }
  } else if (a === 'more') {
    const ms = t.more * 1000 / scale(); Object.assign(t, { done: false, ack: false, total: ms, endAt: Date.now() + ms, paused: null });
  } else if (a === 'pause') {
    if (t.paused != null) { t.endAt = Date.now() + t.paused; t.paused = null; } else t.paused = tLeft(t);
  } else if (a === 'del') {
    timers = timers.filter(x => x !== t); sfx('ack');
  } else if (t.done && !t.ack) { t.ack = true; sfx('ack'); }
  else if (dockOpen) { setDock(false); return; }
  saveTimers(); layoutDock();
});
$('#dock-scrim').addEventListener('click', () => setDock(false));
// ── Suwak z kreskami: przeciągasz po rzędzie kresek, pod palcem podnosi się sprężysta fala ──
function rangeHTML(min, max, val) {
  return `<div class="wake" role="slider" tabindex="0" aria-label="Minuty" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${val}" data-min="${min}" data-max="${max}" data-value="${val}"></div>`;
}
const wakes = new Set(); let wakeRaf = 0;
function initWakes(root = document) {
  $$('.wake', root).forEach(w => {
    if (w._bars) return;
    const min = +w.dataset.min, max = +w.dataset.max;
    const width = w.clientWidth || 300;
    const n = clamp(Math.round(width / 5.5), 36, 80);
    w._n = n; w._vals = Array.from({ length: n }, (_, i) => min + (max - min) * i / (n - 1));
    w.innerHTML = '<i></i>'.repeat(n);
    w._bars = [...w.children]; w._h = w._bars.map(() => 0); w._t = w._bars.map(() => 0);
    paintWake(w);
  });
}
function wakeValue(w) { return +w.dataset.value; }
function setWake(w, v, fromUser) {
  const min = +w.dataset.min, max = +w.dataset.max;
  v = clamp(Math.round(v), min, max);
  if (v === wakeValue(w)) return;
  w.dataset.value = v; w.setAttribute('aria-valuenow', v);
  paintWake(w);
  if (fromUser) sfx('tick', v);
  const pk = w.closest('.tpick');
  if (pk) { roll($('.tpick-val .roll', pk), pad(v)); LS.set('pick:' + pk.dataset.key, v); }
  const q = w.closest('#quick');
  if (q) roll($('.q-val .roll', q), pad(v));
}
function paintWake(w) {
  const v = wakeValue(w), step = (w._vals[1] - w._vals[0]) / 2;
  w._bars.forEach((b, i) => b.classList.toggle('on', w._vals[i] <= v + step));
}
function kickWake(w, x, speed) {
  const r = w.getBoundingClientRect(), n = w._n;
  const pos = clamp((x - r.left) / r.width, 0, 1) * (n - 1);
  const amp = clamp(Math.abs(speed) * 0.45, 0.12, 0.5);
  for (let i = Math.max(0, Math.floor(pos - 7)); i <= Math.min(n - 1, Math.ceil(pos + 7)); i++) {
    const d = Math.abs(i - pos) / 7, f = d < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * d) : 0;
    w._t[i] = Math.max(w._t[i], amp * f);
  }
  wakes.add(w); if (!wakeRaf) wakeRaf = requestAnimationFrame(stepWakes);
}
function stepWakes() {
  wakeRaf = 0;
  wakes.forEach(w => {
    let live = false;
    for (let i = 0; i < w._n; i++) {
      // bez sprężyny: kreska płynnie dochodzi do celu, a cel powoli gaśnie (zero odbicia)
      w._t[i] *= 0.86; w._h[i] += (w._t[i] - w._h[i]) * 0.28;
      if (w._h[i] > 0.003 || w._t[i] > 0.003) live = true; else { w._h[i] = 0; w._t[i] = 0; }
      w._bars[i].style.setProperty('--k', (1 + w._h[i]).toFixed(3));
    }
    if (!live) wakes.delete(w);
  });
  if (wakes.size) wakeRaf = requestAnimationFrame(stepWakes);
}
let wdrag = null;
document.addEventListener('pointerdown', e => {
  const w = e.target.closest('.wake'); if (!w) return;
  e.preventDefault(); unlockAudio();
  try { w.setPointerCapture(e.pointerId); } catch {}
  wdrag = { w, id: e.pointerId, x: e.clientX, t: performance.now() };
  w.classList.add('drag');
  const r = w.getBoundingClientRect(), min = +w.dataset.min, max = +w.dataset.max;
  setWake(w, min + clamp((e.clientX - r.left) / r.width, 0, 1) * (max - min), true);
  kickWake(w, e.clientX, 0.6);
});
document.addEventListener('pointermove', e => {
  if (!wdrag || e.pointerId !== wdrag.id) return;
  const { w } = wdrag, now = performance.now();
  const speed = (e.clientX - wdrag.x) / Math.max(1, now - wdrag.t);
  wdrag.x = e.clientX; wdrag.t = now;
  const r = w.getBoundingClientRect(), min = +w.dataset.min, max = +w.dataset.max;
  setWake(w, min + clamp((e.clientX - r.left) / r.width, 0, 1) * (max - min), true);
  kickWake(w, e.clientX, speed);
});
const endWake = e => { if (wdrag && e.pointerId === wdrag.id) { wdrag.w.classList.remove('drag'); wdrag = null; } };
document.addEventListener('pointerup', endWake); document.addEventListener('pointercancel', endWake);
document.addEventListener('keydown', e => {
  const w = e.target.closest?.('.wake'); if (!w) return;
  const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
  if (d) { e.preventDefault(); setWake(w, wakeValue(w) + d, true); const r = w.getBoundingClientRect(); kickWake(w, r.left + r.width * (wakeValue(w) - w.dataset.min) / (w.dataset.max - w.dataset.min), 0.5); }
});
{
  const m = clamp(LS.get('pick:own', 5), 1, 60);
  $('#quick').innerHTML = `<div class="q-row"><span class="q-lab">Nowy timer</span><span class="q-val"><span class="roll"></span><small>min</small></span><button class="q-tg" data-tg="sound"></button></div>
    ${rangeHTML(1, 60, m)}<button class="q-go" data-min>Włącz timer</button>`;
  roll($('#quick .q-val .roll'), pad(m));
  initWakes($('#quick'));
}

// ── Tryb gotowania ────────────────────────────────────
const ck = { r: null, cur: 0, cards: [], phase: '', state: null, mode: 'prep' };
const cookEl = $('#cook'), inner = $('#cook-inner');
function saveCook() { LS.set('sonda_cook', ck.state); }

function openCook(mode, fromEl) {
  const r = current; ck.r = r;
  const prev = LS.get('sonda_cook', null);
  ck.state = mode === 'resume' && prev && prev.id === r.id ? prev : { id: r.id, step: 0, started: null, checked: [], logged: false };
  ck.cur = ck.state.step;
  cookEl.classList.add('open'); cookEl.setAttribute('aria-hidden', 'false');
  renderCook(mode === 'resume' ? 'steps' : 'prep');
  ck.y = scrollY; document.body.style.overflow = 'hidden'; document.body.classList.add('cooking'); document.body.style.top = -ck.y + 'px';
  $('meta[name=theme-color]').content = '#15110D';
  setDockBase(); layoutDock();
  unlockAudio(); wakeOn();
  const rc = fromEl.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  if (!RM) {
    cookEl.animate([
      { clipPath: `inset(${rc.top}px ${W - rc.right}px ${H - rc.bottom}px ${rc.left}px round 30px)`, backgroundColor: mode === 'resume' ? '#15110D' : '#C2410C' },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', backgroundColor: '#15110D' }
    ], { duration: 650, easing: EASE });
    inner.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 200, easing: EASE, fill: 'backwards' });
  }
}
function closeCook(finished) {
  const target = $('#btn-cook');
  const done = () => {
    cookEl.classList.remove('open'); cookEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; document.body.classList.remove('cooking'); document.body.style.top = ''; $('meta[name=theme-color]').content = '#F5EEE3';
    closeSheet(); setDock(false); setDockBase();
    if (current) { const y = ck.y || 0; renderPrzepis(current); scrollTo(0, y); $$('#v-przepis .reveal').forEach(e => e.classList.remove('reveal')); }
  };
  wakeOff();
  if (finished) {
    LS.set('sonda_cook', null);
    timers = timers.filter(t => !t.key.startsWith(ck.r.id + ':')); saveTimers();
  } else if (ck.state && ck.state.started) saveCook();
  if (RM || !target) return done();
  const rc = target.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  inner.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
  const anim = cookEl.animate([
    { clipPath: 'inset(0px 0px 0px 0px round 0px)', backgroundColor: '#15110D' },
    { clipPath: `inset(${rc.top}px ${W - rc.right}px ${H - rc.bottom}px ${rc.left}px round 30px)`, backgroundColor: '#C2410C' }
  ], { duration: 520, easing: EASE });
  let closed = false; const fin = () => { if (closed) return; closed = true; cookEl.getAnimations().forEach(a => a.cancel()); inner.getAnimations().forEach(a => a.cancel()); done(); };
  anim.finished.then(fin); setTimeout(fin, 700);
}

function renderCook(mode) {
  ck.mode = mode;
  const r = ck.r, ph = phases(r);
  inner.innerHTML = `
    <header class="ck-head">
      <button class="icon-btn" data-a="close" aria-label="Zamknij">${ICON.close}</button>
      <div class="ck-progress" id="ck-prog">${ph.map(p => `<div class="seg" style="flex:${p.count}"><i></i></div>`).join('')}</div>
      <button class="icon-btn" data-a="ings" aria-label="Składniki">${ICON.list}</button>
    </header>
    <div class="ck-bar"><div class="ck-phase eyebrow" id="ck-phase"></div><button class="tg" data-tg="wake"></button><button class="tg" data-tg="sound"></button></div>
    <div id="ck-body" style="flex:1;display:flex;flex-direction:column;min-height:0;position:relative"></div>`;
  ck.phase = '';
  syncToggles();
  if (mode === 'prep') renderPrep(); else renderSteps(true);
}

function renderPrep() {
  const r = ck.r, st = ck.state, groups = groupBy(r.ingredients, 'group');
  const total = r.ingredients.length + r.equipment.length;
  setPhase('Przygotuj stanowisko');
  $('#ck-body').innerHTML = `
    <div class="prep">
      <h2 class="reveal" style="--d:0">Zanim zaczniesz</h2>
      <p class="sub reveal" style="--d:1">Wyłóż wszystko na blat i odhaczaj, co już masz. <span class="count"><span class="roll" id="prep-count"></span> z ${total}</span></p>
      ${r.equipment.length ? `<h3 class="eyebrow reveal" style="--d:2">Sprzęt</h3>${r.equipment.map(e => chk('eq:' + e, '', e)).join('')}` : ''}
      ${[...groups].map(([g, items], gi) => `<h3 class="eyebrow reveal" style="--d:${gi + 3}">${esc(g)}</h3>${items.map(i => chk(i.id, i.qty, i.name + (i.note ? ` · ${i.note}` : ''))).join('')}`).join('')}
    </div>
    <div class="prep-foot">
      <button class="btn-start" data-a="start">Zaczynam</button>
      <button class="link" data-a="start">Pomiń i przejdź do kroków</button>
    </div>`;
  function chk(id, q, name) {
    const on = st.checked.includes(id);
    return `<button class="chk" data-chk="${esc(id)}" aria-pressed="${on}"><span class="box">${ICON.tick}</span><span class="txt">${q ? `<span class="q">${esc(q)}</span>` : ''}${esc(name)}</span></button>`;
  }
  roll($('#prep-count'), String(st.checked.length));
}

function setPhase(name) {
  if (ck.phase === name) return;
  const box = $('#ck-phase'); if (!box) return;
  const olds = $$('span:not([data-out])', box), sp = document.createElement('span');
  sp.textContent = name; box.appendChild(sp); ck.phase = name;
  if (RM || !olds.length) { olds.forEach(o => o.remove()); return; }
  sp.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: EASE });
  olds.forEach(old => {
    old.dataset.out = 1;
    old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration: 400, easing: EASE, fill: 'forwards' }).finished.then(() => old.remove());
  });
}

function stepHTML(s, i, r) {
  const ing = id => r.ingredients.find(x => x.id === id);
  return `<article class="step" data-i="${i}">
    <p class="st-kick"><span class="st-no">${pad(i + 1)}</span><span class="eyebrow">z ${r.steps.length}</span></p>
    <h2 class="st-title${s.title.length > 50 ? ' long' : ''}">${esc(s.title)}</h2>
    ${s.text ? `<p class="st-text">${esc(s.text)}</p>` : ''}
    ${(s.uses || []).length ? `<ul class="st-uses">${s.uses.map(id => ing(id)).filter(Boolean).map(x => `<li>${x.qty ? `<b>${esc(x.qty)}</b>` : ''}${esc(x.name)}</li>`).join('')}</ul>` : ''}
    ${(s.timers || []).length ? `<div class="st-timers">${s.timers.map((t, k) => {
      const base = (t.min ? 'co najmniej ' : '') + fmtDur(t.seconds);
      const key = `${r.id}:${i}:${k}`;
      const pick = t.pick ? (() => {
        const m = clamp(LS.get('pick:' + key, Math.round(t.seconds / 60)), t.pick.min, t.pick.max);
        return `<div class="tpick" data-key="${esc(key)}" data-label="${esc(t.label)}">
          <div class="tpick-top">${ICON.timer}<span class="tl"><b>${esc(t.label)}</b><small>${esc(t.pick.hint || 'ustaw czas')}</small></span><span class="tpick-val"><span class="roll" data-v="${m}"></span><small>min</small></span></div>
          ${rangeHTML(t.pick.min, t.pick.max, m)}
          <button class="tpick-go">Włącz timer</button>
        </div>`;
      })() : '';
      return pick + `<button class="tbtn${t.pick ? ' pick-run' : ''}" data-key="${esc(r.id)}:${i}:${k}" data-sec="${t.seconds}" data-label="${esc(t.label)}" data-min="${t.min ? 1 : ''}" data-more="${t.more || 0}" data-base="${esc(base)}">${ICON.timer}<span class="tl"><b>${esc(t.label)}</b><small>${esc(base)}</small></span><span class="tv roll"></span></button>`;
    }).join('')}</div>` : ''}
    ${s.tip ? `<aside class="st-tip"><span class="eyebrow">Wskazówka</span><b>${esc(s.tip.title)}</b><p>${esc(s.tip.text)}</p></aside>` : ''}
  </article>`;
}
function finHTML(r) {
  return `<article class="step" data-i="${r.steps.length}"><div class="fin">
    <p class="eyebrow">Koniec</p>
    <h2>Smacznego</h2>
    <p class="sub">${esc(r.title)}</p>
    <div class="stats">
      <div class="stat"><small>Gotowanie trwało</small><b id="st-dur">—</b></div>
      <div class="stat"><small>Gotujesz go</small><b id="st-count">—</b></div>
    </div>
    <aside class="st-tip" id="fin-tip"></aside>
    ${r.serving.length ? `<h3 class="eyebrow">Podanie</h3><ul class="plain">${r.serving.map(s => `<li><b>${esc(s.name)}</b><span>${esc(s.desc)}</span></li>`).join('')}</ul>` : ''}
    <div class="fin-actions">
      <button class="btn-light" data-a="finish">Zakończ</button>
      <button class="btn-dim" data-a="comment">${ICON.pen}Dodaj uwagę</button>
    </div>
    <div class="saved-comments" id="fin-comments"></div>
  </div></article>`;
}

function renderSteps(enter) {
  const r = ck.r;
  $('#ck-body').innerHTML = `
    <div class="steps">
      <div class="stage anim v-${settings.variant}" id="stage">${r.steps.map((s, i) => stepHTML(s, i, r)).join('')}${finHTML(r)}</div>
      <footer class="ck-foot">
        <button class="pill-btn" data-a="ings">${ICON.list}Składniki</button>
        <button class="pill-btn" data-a="own" aria-label="Własny timer">${ICON.timer}</button>
        <span class="sp"></span>
        <button class="nav-btn" data-a="prev" aria-label="Poprzedni krok">${ICON.prev}</button>
        <button class="nav-btn" data-a="next" aria-label="Następny krok">${ICON.next}</button>
      </footer>
    </div>`;
  ck.cards = $$('#stage .step');
  initWakes($('#stage'));
  const st = $('#stage');
  st.classList.remove('anim'); place(0); st.offsetWidth; st.classList.add('anim');
  if (enter) { const c = ck.cards[ck.cur]; c.classList.add('enter'); }
  chrome(); updatePills();
  if (ck.cur === ck.cards.length - 1) onFinish();
}

function place(dx) {
  const st = $('#stage'); if (!st || !ck.cards.length) return;
  const W = st.clientWidth || Math.min(innerWidth, 480), cur = ck.cur, stack = settings.variant === 'stack' && !RM;
  ck.cards.forEach((c, i) => {
    const o = i - cur; let x = 0, y = 0, rot = 0, sc = 1, op = 1, z = 10, vis = true;
    if (!stack) {
      x = o * W + dx; vis = Math.abs(o) <= 2; op = 1 - Math.min(1, Math.abs(x) / W) * 0.85;
      if (RM) { x = 0; op = o === 0 ? 1 : 0; }
    } else {
      const p = Math.min(1, Math.abs(dx) / W);
      if (o < 0) {
        if (o === -1 && dx > 0) { x = Math.min(0, -W * 1.15 + dx * 1.15); rot = -14 * (1 - p); }
        else { x = -W * 1.25; rot = -14; op = 0; }
        z = 300 + o; vis = o >= -2;
      } else if (o === 0 && dx < 0) { x = dx; rot = (dx / W) * 14; z = 200; }
      else {
        const d = o + (dx < 0 ? -p : dx > 0 ? p : 0);
        sc = 1 - 0.055 * d; y = d * 16; op = d > 2.6 ? 0 : 1 - d * 0.22; z = 100 - o; vis = o <= 3;
      }
    }
    c.style.transform = `translate3d(${x}px,${y}px,0) rotate(${rot}deg) scale(${sc})`;
    c.style.transformOrigin = stack ? '50% 110%' : '50% 50%';
    c.style.opacity = op; c.style.zIndex = z; c.style.visibility = vis ? 'visible' : 'hidden';
    c.style.pointerEvents = o === 0 ? 'auto' : 'none';
  });
}

function go(n) {
  const last = ck.cards.length - 1; n = clamp(n, 0, last);
  const st = $('#stage'); st.classList.add('anim');
  if (n === ck.cur) { place(0); return; }
  ck.cur = n; place(0); sfx('step');
  const c = ck.cards[n]; ck.cards.forEach(x => x.classList.remove('enter')); void c.offsetWidth; c.classList.add('enter'); c.scrollTop = 0;
  ck.state.step = Math.min(n, ck.r.steps.length - 1); saveCook();
  chrome();
  if (n === last) onFinish();
}
function chrome() {
  const r = ck.r, cur = ck.cur, fin = cur >= r.steps.length;
  phases(r).forEach((p, i) => {
    const f = fin ? 1 : clamp((cur + 1 - p.from) / p.count, 0, 1);
    const seg = $$('#ck-prog .seg i')[i]; if (seg) seg.style.width = f * 100 + '%';
  });
  setPhase(fin ? 'Smacznego' : r.steps[cur].phase);
  const pv = $('[data-a="prev"]', inner), nx = $('[data-a="next"]', inner);
  if (pv) pv.disabled = cur === 0;
  if (nx) nx.disabled = fin;
  if ($('#sheet').classList.contains('on') && sheetKind === 'ings') renderIngsSheet();
}

// Przeciąganie i stuknięcia na scenie
let drag = null;
inner.addEventListener('pointerdown', e => {
  const st = e.target.closest('#stage'); if (!st || e.target.closest('button, a, textarea, input, .wake')) return;
  drag = { x0: e.clientX, y0: e.clientY, t0: performance.now(), dx: 0, on: false, hist: [], id: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const st = $('#stage'); const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  if (!drag.on) {
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag.on = true; st.classList.remove('anim'); try { st.setPointerCapture(e.pointerId); } catch {} }
    else if (Math.abs(dy) > 12) { drag = null; return; }
    else return;
  }
  const last = ck.cards.length - 1;
  let d = dx;
  if ((ck.cur === 0 && dx > 0) || (ck.cur === last && dx < 0)) d = dx * 0.25;
  drag.dx = d; drag.hist.push([performance.now(), dx]); if (drag.hist.length > 6) drag.hist.shift();
  place(d);
});
addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const st = $('#stage'), W = st ? st.clientWidth : 1, d = drag;
  drag = null;
  if (d.on) {
    const h = d.hist, v = h.length > 1 ? (h[h.length - 1][1] - h[0][1]) / Math.max(1, h[h.length - 1][0] - h[0][0]) : 0;
    if ((d.dx < -W * 0.22 || v < -0.45) && ck.cur < ck.cards.length - 1) go(ck.cur + 1);
    else if ((d.dx > W * 0.22 || v > 0.45) && ck.cur > 0) go(ck.cur - 1);
    else { st.classList.add('anim'); place(0); }
  } else if (performance.now() - d.t0 < 350 && st) {
    const rc = st.getBoundingClientRect();
    if (e.clientX < rc.left + rc.width / 3) go(ck.cur - 1); else go(ck.cur + 1);
  }
});
addEventListener('pointercancel', () => { if (drag?.on) { $('#stage')?.classList.add('anim'); place(0); } drag = null; });
addEventListener('keydown', e => {
  if (!cookEl.classList.contains('open') || ck.mode !== 'steps' || e.target.closest('textarea, input, .wake')) return;
  if (e.key === 'ArrowRight') go(ck.cur + 1);
  if (e.key === 'ArrowLeft') go(ck.cur - 1);
  if (e.key === 'Escape') closeCook(false);
});
addEventListener('resize', () => place(0));

inner.addEventListener('click', e => {
  const chk = e.target.closest('[data-chk]');
  if (chk) {
    const id = chk.dataset.chk, on = chk.getAttribute('aria-pressed') !== 'true';
    chk.setAttribute('aria-pressed', on);
    ck.state.checked = on ? [...ck.state.checked, id] : ck.state.checked.filter(x => x !== id);
    roll($('#prep-count'), String(ck.state.checked.length));
    return;
  }
  const goBtn = e.target.closest('.tpick-go');
  if (goBtn) {
    const pk = goBtn.closest('.tpick'), m = wakeValue($('.wake', pk));
    unlockAudio();
    startTimer({ key: pk.dataset.key, label: `${pk.dataset.label} · ${m} min`, ms: m * 60000 / scale() });
    return;
  }
  const tb = e.target.closest('.tbtn');
  if (tb) {
    const t = timers.find(x => x.key === tb.dataset.key);
    if (t && t.done && !t.ack) { t.ack = true; saveTimers(); layoutDock(); return; }
    if (t && !t.done) { setDock(true); return; }
    startTimer({ key: tb.dataset.key, label: tb.dataset.label, ms: +tb.dataset.sec * 1000 / scale(), min: !!tb.dataset.min, more: +tb.dataset.more });
    return;
  }
  const a = e.target.closest('[data-a]')?.dataset.a;
  if (a === 'close') closeCook(false);
  else if (a === 'ings') openSheet('ings');
  else if (a === 'own') setDock(true);
  else if (a === 'prev') go(ck.cur - 1);
  else if (a === 'next') go(ck.cur + 1);
  else if (a === 'comment') openSheet('comment');
  else if (a === 'finish') closeCook(true);
  else if (a === 'start') {
    unlockAudio(); wakeOn();
    ck.state.started = ck.state.started || Date.now(); ck.state.step = 0; ck.cur = 0; saveCook();
    const prep = $('.prep'), foot = $('.prep-foot');
    const toSteps = () => { ck.mode = 'steps'; renderSteps(true); };
    if (RM) return toSteps();
    prep.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-36px)' }], { duration: 320, easing: EASE, fill: 'forwards' });
    let moved = false; const once = () => { if (!moved) { moved = true; toSteps(); } };
    foot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).finished.then(once);
    setTimeout(once, 450); // zabezpieczenie, gdy przeglądarka wstrzyma animację
  }
});

// Koniec gotowania
async function onFinish() {
  const r = ck.r, st = ck.state;
  const mins = st.started ? Math.max(1, Math.round((Date.now() - st.started) / 60000)) : null;
  $('#st-dur').textContent = mins ? fmtDur(mins * 60) : '—';
  const shownTips = new Set(r.steps.filter(s => s.tip).map(s => s.tip.title));
  const pool = [...r.secrets.filter(s => !shownTips.has(s.title)), ...r.notes.map(n => ({ title: 'Z notatek', text: n }))];
  const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  const tip = $('#fin-tip');
  if (pick) tip.innerHTML = `<span class="eyebrow">Na następny raz</span><b>${esc(pick.title)}</b><p>${esc(pick.text)}</p>`; else tip.remove();
  if (!st.logged && st.started) {
    st.logged = true; saveCook();
    await api('/api/cooks', { recipeId: r.id, startedAt: new Date(st.started).toISOString(), minutes: mins });
  }
  const cooks = await api('/api/cooks');
  const n = (cooks || []).filter(c => c.recipeId === r.id).length || 1;
  $('#st-count').textContent = n <= 10 ? `${ORD[n]} raz` : `${n}. raz`;
  renderFinComments();
}
async function renderFinComments() {
  const all = await api('/api/feedback'); const box = $('#fin-comments'); if (!box) return;
  const mine = (all || []).filter(f => f.recipeId === ck.r.id);
  box.innerHTML = mine.length ? `<p class="eyebrow" style="margin-top:14px">Twoje uwagi</p>${mine.map(f => `<div><b>${esc(f.type)}</b>${esc(f.text)}</div>`).join('')}` : '';
}

// ── Arkusze ───────────────────────────────────────────
let sheetKind = null;
function openSheet(kind) {
  sheetKind = kind;
  const sh = $('#sheet');
  sh.classList.toggle('light', kind === 'cart');
  if (kind === 'ings') renderIngsSheet();
  else if (kind === 'cart') renderCart();
  else {
    $('#sheet-body').innerHTML = `
      <h2>Uwaga do przepisu</h2>
      <div class="ctypes">${['Poprawka', 'Ciekawostka', 'Na co uważać'].map((t, i) => `<button class="chip" aria-pressed="${i === 0}" data-type="${t}">${t}</button>`).join('')}</div>
      <textarea class="cmt" id="cmt" placeholder="Np. następnym razem mniej soli, kminek dodać razem z liśćmi laurowymi…"></textarea>
      <p class="hint">Zapisze się w uwagach przepisu. Przy następnej redakcji przepisów Claude je przeczyta i zaproponuje poprawki.</p>
      <button class="btn-start" data-a="save-comment">Zapisz uwagę</button>`;
    setTimeout(() => $('#cmt')?.focus(), 450);
  }
  sh.classList.add('on'); $('#sheet-scrim').classList.add('on');
}
function renderIngsSheet() {
  const r = ck.r, s = r.steps[ck.cur], now = new Set(s ? s.uses || [] : []);
  const groups = groupBy(r.ingredients, 'group');
  $('#sheet-body').innerHTML = `<h2>Składniki</h2>${[...groups].map(([g, items]) => `<h3 class="eyebrow grp">${esc(g)}</h3><ul class="ing">${items.map(i => `<li class="${now.has(i.id) ? 'now' : ''}"><span class="qty">${esc(i.qty)}</span><span class="name">${esc(i.name)}</span></li>`).join('')}</ul>`).join('')}`;
}
// Lista zakupów: odhaczasz, co masz w domu, kopiujesz resztę
function renderCart() {
  const r = current, have = new Set(LS.get('cart:' + r.id, []));
  const groups = groupBy(r.ingredients, 'group');
  $('#sheet-body').innerHTML = `<h2>Lista zakupów</h2><p class="hint">${esc(r.title)}. Odhacz, co już masz w domu, a resztę skopiuj.</p>
    ${[...groups].map(([g, items]) => `<h3 class="eyebrow grp">${esc(g)}</h3>${items.map(i => `<button class="chk" data-cart="${esc(i.id)}" aria-pressed="${have.has(i.id)}"><span class="box">${ICON.tick}</span><span class="txt">${i.qty ? `<span class="q">${esc(i.qty)}</span>` : ''}${esc(i.name)}</span></button>`).join('')}`).join('')}
    <button class="btn-start" data-a="copy-cart" style="margin-top:22px">Kopiuj listę</button>`;
}
async function copyCart() {
  const r = current, have = new Set(LS.get('cart:' + r.id, []));
  const lines = r.ingredients.filter(i => !have.has(i.id)).map(i => `- ${i.qty ? i.qty + ' ' : ''}${i.name}`);
  if (!lines.length) { toast('Wszystko masz w domu'); return; }
  try { await navigator.clipboard.writeText(`${r.title}\n${lines.join('\n')}`); toast(`Skopiowano ${lines.length} pozycji`); }
  catch { toast('Nie udało się skopiować'); }
}
function closeSheet() {
  const sh = $('#sheet'); sh.classList.remove('on'); sh.style.transform = ''; $('#sheet-scrim').classList.remove('on'); sheetKind = null;
}
$('#sheet-scrim').addEventListener('click', closeSheet);
$('#sheet').addEventListener('click', async e => {
  const cart = e.target.closest('[data-cart]');
  if (cart) {
    const on = cart.getAttribute('aria-pressed') !== 'true'; cart.setAttribute('aria-pressed', on);
    const k = 'cart:' + current.id, have = new Set(LS.get(k, []));
    on ? have.add(cart.dataset.cart) : have.delete(cart.dataset.cart); LS.set(k, [...have]);
    return;
  }
  if (e.target.closest('[data-a="copy-cart"]')) { copyCart(); return; }
  const type = e.target.closest('[data-type]');
  if (type) { $$('#sheet [data-type]').forEach(b => b.setAttribute('aria-pressed', b === type)); return; }
  if (e.target.closest('[data-a="save-comment"]')) {
    const text = $('#cmt').value.trim();
    if (!text) { $('#cmt').focus(); return; }
    const t = $('#sheet [data-type][aria-pressed="true"]').dataset.type;
    const ok = await api('/api/feedback', { recipeId: ck.r.id, recipeTitle: ck.r.title, type: t, text, cookStartedAt: ck.state?.started ? new Date(ck.state.started).toISOString() : null });
    if (!ok) { toast('Nie udało się zapisać. Sprawdź połączenie.'); return; }
    closeSheet(); toast('Uwaga zapisana'); renderFinComments();
  }
});
(() => {
  let d = null; const sh = $('#sheet');
  $('#sheet-handle').addEventListener('pointerdown', e => { d = { y0: e.clientY, t0: performance.now(), dy: 0 }; sh.classList.add('drag'); e.target.setPointerCapture(e.pointerId); });
  $('#sheet-handle').addEventListener('pointermove', e => { if (!d) return; d.dy = Math.max(0, e.clientY - d.y0); sh.style.transform = `translate(-50%, ${d.dy}px)`; });
  $('#sheet-handle').addEventListener('pointerup', () => {
    if (!d) return; sh.classList.remove('drag');
    const v = d.dy / Math.max(1, performance.now() - d.t0);
    if (d.dy > 110 || v > 0.6) closeSheet(); else sh.style.transform = '';
    d = null;
  });
})();

// ── Panel sondy ───────────────────────────────────────
function renderSonda() {
  const seg = (key, opts) => `<div class="seg-ctl">${opts.map(([v, l]) => `<button data-k="${key}" data-v="${v}" aria-pressed="${String(settings[key]) === String(v)}">${l}</button>`).join('')}</div>`;
  $('#sonda').innerHTML = `
    <h4>Font tytułów</h4>${seg('font', [['fraunces', 'Fraunces'], ['newsreader', 'Newsreader'], ['playfair', 'Playfair']])}
    <h4>Zmiana kroku</h4>${seg('variant', [['slide', 'Przesuw'], ['stack', 'Stos kart']])}
    <h4>Timery (test)</h4>${seg('fast', [['false', 'Normalnie'], ['true', '60× szybciej']])}
    <div class="row"><button class="linkish" data-x="clear">Wyczyść timery</button><button class="linkish" data-x="reset">Wyczyść stan gotowania</button></div>
    <p class="small">Ustawienia na czas wyboru wyglądu. Znikną, gdy zdecydujesz.</p>`;
}
$('#sonda-tab').addEventListener('click', () => $('#sonda').classList.toggle('on'));
$('#sonda').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.k) {
    const v = b.dataset.k === 'fast' ? b.dataset.v === 'true' : b.dataset.v;
    if (b.dataset.k === 'font') vt(() => { settings.font = v; applySettings(); });
    else { settings[b.dataset.k] = v; applySettings(); }
    renderSonda();
  } else if (b.dataset.x === 'clear') { timers = []; saveTimers(); setDock(false); toast('Timery wyczyszczone'); }
  else if (b.dataset.x === 'reset') { LS.set('sonda_cook', null); toast('Stan gotowania wyczyszczony'); if (current && !$('#v-przepis').hidden) renderPrzepis(current); }
});

// ── Logowanie (ten sam klucz co w starej wersji, więc zalogowane telefony zostają zalogowane) ──
const PW_KEY = 'jk_auth', PW = 'ir0nman', PW_LEN = 7;
function initLogin() {
  const L = $('#login');
  if (localStorage.getItem(PW_KEY) === '1') { L.remove(); return; }
  L.hidden = false; document.body.style.overflow = 'hidden';
  const dots = $('#pw-dots'), inp = $('#pw');
  dots.innerHTML = Array.from({ length: PW_LEN }, () => '<i></i>').join('');
  const upd = () => {
    const n = Math.min(inp.value.length, PW_LEN);
    [...dots.children].forEach((d, i) => { d.classList.toggle('on', i < n); d.classList.toggle('next', i === n && document.activeElement === inp); });
  };
  const go = () => {
    if (inp.value === PW) {
      localStorage.setItem(PW_KEY, '1'); inp.blur(); unlockAudio();
      L.classList.add('out'); document.body.style.overflow = '';
      setTimeout(() => L.remove(), 750);
    } else {
      inp.value = ''; upd();
      const f = $('.login-field'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
      inp.focus();
    }
  };
  inp.addEventListener('input', upd); inp.addEventListener('focus', upd); inp.addEventListener('blur', upd);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  $('#pw-go').addEventListener('click', go);
  upd();
}

// ── Start ─────────────────────────────────────────────
(async () => {
  initLogin();
  applySettings(); renderSonda(); syncToggles();
  await loadRecipes();
  renderSpis();
  await route();
  layoutDock();
})();
})();

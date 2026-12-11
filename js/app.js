import * as db from './db.js';
import { t, setLang, getLang, locale, weekdayShort } from './i18n.js';
import * as C from './calc.js';
import { SEED_FOODS, SEED_TEMPLATES, SEED_IMG, SEED_VERSION } from './seed.js';
import * as G from './charts.js';
import * as L from './lock.js';

const APP_VERSION = '1.10.1';
const DEFAULTS = {
  key: 'settings', lang: 'fr', name: '', intro: 'power', kcal: 1900, p: 170, c: 170, f: 60, water: 3000,
  targetWeight: null, lastBackup: null, seeded: false, firstUse: null,
};
const CATS = ['protein', 'carbs', 'dairy', 'fruitveg', 'snack', 'supplement', 'other'];
const CAT_ICON = { protein: '🍗', carbs: '🍚', dairy: '🥛', fruitveg: '🥗', snack: '🍫', supplement: '💊', other: '🍽️' };
const STATES = ['raw', 'cooked', 'canned_drained', 'canned_net', 'ready'];
const GRAD = { kcal: ['#f6e7c4', '#c9a465'], p: ['#c6cffb', '#8b9cec'], c: ['#ecd6ab', '#c9a16a'], f: ['#f1c0cb', '#cf8496'] };
const COL = { kcal: 'var(--kcal)', p: 'var(--p)', c: 'var(--c)', f: 'var(--f)', water: 'var(--water)' };

const S = {
  view: 'today', date: C.todayKey(), reportWeek: C.weekStart(C.todayKey()), wRange: 30,
  settings: null, foods: [], templates: [],
  foodFilter: 'all', foodQuery: '', q: null, ff: null, gridQ: '', gridF: 'all', use: {},
};

// ---------------- helpers ----------------
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 0) => (n == null || Number.isNaN(n) ? '–'
  : C.round(n, d).toLocaleString('fr-FR', { maximumFractionDigits: d }));
const sign = (n, d = 1) => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmt(Math.abs(n), d);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const unitOf = b => (b === 'unit' ? t('unitS') : b === 'ml' ? 'ml' : 'g');
const perLabel = b => (b === 'unit' ? t('perUnit') : b === 'ml' ? t('per100ml') : t('per100g'));
const foodById = id => S.foods.find(f => f.id === id);
const snapOf = f => ({ name: f.name, brand: f.brand || '', basis: f.basis, kcal: f.kcal, p: f.p, c: f.c, f: f.f, state: f.state, estimate: !!f.estimate, category: f.category });
const liveSnap = i => (foodById(i.foodId) ? snapOf(foodById(i.foodId)) : i.snap);
const missing = v => v === null || v === undefined;

function dateLabel(k, opts) {
  return C.parse(k).toLocaleDateString(locale(), opts);
}
function dayTitle(k) {
  const td = C.todayKey();
  if (k === td) return t('today');
  if (k === C.addDays(td, -1)) return t('yesterday');
  if (k === C.addDays(td, 1)) return t('tomorrow');
  return dateLabel(k, { weekday: 'long' });
}
function qtyLabel(q, basis) {
  return basis === 'unit' ? `${fmt(q, 2)} ${t('unitS')}` : `${fmt(q, 1)} ${basis === 'ml' ? 'ml' : 'g'}`;
}
function thumb(food, cls = '') {
  const f = food || {};
  const src = f.img || (f.id && SEED_IMG[f.id]);
  return src ? `<span class="thumb ${cls}"><img src="${src}" alt="" loading="lazy"></span>`
    : `<span class="thumb ${cls}">${CAT_ICON[f.category] || CAT_ICON.other}</span>`;
}

const I = {
  today: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5"/></svg>',
  foods: '<svg viewBox="0 0 24 24"><path d="M7 3v8a3 3 0 0 0 3 3v7M10 3v6M13 3v8a3 3 0 0 1-3 3M18 3c-2 2-2 6-2 9h2v9"/></svg>',
  weight: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M8.5 9.5a5 5 0 0 1 7 0M12 10l1.5-2"/></svg>',
  reports: '<svg viewBox="0 0 24 24"><path d="M5 20v-8M12 20V5M19 20v-5"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  chevL: '<svg class="flip" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  chevR: '<svg class="flip" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>',
  drop: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  faceid: '<svg viewBox="0 0 24 24"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.5v1M15 9.5v1M12 9.5v3.5h-1M9.5 16a3.5 3.5 0 0 0 5 0"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
};

// ------------- animations (from previous value to new) -------------
const prevAnim = {};
function anim(key, pct) {
  const from = prevAnim[key] ?? 0;
  prevAnim[key] = pct;
  return { from, to: pct };
}
function runAnims(root) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    root.querySelectorAll('[data-to-off]').forEach(c => { c.style.strokeDashoffset = c.dataset.toOff; });
    root.querySelectorAll('[data-to-w]').forEach(b => { b.style.width = b.dataset.toW; });
  }));
}

// ---------------- toast / sheet / confirm ----------------
let toastTimer;
function toast(msg, action) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button data-act="toastaction">${esc(action.label)}</button>` : ''}`;
  S.toastFn = action && action.fn;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), action ? 9000 : 2200);
}

let sheetOpen = false, sheetToken = 0;
function openSheet(html, { full = false } = {}) {
  const r = $('#sheet-root');
  sheetToken++;
  if (sheetOpen) { sheetSet(html); $('.sheet', r).classList.toggle('full', full); return; }
  r.classList.remove('closing');
  r.innerHTML = `<div class="backdrop" data-act="closesheet"></div>
    <div class="sheet ${full ? 'full' : ''}" role="dialog" aria-modal="true"><div class="grab"></div><div class="sheet-body">${html}</div></div>`;
  r.classList.add('open');
  document.body.classList.add('noscroll');
  sheetOpen = true;
  history.pushState({ sheet: true }, '');
}
function sheetSet(html) { const b = $('#sheet-root .sheet-body'); if (b) { b.innerHTML = html; b.scrollTop = 0; } }
let ignorePop = false;
function closeSheet(fromPop = false) {
  if (!sheetOpen) return;
  sheetOpen = false;
  const r = $('#sheet-root'), tok = ++sheetToken;
  r.classList.add('closing');
  setTimeout(() => { if (tok === sheetToken) { r.innerHTML = ''; r.classList.remove('open', 'closing'); } }, 230);
  document.body.classList.remove('noscroll');
  if (!fromPop && history.state && history.state.sheet) { ignorePop = true; history.back(); }
}
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop = false; return; }
  if ($('#dialog-root').innerHTML) { answerConfirm(false); history.pushState({ sheet: sheetOpen }, ''); return; }
  if (sheetOpen) closeSheet(true);
});

let confirmRes = null;
function confirmBox(msg, { danger = true, ok } = {}) {
  return new Promise(res => {
    confirmRes = res;
    $('#dialog-root').innerHTML = `<div class="dlg-back"></div><div class="dlg" role="alertdialog"><p>${esc(msg)}</p>
      <div class="row gap"><button class="btn ghost grow" data-act="cfno">${t('cancel')}</button>
      <button class="btn ${danger ? 'danger' : 'primary'} grow" data-act="cfyes">${esc(ok || t('confirm'))}</button></div></div>`;
  });
}
function answerConfirm(v) { $('#dialog-root').innerHTML = ''; const r = confirmRes; confirmRes = null; if (r) r(v); }

// ---------------- navigation ----------------
const TABS = ['today', 'foods', 'weight', 'reports', 'settings'];
function renderTabs() {
  $('#tabs').innerHTML = TABS.map(v =>
    `<button class="tab ${S.view === v ? 'on' : ''}" data-act="go" data-v="${v}" aria-label="${t('tab_' + v)}">${I[v]}<span>${t('tab_' + v)}</span></button>`).join('');
}
async function go(v) {
  S.view = v;
  renderTabs();
  await render(true);
  window.scrollTo(0, 0);
}
async function render(fade = false) {
  const fn = { today: vToday, foods: vFoods, weight: vWeight, reports: vReports, settings: vSettings }[S.view];
  const html = await fn();
  const el = $('#view');
  el.innerHTML = html;
  if (fade) { el.classList.remove('fade'); void el.offsetWidth; el.classList.add('fade'); }
  runAnims(el);
}

// =============================== TODAY ===============================
/** Meal is tagged automatically from the clock: no need to choose it. */
function autoMeal() {
  const h = new Date().getHours();
  return h < 11 ? 'breakfast' : h < 16 ? 'lunch' : h < 19 ? 'snack' : 'dinner';
}
async function usageAll() {
  const recent = await db.byRange('entries', C.addDays(C.todayKey(), -90), C.todayKey());
  const use = {};
  for (const e of recent) use[e.foodId] = (use[e.foodId] || 0) + 1;
  return use;
}

async function vToday() {
  const st = S.settings;
  const [entries, water, use] = await Promise.all([db.byDate('entries', S.date), db.byDate('water', S.date), usageAll()]);
  entries.sort((a, b) => a.created - b.created);
  water.sort((a, b) => a.ts - b.ts);
  S.dayEntries = entries; S.dayWater = water; S.use = use;
  const tot = C.sumEntries(entries);
  const wml = water.reduce((a, w) => a + w.ml, 0);
  const rem = st.kcal - tot.kcal, over = rem < 0;
  const ra = anim('ring', tot.kcal / st.kcal);
  const wa = anim('water', wml / st.water);

  const hr = new Date().getHours(), nm = st.name || '';
  let h = `<div class="greet"><span class="av">${esc((nm[0] || '🙂').toUpperCase())}</span>
    <div><small>${t(hr < 17 ? 'hiMorning' : 'hiEvening')}</small><b>${esc(nm)}</b></div>
    <button class="icon-btn" data-act="go" data-v="settings" aria-label="${t('tab_settings')}">${I.settings}</button></div>
  <header class="hdr">
    <button class="icon-btn" data-act="day" data-d="-1" aria-label="prev">${I.chevL}</button>
    <label class="hdr-date"><b>${esc(dayTitle(S.date))}</b><small>${esc(dateLabel(S.date, { day: 'numeric', month: 'long', year: 'numeric' }))}</small>
      <input type="date" value="${S.date}" data-change="pickday" aria-label="date"></label>
    <button class="icon-btn" data-act="day" data-d="1" aria-label="next">${I.chevR}</button></header>`;

  h += backupNag();

  h += `<section class="card hero">
    <div class="ring-wrap">${G.ring({ pct: ra.to, from: ra.from, size: 200, stroke: 8, color: 'var(--danger)', grad: over ? null : GRAD.kcal })}
      <div class="ring-center"><span class="big num">${fmt(Math.abs(rem))}</span><span class="lbl">kcal ${over ? t('over') : t('remaining')}</span>
      <span class="sub num">${fmt(tot.kcal)}${tot.incomplete ? '*' : ''} / ${fmt(st.kcal)}</span></div></div>
    <div class="mrings">${miniRing('p', tot.p, st.p)}${miniRing('c', tot.c, st.c)}${miniRing('f', tot.f, st.f)}</div>
    ${tot.incomplete ? `<p class="note">${I.info}<span>${t('incompleteDay')}</span></p>` : ''}
  </section>`;

  h += `<section class="card"><div class="row between"><h3 class="sec">${t('whatAte')}</h3>
      <span class="muted num">${entries.length ? `${fmt(tot.kcal)} kcal · ${t('pS')} ${fmt(tot.p)} g` : ''}</span></div>
    ${entries.length ? `<ul class="items">${entries.slice().reverse().map(itemRow).join('')}</ul>` : `<p class="empty">${t('emptyDay')}</p>`}</section>`;

  h += `<section class="card water-card">
    <div class="row between"><div class="row gap8">${I.drop.replace('<svg', '<svg class="drop"')}
      <div class="ltr"><b class="num">${fmt(wml)}</b> <span class="muted">/ ${fmt(st.water)} ml</span></div></div>
      <button class="link" data-act="waterlog">${t('history')}</button></div>
    <div class="track"><i class="w" style="width:${Math.min(1, wa.from) * 100}%" data-to-w="${Math.min(1, wa.to) * 100}%"></i></div>
    <div class="btns3"><button class="chip-btn" data-act="water" data-ml="250">+250 ml</button>
      <button class="chip-btn" data-act="water" data-ml="500">+500 ml</button>
      <button class="chip-btn" data-act="watercustom">${t('custom')}</button></div></section>`;

  h += `<section id="addsec"><h3 class="sec">${t('addFood')}</h3>
    <div class="search">${I.search}<input type="search" placeholder="${t('search')}" value="${esc(S.gridQ || '')}" data-input="gridq" autocomplete="off"></div>
    <div class="chips scroll">${filterChips(S.gridF || 'all', 'gridfilter')}</div>
    <div class="fgrid" id="fgrid">${gridHtml()}</div>
    <button class="btn ghost full" data-act="newfood" data-from="grid">${I.plus}<span>${t('newFood')}</span></button></section>
  <button class="fab" data-act="toadd" aria-label="${t('addFood')}">${I.plus}</button>`;
  return h;
}

function miniRing(k, v, goal) {
  const a = anim('mr-' + k, goal ? v / goal : 0), left = goal - v;
  return `<div class="mring"><div class="mring-in">${G.ring({ pct: a.to, from: a.from, size: 78, stroke: 5, color: COL[k], grad: GRAD[k] })}
      <div class="mr-c"><b class="num">${fmt(v)}</b><small class="num">/ ${fmt(goal)} g</small></div></div>
    <span class="mr-l">${t(k)}</span><em class="num ${left <= 0 ? 'ok' : ''}">${left > 0 ? t('leftG', { n: fmt(left) }) : '✓'}</em></div>`;
}

function itemRow(e) {
  const n = C.entryNut(e), s = e.snap;
  const time = e.created > 1e12 ? new Date(e.created).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) : '';
  return `<li data-act="editentry" data-id="${e.id}">${thumb(foodById(e.foodId) || s, 'sm')}
    <div class="it-main"><span class="it-name">${esc(s.name)}${s.brand ? ` <small>${esc(s.brand)}</small>` : ''}</span>
      <span class="it-sub num"><span class="ltr">${qtyLabel(e.qty, s.basis)}</span> · ${t('st_' + s.state)}${time ? ` · ${time}` : ''}${s.estimate ? ` · <i class="est">${t('estShort')}</i>` : ''}</span></div>
    <div class="it-val"><b class="num">${fmt(n.kcal)}</b><span class="num">${t('pS')} ${fmt(n.p, 1)}${n.incomplete ? '*' : ''}</span></div></li>`;
}

function backupNag() {
  const st = S.settings;
  if (!st.firstUse || Date.now() - st.firstUse < 3 * 864e5) return '';
  if (st.lastBackup && Date.now() - st.lastBackup < 7 * 864e5) return '';
  const d = st.lastBackup ? new Date(st.lastBackup).toLocaleDateString(locale()) : t('never');
  return `<div class="nag">${I.info}<span>${t('backupNag', { d })}</span><button class="link" data-act="export">${t('backupNow')}</button></div>`;
}

// ---------- product grid ----------
function filterFoods(q, f, use = {}, all = false) {
  const nq = norm(q);
  const list = S.foods.filter(x => (nq || all || !x.hide) && (nq
    ? norm(`${x.name} ${x.brand || ''} ${t('st_' + x.state)} ${t('cat_' + x.category)}`).includes(nq)
    : (f === 'all' || (f === 'fav' ? x.fav : x.category === f))));
  // most eaten first, then favourites, then recently used, then A-Z
  return list.sort((a, b) => (use[b.id] || 0) - (use[a.id] || 0) || (b.fav - a.fav)
    || (b.lastUsed || 0) - (a.lastUsed || 0) || a.name.localeCompare(b.name));
}
function filterChips(cur, act) {
  return ['all', 'fav', ...CATS].map(c => `<button class="chip ${cur === c ? 'on' : ''}" data-act="${act}" data-f="${c}">${
    c === 'fav' ? '★ ' + t('favorites') : c === 'all' ? t('all') : t('cat_' + c)}</button>`).join('');
}
function foodRow(f, act) {
  return `<li data-act="${act}" data-id="${f.id}">${thumb(f)}
    <div class="it-main"><span class="it-name">${esc(f.name)}${f.brand ? ` <small>${esc(f.brand)}</small>` : ''}</span>
      <span class="it-sub"><span class="badge st-${f.state}">${t('st_' + f.state)}</span> <span class="num">${fmt(f.kcal)} kcal · ${t('pS')} ${fmt(f.p, 1)} / <span class="ltr">${perLabel(f.basis)}</span></span>${f.estimate ? ` <i class="est">${t('estShort')}</i>` : ''}</span></div>
    <button class="star-btn ${f.fav ? 'on' : ''}" data-act="fav" data-id="${f.id}" aria-label="${t('fav')}">${I.star}</button></li>`;
}
function tileHtml(f) {
  return `<button class="tile" data-act="pickfood" data-id="${f.id}">${thumb(f, 'tile-img')}
    <span class="tile-n">${esc(f.name)}</span>
    <span class="tile-s num"><b>${fmt(f.kcal)}</b> kcal · <b class="tp">${fmt(f.p, 1)}</b> g P</span>
    <span class="tile-st st-${f.state}">${t('st_' + f.state)} · <span class="ltr">${perLabel(f.basis)}</span></span>
    ${f.fav ? '<i class="tile-star">★</i>' : ''}</button>`;
}
function tplTile(tp) {
  const n = C.sum(tp.items.map(i => C.nutrients(liveSnap(i), i.qty)));
  return `<button class="tile tpl" data-act="applytpl" data-id="${tp.id}"><span class="thumb tile-img">${I.heart}</span>
    <span class="tile-n">${esc(tp.name)}</span><span class="tile-s num">${fmt(n.kcal)} kcal · ${t('pS')} ${fmt(n.p)}</span></button>`;
}
function gridHtml() {
  const q = S.gridQ || '', f = S.gridF || 'all';
  const tpls = !q && (f === 'all' || f === 'fav') ? S.templates.map(tplTile).join('') : '';
  const l = filterFoods(q, f, S.use || {});
  return (tpls + l.map(tileHtml).join('')) || `<p class="empty">${t('noFoods')}</p>`;
}

// ---------- quantity ----------
function quick(f) {
  if (f.basis === 'unit') return [0.5, 1, 2, 3];
  const base = [50, 100, 150, 200, 250];
  return f.serving && !base.includes(f.serving) ? [f.serving, ...base] : base;
}
function openQty({ food, foodId, qty, entry }) {
  S.q = { food, foodId, qty: qty ?? (food.serving || (food.basis === 'unit' ? 1 : 100)), entry };
  openSheet(qtyHtml(), { full: false });
  setTimeout(() => { const i = $('#qty'); if (i) { i.focus(); i.select(); } }, 260);
}
function qtyHtml() {
  const { food, qty, entry, foodId } = S.q, u = unitOf(food.basis);
  const live = foodById(foodId);
  return `<div class="sheet-hd"><span></span><h3>${esc(food.name)}</h3><button class="icon-btn" data-act="closesheet">${I.x}</button></div>
    <div class="q-food">${thumb(live || food, 'lg')}<p class="muted">${food.brand ? esc(food.brand) + ' · ' : ''}${t('st_' + food.state)}<br>
      <span class="num">${fmt(food.kcal, 1)} kcal · ${t('pS')} ${fmt(food.p, 1)} · ${t('cS')} ${missing(food.c) ? '?' : fmt(food.c, 1)} · ${t('fS')} ${missing(food.f) ? '?' : fmt(food.f, 1)} / ${perLabel(food.basis)}</span></p></div>
    ${food.estimate ? `<p class="note warn">${I.info}<span>${t('estimateHint')}</span></p>` : ''}
    <div class="qty-input"><input id="qty" inputmode="decimal" enterkeyhint="done" value="${esc(qty)}" data-input="qty" aria-label="qty"><span>${u}</span></div>
    <div class="chips center wrap">${quick(food).map(v => `<button class="chip" data-act="qset" data-v="${v}">${fmt(v, 2)} ${u}</button>`).join('')}</div>
    <div id="qprev">${qPrev()}</div>
    <div class="row gap">${entry ? `<button class="btn danger" data-act="qdel" aria-label="${t('delete')}">${I.trash}</button>` : ''}
      <button class="btn primary grow" data-act="qsave">${entry ? t('save') : t('validate')}</button></div>`;
}
function qPrev() {
  const { food } = S.q, q = C.num(S.q.qty);
  if (!(q > 0)) return `<p class="muted center qhint">${t('enterQty')}</p>`;
  const n = C.nutrients(food, q);
  const cell = (k, v, miss) => `<div><b class="num" style="color:${COL[k]}">${miss ? '?' : fmt(v, k === 'kcal' ? 0 : 1)}</b><span>${k === 'kcal' ? 'kcal' : t(k)}</span></div>`;
  return `<div class="qprev">${cell('kcal', n.kcal, missing(food.kcal))}${cell('p', n.p, missing(food.p))}${cell('c', n.c, missing(food.c))}${cell('f', n.f, missing(food.f))}</div>
    <p class="formula num">${food.basis === 'unit' ? t('formulaUnit', { q: fmt(q, 2) }) : t('formula', { q: fmt(q, 1) + ' ' + unitOf(food.basis) })}</p>`;
}

async function addEntries(items, meal) {
  const now = Date.now();
  const list = items.map((it, i) => ({ id: uid(), date: S.date, meal, foodId: it.foodId, qty: it.qty, snap: it.snap, created: now + i }));
  await db.putMany('entries', list);
  return list.length;
}

// =============================== FOODS ===============================
async function vFoods() {
  return `<header class="hdr"><h2>${t('tab_foods')} <small class="muted num">${S.foods.length}</small></h2>
      <button class="icon-btn accent" data-act="newfood" aria-label="${t('newFood')}">${I.plus}</button></header>
    <div class="search">${I.search}<input type="search" placeholder="${t('search')}" value="${esc(S.foodQuery)}" data-input="foodq" autocomplete="off"></div>
    <div class="chips scroll">${filterChips(S.foodFilter, 'foodfilter')}</div>
    <ul class="flist card" id="foodlist">${foodsList()}</ul>`;
}
function foodsList() {
  const l = filterFoods(S.foodQuery, S.foodFilter, {}, true).sort((a, b) => a.name.localeCompare(b.name) || a.state.localeCompare(b.state));
  return l.length ? l.map(f => foodRow(f, 'editfood')).join('') : `<p class="empty">${t('noFoods')}</p>`;
}

function openFoodForm(food, from) {
  S.ff = {
    from, perServing: false,
    food: food ? { ...food } : { name: '', brand: '', basis: 'g', kcal: null, p: null, c: null, f: null, serving: null, category: 'other', state: 'raw', fav: false, estimate: false, img: null, note: '' },
  };
  const html = foodFormHtml();
  openSheet(html, { full: true });
}
function foodFormHtml() {
  const { food: f, perServing } = S.ff, u = f.basis === 'ml' ? 'ml' : 'g';
  const per = perServing && f.basis !== 'unit' ? `/ ${fmt(f.serving || 0)} ${u}` : `/ ${perLabel(f.basis)}`;
  const v = x => (missing(x) || Number.isNaN(x) ? '' : C.round(x, 3));
  return `<div class="sheet-hd"><span></span>
      <h3>${f.id ? t('editFood') : t('newFood')}</h3><button class="icon-btn" data-act="closesheet">${I.x}</button></div>
    <form id="ff" class="form" onsubmit="return false">
      <div class="photo-row">
        <label class="photo">${f.img ? `<img src="${f.img}" alt="">` : `<span>${I.camera}</span>`}
          <input type="file" accept="image/*" data-change="ffphoto" hidden></label>
        <div class="grow"><span class="lbl">${t('photo')}</span>
          <label class="btn ghost sm">${I.camera}<span>${t('takePhoto')}</span><input type="file" accept="image/*" data-change="ffphoto" hidden></label>
          ${f.img ? `<button type="button" class="link danger-t" data-act="ffnophoto">${t('removePhoto')}</button>` : ''}</div></div>
      <label class="field"><span>${t('name')}</span><input name="name" value="${esc(f.name)}" required autocomplete="off"></label>
      <label class="field"><span>${t('brand')}</span><input name="brand" value="${esc(f.brand)}" autocomplete="off"></label>
      <div class="field"><span>${t('state')}</span><div class="chips wrap">${STATES.map(s => `<button type="button" class="chip ${f.state === s ? 'on' : ''}" data-act="ffstate" data-s="${s}">${t('st_' + s)}</button>`).join('')}</div></div>
      <div class="field"><span>${t('category')}</span><div class="chips wrap">${CATS.map(c => `<button type="button" class="chip ${f.category === c ? 'on' : ''}" data-act="ffcat" data-c="${c}">${CAT_ICON[c]} ${t('cat_' + c)}</button>`).join('')}</div></div>
      <div class="field"><span>${t('basis')}</span><div class="seg">${['g', 'ml', 'unit'].map(b => `<button type="button" class="${f.basis === b ? 'on' : ''}" data-act="ffbasis" data-b="${b}">${perLabel(b)}</button>`).join('')}</div></div>
      <label class="field"><span>${t('serving')} (${f.basis === 'unit' ? t('unitS') : u})</span><input name="serving" inputmode="decimal" value="${v(f.serving)}" data-input="ff"></label>
      ${f.basis !== 'unit' ? `<label class="check"><input type="checkbox" name="perServing" ${perServing ? 'checked' : ''} data-change="ffper"><span>${t('labelPerServing')}</span></label>` : ''}
      <div class="grid4">
        <label class="field"><span style="color:var(--kcal)">kcal <small>${per}</small></span><input name="kcal" inputmode="decimal" value="${v(f.kcal)}" data-input="ff"></label>
        <label class="field"><span style="color:var(--p)">${t('p')} <small>g</small></span><input name="p" inputmode="decimal" value="${v(f.p)}" data-input="ff"></label>
        <label class="field"><span style="color:var(--c)">${t('c')} <small>g</small></span><input name="c" inputmode="decimal" value="${v(f.c)}" data-input="ff" placeholder="?"></label>
        <label class="field"><span style="color:var(--f)">${t('f')} <small>g</small></span><input name="f" inputmode="decimal" value="${v(f.f)}" data-input="ff" placeholder="?"></label>
      </div>
      <p class="hint">${t('unknownHint')}</p>
      <div id="ffwarn">${ffWarn(f)}</div>
      <label class="field"><span>${t('note')}</span><input name="note" value="${esc(f.note || '')}" autocomplete="off"></label>
      <label class="check"><input type="checkbox" name="fav" ${f.fav ? 'checked' : ''}><span>★ ${t('fav')}</span></label>
      <label class="check"><input type="checkbox" name="estimate" ${f.estimate ? 'checked' : ''}><span>${t('estimate')}</span></label>
      <div class="row gap">${f.id ? `<button type="button" class="btn danger" data-act="ffdel" aria-label="${t('delete')}">${I.trash}</button>` : ''}
        <button type="button" class="btn primary grow" data-act="ffsave">${t('save')}</button></div>
    </form>`;
}
function ffWarn(f) {
  const m = C.labelMismatch(f);
  return m ? `<p class="note warn">${I.info}<span>${t('kcalCheck', { m: fmt(m) })}</span></p>` : '';
}
function readForm() {
  const fm = $('#ff'); if (!fm) return S.ff.food;
  const f = S.ff.food, val = n => fm.elements[n];
  f.name = val('name').value; f.brand = val('brand').value; f.note = val('note').value;
  for (const k of ['kcal', 'p', 'c', 'f', 'serving']) f[k] = C.num(val(k).value);
  f.fav = val('fav').checked; f.estimate = val('estimate').checked;
  if (val('perServing')) S.ff.perServing = val('perServing').checked;
  return f;
}
async function saveFood() {
  const f = readForm();
  f.name = f.name.trim(); f.brand = (f.brand || '').trim();
  if (!f.name) return toast(t('needName'));
  if (missing(f.kcal) || missing(f.p)) return toast(t('needKcalP'));
  if (['kcal', 'p', 'c', 'f', 'serving'].some(k => Number.isNaN(f[k]) || f[k] < 0)) return toast(t('invalidNum'));
  if (S.ff.perServing && f.basis !== 'unit') {
    if (!(f.serving > 0)) return toast(t('needServing'));
    for (const k of ['kcal', 'p', 'c', 'f']) f[k] = C.per100FromServing(f[k], f.serving);
    S.ff.perServing = false;
  }
  const isNew = !f.id;
  f.id = f.id || uid(); f.created = f.created || Date.now(); f.updated = Date.now();
  await db.put('foods', f);
  const i = S.foods.findIndex(x => x.id === f.id);
  if (i >= 0) S.foods[i] = f; else S.foods.push(f);
  toast(t('saved'));
  if (S.ff.from === 'grid' && isNew) { openQty({ food: f, foodId: f.id }); return; }
  closeSheet();
  render();
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const max = 360, s = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}

// =============================== WEIGHT ===============================
async function vWeight() {
  const st = S.settings, td = C.todayKey();
  const ws = (await db.all('weights')).sort((a, b) => a.date.localeCompare(b.date) || a.ts - b.ts);
  S.weights = ws;
  const daily = C.dailyWeights(ws);
  const cur = daily.length ? daily[daily.length - 1].kg : null;
  const wk = C.weekStart(td);
  const thisAvg = C.weekAvgWeight(daily, wk), prevAvg = C.weekAvgWeight(daily, C.addDays(wk, -7));
  const start = daily.length ? daily[0].kg : null, target = st.targetWeight;

  let h = `<header class="hdr"><h2>${t('tab_weight')}</h2></header>
    <section class="card">
      <div class="row gap"><div class="qty-input sm grow"><input id="wkg" inputmode="decimal" placeholder="${cur != null ? fmt(cur, 1) : '00.0'}" aria-label="kg"><span>kg</span></div>
        <input id="wdate" type="date" value="${td}" max="${td}" class="date-in" aria-label="${t('date')}"></div>
      <button class="btn primary full" data-act="addweight">${t('addWeight')}</button></section>`;

  if (!daily.length) return h + `<p class="empty">${t('noWeights')}</p>`;

  const chg = thisAvg != null && prevAvg != null ? thisAvg - prevAvg : null;
  h += `<div class="stats">
    ${stat(t('current'), fmt(cur, 1), 'kg')}
    ${stat(t('weekAvg'), fmt(thisAvg, 1), 'kg')}
    ${stat(t('lastWeekAvg'), fmt(prevAvg, 1), 'kg')}
    ${stat(t('change'), chg == null ? '–' : sign(chg), 'kg', chg == null ? '' : chg <= 0 ? 'good' : 'bad')}</div>`;

  if (target) {
    const total = start - target, done = start - cur;
    const pct = total !== 0 ? Math.max(0, Math.min(1, done / total)) : 1;
    const a = anim('wprog', pct), left = cur - target;
    h += `<section class="card"><div class="row between"><b>${t('progress')}</b><span class="muted num">${fmt(start, 1)} → ${fmt(target, 1)} kg</span></div>
      <div class="track big"><i style="background:var(--accent);width:${a.from * 100}%" data-to-w="${pct * 100}%"></i></div>
      <div class="row between muted num"><span>${fmt(pct * 100)} %</span><span>${(total > 0 ? left <= 0 : left >= 0) ? t('reached') : t('toGo', { n: fmt(Math.abs(left), 1) })}</span></div></section>`;
  } else h += `<p class="note">${I.info}<span>${t('setTarget')}</span></p>`;

  const from = S.wRange ? C.addDays(td, -(S.wRange - 1)) : daily[0].date;
  const pts = daily.filter(p => p.date >= from);
  const avg = C.rollingAvg(daily, 7).filter(p => p.date >= from);
  const d0 = C.parse(daily[0].date);
  h += `<section class="card"><div class="row between"><b>${t('history')}</b>
      <div class="seg mini">${[[30, '30j'], [90, '90j'], [0, '∞']].map(([r, l]) => `<button class="${S.wRange === r ? 'on' : ''}" data-act="wrange" data-r="${r}">${l}</button>`).join('')}</div></div>
    ${pts.length ? G.line({ points: pts, avg, target, dayIndex: d => Math.round((C.parse(d) - d0) / 864e5),
      labels: [dateLabel(pts[0].date, { day: 'numeric', month: 'short' }), dateLabel(pts[pts.length - 1].date, { day: 'numeric', month: 'short' })] }) : `<p class="empty">${t('noWeights')}</p>`}
    <div class="legend"><span><i class="lg-w"></i>kg</span><span><i class="lg-a"></i>${t('avg7')}</span>${target ? `<span><i class="lg-g"></i>${t('target')}</span>` : ''}</div></section>`;

  // history grouped by week, newest first
  const byWeek = {};
  for (const w of ws) (byWeek[C.weekStart(w.date)] = byWeek[C.weekStart(w.date)] || []).push(w);
  h += '<section class="card"><ul class="wlist">';
  for (const wkKey of Object.keys(byWeek).sort().reverse()) {
    const avgW = C.weekAvgWeight(daily, wkKey);
    h += `<li class="wk-hd"><span>${dateLabel(wkKey, { day: 'numeric', month: 'short' })} – ${dateLabel(C.addDays(wkKey, 6), { day: 'numeric', month: 'short' })}</span><span class="num">Ø ${fmt(avgW, 1)} kg</span></li>`;
    const list = byWeek[wkKey].slice().reverse();
    for (const w of list) {
      const idx = ws.indexOf(w), prev = idx > 0 ? ws[idx - 1] : null;
      const d = prev ? w.kg - prev.kg : null;
      h += `<li data-act="editweight" data-id="${w.id}"><span>${dateLabel(w.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        <span class="num"><b>${fmt(w.kg, 1)}</b> kg ${d == null ? '' : `<em class="${d <= 0 ? 'good' : 'bad'}">${sign(d)}</em>`}</span></li>`;
    }
  }
  return h + '</ul></section>';
}
function stat(label, value, unit, cls = '') {
  return `<div class="stat ${cls}"><span>${label}</span><b class="num">${value}<small> ${unit}</small></b></div>`;
}

// =============================== REPORTS ===============================
async function vReports() {
  const st = S.settings, wk = S.reportWeek, days = C.weekDays(wk);
  const [entries, water, weights] = await Promise.all([
    db.byRange('entries', days[0], days[6]), db.byRange('water', days[0], days[6]), db.all('weights')]);
  const R = C.weeklyReport({ startKey: wk, entries, water, weights, targets: st });
  const isCurrent = wk === C.weekStart(C.todayKey());

  let h = `<header class="hdr"><button class="icon-btn" data-act="rweek" data-d="-7">${I.chevL}</button>
    <div class="hdr-date"><b>${t('week')}</b><small>${dateLabel(days[0], { day: 'numeric', month: 'short' })} – ${dateLabel(days[6], { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>
    <button class="icon-btn" data-act="rweek" data-d="7" ${isCurrent ? 'disabled' : ''}>${I.chevR}</button></header>`;

  // summary
  const lines = [];
  if (!R.logged) lines.push(t('sumNoData'));
  else {
    lines.push(t('daysLogged', { n: R.logged }));
    lines.push(t('sumKcal', { k: fmt(R.avg.kcal), d: sign(R.avg.kcal - st.kcal, 0) }));
    lines.push(t('sumP', { p: fmt(R.avg.p), n: R.proteinDays }));
  }
  lines.push(R.weight.change != null ? t('sumW', { w: sign(R.weight.change) }) : t('sumWNone'));
  h += `<section class="card summary"><b>${t('summary')}</b><ul>${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
    ${R.incomplete ? `<p class="hint">* ${t('incompleteDay')}</p>` : ''}</section>`;

  h += `<div class="stats">
    ${stat(t('avgKcal'), fmt(R.avg.kcal), 'kcal')}
    ${stat(t('avgP'), fmt(R.avg.p), 'g', R.avg.p != null ? (R.avg.p >= st.p ? 'good' : 'bad') : '')}
    ${stat(t('avgC'), fmt(R.avg.c), 'g')}
    ${stat(t('avgF'), fmt(R.avg.f), 'g')}
    ${stat(t('kcalDays'), `${R.kcalDays}/${R.logged || 0}`, '')}
    ${stat(t('pDays'), `${R.proteinDays}/${R.logged || 0}`, '')}
    ${stat(t('weightChange'), R.weight.change == null ? '–' : sign(R.weight.change), 'kg', R.weight.change == null ? '' : R.weight.change <= 0 ? 'good' : 'bad')}
    ${stat(t('avgWater'), fmt(R.avg.water), 'ml')}</div>`;

  const items = k => R.days.map((r, i) => ({ label: weekdayShort(i), v: r[k], r }));
  h += `<section class="card"><div class="row between"><b>${t('kcal')}</b><span class="muted num">${t('goal')} ${fmt(st.kcal)}</span></div>
      ${G.bars({ items: items('kcal'), target: st.kcal, color: COL.kcal, hit: it => it.r.kcalHit })}
      <p class="hint">${t('kcalRule', { lo: fmt(st.kcal * C.KCAL_LOW), hi: fmt(st.kcal * C.KCAL_HIGH) })}</p></section>
    <section class="card"><div class="row between"><b>${t('p')}</b><span class="muted num">${t('goal')} ${fmt(st.p)} g</span></div>
      ${G.bars({ items: items('p'), target: st.p, color: COL.p, hit: it => it.r.proteinHit })}</section>
    <section class="card"><div class="row between"><b>${t('water')}</b><span class="muted num">${t('goal')} ${fmt(st.water)} ml</span></div>
      ${G.bars({ items: items('water'), target: st.water, color: COL.water, hit: it => it.r.waterHit, fmt: v => fmt(v / 1000, 1) })}</section>`;

  h += `<section class="card"><table class="dtable num"><thead><tr><th></th><th>kcal</th><th>${t('pS')}</th><th>${t('cS')}</th><th>${t('fS')}</th><th>💧</th></tr></thead><tbody>
    ${R.days.map((r, i) => `<tr class="${r.logged ? '' : 'off'}" data-act="openday" data-d="${r.date}"><td>${weekdayShort(i)} <small>${C.parse(r.date).getDate()}</small></td>
      <td class="${r.kcalHit ? 'ok' : ''}">${r.logged ? fmt(r.kcal) : '–'}</td><td class="${r.proteinHit ? 'ok' : ''}">${r.logged ? fmt(r.p) : '–'}</td>
      <td>${r.logged ? fmt(r.c) : '–'}</td><td>${r.logged ? fmt(r.f) : '–'}</td><td>${r.water ? fmt(r.water / 1000, 1) + ' L' : '–'}</td></tr>`).join('')}
    </tbody></table></section>`;
  return h;
}

// =============================== SETTINGS ===============================
async function vSettings() {
  const st = S.settings;
  if (st.intro === 'media' && S.introName === undefined) { const r = await db.get('kv', 'intro').catch(() => null); S.introName = r ? r.name : ''; }
  let persisted = null, usage = null;
  try { persisted = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : null; } catch (e) { /* ignore */ }
  try { const e = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; usage = e && e.usage; } catch (e) { /* ignore */ }
  const inp = (id, label, v, extra = '') => `<label class="field"><span>${label}</span><input id="${id}" inputmode="decimal" value="${v ?? ''}" data-input="settarget" ${extra}></label>`;
  return `<header class="hdr"><h2>${t('tab_settings')}</h2></header>
    <section class="card"><b>${t('language')}</b>
      <div class="seg"><button class="${getLang() === 'fr' ? 'on' : ''}" data-act="lang" data-l="fr">Français</button>
        <button class="${getLang() === 'en' ? 'on' : ''}" data-act="lang" data-l="en">English</button></div></section>
    <section class="card"><b>${t('profile')}</b>
      <label class="field"><span>${t('yourName')}</span><input id="s-name" maxlength="24" value="${esc(st.name || '')}" autocomplete="given-name"></label>
      <button class="btn ghost full" data-act="savename">${t('save')}</button></section>
    <section class="card"><b>${t('lock')}</b>
      <label class="check"><input type="checkbox" ${st.lock ? 'checked' : ''} data-change="locktoggle"><span>${t('lockOn')}</span></label>
      <p class="hint">${st.lock ? (st.lockCred ? '🔒 ' + t('lockBioOk') : '🔒 ' + t('lockPinOnly')) : t('lockHint')}</p></section>
    <section class="card"><b>${t('intro')}</b>
      <div class="seg">${['classic', 'power', 'media'].map(m => `<button class="${(st.intro || 'power') === m ? 'on' : ''}" data-act="intromode" data-m="${m}">${t('intro' + m[0].toUpperCase() + m.slice(1))}</button>`).join('')}</div>
      ${st.intro === 'media' ? `<p class="muted" id="introfile">${S.introName ? esc(S.introName) : t('introNone')}</p>
        <label class="btn ghost full">${I.camera}<span>${t('introPick')}</span><input type="file" accept="video/*,image/gif,image/webp,image/*" data-change="introfile" hidden></label>` : ''}
      <button class="btn ghost full" data-act="introprev">${t('introPreview')}</button>
      <p class="hint">${t('introHint')}</p></section>
    <section class="card"><b>${t('targets')}</b>
      <div class="grid2">${inp('s-kcal', t('dailyKcal'), st.kcal)}${inp('s-p', t('dailyP'), st.p)}${inp('s-c', t('dailyC'), st.c)}${inp('s-f', t('dailyF'), st.f)}
      ${inp('s-water', t('dailyWater'), st.water)}${inp('s-tw', t('targetWeight'), st.targetWeight, 'placeholder="—"')}</div>
      <p class="hint num" id="macrosum">${t('macroSum', { k: fmt(C.macroKcal(st.p, st.c, st.f)) })}</p>
      <button class="btn primary full" data-act="savetargets">${t('save')}</button></section>
    <section class="card"><b>${t('backup')}</b>
      <p class="muted">${t('lastBackup', { d: st.lastBackup ? new Date(st.lastBackup).toLocaleString(locale()) : t('never') })}</p>
      <div class="row gap"><button class="btn primary grow" data-act="export">${I.down}<span>${t('exportBtn')}</span></button>
      <label class="btn ghost grow">${I.up}<span>${t('importBtn')}</span><input type="file" accept=".json,application/json" data-change="import" hidden></label></div></section>
    <section class="card"><b>${t('photosPack')}</b><p class="muted">${t('photosPackText')}</p>
      <label class="btn ghost full">${I.camera}<span>${t('photosPackBtn')}</span><input type="file" accept=".json,application/json" data-change="photopack" hidden></label></section>
    <section class="card"><b>${t('install')}</b><p class="muted">${t('installText')}</p></section>
    <section class="card"><b>${t('storage')}</b>
      <p class="muted">${persisted === true ? '🔒 ' + t('persisted') : '⚠️ ' + t('notPersisted')}${usage != null ? '<br>' + t('used', { n: (usage / 1048576).toFixed(1) + ' MB' }) : ''}</p>
      <button class="btn danger-o full" data-act="reset">${t('reset')}</button></section>
    <section class="card"><b>${t('about')}</b><p class="muted">NutriTrack ${APP_VERSION}<br>${t('aboutText')}</p></section>`;
}

async function doExport() {
  const data = await db.exportAll();
  const name = `nutritrack-backup-${C.todayKey()}.json`;
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  let done = false;
  const mobile = matchMedia('(pointer:coarse)').matches;
  if (mobile && navigator.canShare) {
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); done = true; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  if (!done) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  S.settings.lastBackup = Date.now();
  await db.put('kv', S.settings);
  toast(t('exported'));
  render();
}

async function doImport(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { return toast(t('invalidFile')); }
  if (!db.validBackup(data)) return toast(t('invalidFile'));
  if (!(await confirmBox(t('importQ')))) return;
  await db.importAll(data);
  await loadState();
  toast(t('imported'));
  renderTabs();
  render(true);
}

// =============================== ACTIONS ===============================
const ACT = {
  go: el => go(el.dataset.v),
  day: el => { S.date = C.addDays(S.date, +el.dataset.d); render(); },
  closesheet: () => closeSheet(),
  cfyes: () => answerConfirm(true),
  cfno: () => answerConfirm(false),
  toastaction: () => { $('#toast').classList.remove('show'); S.toastFn && S.toastFn(); },

  async water(el) {
    await db.put('water', { id: uid(), date: S.date, ml: +el.dataset.ml, ts: Date.now() });
    render();
    toast(`+${el.dataset.ml} ml 💧`);
  },
  watercustom() {
    openSheet(`<div class="sheet-hd"><h3>${t('addWater')}</h3><button class="icon-btn" data-act="closesheet">${I.x}</button></div>
      <div class="qty-input"><input id="wml" inputmode="numeric" value="330"><span>ml</span></div>
      <div class="chips center">${[150, 330, 750, 1000, 1500].map(v => `<button class="chip" data-act="wmlset" data-v="${v}">${v} ml</button>`).join('')}</div>
      <button class="btn primary full" data-act="wmladd">${t('add')}</button>`);
    setTimeout(() => { const i = $('#wml'); i && (i.focus(), i.select()); }, 260);
  },
  wmlset: el => { $('#wml').value = el.dataset.v; },
  async wmladd() {
    const ml = C.num($('#wml').value);
    if (!(ml > 0) || ml > 10000) return toast(t('invalidNum'));
    await db.put('water', { id: uid(), date: S.date, ml: Math.round(ml), ts: Date.now() });
    closeSheet(); render(); toast(`+${Math.round(ml)} ml 💧`);
  },
  waterlog() {
    const w = S.dayWater;
    openSheet(`<div class="sheet-hd"><h3>${t('waterLog')}</h3><button class="icon-btn" data-act="closesheet">${I.x}</button></div>
      ${w.length ? `<ul class="flist">${w.map(x => `<li><span class="thumb">💧</span><div class="it-main"><span class="it-name num">${fmt(x.ml)} ml</span>
        <span class="it-sub num">${new Date(x.ts).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}</span></div>
        <button class="icon-btn sm" data-act="delwater" data-id="${x.id}">${I.trash}</button></li>`).join('')}</ul>` : `<p class="empty">—</p>`}`);
  },
  async delwater(el) {
    await db.del('water', el.dataset.id);
    S.dayWater = S.dayWater.filter(x => x.id !== el.dataset.id);
    ACT.waterlog(); render();
  },

  toadd: () => { const s = $('#addsec'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  gridfilter: el => { S.gridF = el.dataset.f; S.gridQ = ''; $('#fgrid').innerHTML = gridHtml();
    el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el));
    const q = $('[data-input=gridq]'); if (q) q.value = ''; },
  pickfood: el => { const f = foodById(el.dataset.id); openQty({ food: f, foodId: f.id }); },
  qset: el => { S.q.qty = el.dataset.v; $('#qty').value = el.dataset.v; $('#qprev').innerHTML = qPrev(); },
  async qsave() {
    const q = C.num($('#qty').value);
    if (!(q > 0)) return toast(t('enterQty'));
    if (S.q.entry) {
      await db.put('entries', { ...S.q.entry, qty: q });
      toast(t('saved'));
    } else {
      const f = foodById(S.q.foodId);
      await db.put('entries', { id: uid(), date: S.date, meal: autoMeal(), foodId: f.id, qty: q, snap: snapOf(f), created: Date.now() });
      f.lastUsed = Date.now();
      await db.put('foods', f);
      toast(t('added'));
    }
    closeSheet(); await render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  async qdel() {
    if (!(await confirmBox(t('delete') + ' ?'))) return;
    const e = S.q.entry;
    await db.del('entries', e.id);
    closeSheet(); render();
    toast(t('deleted'), { label: '↶', fn: async () => { await db.put('entries', e); render(); } });
  },
  editentry(el) {
    const e = S.dayEntries.find(x => x.id === el.dataset.id);
    openQty({ food: e.snap, foodId: e.foodId, qty: e.qty, entry: e });
  },
  async applytpl(el) {
    const tp = S.templates.find(x => x.id === el.dataset.id);
    const n = await addEntries(tp.items.map(i => ({ foodId: i.foodId, qty: i.qty, snap: liveSnap(i) })), autoMeal());
    await render(); window.scrollTo({ top: 0, behavior: 'smooth' }); toast(`${t('added')} (${n})`);
  },

  // foods
  foodfilter: el => { S.foodFilter = el.dataset.f; S.foodQuery = ''; render(); },
  async fav(el) {
    const f = foodById(el.dataset.id);
    f.fav = !f.fav;
    await db.put('foods', f);
    el.classList.toggle('on', f.fav);
  },
  editfood: el => openFoodForm(foodById(el.dataset.id), 'foods'),
  newfood: el => openFoodForm(null, el.dataset.from || 'foods'),
  ffstate: el => { readForm(); S.ff.food.state = el.dataset.s; sheetSet(foodFormHtml()); },
  ffcat: el => { readForm(); S.ff.food.category = el.dataset.c; sheetSet(foodFormHtml()); },
  ffbasis: el => { readForm(); S.ff.food.basis = el.dataset.b; if (el.dataset.b === 'unit') S.ff.perServing = false; sheetSet(foodFormHtml()); },
  ffnophoto: () => { readForm(); S.ff.food.img = null; sheetSet(foodFormHtml()); },
  ffsave: () => saveFood(),
  async ffdel() {
    if (!(await confirmBox(t('deleteFoodQ')))) return;
    const id = S.ff.food.id;
    await db.del('foods', id);
    S.foods = S.foods.filter(f => f.id !== id);
    if (id.startsWith('seed-')) { S.settings.deletedSeeds = [...(S.settings.deletedSeeds || []), id]; await db.put('kv', S.settings); }
    closeSheet(); render(); toast(t('deleted'));
  },

  // weight
  async addweight() {
    const kg = C.num($('#wkg').value), date = $('#wdate').value || C.todayKey();
    if (!(kg > 20 && kg < 400)) return toast(t('invalidNum'));
    await db.put('weights', { id: uid(), date, kg, ts: Date.now() });
    toast(t('saved')); render();
  },
  wrange: el => { S.wRange = +el.dataset.r; render(); },
  editweight(el) {
    const w = S.weights.find(x => x.id === el.dataset.id);
    openSheet(`<div class="sheet-hd"><h3>${t('editWeight')}</h3><button class="icon-btn" data-act="closesheet">${I.x}</button></div>
      <div class="qty-input"><input id="ewkg" inputmode="decimal" value="${w.kg}"><span>kg</span></div>
      <label class="field"><span>${t('date')}</span><input id="ewdate" type="date" value="${w.date}"></label>
      <div class="row gap"><button class="btn danger" data-act="delweight" data-id="${w.id}">${I.trash}</button>
      <button class="btn primary grow" data-act="saveweight" data-id="${w.id}">${t('save')}</button></div>`);
  },
  async saveweight(el) {
    const w = S.weights.find(x => x.id === el.dataset.id), kg = C.num($('#ewkg').value);
    if (!(kg > 20 && kg < 400)) return toast(t('invalidNum'));
    await db.put('weights', { ...w, kg, date: $('#ewdate').value || w.date });
    closeSheet(); render(); toast(t('saved'));
  },
  async delweight(el) {
    if (!(await confirmBox(t('deleteWeightQ')))) return;
    await db.del('weights', el.dataset.id);
    closeSheet(); render();
  },

  // reports
  rweek: el => { S.reportWeek = C.addDays(S.reportWeek, +el.dataset.d); render(); },
  openday: el => { S.date = el.dataset.d; go('today'); },

  // settings
  async lang(el) {
    S.settings.lang = el.dataset.l; setLang(el.dataset.l);
    await db.put('kv', S.settings);
    renderTabs(); render();
  },
  async savetargets() {
    const g = id => C.num($('#' + id).value);
    const v = { kcal: g('s-kcal'), p: g('s-p'), c: g('s-c'), f: g('s-f'), water: g('s-water') };
    if (Object.values(v).some(x => !(x > 0))) return toast(t('invalidNum'));
    const tw = g('s-tw');
    if (Number.isNaN(tw) || (tw != null && !(tw > 20 && tw < 400))) return toast(t('invalidNum'));
    Object.assign(S.settings, v, { targetWeight: tw });
    await db.put('kv', S.settings);
    toast(t('saved')); render();
  },
  lkbio: () => tryBio(),
  lkpinmode: () => { $('#lock').innerHTML = lockHtml(true); setTimeout(() => $('#lkpin')?.focus(), 50); },
  async lockon() {
    const p = $('#newpin').value.trim(), p2 = $('#newpin2').value.trim();
    if (!/^\d{4}$/.test(p)) return toast(t('pin4'));
    if (p !== p2) return toast(t('pinMismatch'));
    const salt = L.newSalt();
    const cred = await L.bioRegister(S.settings.name);
    Object.assign(S.settings, { lock: true, lockCred: cred, lockSalt: salt, lockPin: await L.hashPin(p, salt) });
    await db.put('kv', S.settings);
    closeSheet(); toast(cred ? t('lockEnabled') : t('lockPinOnlyToast')); render();
  },
  async intromode(el) {
    S.settings.intro = el.dataset.m; await db.put('kv', S.settings);
    try { localStorage.setItem('nt-intro', el.dataset.m); } catch (e) { /* ignore */ }
    render();
  },
  introprev: () => location.reload(),
  async savename() { S.settings.name = $('#s-name').value.trim().slice(0, 24); await db.put('kv', S.settings); closeSheet(); toast(t('saved')); render(); },
  export: () => doExport(),
  async reset() {
    if (!(await confirmBox(t('resetQ')))) return;
    if (!(await confirmBox(t('resetQ2')))) return;
    await db.clearAll();
    await loadState();
    renderTabs(); go('today');
  },
};

const CHANGE = {
  pickday: el => { if (el.value) { S.date = el.value; render(); } },
  ffper: el => { readForm(); S.ff.perServing = el.checked; sheetSet(foodFormHtml()); },
  async ffphoto(el) {
    const file = el.files && el.files[0];
    if (!file) return;
    readForm();
    try { S.ff.food.img = await readImage(file); } catch (e) { return toast(t('invalidFile')); }
    sheetSet(foodFormHtml());
  },
  async locktoggle(el) {
    if (!el.checked) {
      if (!(await confirmBox(t('lockOffQ'), { danger: false }))) { el.checked = true; return; }
      Object.assign(S.settings, { lock: false, lockCred: null, lockPin: null, lockSalt: null });
      await db.put('kv', S.settings); toast(t('saved')); return render();
    }
    el.checked = false;
    const bio = await L.bioAvailable();
    openSheet(`<div class="sheet-hd"><span></span><h3>${t('lock')}</h3><button class="icon-btn" data-act="closesheet">${I.x}</button></div>
      <p class="muted">${bio ? t('lockSetupBio') : t('lockSetupNoBio')}</p>
      <div class="grid2"><label class="field"><span>${t('newPin')}</span><input id="newpin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label>
        <label class="field"><span>${t('newPin2')}</span><input id="newpin2" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label></div>
      <button class="btn primary full" data-act="lockon">${I.faceid}<span>${t('lockActivate')}</span></button>`);
  },
  async photopack(el) {
    const f = el.files && el.files[0]; el.value = ''; if (!f) return;
    let pack; try { pack = JSON.parse(await f.text()); } catch (e) { return toast(t('invalidFile')); }
    if (!pack || pack.app !== 'nutritrack-photos' || typeof pack.photos !== 'object') return toast(t('invalidFile'));
    let n = 0;
    for (const food of S.foods) {
      const img = pack.photos[food.id];
      if (typeof img === 'string' && img.startsWith('data:image/') && !food.img) { food.img = img; await db.put('foods', food); n++; }
    }
    toast(t('photosAdded', { n })); render();
  },
  async introfile(el) {
    const f = el.files && el.files[0]; el.value = ''; if (!f) return;
    if (f.size > 40 * 1048576) return toast(t('introTooBig'));
    await db.put('kv', { key: 'intro', blob: f, type: f.type || 'image/gif', name: f.name });
    S.introName = f.name; toast(t('saved')); render();
  },
  import: el => { const f = el.files && el.files[0]; el.value = ''; if (f) doImport(f); },
};

const INPUT = {
  async lkpin(el) {
    const v = el.value.replace(/\D/g, '').slice(0, 4); el.value = v;
    $('#lock').querySelectorAll('.lk-dots i').forEach((d, i) => d.classList.toggle('on', i < v.length));
    if (v.length < 4) return;
    if ((await L.hashPin(v, S.settings.lockSalt)) === S.settings.lockPin) return unlockNow();
    el.value = ''; $('#lock').querySelectorAll('.lk-dots i').forEach(d => d.classList.remove('on'));
    const box = $('.lk-pin'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
    $('#lkmsg').textContent = t('wrongPin');
  },
  gridq: el => { S.gridQ = el.value; $('#fgrid').innerHTML = gridHtml(); },
  foodq: el => { S.foodQuery = el.value; $('#foodlist').innerHTML = foodsList(); },
  qty: el => { S.q.qty = el.value; $('#qprev').innerHTML = qPrev(); },
  ff: () => { const f = readForm(); $('#ffwarn').innerHTML = ffWarn(f); },
  settarget: () => {
    const g = id => C.num($('#' + id).value) || 0;
    $('#macrosum').textContent = t('macroSum', { k: fmt(C.macroKcal(g('s-p'), g('s-c'), g('s-f'))) });
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act];
  if (fn) { e.preventDefault(); Promise.resolve(fn(el, e)).catch(err => { console.error(err); toast('⚠️ ' + (err.message || err)); }); }
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-change]');
  if (el && CHANGE[el.dataset.change]) Promise.resolve(CHANGE[el.dataset.change](el)).catch(err => { console.error(err); toast('⚠️ ' + err.message); });
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-input]');
  if (el && INPUT[el.dataset.input]) INPUT[el.dataset.input](el);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'qty') ACT.qsave();
  if (e.key === 'Enter' && e.target.id === 'wml') ACT.wmladd();
  if (e.key === 'Enter' && e.target.id === 'wkg') ACT.addweight();
});

// =============================== BOOT ===============================
async function loadState() {
  S.settings = Object.assign({}, DEFAULTS, (await db.get('kv', 'settings')) || {});
  if (!S.settings.seeded) {
    await db.putMany('foods', SEED_FOODS);
    const byId = Object.fromEntries(SEED_FOODS.map(f => [f.id, f]));
    await db.putMany('templates', SEED_TEMPLATES.map(tp => ({ ...tp, items: tp.items.map(i => ({ ...i, snap: snapOf(byId[i.foodId]) })) })));
    S.settings.seeded = true;
    S.settings.seedVersion = SEED_VERSION;
    S.settings.firstUse = S.settings.firstUse || Date.now();
    await db.put('kv', S.settings);
  } else if ((S.settings.seedVersion || 1) < SEED_VERSION) {
    const have = new Set((await db.all('foods')).map(f => f.id));
    const old = Object.fromEntries((await db.all('foods')).map(f => [f.id, f]));
    const del = S.settings.deletedSeeds || [];
    // add new starter foods; refresh starter foods you never edited (corrected values), keep your photo + history
    await db.putMany('foods', SEED_FOODS.filter(f => !del.includes(f.id) && (!have.has(f.id) || !old[f.id].updated))
      .map(f => old[f.id] ? { ...f, img: old[f.id].img, lastUsed: old[f.id].lastUsed } : f));
    // v7: whey entries logged with my wrong 113 kcal / 25.5 g values -> your label (106 kcal / 25 g per 30 g)
    if ((S.settings.seedVersion || 1) < 8) {
      const w = SEED_FOODS.find(f => f.id === 'seed-whey');
      const bad = (await db.all('entries')).filter(e => e.foodId === 'seed-whey' && e.snap && (e.snap.kcal > 370 || !/Chocolat/.test(e.snap.name)));
      await db.putMany('entries', bad.map(e => ({ ...e, snap: snapOf(w) })));
      const tpls = await db.all('templates');
      await db.putMany('templates', tpls.map(tp => ({ ...tp, items: tp.items.map(i => i.foodId === 'seed-whey' ? { ...i, snap: snapOf(w) } : i) })));
    }
    S.settings.seedVersion = SEED_VERSION;
    await db.put('kv', S.settings);
  }
  if (S.settings.lang !== 'fr' && S.settings.lang !== 'en') S.settings.lang = 'fr';
  setLang(S.settings.lang);
  S.foods = await db.all('foods');
  S.templates = await db.all('templates');
}

function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  let reloading = false, wantReload = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (wantReload && !reloading) { reloading = true; location.reload(); }
  });
  navigator.serviceWorker.register('sw.js').then(reg => {
    const prompt = w => toast(t('updateReady'), { label: t('reload'), fn: () => { wantReload = true; w.postMessage('skipWaiting'); } });
    if (reg.waiting && navigator.serviceWorker.controller) prompt(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      nw && nw.addEventListener('statechange', () => {
        if (nw.state === 'installed') {
          if (navigator.serviceWorker.controller) prompt(nw); else toast(t('offlineReady'));
        }
      });
    });
  }).catch(err => console.warn('SW', err));
}

function askName() {
  openSheet(`<div class="sheet-hd"><span></span><h3>${t('welcome')} 👋</h3><button class="icon-btn" data-act="closesheet">${I.x}</button></div>
    <label class="field"><span>${t('yourName')}</span><input id="s-name" maxlength="24" autocomplete="given-name"></label>
    <button class="btn primary full" data-act="savename">${t('save')}</button>`);
  setTimeout(() => $('#s-name')?.focus(), 300);
}
// ---------------- lock screen ----------------
let lockFails = 0;
function lockHtml(pin = false) {
  const nm = S.settings.name || '';
  return `<div class="lk-in">
    <div class="lk-av">${esc((nm[0] || '🙂').toUpperCase())}</div>
    <p class="lk-hi">${t('welcomeBack')}</p>
    <h1 class="lk-name">${esc(nm)}</h1>
    ${pin ? `<div class="lk-pin"><input id="lkpin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" data-input="lkpin" aria-label="PIN">
        <div class="lk-dots">${'<i></i>'.repeat(4)}</div></div>
      <p class="lk-msg" id="lkmsg">${t('enterPin')}</p>
      ${S.settings.lockCred ? `<button class="link" data-act="lkbio">${t('useFaceId')}</button>` : ''}`
    : `<button class="lk-btn" data-act="lkbio" aria-label="${t('unlock')}">${I.faceid}</button>
      <p class="lk-msg" id="lkmsg">${t('tapFaceId')}</p>
      <button class="link" data-act="lkpinmode">${t('usePin')}</button>`}
  </div>`;
}
function showLock() {
  if (!S.settings.lock || $('#lock')) return;
  const el = document.createElement('div');
  el.id = 'lock';
  el.innerHTML = lockHtml(!S.settings.lockCred);
  document.body.appendChild(el);
  document.body.classList.add('noscroll');
}
function unlockNow() {
  const el = $('#lock'); if (!el) return;
  lockFails = 0;
  el.classList.add('open');
  document.body.classList.remove('noscroll');
  setTimeout(() => el.remove(), 550);
}
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
async function tryBio(silent = false) {
  const msg = $('#lkmsg');
  if (await L.bioVerify(S.settings.lockCred)) return unlockNow();
  if (silent) return;
  lockFails++;
  if (msg) msg.textContent = t('bioFailed');
  if (lockFails >= 2 && $('#lock')) $('#lock').innerHTML = lockHtml(true);
}

const T0 = performance.now();
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function hideSplash(isNew) {
  const sp = $('#splash'); if (!sp) return;
  let mode = S.settings.intro || 'power';
  try { localStorage.setItem('nt-intro', mode); } catch (e) { /* private mode */ }
  document.documentElement.dataset.intro = mode;
  $('#sp-hi').textContent = t(isNew ? 'welcome' : 'welcomeBack');
  $('#sp-name').textContent = S.settings.name || '';
  let skip; const skipped = new Promise(r => { skip = r; });
  sp.addEventListener('click', () => skip(), { once: true });
  let wait = sleep(Math.max(0, 1900 - (performance.now() - T0))), url = null;
  if (mode === 'power') wait = sleep(Math.max(0, 3000 - (performance.now() - T0)));
  if (mode === 'media') {
    const rec = await db.get('kv', 'intro').catch(() => null);
    if (rec && rec.blob instanceof Blob) {
      url = URL.createObjectURL(rec.blob);
      const box = $('.sp-media');
      if (rec.type.startsWith('video')) {
        box.innerHTML = `<video src="${url}" autoplay muted playsinline preload="auto"></video>`;
        const v = box.querySelector('video');
        wait = Promise.race([new Promise(r => { v.onended = r; v.onerror = r; }), sleep(8000)]);
        v.play().catch(() => {});
      } else {
        box.innerHTML = `<img src="${url}" alt="">`;
        wait = sleep(3500);
      }
    } else { document.documentElement.dataset.intro = 'power'; wait = sleep(Math.max(0, 3000 - (performance.now() - T0))); }
  }
  sp.classList.add('ready');
  await Promise.race([wait, skipped]);
  sp.classList.add('out');
  await sleep(600); sp.remove(); if (url) URL.revokeObjectURL(url);
}
async function init() {
  let isNew = false;
  try {
    isNew = !((await db.get('kv', 'settings')) || {}).seeded;
    await loadState();
  } catch (e) {
    $('#view').innerHTML = `<p class="empty">IndexedDB error: ${esc(e.message)}</p>`;
    return;
  }
  renderTabs();
  await render(true);
  showLock();
  hideSplash(isNew).then(() => {
    if ($('#lock') && S.settings.lockCred && !IOS) tryBio(true);
    if (!S.settings.name && !$('#lock')) askName();
  });
  registerSW();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  // keep "today" correct when the app stays open past midnight
  let lastToday = C.todayKey();
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    if (S.settings.lock && hiddenAt && Date.now() - hiddenAt > 5 * 60e3) { showLock(); if (S.settings.lockCred && !IOS) tryBio(true); }
    const td = C.todayKey();
    if (td !== lastToday) { if (S.date === lastToday) S.date = td; lastToday = td; render(); }
  });
}
init();

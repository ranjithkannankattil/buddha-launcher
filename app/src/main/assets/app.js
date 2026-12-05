/* lite launcher — all UI logic. Native calls go through window.Android (see MainActivity.java). */
'use strict';

/* ---------- native bridge (with a browser mock for testing) ---------- */
const A = window.Android || {
  apps: () => JSON.stringify([['Chrome','com.android.chrome'],['Gmail','com.google.android.gm'],['Maps','com.google.android.apps.maps'],['WhatsApp','com.whatsapp'],['Claude','com.anthropic.claude'],['Spotify','com.spotify.music'],['Camera','com.google.android.GoogleCamera'],['Settings','com.android.settings']].map(([l,p])=>({label:l,pkg:p}))),
  icon: () => '', launch: p => console.log('launch', p), appInfo: p => console.log('info', p),
  askClaude: q => console.log('claude', q), webSearch: q => console.log('web', q),
  battery: () => JSON.stringify({level:82,charging:false,plugged:'',temp:25.4,voltage:4.21,health:'good',cycles:17}),
  device: () => JSON.stringify({model:'Pixel 10a',brand:'google',android:'16',sdk:36,kernel:'6.1.162',uptimeMs:105000000,memTotal:7.9e9,memAvail:1.3e9,diskTotal:117e9,diskFree:70e9,cores:8,soc:'Tensor G4',apps:91}),
  location: () => '', requestLocation: () => {}, openUrl: u => console.log('open', u), toast: t => console.log(t)
};
const J = (s, d) => { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const $ = id => document.getElementById(id);
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('ll.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ll.' + k, JSON.stringify(v)); } catch (e) {} }
};
const DEFAULT_CONFIG = {
  home: { name: 'Milan', lat: 45.4642, lon: 9.19, useGps: true },
  cities: [
    { name: 'Milan', tz: 'Europe/Rome', lat: 45.4642, lon: 9.19 },
    { name: 'Swansea', tz: 'Europe/London', lat: 51.6214, lon: -3.9436 },
    { name: 'Koolimuttam', tz: 'Asia/Kolkata', lat: 10.29, lon: 76.17 },
    { name: 'Houston', tz: 'America/Chicago', lat: 29.7604, lon: -95.3698 },
    { name: 'Seoul', tz: 'Asia/Seoul', lat: 37.5665, lon: 126.978 },
    { name: 'Beijing', tz: 'Asia/Shanghai', lat: 39.9042, lon: 116.4074 },
    { name: 'Maputo', tz: 'Africa/Maputo', lat: -25.9692, lon: 32.5732 }
  ],
  startPage: 0,
  searchMode: 'claude'
};
let cfg = Object.assign({}, DEFAULT_CONFIG, store.get('config', {}));
let dock = store.get('dock', []);
let lists = store.get('lists', null) || [
  { id: 'grocery', name: 'Grocery', items: [] },
  { id: 'meetings', name: 'Meetings', items: [] }
];
let countdowns = store.get('countdowns', null) || [
  { id: 'xmas', name: '🎄 Christmas', date: '12-25' },
  { id: 'ny', name: '🎆 New Year', date: '01-01' }
];
let curList = store.get('curList', 'today');
const saveLists = () => { store.set('lists', lists); flashSaved(); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- helpers ---------- */
const DOW = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const MON = ['january','february','march','april','may','june','july','august','september','october','november','december'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const ago = ms => { const m = Math.round(ms / 60000); return m < 1 ? 'just now' : m < 60 ? m + 'm ago' : Math.round(m / 60) + 'h ago'; };

function longPress(el, onLong, onTap) {
  let t = null, fired = false, x = 0, y = 0;
  el.addEventListener('pointerdown', e => { fired = false; x = e.clientX; y = e.clientY; t = setTimeout(() => { fired = true; onLong(e); }, 480); });
  el.addEventListener('pointermove', e => { if (t && (Math.abs(e.clientX - x) > 10 || Math.abs(e.clientY - y) > 10)) { clearTimeout(t); t = null; } });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, () => { clearTimeout(t); t = null; }));
  el.addEventListener('click', e => { if (fired) { e.preventDefault(); e.stopPropagation(); return; } if (onTap) onTap(e); });
  el.addEventListener('contextmenu', e => e.preventDefault());
}

/* ---------- weather icons ---------- */
const ICON = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.2 10.1 4 4 0 0 0 7 18z"/></svg>',
  partly: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v1.5M3.5 8H2M4.3 4.3l1 1M12.7 4.3l-1 1"/><path d="M5.3 10.5A3.5 3.5 0 0 1 11.4 7"/><path d="M9 20h8.5a3.5 3.5 0 0 0 .4-6.98A5 5 0 0 0 8.4 13.3 3.4 3.4 0 0 0 9 20z"/></svg>',
  rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.2 7.1 4 4 0 0 0 7 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/></svg>',
  drizzle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.2 7.1 4 4 0 0 0 7 15z"/><path d="M8 18v.5M12 19v.5M16 18v.5M10 21v.5M14 21v.5"/></svg>',
  snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M7 15h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.2 7.1 4 4 0 0 0 7 15z"/><path d="M8 19h.01M12 20h.01M16 19h.01M10 22h.01M14 22h.01"/></svg>',
  fog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 9h16M3 13h18M5 17h14"/></svg>',
  storm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.2 6.1 4 4 0 0 0 7 14z"/><path d="M12 15l-2 4h4l-2 4"/></svg>',
  sunrise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 18a7 7 0 0 1 14 0M2 18h20M12 3v5M9 6l3-3 3 3"/></svg>',
  sunset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 18a7 7 0 0 1 14 0M2 18h20M12 3v5M9 5l3 3 3-3"/></svg>'
};
function wx(code) {
  if (code == null) return ['cloud', '–'];
  if (code === 0) return ['sun', 'clear'];
  if (code <= 2) return ['partly', 'partly'];
  if (code === 3) return ['cloud', 'cloudy'];
  if (code <= 48) return ['fog', 'fog'];
  if (code <= 57) return ['drizzle', 'drizzle'];
  if (code <= 67) return ['rain', 'rain'];
  if (code <= 77) return ['snow', 'snow'];
  if (code <= 82) return ['rain', 'showers'];
  if (code <= 86) return ['snow', 'snow'];
  return ['storm', 'storm'];
}
const ic = (name, extra) => `<span class="wx-ic ${name === 'sun' ? 'sun' : ''} ${extra || ''}">${ICON[name]}</span>`;
const f = c => Math.round(c * 9 / 5 + 32);

/* ---------- pages & dots ---------- */
const pages = $('pages');
const pageEls = [...document.querySelectorAll('.page')];
$('dots').innerHTML = pageEls.map(() => '<i></i>').join('');
function curPage() { return Math.round(pages.scrollLeft / pages.clientWidth); }
function markDots() { [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i === curPage())); }
pages.addEventListener('scroll', () => requestAnimationFrame(markDots));
function goPage(i, smooth) { pages.scrollTo({ left: i * pages.clientWidth, behavior: smooth ? 'smooth' : 'auto' }); markDots(); }

/* ---------- PAGE 1: lists ---------- */
let savedAt = Date.now();
function flashSaved() { savedAt = Date.now(); renderHeader(); }
function renderHeader() {
  const d = new Date();
  $('l-dow').textContent = DOW[d.getDay()];
  $('l-date').textContent = d.getDate() + ' ' + cap(MON[d.getMonth()]);
  $('l-sync').innerHTML = '<i></i> saved';
  $('l-count').textContent = ago(Date.now() - savedAt) + ' · on this phone';
}
const pinnedItems = () => lists.flatMap(l => l.items.filter(i => i.pinned).map(i => ({ ...i, _list: l })));
function renderTabs() {
  const t = $('tabs'); t.innerHTML = '';
  const mk = (label, n, id) => {
    const b = h('button', 'chip' + (curList === id ? ' on' : ''));
    b.textContent = label; if (n) b.appendChild(h('span', 'n', n));
    longPress(b, () => id !== 'today' && id !== 'new' && editList(id), () => {
      if (id === 'new') return newList();
      curList = id; store.set('curList', id); renderLists();
    });
    t.appendChild(b);
  };
  mk('★ Today', pinnedItems().length || '', 'today');
  lists.forEach(l => mk(l.name, l.items.filter(i => !i.done).length || '', l.id));
  mk('+ new', '', 'new');
}
function fmtWhen(w) { const d = new Date(w); return { day: DOW[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + MON[d.getMonth()].slice(0, 3), time: w.length > 10 ? pad(d.getHours()) + ':' + pad(d.getMinutes()) : '', short: d.getDate() + ' ' + cap(MON[d.getMonth()].slice(0, 3)) }; }
function itemRow(it, list, leftTxt) {
  const r = h('div', 'item' + (it.done ? ' done' : ''));
  r.appendChild(h('div', 'when', leftTxt || ''));
  const tx = h('div', 'txt'); tx.appendChild(h('div', 't1', it.text));
  const sub = it.note || (curList === 'today' ? list.name : '') || (it.when ? fmtWhen(it.when).day : '');
  if (sub) tx.appendChild(h('div', 'sub', sub));
  longPress(tx, () => editItem(list, it), () => { it.done = !it.done; saveLists(); renderLists(); });
  r.appendChild(tx);
  const st = h('span', 'star' + (it.pinned ? ' on' : ''), it.pinned ? '★' : '☆');
  st.onclick = () => { it.pinned = !it.pinned; saveLists(); renderLists(); };
  const x = h('span', 'x', '✕');
  x.onclick = () => { list.items = list.items.filter(i => i !== it); saveLists(); renderLists(); };
  r.append(st, x);
  return r;
}
function renderLists() {
  renderHeader(); renderTabs();
  const box = $('items'); box.innerHTML = '';
  if (curList !== 'today' && !lists.find(l => l.id === curList)) curList = 'today';
  if (curList === 'today') {
    $('listTitle').textContent = 'Today';
    $('listHint').textContent = 'pinned from all lists';
    const its = pinnedItems().sort((a, b) => (a.when || '9').localeCompare(b.when || '9'));
    if (!its.length) box.appendChild(h('div', 'empty', 'tap ☆ on any item to pin it here'));
    its.forEach(i => box.appendChild(itemRow(lists.find(l => l === i._list).items.find(x => x.id === i.id), i._list, i.when ? fmtWhen(i.when).short : '')));
    $('addItem').classList.add('hidden');
  } else {
    const l = lists.find(x => x.id === curList);
    $('listTitle').textContent = l.name;
    $('listHint').textContent = 'long-press to edit';
    $('addItem').classList.remove('hidden');
    $('addItem').textContent = '+ ' + l.name.toLowerCase().replace(/s$/, '');
    if (!l.items.length) box.appendChild(h('div', 'empty', 'nothing here yet'));
    const pinned = l.items.filter(i => i.pinned), rest = l.items.filter(i => !i.pinned);
    if (pinned.length) { box.appendChild(h('div', 'group', 'pinned')); pinned.forEach(i => box.appendChild(itemRow(i, l, i.when ? fmtWhen(i.when).short : ''))); }
    const undated = rest.filter(i => !i.when), dated = rest.filter(i => i.when).sort((a, b) => a.when.localeCompare(b.when));
    if (pinned.length && undated.length) box.appendChild(h('div', 'group', 'other'));
    undated.forEach(i => box.appendChild(itemRow(i, l, '')));
    let last = '';
    dated.forEach(i => { const w = fmtWhen(i.when); if (w.day !== last) { box.appendChild(h('div', 'group', w.day)); last = w.day; } box.appendChild(itemRow(i, l, w.time || '·')); });
  }
  renderNext();
}
$('addItem').onclick = () => {
  const l = lists.find(x => x.id === curList); if (!l) return;
  sheet('Add to ' + l.name, [{ k: 'text', label: 'what', type: 'text' }, { k: 'date', label: 'date (optional)', type: 'date' }, { k: 'time', label: 'time (optional)', type: 'time' }, { k: 'note', label: 'note (optional)', type: 'text' }],
    [{ t: 'add', pri: true, fn: v => { if (!v.text.trim()) return; l.items.push({ id: uid(), text: v.text.trim(), when: v.date ? v.date + (v.time ? 'T' + v.time : '') : '', note: v.note.trim(), pinned: false }); saveLists(); renderLists(); } }]);
};
function editItem(l, it) {
  const [d, t] = (it.when || '').split('T');
  sheet('Edit item', [{ k: 'text', label: 'what', type: 'text', v: it.text }, { k: 'date', label: 'date', type: 'date', v: d || '' }, { k: 'time', label: 'time', type: 'time', v: t || '' }, { k: 'note', label: 'note', type: 'text', v: it.note || '' },
    { k: 'list', label: 'move to list', type: 'select', v: l.id, opts: lists.map(x => [x.id, x.name]) }],
    [{ t: 'delete', warn: true, fn: () => { l.items = l.items.filter(i => i !== it); saveLists(); renderLists(); } },
     { t: 'save', pri: true, fn: v => { it.text = v.text.trim() || it.text; it.when = v.date ? v.date + (v.time ? 'T' + v.time : '') : ''; it.note = v.note.trim();
       if (v.list !== l.id) { l.items = l.items.filter(i => i !== it); lists.find(x => x.id === v.list).items.push(it); }
       saveLists(); renderLists(); } }]);
}
function newList() {
  sheet('New list', [{ k: 'name', label: 'name', type: 'text' }], [{ t: 'create', pri: true, fn: v => { if (!v.name.trim()) return; const id = uid(); lists.push({ id, name: v.name.trim(), items: [] }); curList = id; store.set('curList', id); saveLists(); renderLists(); } }]);
}
function editList(id) {
  const l = lists.find(x => x.id === id);
  sheet('List: ' + l.name, [{ k: 'name', label: 'rename', type: 'text', v: l.name }],
    [{ t: 'delete list', warn: true, fn: () => sheet('Delete "' + l.name + '" and its ' + l.items.length + ' items?', [], [{ t: 'delete', warn: true, fn: () => { lists = lists.filter(x => x !== l); curList = 'today'; saveLists(); renderLists(); } }]) },
     { t: 'clear done', fn: () => { l.items = l.items.filter(i => !i.done); saveLists(); renderLists(); } },
     { t: 'save', pri: true, fn: v => { l.name = v.name.trim() || l.name; saveLists(); renderLists(); } }]);
}

/* ---------- next up (page 2) ---------- */
function renderNext() {
  const now = new Date(), today = ymd(now);
  const up = lists.flatMap(l => l.items.filter(i => i.when && !i.done && i.when.slice(0, 10) >= today).map(i => ({ i, l }))).sort((a, b) => a.i.when.localeCompare(b.i.when));
  $('nextCount').textContent = up.length ? up.length + ' dated' : '';
  const box = $('nextList'); box.innerHTML = '';
  if (!up.length) { box.appendChild(h('div', 'dim', 'nothing scheduled')); return; }
  up.slice(0, 5).forEach(({ i }) => { const w = fmtWhen(i.when); const d = h('div'); d.appendChild(h('span', 'w', i.when.slice(0, 10) === today ? (w.time || 'today') : w.short)); d.appendChild(document.createTextNode(i.text)); box.appendChild(d); });
}

/* ---------- PAGE 2: world clock + weather ---------- */
let wxData = store.get('wx', null);
function renderWorld() {
  const box = $('world'); box.innerHTML = '';
  cfg.cities.forEach((c, idx) => {
    const now = new Date();
    let time = '--:--', day = '';
    try {
      time = new Intl.DateTimeFormat('en-GB', { timeZone: c.tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
      day = new Intl.DateTimeFormat('en-GB', { timeZone: c.tz, weekday: 'short' }).format(now);
    } catch (e) {}
    const cur = wxData && wxData.cities && wxData.cities[idx];
    const [icn, word] = wx(cur ? cur.code : null);
    const r = h('div', 'wrow');
    r.innerHTML = `<span class="city"></span><span class="dim">${day}</span><span class="time">${time}</span>${ic(icn)}<span class="dim">${word}</span><span class="t">${cur ? Math.round(cur.t) + '°C · ' + f(cur.t) + '°F' : ''}</span>`;
    r.firstChild.textContent = c.name;
    box.appendChild(r);
  });
}
async function homeLoc() {
  if (cfg.home.useGps) { const g = J(A.location(), null); if (g && g.lat != null) return { lat: g.lat, lon: g.lon, name: g.name || cfg.home.name }; }
  return cfg.home;
}
async function refreshWeather(force) {
  if (!force && wxData && Date.now() - wxData.at < 30 * 60000) return;
  try {
    const home = await homeLoc();
    const pts = [home, ...cfg.cities];
    const q = 'latitude=' + pts.map(p => p.lat).join(',') + '&longitude=' + pts.map(p => p.lon).join(',');
    const url = 'https://api.open-meteo.com/v1/forecast?' + q + '&current=temperature_2m,apparent_temperature,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=3';
    const r = await fetch(url); let js = await r.json(); if (!Array.isArray(js)) js = [js];
    const air = await (await fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + home.lat + '&longitude=' + home.lon + '&current=european_aqi,pm2_5,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen&timezone=auto')).json();
    const H = js[0];
    wxData = {
      at: Date.now(), place: home.name,
      home: { t: H.current.temperature_2m, feels: H.current.apparent_temperature, code: H.current.weather_code, daily: H.daily },
      cities: js.slice(1).map(x => ({ t: x.current.temperature_2m, code: x.current.weather_code })),
      air: air.current || null
    };
    store.set('wx', wxData);
  } catch (e) { console.log('weather failed', e); }
  renderWorld(); renderAir(); renderDateCard();
}
function renderAir() {
  const a = wxData && wxData.air;
  $('air-place').textContent = wxData ? (wxData.place || '').toLowerCase() : '';
  if (!a) return;
  const v = Math.round(a.european_aqi);
  $('aqi').textContent = v;
  const words = [[20, 'good', 'var(--green)'], [40, 'fair', 'var(--green)'], [60, 'moderate', 'var(--yellow)'], [80, 'poor', 'var(--orange)'], [100, 'very poor', 'var(--red)'], [1e9, 'extremely poor', 'var(--red)']];
  const w = words.find(x => v <= x[0]);
  $('aqiWord').textContent = w[1]; $('aqiWord').style.color = w[2];
  const arc = $('gaugeArc'), L = arc.getTotalLength();
  arc.style.strokeDasharray = L; arc.style.strokeDashoffset = L * (1 - Math.min(v, 100) / 100); arc.style.stroke = w[2];
  $('pm25').textContent = 'pm2.5 ' + Math.round(a.pm2_5) + ' µg/m³';
  const pol = ['alder', 'birch', 'grass', 'mugwort', 'olive', 'ragweed'].map(k => [k, a[k + '_pollen']]).filter(x => x[1] != null && x[1] >= 1).sort((x, y) => y[1] - x[1]);
  $('pollen').textContent = pol.length ? pol[0][0] + ' pollen ' + Math.round(pol[0][1]) : 'no pollen';
}

/* ---------- battery + phone ---------- */
function renderBattery() {
  const b = J(A.battery(), null); if (!b) return;
  $('batPct').textContent = b.level + '%';
  $('batFill').style.height = b.level + '%';
  $('batFill').style.background = b.level <= 15 ? '#c9645e' : b.level <= 35 ? '#c9a45e' : '#8fa86a';
  $('batState').textContent = b.charging ? 'charging' + (b.plugged ? ' · ' + b.plugged : '') : 'on battery';
  $('batTemp').textContent = b.temp.toFixed(1) + '°C · ' + b.voltage.toFixed(2) + 'V';
  $('batHealth').textContent = b.health + (b.cycles >= 0 ? ' · ' + b.cycles + ' cycles' : '');
  const mood = b.charging ? 'eating' : b.level > 50 ? 'doing good' : b.level > 20 ? 'getting tired' : 'feed me';
  $('batMood').textContent = mood;
  const mouth = b.level > 50 || b.charging ? 'M14 30 Q20 36 26 30' : b.level > 20 ? 'M14 32 L26 32' : 'M14 34 Q20 28 26 34';
  $('batFace').innerHTML = `<svg viewBox="0 0 40 40"><circle cx="13" cy="20" r="3" fill="#1d2021"/><circle cx="27" cy="20" r="3" fill="#1d2021"/><circle cx="8" cy="28" r="3" fill="#d08f80" opacity=".7"/><circle cx="32" cy="28" r="3" fill="#d08f80" opacity=".7"/><path d="${mouth}" stroke="#1d2021" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
  return b;
}
const GB = n => (n / 1073741824).toFixed(1) + 'G';
function upt(ms) { const m = Math.floor(ms / 60000), d = Math.floor(m / 1440), hh = Math.floor(m % 1440 / 60); return (d ? d + 'd ' : '') + hh + 'h' + (d ? '' : ' ' + (m % 60) + 'm'); }
function renderDevice(b) {
  const d = J(A.device(), null); if (!d) return;
  const memUsed = d.memTotal - d.memAvail, diskUsed = d.diskTotal - d.diskFree;
  const meter = (label, val, pct, color) => `<div class="meter"><div class="row between"><span>${label}</span><span class="dim">${val}</span></div><div class="bar"><i style="width:${Math.round(pct)}%;background:${color}"></i></div></div>`;
  $('upAgo').textContent = 'up ' + upt(d.uptimeMs);
  $('meters').innerHTML = meter('memory', Math.round(memUsed / d.memTotal * 100) + '%', memUsed / d.memTotal * 100, 'var(--yellow)') +
    meter('storage', Math.round(diskUsed / d.diskTotal * 100) + '%', diskUsed / d.diskTotal * 100, 'var(--teal)') +
    meter('battery', (b ? b.level : '–') + '%', b ? b.level : 0, 'var(--green)');
  $('sysUser').textContent = 'me@' + d.model.toLowerCase().replace(/\s+/g, '-');
  const rows = [['os', 'Android ' + d.android], ['host', d.model], ['kernel', d.kernel], ['uptime', upt(d.uptimeMs)], ['apps', d.apps + ' launchable'],
    ['shell', 'lite launcher'], ['theme', 'Gruvbox'], ['cpu', (d.soc || 'cpu') + ' (' + d.cores + ')'], ['memory', GB(memUsed) + ' / ' + GB(d.memTotal) + ' (' + Math.round(memUsed / d.memTotal * 100) + '%)'],
    ['disk', Math.round(diskUsed / 1e9) + 'G / ' + Math.round(d.diskTotal / 1e9) + 'G (' + Math.round(diskUsed / d.diskTotal * 100) + '%)'], ['battery', b ? b.level + '% · ' + (b.charging ? 'charging' : 'on battery') : '–']];
  $('sys').innerHTML = ''; rows.forEach(([k, v]) => { $('sys').appendChild(h('span', 'k', k)); $('sys').appendChild(h('span', 'v', v)); });
}

/* ---------- PAGE 3: date + weather ---------- */
function renderDateCard() {
  const d = new Date();
  $('d-num').textContent = d.getDate(); $('d-dow').textContent = DOW[d.getDay()]; $('d-my').textContent = MON[d.getMonth()] + ' ' + d.getFullYear();
  if (!wxData || !wxData.home) return;
  const H = wxData.home, dl = H.daily, [icn, word] = wx(H.code);
  $('wxIcon').innerHTML = ICON[icn]; $('wxIcon').className = 'wx-ic big-ic' + (icn === 'sun' ? ' sun' : '');
  $('wxTemp').textContent = Math.round(H.t) + '°';
  $('wxWord').textContent = word === 'cloudy' ? 'overcast' : word;
  $('wxHL').textContent = '↑' + Math.round(dl.temperature_2m_max[0]) + '° ↓' + Math.round(dl.temperature_2m_min[0]) + '°';
  $('wxFeels').textContent = 'feels ' + Math.round(H.feels) + '° · ' + (wxData.place || '').toLowerCase();
  const tm = s => (s || '').slice(11, 16);
  let fc = '';
  for (let i = 1; i <= 2; i++) { const dd = new Date(dl.time[i] + 'T12:00'); fc += `<div><div class="dim">${DOW[dd.getDay()].slice(0, 3)}</div>${ic(wx(dl.weather_code[i])[0])}<div>${Math.round(dl.temperature_2m_max[i])}° ${Math.round(dl.temperature_2m_min[i])}°</div></div>`; }
  fc += `<div class="sun-times"><div><span class="wx-ic sun">${ICON.sunrise}</span>${tm(dl.sunrise[0])}</div><div><span class="wx-ic" style="color:var(--orange)">${ICON.sunset}</span>${tm(dl.sunset[0])}</div></div>`;
  $('wxFc').innerHTML = fc;
}

/* ---------- calendar ---------- */
let calOff = 0;
function isoWeek(d) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / 864e5 + 1) / 7); }
function renderCal() {
  const now = new Date(), base = new Date(now.getFullYear(), now.getMonth() + calOff, 1);
  $('calTitle').textContent = cap(MON[base.getMonth()].slice(0, 3)) + ' ' + base.getFullYear();
  const start = new Date(base); start.setDate(1 - ((base.getDay() + 6) % 7));
  let html = '<span class="hd">wk</span>' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x, i) => `<span class="hd ${i > 4 ? 'we' : ''}">${x}</span>`).join('');
  const dated = new Set(lists.flatMap(l => l.items.filter(i => i.when).map(i => i.when.slice(0, 10))));
  for (let w = 0; w < 6; w++) {
    const d0 = new Date(start); d0.setDate(start.getDate() + w * 7);
    html += `<span class="wk">${isoWeek(d0)}</span>`;
    for (let i = 0; i < 7; i++) {
      const d = new Date(d0); d.setDate(d0.getDate() + i);
      const cls = [d.getMonth() !== base.getMonth() ? 'out' : '', i > 4 && d.getMonth() === base.getMonth() ? 'we' : '', ymd(d) === ymd(now) ? 'today' : ''].join(' ');
      html += `<span class="${cls}" style="${dated.has(ymd(d)) && ymd(d) !== ymd(now) ? 'text-decoration:underline' : ''}">${d.getDate()}</span>`;
    }
  }
  $('cal').innerHTML = html;
}
$('calPrev').onclick = () => { calOff--; renderCal(); };
$('calNext').onclick = () => { calOff++; renderCal(); };
$('calNow').onclick = () => { calOff = 0; renderCal(); };

/* ---------- countdowns ---------- */
function nextOcc(c) {
  const today = dayStart(new Date());
  if (c.date.length === 5) { let d = new Date(today.getFullYear() + '-' + c.date + 'T00:00'); if (d < today) d = new Date((today.getFullYear() + 1) + '-' + c.date + 'T00:00'); return { d, span: 365 }; }
  const d = new Date(c.date + 'T00:00'); return { d, span: Math.max(1, Math.round((d - new Date(c.created || Date.now())) / 864e5)) };
}
function renderCds() {
  const box = $('cds'); box.innerHTML = '';
  const colors = ['var(--orange)', 'var(--green)', 'var(--teal)', 'var(--yellow)', 'var(--red)'];
  countdowns.map(c => ({ c, ...nextOcc(c) })).sort((a, b) => a.d - b.d).forEach((x, i) => {
    const days = Math.round((x.d - dayStart(new Date())) / 864e5);
    const pct = Math.max(4, Math.min(100, 100 - days / x.span * 100));
    const el = h('div', 'cd');
    el.innerHTML = `<div><span class="d" style="color:${colors[i % 5]}">${days < 0 ? 'done' : days === 0 ? 'today' : days + 'd'}</span><span class="nm"></span></div><div class="bar"><i style="width:${pct}%;background:${colors[i % 5]}"></i></div>`;
    el.querySelector('.nm').textContent = x.c.name;
    longPress(el, () => sheet('Remove "' + x.c.name + '"?', [], [{ t: 'remove', warn: true, fn: () => { countdowns = countdowns.filter(y => y !== x.c); store.set('countdowns', countdowns); renderCds(); } }]));
    box.appendChild(el);
  });
}
$('cdAdd').onclick = () => sheet('Count down to…', [{ k: 'name', label: 'name (emoji welcome)', type: 'text' }, { k: 'date', label: 'date', type: 'date' }, { k: 'yearly', label: 'repeats every year', type: 'select', v: 'no', opts: [['no', 'no'], ['yes', 'yes']] }],
  [{ t: 'add', pri: true, fn: v => { if (!v.name.trim() || !v.date) return; countdowns.push({ id: uid(), name: v.name.trim(), date: v.yearly === 'yes' ? v.date.slice(5) : v.date, created: Date.now() }); store.set('countdowns', countdowns); renderCds(); } }]);

/* ---------- apps, dock, search ---------- */
let apps = [];
const iconCache = {};
function iconOf(pkg) { if (!(pkg in iconCache)) iconCache[pkg] = A.icon(pkg) || ''; return iconCache[pkg]; }
function iconEl(app, cls) {
  const src = iconOf(app.pkg);
  if (src) { const i = h('img', cls); i.src = 'data:image/png;base64,' + src; i.alt = app.label; return i; }
  return h('div', 'ph ' + (cls || ''), app.label.slice(0, 2));
}
function loadApps() { apps = J(A.apps(), []).sort((a, b) => a.label.localeCompare(b.label)); dock = dock.filter(p => apps.some(a => a.pkg === p)); }
function renderDock() {
  const d = $('dock'); d.innerHTML = '';
  if (!dock.length) { d.appendChild(h('span', 'dim small', 'long-press an app in search to pin it here')); return; }
  dock.forEach((p, i) => {
    const a = apps.find(x => x.pkg === p); if (!a) return;
    const el = iconEl(a);
    longPress(el, () => sheet(a.label, [], [
      { t: 'unpin', warn: true, fn: () => { dock.splice(i, 1); store.set('dock', dock); renderDock(); } },
      { t: '← move left', fn: () => { if (i > 0) { [dock[i - 1], dock[i]] = [dock[i], dock[i - 1]]; store.set('dock', dock); renderDock(); } } },
      { t: 'app info', fn: () => A.appInfo(p) }]), () => A.launch(p));
    d.appendChild(el);
  });
}
const q = $('q');
function renderDrawer() {
  const s = q.value.trim().toLowerCase();
  const list = $('appList'); list.innerHTML = '';
  const hits = apps.filter(a => !s || a.label.toLowerCase().includes(s)).sort((a, b) => s ? (b.label.toLowerCase().startsWith(s) - a.label.toLowerCase().startsWith(s)) : 0);
  $('drawerHint').textContent = s ? (hits.length ? 'enter opens ' + hits[0].label : 'enter → ' + (cfg.searchMode === 'claude' ? 'ask claude' : 'search the web')) : apps.length + ' apps · long-press for options';
  hits.forEach(a => {
    const r = h('div', 'app'); r.appendChild(iconEl(a)); r.appendChild(h('span', '', a.label));
    if (dock.includes(a.pkg)) r.appendChild(h('span', 'pin', 'docked'));
    longPress(r, () => sheet(a.label, [], [
      { t: dock.includes(a.pkg) ? 'unpin from dock' : 'pin to dock', pri: true, fn: () => { dock = dock.includes(a.pkg) ? dock.filter(x => x !== a.pkg) : [...dock, a.pkg]; store.set('dock', dock); renderDock(); renderDrawer(); } },
      { t: 'app info / uninstall', fn: () => A.appInfo(a.pkg) }]), () => { closeDrawer(); A.launch(a.pkg); });
    list.appendChild(r);
  });
}
function openDrawer() { $('drawer').classList.remove('hidden'); renderDrawer(); }
function closeDrawer() { $('drawer').classList.add('hidden'); q.value = ''; q.blur(); }
q.addEventListener('focus', openDrawer);
q.addEventListener('input', renderDrawer);
q.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const s = q.value.trim(); if (!s) return;
  const hits = apps.filter(a => a.label.toLowerCase().includes(s.toLowerCase()));
  const exact = hits.find(a => a.label.toLowerCase().startsWith(s.toLowerCase()));
  closeDrawer();
  if (exact || hits.length === 1) A.launch((exact || hits[0]).pkg);
  else if (cfg.searchMode === 'claude') A.askClaude(s); else A.webSearch(s);
});
$('drawer').addEventListener('click', e => { if (e.target.id === 'drawer') closeDrawer(); });
function renderMode() { $('mode').textContent = cfg.searchMode + ' ⌄'; q.placeholder = cfg.searchMode === 'claude' ? 'open an app or ask claude…' : 'open an app or search the web…'; }
$('mode').onclick = () => { cfg.searchMode = cfg.searchMode === 'claude' ? 'web' : 'claude'; store.set('config', cfg); renderMode(); if (!$('drawer').classList.contains('hidden')) renderDrawer(); };

/* ---------- sheet (in-page dialog) ---------- */
function sheet(title, fields, actions) {
  const c = $('sheetCard'); c.innerHTML = '';
  c.appendChild(h('h3', '', title));
  const inputs = {};
  fields.forEach(fd => {
    c.appendChild(h('label', '', fd.label));
    let el;
    if (fd.type === 'select') { el = h('select'); fd.opts.forEach(([v, t]) => { const o = h('option', '', t); o.value = v; el.appendChild(o); }); }
    else if (fd.type === 'textarea') el = h('textarea');
    else { el = h('input'); el.type = fd.type; }
    el.value = fd.v || ''; inputs[fd.k] = el; c.appendChild(el);
  });
  const btns = h('div', 'btns');
  const close = () => $('sheet').classList.add('hidden');
  const cancel = h('button', '', 'cancel'); cancel.onclick = close; btns.appendChild(cancel);
  actions.forEach(a => {
    const b = h('button', a.pri ? 'pri' : a.warn ? 'warn' : '', a.t);
    b.onclick = () => { const v = {}; for (const k in inputs) v[k] = inputs[k].value; close(); a.fn(v); };
    btns.appendChild(b);
  });
  c.appendChild(btns);
  $('sheet').classList.remove('hidden');
  const first = c.querySelector('input[type=text]'); if (first && !first.value) setTimeout(() => first.focus(), 60);
}
$('sheet').addEventListener('click', e => { if (e.target.id === 'sheet') $('sheet').classList.add('hidden'); });

/* ---------- settings ---------- */
$('gear').onclick = () => sheet('Settings', [
  { k: 'cfg', label: 'config — cities (name, tz, lat, lon), home weather place, start page', type: 'textarea', v: JSON.stringify(cfg, null, 1) }
], [
  { t: 'location access', fn: () => A.requestLocation() },
  { t: 'backup / restore', fn: () => sheet('Backup — copy this text somewhere safe, or paste a backup and press restore', [{ k: 'data', label: 'lists, countdowns, dock', type: 'textarea', v: JSON.stringify({ lists, countdowns, dock, cfg }) }],
      [{ t: 'restore', pri: true, fn: v => { const d = J(v.data, null); if (!d || !d.lists) return A.toast('That does not look like a backup'); lists = d.lists; countdowns = d.countdowns || countdowns; dock = d.dock || dock; if (d.cfg) cfg = d.cfg; ['lists', 'countdowns', 'dock', 'config'].forEach((k, i) => store.set(k, [lists, countdowns, dock, cfg][i])); renderAll(); refreshWeather(true); } }]) },
  { t: 'save', pri: true, fn: v => { const n = J(v.cfg, null); if (!n || !Array.isArray(n.cities)) return A.toast('Config is not valid JSON'); cfg = Object.assign({}, DEFAULT_CONFIG, n); store.set('config', cfg); renderMode(); renderWorld(); refreshWeather(true); } }
]);

/* ---------- lifecycle (called from Java) ---------- */
window.onBack = () => {
  if (!$('sheet').classList.contains('hidden')) return $('sheet').classList.add('hidden');
  if (!$('drawer').classList.contains('hidden')) return closeDrawer();
  goPage(cfg.startPage || 0, true);
};
window.onHome = () => { $('sheet').classList.add('hidden'); closeDrawer(); goPage(cfg.startPage || 0, true); };
window.onResume = () => { loadApps(); renderDock(); tick(); refreshWeather(false); };
window.onLocationGranted = () => refreshWeather(true);

function tick() { renderHeader(); renderWorld(); const b = renderBattery(); renderDevice(b); renderDateCard(); renderCal(); renderCds(); renderNext(); }
function renderAll() { renderLists(); renderMode(); tick(); renderAir(); renderDock(); }

loadApps();
renderAll();
requestAnimationFrame(() => goPage(cfg.startPage || 0));
refreshWeather(false);
setInterval(tick, 30000);
setInterval(() => refreshWeather(false), 10 * 60000);

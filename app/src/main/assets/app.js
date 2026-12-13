/* Stilla — a quiet launcher. Native calls go through window.Android (MainActivity.java). */
'use strict';

const MOCK_APPS = [['Phone','com.google.android.dialer'],['Messages','com.google.android.apps.messaging'],['Chrome','com.android.chrome'],['Camera','com.google.android.GoogleCamera'],['WhatsApp','com.whatsapp'],['Gmail','com.google.android.gm'],['Maps','com.google.android.apps.maps'],['Claude','com.anthropic.claude'],['Spotify','com.spotify.music'],['Settings','com.android.settings'],['Photos','com.google.android.apps.photos'],['Calendar','com.google.android.calendar'],['Clock','com.google.android.deskclock'],['Files','com.google.android.apps.nbu.files'],['Hevy','com.hevy'],['Garmin Connect','com.garmin.android.apps.connectmobile'],['YouTube','com.google.android.youtube'],['Kindle','com.amazon.kindle'],['Uber','com.ubercab'],['Revolut','com.revolut.revolut'],['Notion','notion.id'],['Obsidian','md.obsidian'],['Duolingo','com.duolingo'],['Instagram','com.instagram.android']];
const A = window.Android || {
  apps: () => JSON.stringify(MOCK_APPS.map(([label, pkg]) => ({ label, pkg }))),
  icon: () => '', launch: p => console.log('launch', p), appInfo: p => console.log('info', p),
  askClaude: q => console.log('claude', q), webSearch: q => console.log('web', q), openUrl: u => console.log('url', u),
  toast: t => console.log('toast', t), copy: t => console.log('copy', t),
  location: () => '', isDark: () => false, setTheme: () => {},
  hasContacts: () => false, requestContacts: () => {}, contacts: () => '[]', openContact: () => {},
  openWidgets: () => console.log('widgets'), tick: () => {}, haptic: () => {}, expandNotifications: () => console.log('notifications')
};
const $ = id => document.getElementById(id);
const J = (s, d) => { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const store = {
  get: (k, d) => { try { const v = localStorage.getItem('stilla.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem('stilla.' + k, JSON.stringify(v)); } catch (e) {} }
};
const isML = s => /[ഀ-ൿ]/.test(s);

/* ---------- state ---------- */
let apps = [];                               // [{label, pkg}]
let names = store.get('names', {});          // pkg -> custom name (any script)
let favs = store.get('favs', null);          // [pkg]
let hidden = store.get('hidden', []);        // [pkg]
let opts = Object.assign({ theme: 'auto', icons: false, h24: true, weather: true }, store.get('opts', {}));
const saveAll = () => { store.set('names', names); store.set('favs', favs); store.set('hidden', hidden); store.set('opts', opts); };
const nameOf = a => names[a.pkg] || a.label;
const iconCache = {};
function icon(a, size) {
  if (!(a.pkg in iconCache)) iconCache[a.pkg] = A.icon(a.pkg) || '';
  const src = iconCache[a.pkg];
  if (src) { const i = el('img'); i.src = 'data:image/png;base64,' + src; i.alt = ''; return i; }
  return el('span', 'ph', a.label.charAt(0));
}
function label(a) { const s = el('span', isML(nameOf(a)) ? 'ml' : '', nameOf(a)); return s; }

function loadApps() {
  apps = J(A.apps(), []);
  const pk = new Set(apps.map(a => a.pkg));
  if (!favs) {
    const pref = ['com.google.android.dialer', 'com.google.android.apps.messaging', 'com.whatsapp', 'com.android.chrome', 'com.google.android.gm', 'com.google.android.apps.maps', 'com.google.android.GoogleCamera', 'com.anthropic.claude'];
    favs = pref.filter(p => pk.has(p)).slice(0, 6);
    if (!favs.length) favs = apps.slice(0, 5).map(a => a.pkg);
    saveAll();
  }
  favs = favs.filter(p => pk.has(p));
}
const appBy = pkg => apps.find(a => a.pkg === pkg);

/* ---------- long press ---------- */
function press(node, onTap, onLong) {
  let t = null, fired = false, x = 0, y = 0;
  node.addEventListener('pointerdown', e => { fired = false; x = e.clientX; y = e.clientY; clearTimeout(t); t = setTimeout(() => { fired = true; A.haptic(); onLong && onLong(); }, 460); });
  node.addEventListener('pointermove', e => { if (Math.abs(e.clientX - x) > 8 || Math.abs(e.clientY - y) > 8) { clearTimeout(t); } });
  ['pointerup', 'pointercancel'].forEach(ev => node.addEventListener(ev, () => clearTimeout(t)));
  node.addEventListener('click', e => { e.stopPropagation(); if (fired) { fired = false; return; } onTap && onTap(); });
  node.addEventListener('contextmenu', e => e.preventDefault());
}
function open(a) { closeSearch(); A.launch(a.pkg); setTimeout(() => { closeDrawer(); }, 350); }

/* ---------- theme ---------- */
function applyTheme() {
  const dark = opts.theme === 'dark' || (opts.theme === 'auto' && (A.isDark() === true || A.isDark() === 'true' || (!window.Android && matchMedia('(prefers-color-scheme: dark)').matches)));
  document.documentElement.classList.toggle('dark', dark);
  A.setTheme(dark ? 'dark' : 'light');
}

/* ---------- clock ---------- */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function tick() {
  const d = new Date();
  let hh = d.getHours();
  if (!opts.h24) hh = hh % 12 || 12;
  $('time').textContent = (opts.h24 ? String(hh).padStart(2, '0') : hh) + ':' + String(d.getMinutes()).padStart(2, '0');
  $('date').textContent = DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
}
setInterval(tick, 5000);

/* ---------- weather (one quiet line) ---------- */
function wxWord(c) { return c === 0 ? 'clear' : c <= 2 ? 'partly cloudy' : c === 3 ? 'cloudy' : c <= 48 ? 'fog' : c <= 57 ? 'drizzle' : c <= 67 ? 'rain' : c <= 77 ? 'snow' : c <= 82 ? 'showers' : c <= 86 ? 'snow' : 'storm'; }
async function weather(force) {
  if (!opts.weather) { $('wx').textContent = ''; return; }
  const c = store.get('wx', null);
  if (c && c.text) $('wx').textContent = c.text;
  if (!force && c && Date.now() - c.at < 30 * 60000) return;
  const loc = J(A.location(), null) || { lat: 45.4642, lon: 9.19 };
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + loc.lat + '&longitude=' + loc.lon + '&current=temperature_2m,weather_code&timezone=auto');
    const j = await r.json();
    const text = Math.round(j.current.temperature_2m) + '° ' + wxWord(j.current.weather_code);
    store.set('wx', { at: Date.now(), text });
    $('wx').textContent = text;
  } catch (e) {}
}

/* ---------- home favourites ---------- */
function renderFavs() {
  const box = $('favs'); box.innerHTML = '';
  if (!favs.length) { box.appendChild(el('div', 'empty-hint', 'Long-press any app and choose “Add to home”.')); return; }
  favs.forEach((p, i) => {
    const a = appBy(p); if (!a) return;
    const r = el('div', 'fav');
    r.style.animationDelay = (i * 45) + 'ms';
    if (opts.icons) r.appendChild(icon(a));
    r.appendChild(label(a));
    press(r, () => open(a), () => appSheet(a));
    box.appendChild(r);
  });
}

/* ---------- all apps drawer ---------- */
const sortKey = a => nameOf(a).toLocaleLowerCase();
function firstChar(a) {
  const n = nameOf(a).trim();
  if (isML(n.charAt(0))) return n.charAt(0);
  const c = n.charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
}
function renderDrawer() {
  const list = $('appList'), scrub = $('scrub');
  list.innerHTML = ''; scrub.innerHTML = '';
  const vis = apps.filter(a => !hidden.includes(a.pkg)).sort((a, b) => {
    const ma = isML(nameOf(a).charAt(0)), mb = isML(nameOf(b).charAt(0));
    if (ma !== mb) return ma ? 1 : -1;               // Latin names first, Malayalam after
    return sortKey(a).localeCompare(sortKey(b), ma ? 'ml' : 'en');
  });
  $('appCount').textContent = vis.length;
  let cur = null;
  vis.forEach(a => {
    const f = firstChar(a);
    if (f !== cur) { cur = f; const s = el('div', 'sec', f); s.id = 'sec-' + f; list.appendChild(s); const l = el('span', '', f); l.dataset.k = f; scrub.appendChild(l); }
    const r = el('div', 'row');
    if (opts.icons) r.appendChild(icon(a));
    r.appendChild(label(a));
    press(r, () => open(a), () => appSheet(a));
    list.appendChild(r);
  });
}
/* Niagara-style scrubber: letters bow out in a wave around the finger, with a haptic tick per letter */
let scrubLetter = null, scrubRaf = 0, scrubY = 0, scrubActive = false;
function scrubFrame() {
  scrubRaf = 0;
  const spans = [...$('scrub').children]; if (!spans.length) return;
  const y = scrubY, SIGMA = 58, PUSH = 54;
  let best = null, bestD = 1e9;
  spans.forEach(x => {
    const b = x.getBoundingClientRect(), cy = b.top + b.height / 2, d = cy - y;
    const g = scrubActive ? Math.exp(-(d * d) / (2 * SIGMA * SIGMA)) : 0;   // bell curve around the finger
    x.style.transform = 'translateX(' + (-PUSH * g).toFixed(1) + 'px) scale(' + (1 + 0.85 * g).toFixed(3) + ')';
    x.style.opacity = scrubActive ? (0.35 + 0.65 * g).toFixed(2) : '';
    if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = x; }
  });
  if (!scrubActive) return;
  spans.forEach(x => x.classList.toggle('on', x === best));
  if (best.dataset.k !== scrubLetter) {
    scrubLetter = best.dataset.k;
    A.tick();                                   // light haptic on every letter change
    const sec = document.getElementById('sec-' + scrubLetter);
    if (sec) $('appList').scrollTo({ top: sec.offsetTop - $('appList').offsetTop, behavior: 'smooth' });
    const bub = $('bubble'); bub.textContent = scrubLetter;
    bub.classList.toggle('ml', isML(scrubLetter));
    bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop');
  }
  $('bubble').classList.add('on');
  $('bubble').style.transform = 'translateY(' + (y - 36) + 'px)';
}
function scrubTo(e) {
  const t = e.touches ? e.touches[0] : e;
  scrubY = t.clientY; scrubActive = true;
  $('scrub').classList.add('active');
  if (!scrubRaf) scrubRaf = requestAnimationFrame(scrubFrame);
}
function scrubEnd() {
  scrubActive = false; scrubLetter = null;
  $('scrub').classList.remove('active');
  $('bubble').classList.remove('on');
  [...$('scrub').children].forEach(x => x.classList.remove('on'));
  if (!scrubRaf) scrubRaf = requestAnimationFrame(scrubFrame);   // springs the letters back
}
$('scrub').addEventListener('touchstart', e => { e.preventDefault(); scrubTo(e); }, { passive: false });
$('scrub').addEventListener('touchmove', e => { e.preventDefault(); scrubTo(e); }, { passive: false });
$('scrub').addEventListener('touchend', scrubEnd); $('scrub').addEventListener('touchcancel', scrubEnd);
$('scrub').addEventListener('mousedown', e => { scrubTo(e); const mv = ev => scrubTo(ev), up = () => { scrubEnd(); removeEventListener('mousemove', mv); removeEventListener('mouseup', up); }; addEventListener('mousemove', mv); addEventListener('mouseup', up); });

function openDrawer() { renderDrawer(); $('appList').scrollTop = 0; document.body.classList.add('drawer', 'away'); }
function closeDrawer() { document.body.classList.remove('drawer'); if (!document.body.classList.contains('searching')) document.body.classList.remove('away'); }

/* swipe down at top of list closes the drawer */
(() => {
  let y0 = null;
  $('appList').addEventListener('touchstart', e => { y0 = $('appList').scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
  $('appList').addEventListener('touchmove', e => { if (y0 != null && e.touches[0].clientY - y0 > 90) { y0 = null; closeDrawer(); } }, { passive: true });
})();

/* ---------- home gestures ---------- */
(() => {
  let x0 = 0, y0 = 0, t0 = 0, on = false;
  const h = $('home');
  h.addEventListener('touchstart', e => { on = true; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
  h.addEventListener('touchend', e => {
    if (!on) return; on = false;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0, fast = Date.now() - t0 < 600;
    if (!fast) return;
    if (dx > 70 && Math.abs(dx) > Math.abs(dy) * 1.4) A.openWidgets();
    else if (dy < -70 && Math.abs(dy) > Math.abs(dx) * 1.4) openDrawer();
    else if (dy > 70 && Math.abs(dy) > Math.abs(dx) * 1.4) A.expandNotifications();
  }, { passive: true });
  // long-press on empty space opens settings
  let lt = null, lx = 0, ly = 0;
  h.addEventListener('pointerdown', e => { if (e.target.closest('.fav')) return; lx = e.clientX; ly = e.clientY; lt = setTimeout(settingsSheet, 520); });
  h.addEventListener('pointermove', e => { if (Math.abs(e.clientX - lx) > 8 || Math.abs(e.clientY - ly) > 8) clearTimeout(lt); });
  ['pointerup', 'pointercancel'].forEach(ev => h.addEventListener(ev, () => clearTimeout(lt)));
  h.addEventListener('contextmenu', e => e.preventDefault());
})();

/* ---------- global search ---------- */
const q = $('q');
function score(a, s) {
  const fields = [nameOf(a), a.label, a.pkg.split('.').pop()].map(x => x.toLocaleLowerCase());
  let best = 0;
  fields.forEach((f, i) => {
    const w = i === 2 ? 0.5 : 1;
    if (f === s) best = Math.max(best, 100 * w);
    else if (f.startsWith(s)) best = Math.max(best, 80 * w);
    else if (f.split(/[\s\-_.]+/).some(p => p.startsWith(s))) best = Math.max(best, 60 * w);
    else if (f.includes(s)) best = Math.max(best, 40 * w);
  });
  return best;
}
function calc(s) {
  if (!/^[\d\s+\-*/×÷().,%^]+$/.test(s) || !/[+\-*/×÷^%]/.test(s) || !/\d/.test(s)) return null;
  try {
    const expr = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**').replace(/,/g, '.').replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
    const v = Function('"use strict";return (' + expr + ')')();
    if (typeof v !== 'number' || !isFinite(v)) return null;
    return +v.toPrecision(12);
  } catch (e) { return null; }
}
let firstAction = null;
function runSearch() {
  const raw = q.value, s = raw.trim().toLocaleLowerCase();
  $('bar').querySelector('.search').classList.toggle('has', !!raw);
  const box = $('resList'); box.innerHTML = ''; firstAction = null;
  if (!s) { box.appendChild(el('div', 'rgroup', 'Type to search apps, contacts and the web')); return; }
  const group = t => box.appendChild(el('div', 'rgroup', t));
  const row = (text, tag, fn, extra) => {
    const r = el('div', 'row' + (firstAction ? '' : ' first'));
    if (extra) r.appendChild(extra);
    const t = el('span', isML(text) ? 'ml' : '', text); r.appendChild(t);
    if (tag) r.appendChild(el('span', 'tag', tag));
    press(r, fn); box.appendChild(r);
    if (!firstAction) firstAction = fn;
    return t;
  };
  const v = calc(raw);
  if (v != null) { const c = el('div', 'calc', '= ' + v.toLocaleString('en', { maximumFractionDigits: 10 })); press(c, () => { A.copy(String(v)); A.toast('Copied ' + v); }); box.appendChild(c); }
  const hits = apps.map(a => ({ a, sc: score(a, s) })).filter(x => x.sc > 0).sort((x, y) => y.sc - x.sc || nameOf(x.a).localeCompare(nameOf(y.a))).slice(0, 6);
  if (hits.length) {
    group('Apps');
    hits.forEach(({ a }) => {
      const t = row(nameOf(a), hidden.includes(a.pkg) ? 'hidden' : '', () => open(a), opts.icons ? icon(a) : null);
      if (names[a.pkg]) t.appendChild(el('span', 'orig', a.label));
      t.parentNode.addEventListener('contextmenu', e => e.preventDefault());
    });
  }
  if (s.length >= 2 && A.hasContacts() && A.hasContacts() !== 'false') {
    const cs = J(A.contacts(raw.trim()), []);
    if (cs.length) { group('Contacts'); cs.forEach(c => row(c.name, '', () => { closeSearch(); A.openContact(c.uri); })); }
  }
  group('Search');
  row('Ask Claude “' + raw.trim() + '”', 'claude', () => { closeSearch(); A.askClaude(raw.trim()); });
  row('Search the web', 'web', () => { closeSearch(); A.webSearch(raw.trim()); });
  row('Find in Maps', 'maps', () => { closeSearch(); A.openUrl('geo:0,0?q=' + encodeURIComponent(raw.trim())); });
  row('YouTube', 'video', () => { closeSearch(); A.openUrl('https://www.youtube.com/results?search_query=' + encodeURIComponent(raw.trim())); });
  row('Play Store', 'apps', () => { closeSearch(); A.openUrl('market://search?q=' + encodeURIComponent(raw.trim())); });
}
function openSearch() { document.body.classList.add('searching', 'away'); runSearch(); }
function closeSearch() { q.value = ''; q.blur(); document.body.classList.remove('searching'); if (!document.body.classList.contains('drawer')) document.body.classList.remove('away'); $('bar').querySelector('.search').classList.remove('has'); }
q.addEventListener('focus', openSearch);
q.addEventListener('input', runSearch);
q.addEventListener('keydown', e => { if (e.key === 'Enter' && firstAction) { e.preventDefault(); firstAction(); } });
$('clear').addEventListener('click', e => { e.preventDefault(); q.value = ''; runSearch(); q.focus(); });
$('results').addEventListener('click', e => { if (e.target.id === 'results') closeSearch(); });

/* ---------- bottom sheets ---------- */
function openSheet(build) {
  const sh = $('sheet'); sh.innerHTML = ''; sh.appendChild(el('div', 'grab'));
  build(sh); document.body.classList.add('sheet-open');
}
function closeSheet() { document.body.classList.remove('sheet-open'); document.activeElement && document.activeElement.blur(); }
$('scrim').addEventListener('click', closeSheet);
function opt(parent, text, value, fn, cls) {
  const o = el('div', 'opt' + (cls ? ' ' + cls : ''));
  o.appendChild(el('span', isML(text) ? 'ml' : '', text));
  if (value != null) o.appendChild(el('span', 'v', value));
  o.addEventListener('click', fn); parent.appendChild(o); return o;
}
function refresh() { saveAll(); renderFavs(); if (document.body.classList.contains('drawer')) renderDrawer(); if (document.body.classList.contains('searching')) runSearch(); }

function appSheet(a) {
  openSheet(sh => {
    sh.appendChild(el('h3', isML(nameOf(a)) ? 'ml' : '', nameOf(a)));
    sh.appendChild(el('div', 'sub', names[a.pkg] ? 'Originally “' + a.label + '”' : a.pkg));
    const f = el('div', 'field'); const inp = el('input'); inp.placeholder = 'Rename — any language'; inp.value = names[a.pkg] || '';
    f.appendChild(inp); sh.appendChild(f);
    const o = el('div', 'opts'); sh.appendChild(o);
    const inFav = favs.includes(a.pkg);
    opt(o, inFav ? 'Remove from home' : 'Add to home', null, () => { favs = inFav ? favs.filter(p => p !== a.pkg) : [...favs, a.pkg]; closeSheet(); refresh(); });
    if (inFav && favs.indexOf(a.pkg) > 0) opt(o, 'Move up on home', null, () => { const i = favs.indexOf(a.pkg); [favs[i - 1], favs[i]] = [favs[i], favs[i - 1]]; closeSheet(); refresh(); });
    if (names[a.pkg]) opt(o, 'Restore original name', a.label, () => { delete names[a.pkg]; closeSheet(); refresh(); });
    opt(o, hidden.includes(a.pkg) ? 'Show in app list' : 'Hide from app list', null, () => { hidden = hidden.includes(a.pkg) ? hidden.filter(p => p !== a.pkg) : [...hidden, a.pkg]; closeSheet(); refresh(); });
    opt(o, 'App info', null, () => { closeSheet(); A.appInfo(a.pkg); });
    const b = el('div', 'btn-row'); const c = el('button', 'btn', 'Cancel'); const s = el('button', 'btn pri', 'Save');
    c.onclick = closeSheet;
    s.onclick = () => { const v = inp.value.trim(); if (v && v !== a.label) names[a.pkg] = v; else delete names[a.pkg]; closeSheet(); refresh(); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') s.onclick(); });
    b.append(c, s); sh.appendChild(b);
  });
}

function settingsSheet() {
  if (document.body.classList.contains('sheet-open')) return;
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Stilla'));
    sh.appendChild(el('div', 'sub', 'Swipe up for all apps · right for widgets · down for notifications'));
    const o = el('div', 'opts'); sh.appendChild(o);
    const themes = ['auto', 'light', 'dark'];
    opt(o, 'Theme', opts.theme, () => { opts.theme = themes[(themes.indexOf(opts.theme) + 1) % 3]; saveAll(); applyTheme(); closeSheet(); settingsSheet(); });
    opt(o, 'App icons', opts.icons ? 'on' : 'off', () => { opts.icons = !opts.icons; closeSheet(); refresh(); settingsSheet(); });
    opt(o, '24-hour clock', opts.h24 ? 'on' : 'off', () => { opts.h24 = !opts.h24; saveAll(); tick(); closeSheet(); settingsSheet(); });
    opt(o, 'Weather under the date', opts.weather ? 'on' : 'off', () => { opts.weather = !opts.weather; saveAll(); weather(true); closeSheet(); settingsSheet(); });
    opt(o, 'Contacts in search', A.hasContacts() && A.hasContacts() !== 'false' ? 'on' : 'allow', () => { A.requestContacts(); closeSheet(); });
    if (hidden.length) opt(o, 'Hidden apps', hidden.length, () => { closeSheet(); setTimeout(hiddenSheet, 300); });
    opt(o, 'Back up names & home', null, () => { closeSheet(); setTimeout(backupSheet, 300); });
  });
}
function hiddenSheet() {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Hidden apps')); sh.appendChild(el('div', 'sub', 'Tap to show again. Hidden apps still appear in search.'));
    const o = el('div', 'opts'); sh.appendChild(o);
    hidden.map(appBy).filter(Boolean).forEach(a => opt(o, nameOf(a), 'show', () => { hidden = hidden.filter(p => p !== a.pkg); closeSheet(); refresh(); }));
  });
}
function backupSheet() {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Backup')); sh.appendChild(el('div', 'sub', 'Copy this text to keep your names and home list. Paste a backup and tap Restore to bring them back.'));
    const t = el('textarea', 'backup'); t.value = JSON.stringify({ names, favs, hidden, opts }); sh.appendChild(t);
    const b = el('div', 'btn-row'); const c = el('button', 'btn', 'Copy'); const r = el('button', 'btn pri', 'Restore');
    c.onclick = () => { A.copy(t.value); A.toast('Copied'); };
    r.onclick = () => { const d = J(t.value, null); if (!d || !d.names) return A.toast('That is not a Stilla backup'); names = d.names; favs = d.favs || favs; hidden = d.hidden || []; opts = Object.assign(opts, d.opts || {}); closeSheet(); applyTheme(); refresh(); };
    b.append(c, r); sh.appendChild(b);
  });
}

/* ---------- called from Java ---------- */
window.onBack = () => {
  if (document.body.classList.contains('sheet-open')) return closeSheet();
  if (document.body.classList.contains('searching')) return closeSearch();
  if (document.body.classList.contains('drawer')) return closeDrawer();
};
window.onHome = () => { closeSheet(); closeSearch(); closeDrawer(); };
window.onResume = () => { loadApps(); applyTheme(); tick(); renderFavs(); weather(false); };
window.onContactsGranted = () => { if (document.body.classList.contains('searching')) runSearch(); A.toast('Contacts now appear in search'); };
window.onThemeChanged = () => applyTheme();

loadApps(); applyTheme(); tick(); renderFavs(); weather(false);

/* keep the page pinned: focusing inputs must never scroll the whole screen */
const pin = () => { if (document.body.scrollTop || document.documentElement.scrollTop || window.scrollY) { document.body.scrollTop = 0; document.documentElement.scrollTop = 0; window.scrollTo(0, 0); } };
document.body.addEventListener('scroll', pin); window.addEventListener('scroll', pin); window.addEventListener('resize', () => setTimeout(pin, 50));

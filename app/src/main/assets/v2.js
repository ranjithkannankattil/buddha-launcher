/* Buddha launcher — v2 layer: settings pages, long-press menu, left-screen widgets, backups, font balance.
   Loaded after app.js; functions declared here replace the app.js versions of the same name. */
'use strict';

/* ---------- icons (stroke, 24px) ---------- */
const IC = {
  theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" stroke="none"/>',
  image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-5 4 4 3-3 4 4"/>',
  type: '<path d="M5 19L10.5 5h1L17 19M7.4 14h7.2"/>',
  ml: '<text x="12" y="18.5" text-anchor="middle" font-size="19" fill="currentColor" stroke="none" font-family="ML-manjari,sans-serif">മ</text>',
  size: '<path d="M4 18L8 7l4 11M5.5 14h5M14 18l3-7.5 3 7.5M15 16h4"/>',
  grid: '<rect x="5" y="5" width="5" height="5" rx="1.2"/><rect x="14" y="5" width="5" height="5" rx="1.2"/><rect x="5" y="14" width="5" height="5" rx="1.2"/><rect x="14" y="14" width="5" height="5" rx="1.2"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.2 10.1 4 4 0 0 0 7 18z"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  cal: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 10h16M9 4v4M15 4v4"/>',
  star: '<path d="M12 4l2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.7 5.4-.7z"/>',
  hash: '<path d="M9 4L7 20M17 4l-2 16M5 9h15M4 15h15"/>',
  globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.5 2.5 2.5 13.5 0 16M12 4c-2.5 2.5-2.5 13.5 0 16"/>',
  flag: '<path d="M6 20V5M6 5h10l-2 3.5L16 12H6"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20h4"/>',
  music: '<path d="M9 17V6l10-2v11"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="15" r="2"/>',
  hour: '<path d="M7 4h10M7 20h10M8 4c0 4 8 4 8 8s-8 4-8 8M16 4c0 4-8 4-8 8"/>',
  layers: '<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
  box: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  coins: '<ellipse cx="12" cy="7" rx="6" ry="2.5"/><path d="M6 7v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7M6 12v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-5"/>',
  person: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>',
  moon: '<path d="M18.5 14.5A7 7 0 0 1 9.5 5.5a7 7 0 1 0 9 9z"/>',
  eyeoff: '<path d="M4 4l16 16M10 6.3A8 8 0 0 1 12 6c5 0 8 6 8 6a14 14 0 0 1-2.6 3.3M7 7.6C5 9 4 12 4 12s3 6 8 6a7.6 7.6 0 0 0 3.2-.7"/>',
  save: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
  rename: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  home: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  news: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 12h8M8 15h5"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2.05-4.95M19 5v4h-4"/>',
  tune: '<path d="M5 7h9M18 7h1M5 17h3M12 17h7"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  down: '<path d="M12 4v11M7 10l5 5 5-5M5 19h14"/>',
  trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10.5 10.5v5M13.5 10.5v5"/>',
  folder: '<path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>',
  swipe: '<path d="M19 12H6M10 7l-5 5 5 5"/>',
  hide: '<path d="M4 4l16 16"/><circle cx="12" cy="12" r="8"/>',
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  keep: '<path d="M8 17h8M9 20h6M12 4a6 6 0 0 0-3.5 10.9V17h7v-2.1A6 6 0 0 0 12 4z"/>',
  book: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5zM5 20.5A2.5 2.5 0 0 0 7.5 23H19"/>',
  pin: '<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
  spark: '<path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3"/>',
  play: '<path d="M8 5l11 7-11 7z"/>'
};
const ico = (k, cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic ' + (cls || '')); s.innerHTML = IC[k] || ''; return s; };
const LEAF = '<svg viewBox="0 0 100 100" class="leaf"><circle cx="50" cy="30" r="10"/><circle cx="50" cy="18.5" r="3.6"/><path d="M50 42 C40 42 35 47 33 56 C32 62 30 66 27 70 L73 70 C70 66 68 62 67 56 C65 47 60 42 50 42 Z"/><path d="M17 80 C23 71 39 67.5 50 70 C61 67.5 77 71 83 80 C70 85 30 85 17 80 Z"/></svg>';
const logoEl = gear => { const d = el('span', 'logo' + (gear ? ' gear' : '')); d.innerHTML = LEAF + (gear ? '<svg viewBox="0 0 24 24" class="cog"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>' : ''); return d; };

/* ---------- a stack of settings pages that slide in from the right ---------- */
const stack = [];
function settingsOpen() { return document.body.classList.contains('settings-open'); }
function pushPage(build, title) {
  const host = $('settings');
  const page = el('div', 'sp-page');
  const head = el('div', 'sp-head');
  const back = el('button', 'sp-back'); back.appendChild(ico('back')); back.onclick = () => popPage();
  const t = el('div', 'sp-title', title || '');
  head.append(back, t);
  const body = el('div', 'sp-body');
  page.append(head, body);
  build(body, t);
  // a builder written for the old bottom sheet puts its own <h3> first: lift it into the header
  const h3 = body.querySelector(':scope > h3'); if (h3 && !t.textContent) { t.textContent = h3.textContent; if (isML(h3.textContent)) t.classList.add('ml'); h3.remove(); }
  const prev = stack[stack.length - 1];
  stack.push({ page, build, title });
  host.appendChild(page);
  page.getBoundingClientRect();
  page.classList.add('in');
  if (prev) prev.page.classList.add('under');
  if (!settingsOpen()) document.body.classList.add('settings-open');
  A.tick && A.tick();
}
let newsReturn = false;   // news settings opened from the News screen: back goes back to News
function popPage() {
  const top = stack.pop(); if (!top) return;
  top.page.classList.remove('in'); top.page.classList.add('out');
  setTimeout(() => top.page.remove(), 420);
  const prev = stack[stack.length - 1];
  if (prev) { prev.page.classList.remove('under'); redraw(prev); }
  else { document.body.classList.remove('settings-open'); if (newsReturn) { newsReturn = false; loadNews(false); } }
}
function redraw(entry) {   // values on the page below may have changed
  const body = entry.page.querySelector('.sp-body'), st = body.scrollTop;
  body.innerHTML = ''; entry.build(body, entry.page.querySelector('.sp-title'));
  const h3 = body.querySelector(':scope > h3'); if (h3) h3.remove();
  body.scrollTop = st;
}
function closeSettings() { while (stack.length) { const p = stack.pop(); p.page.remove(); } document.body.classList.remove('settings-open'); }

/* openSheet / closeSheet: inside settings they become pages; elsewhere they stay bottom sheets */
function openSheet(build) {
  if (settingsOpen()) return pushPage(build);
  const sh = $('sheet'); sh.className = 'sheet'; sh.innerHTML = ''; sh.appendChild(el('div', 'grab'));
  build(sh); document.body.classList.add('sheet-open');
}
function closeSheet() {
  if (document.body.classList.contains('sheet-open')) { document.body.classList.remove('sheet-open'); document.activeElement && document.activeElement.blur(); return; }
  if (settingsOpen()) popPage();
}

/* ---------- settings rows ---------- */
function section(body, title) { const s = el('div', 'sp-sec'); s.appendChild(el('div', 'sp-sech', title)); const c = el('div', 'sp-card'); s.appendChild(c); body.appendChild(s); return c; }
function srow(card, o) {
  const r = el('div', 'sp-row' + (o.warn ? ' warn' : '') + (o.dup ? ' dup' : ''));
  if (o.icon) r.appendChild(o.icon === 'logo' ? logoEl(false) : ico(o.icon));
  const tx = el('div', 'sp-tx');
  tx.appendChild(el('div', 'sp-t' + (isML(o.title) ? ' ml' : ''), o.title));
  if (o.value != null && o.value !== '') tx.appendChild(el('div', 'sp-v' + (isML(String(o.value)) ? ' ml' : ''), String(o.value)));
  r.appendChild(tx);
  r.dataset.k = (o.title + ' ' + (o.keys || '')).toLowerCase();
  if (o.toggle) {
    const sw = el('span', 'sw2' + (o.toggle.get() ? ' on' : '')); sw.appendChild(el('i'));
    r.appendChild(sw);
    r.onclick = () => { o.toggle.set(!o.toggle.get()); sw.classList.toggle('on', o.toggle.get()); A.tick && A.tick(); };
  } else {
    if (o.go !== false && o.onClick) r.appendChild(ico('chev', 'chev'));
    if (o.onClick) r.onclick = o.onClick;
  }
  card.appendChild(r); return r;
}
const FS = { 0.88: 'Small', 1: 'Default', 1.14: 'Large', 1.3: 'Extra large' };
function settingsSheet() {
  if (settingsOpen() || document.body.classList.contains('sheet-open')) return;
  closeSearch(); closeDrawer();
  pushPage(buildSettings, '');
}
function buildSettings(body, titleEl) {
  titleEl.textContent = '';
  const hero = el('div', 'sp-hero'); hero.appendChild(logoEl(false));
  const hn = el('div', 'sp-heron'); hn.append(el('div', 'sp-name', 'Buddha'));
  hero.appendChild(hn); body.appendChild(hero);
  const sf = el('label', 'sp-search'); sf.appendChild(ico('search')); const si = el('input'); si.placeholder = 'Find a setting — fonts, clock, Kerala…'; sf.appendChild(si); body.appendChild(sf);
  const th = THEMES.find(x => x.id === opts.palette) || THEMES[0];
  const toggle = (get, set) => ({ get, set: v => { set(v); saveAll(); } });
  const tiles = el('div', 'sp-tiles');
  const tile = (icon, title, value, go, extra) => { const t = el('button', 'sp-tile'); t.append(ico(icon)); if (extra) t.append(extra); t.append(el('div', 'tt', title), el('div', 'tv' + (isML(value) ? ' ml' : ''), value)); t.onclick = go; tiles.appendChild(t); };
  const sw = el('div', 'tsw'); (th.sw || [th.bg, th.accent, th.ink]).filter(Boolean).slice(0, 3).forEach(c => { const d = el('i'); d.style.background = c; sw.appendChild(d); });
  tile('theme', 'Theme', th.ml + ' · ' + { auto: 'Auto', light: 'Day', dark: 'Night' }[opts.mode], () => pushPage(themeSheet0), sw);
  tile('image', 'Background', opts.wallDaily ? opts.wallDaily.length + ' daily photos' : opts.wall && opts.wall.url ? 'Photo' : 'None', () => pushPage(wallSheet0));
  { const t = el('button', 'sp-tile'); t.append(ico('type'), el('div', 'tt', 'Font'));
    const en = (EN_FONTS.find(f => f.id === opts.enFont) || EN_FONTS[0]), ml = (ML_FONTS.find(f => f.id === opts.mlFont) || ML_FONTS[0]);
    const a = el('div', 'tv', en.name), b = el('div', 'tv ml', ml.ml);
    a.style.fontFamily = enFamily(opts.enFont); b.style.fontFamily = `'ML-${opts.mlFont}'`;
    t.append(a, b); t.onclick = () => pushPage(fontsPage); tiles.appendChild(t); }
  tile('size', 'Text size', FS[opts.textScale] + ' · ' + opts.density, () => pushPage(sizeSheet0));

  let c = section(body, 'Look');
  c.parentNode.insertBefore(tiles, c);   // the four big tiles are part of Look
  srow(c, { dup: 1, icon: 'theme', title: 'Theme', value: th.ml + ' · ' + { auto: 'Auto', light: 'Day', dark: 'Night' }[opts.mode], onClick: () => pushPage(themeSheet0), keys: 'colour color dark night' });
  srow(c, { dup: 1, icon: 'image', title: 'Background', value: opts.wallDaily ? opts.wallDaily.length + ' daily photos' : opts.wall && opts.wall.url ? 'Photo' : 'None', onClick: () => pushPage(wallSheet0), keys: 'wallpaper photo' });
  srow(c, { dup: 1, icon: 'type', title: 'English font', value: (EN_FONTS.find(f => f.id === opts.enFont) || EN_FONTS[0]).name, onClick: () => pushPage(enFontSheet0) });
  srow(c, { dup: 1, icon: 'ml', title: 'Malayalam font', value: (ML_FONTS.find(f => f.id === opts.mlFont) || ML_FONTS[0]).ml, onClick: () => pushPage(mlFontSheet0) });
  srow(c, { dup: 1, icon: 'size', title: 'Text size & spacing', value: FS[opts.textScale] + ' · ' + opts.density, onClick: () => pushPage(sizeSheet0) });
  srow(c, { icon: 'grid', title: 'App icons', value: { off: 'Off', themed: 'Themed', original: 'Original' }[opts.icons] + (opts.icons !== 'off' ? (opts.iconsIn === 'home' ? ' · home only' : ' · everywhere') : ''), onClick: () => pushPage(iconsPage) });

  c = section(body, 'Home');
  srow(c, { icon: 'ml', title: 'All app names in Malayalam', value: 'ഫോൺ, ക്യാമറ, വാട്സ്ആപ്പ്… your own names stay', keys: 'malayalam transliterate names script', toggle: toggle(() => !!opts.mlAll, v => { opts.mlAll = v; favKey = ''; favBase = ''; drawerKey = ''; refresh(); }) });
  srow(c, { icon: 'type', title: 'Review Malayalam names', value: 'See every app and correct any name', keys: 'malayalam names review rename', onClick: () => pushPage(mlNamesPage) });
  srow(c, { icon: 'layers', title: 'Pages', value: (opts.pages || []).length ? opts.pages.map(p => p.name).join(' · ') : 'Widgets · Home · News', keys: 'pages blocks move layout screens', onClick: () => pushPage(pagesPage) });
  srow(c, { icon: 'size', title: 'Size of home apps', value: ((FAV_SIZES.find(x => x[0] === (opts.favSize || 1)) || [0, 'Standard'])[1]), keys: 'small compact size apps home more', onClick: () => pushPage(favSizePage) });
  srow(c, { icon: 'layers', title: 'Home apps in two columns', keys: 'columns grid home apps', toggle: toggle(() => opts.favCols !== 1, v => { opts.favCols = v ? 2 : 1; applyFavCols(); }) });
  srow(c, { icon: 'grid', title: 'All apps in two columns', keys: 'columns grid app list drawer', toggle: toggle(() => opts.drawerCols !== 1, v => { opts.drawerCols = v ? 2 : 1; drawerKey = ''; }) });
  srow(c, { icon: 'grid', title: 'Card layout', keys: 'cards modular minimal', toggle: toggle(() => opts.homeCards !== false, v => { opts.homeCards = v; applyCards(); }) });
  srow(c, { icon: 'cloud', title: 'Weather & city', value: opts.weather ? ((opts.wxCity && opts.wxCity.name) || (opts.wxGps !== false ? 'Where you are' : 'Not set')) : 'Off', onClick: () => pushPage(weatherPage) });
  srow(c, { icon: 'clock', title: '24-hour clock', toggle: toggle(() => opts.h24, v => { opts.h24 = v; tick(); clocksText = ''; renderClocks(); }) });
  srow(c, { icon: 'cal', title: 'Malayalam date', keys: 'kollavarsham', toggle: toggle(() => opts.mlCal, v => { opts.mlCal = v; dateKey = ''; renderDateLines(); }) });
  srow(c, { icon: 'star', title: 'നക്ഷത്രം', keys: 'naal nakshatram star', toggle: toggle(() => opts.naal, v => { opts.naal = v; dateKey = ''; renderDateLines(); }) });
  srow(c, { icon: 'hash', title: 'Week & day number', toggle: toggle(() => opts.weekNo, v => { opts.weekNo = v; dateKey = ''; renderDateLines(); }) });
  srow(c, { icon: 'globe', title: 'World clocks', value: opts.clocks.map(x => x.split('|')[1]).join(', ') || 'None', onClick: () => pushPage(clocksSheet0), keys: 'time zone city' });
  srow(c, { icon: 'flag', title: 'Holidays', value: (opts.countries || []).map(flag).join(' ') || 'None', onClick: () => pushPage(holidaySheet0), keys: 'kerala india' });
  const na = A.notifAccess();
  if (FEAT.notif) srow(c, na ? { icon: 'bell', title: 'Notification dots', toggle: toggle(() => opts.notifDots, v => { opts.notifDots = v; loadNotifs(); favKey = ''; renderFavs(); }) } : { icon: 'bell', title: 'Notification dots', value: 'Allow access', onClick: () => A.requestNotifAccess() });
  if (FEAT.notif && na) srow(c, { icon: 'music', title: 'Now playing', toggle: toggle(() => opts.media, v => { opts.media = v; mediaKey = ''; renderMedia(); }) });
  const ua = A.usageAccess();
  if (FEAT.usage) srow(c, ua ? { icon: 'hour', title: 'Screen time today', toggle: toggle(() => opts.screenTime, v => { opts.screenTime = v; stText = 'x'; renderScreenTime(); }) } : { icon: 'hour', title: 'Screen time today', value: 'Allow access', onClick: () => A.requestUsageAccess() });

  c = section(body, 'Left screen');
  srow(c, { icon: 'layers', title: 'Widgets', value: WIDGETS.filter(w => !(opts.wHidden || []).includes(w.id)).map(w => w.name).join(', '), onClick: () => pushPage(widgetsPage) });
  srow(c, { icon: 'type', title: 'Widget font', value: (opts.wEn || 'same') === 'same' && (opts.wMl || 'same') === 'same' ? 'Same as home' : 'Custom', onClick: () => pushPage(widgetFontPage) });
  srow(c, { icon: 'box', title: 'Android widgets', value: 'Calendar, weather and other phone widgets', onClick: () => { closeSettings(); A.openWidgets(); } });

  c = section(body, 'Right screen');
  srow(c, { icon: 'news', title: 'News', value: opts.newsOn === false ? 'Off' : newsFeeds().map(f => f.label).join(', '), keys: 'google news headlines right swipe', onClick: () => pushPage(newsPage) });

  c = section(body, 'Search');
  srow(c, { icon: 'search', title: 'Enter searches', value: opts.searchDefault === 'claude' ? 'Claude' : 'Google', onClick: () => { opts.searchDefault = opts.searchDefault === 'claude' ? 'google' : 'claude'; saveAll(); redraw(stack[stack.length - 1]); }, go: false, keys: 'google claude default' });
  srow(c, { icon: 'coins', title: 'Currencies', value: opts.currencies.join(' · '), onClick: () => pushPage(currencySheet0), keys: 'convert money' });
  srow(c, A.hasContacts() && A.hasContacts() !== 'false' ? { icon: 'person', title: 'Contacts in search', value: 'On' } : { icon: 'person', title: 'Contacts in search', value: 'Allow access', onClick: () => A.requestContacts() });

  c = section(body, 'Calm');
  srow(c, { icon: 'moon', title: 'Focus', value: opts.focus.on ? opts.focus.from + '–' + opts.focus.to + ' · ' + opts.focus.apps.length + ' apps' : 'Off', onClick: () => pushPage(focusSheet0) });
  srow(c, { icon: 'eyeoff', title: 'Hidden apps', value: hidden.length ? hidden.length + ' hidden' : 'None', onClick: () => pushPage(hiddenSheet0) });

  c = section(body, 'Your data');
  srow(c, { icon: 'save', title: 'Back up & restore', value: 'Names, home, folders and every setting' + (store.get('lastAuto', 0) ? ' · auto copy ' + new Date(store.get('lastAuto', 0)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''), onClick: () => pushPage(backupPage), keys: 'backup restore export import' });

  body.appendChild(el('div', 'sp-foot', NOTICE));
  body.appendChild(el('div', 'sp-foot', 'Version ' + ((A.version && A.version()) || 'dev')));
  body.appendChild(el('div', 'sp-foot', 'Buddha Launcher · fonts: Inter, Manjari and the SMC and RIT Malayalam fonts (SIL Open Font Licence)'));

  si.oninput = () => {
    const q = si.value.trim().toLowerCase();
    body.classList.toggle('sp-q', !!q);
    body.querySelectorAll('.sp-sec').forEach(sec => {
      let any = false;
      sec.querySelectorAll('.sp-row').forEach(r => { const hit = !q || r.dataset.k.includes(q); r.style.display = hit ? '' : 'none'; any = any || hit; });
      sec.style.display = any ? '' : 'none';
    });
  };
}
/* the old builders, wrapped so each opens as a page */
const themeSheet0 = b => themeSheetBody(b), wallSheet0 = b => wallSheetBody(b), enFontSheet0 = b => enFontBody(b), mlFontSheet0 = b => mlFontBody(b),
  sizeSheet0 = b => sizeBody(b), clocksSheet0 = b => clocksBody(b), holidaySheet0 = b => holidayBody(b), currencySheet0 = b => currencyBody(b),
  focusSheet0 = b => focusBody(b), hiddenSheet0 = b => hiddenBody(b);
function bodyOf(fn) {   // calls fn() whose openSheet(build) we intercept to draw into body b
  return b => { const saved = openSheetImpl; openSheetImpl = build => build(b); try { fn(); } finally { openSheetImpl = saved; } };
}
let openSheetImpl = null;
const _openSheet = openSheet;
openSheet = function (build) { if (openSheetImpl) return openSheetImpl(build); return _openSheet(build); };
const themeSheetBody = bodyOf(themeSheet), wallSheetBody = bodyOf(wallSheet), enFontBody = bodyOf(enFontSheet), mlFontBody = bodyOf(mlFontSheet),
  sizeBody = bodyOf(sizeSheet), clocksBody = bodyOf(clocksSheet), holidayBody = bodyOf(holidaySheet), currencyBody = bodyOf(currencySheet),
  focusBody = bodyOf(focusSheet), hiddenBody = bodyOf(hiddenSheet);

function iconsPage(body, t) {
  t.textContent = 'App icons';
  const seg = (vals, get, set) => { const s = el('div', 'seg'); vals.forEach(([v, l]) => { const b = el('button', get() === v ? 'on' : '', l); b.onclick = () => { set(v); saveAll(); refresh(); applyTheme(); redraw(stack[stack.length - 1]); }; s.appendChild(b); }); body.appendChild(s); };
  body.appendChild(el('div', 'rgroup', 'Style'));
  seg([['off', 'Off'], ['themed', 'Themed'], ['original', 'Original']], () => opts.icons, v => { opts.icons = v; });
  if (opts.icons !== 'off') {
    body.appendChild(el('div', 'rgroup', 'Shown'));
    seg([['home', 'Home only'], ['everywhere', 'Home & app list']], () => opts.iconsIn, v => { opts.iconsIn = v; });
  }
  if (opts.icons === 'themed') {
    body.appendChild(el('div', 'rgroup', 'Colour'));
    seg([['accent', 'Theme accent'], ['ink', 'Text colour']], () => opts.iconTint, v => { opts.iconTint = v; });
  }
  body.appendChild(el('div', 'note', 'Themed uses each app’s own one-colour icon, painted in your theme. Apps without one show their first letter.'));
}
function weatherPage(body, t) {
  t.textContent = 'Weather & city';
  const card = section(body, '');
  srow(card, { icon: 'cloud', title: 'Show weather', toggle: { get: () => opts.weather, set: v => { opts.weather = v; saveAll(); weather(true); } } });
  if (FEAT.location) {
    const loc = section(body, '');
    srow(loc, { icon: 'pin', title: 'Use where I am', toggle: { get: () => opts.wxGps !== false, set: v => {
      opts.wxGps = v; if (v) { opts.wxCity = null; store.set('locAsked', false); } saveAll(); store.set('wx', null); weather(true); redraw(stack[stack.length - 1]);
    } } });
    if (opts.wxGps !== false && A.hasLocation && !A.hasLocation()) opt(body, 'Allow location', 'Approximate only — used just for the weather', () => A.requestLocation());
  }
  body.appendChild(el('div', 'rgroup', 'City'));
  const auto = FEAT.location && opts.wxGps !== false;
  const cur = el('div', 'note', opts.wxCity ? 'Weather for ' + opts.wxCity.name + (opts.wxCity.area ? ', ' + opts.wxCity.area : '') + '. Choosing a city turns off “Use where I am”.'
    : auto ? 'Following your location. Pick a city below to fix it instead.' : 'No city set yet — search for yours below.');
  body.appendChild(cur);
  const fl = el('div', 'field'); const inp = el('input'); inp.placeholder = 'Type a city — Swansea, Milan, Kochi…'; fl.appendChild(inp); body.appendChild(fl);
  const res = el('div', 'opts'); body.appendChild(res);
  if (opts.wxCity) opt(res, 'Clear the city', null, () => { opts.wxCity = null; opts.wxGps = true; saveAll(); store.set('wx', null); weather(true); redraw(stack[stack.length - 1]); }, 'warn');
  let tm = null;
  inp.oninput = () => {
    clearTimeout(tm); const q = inp.value.trim(); if (q.length < 2) return;
    tm = setTimeout(() => fetchText('https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&name=' + encodeURIComponent(q)).then(tx => {
      res.innerHTML = '';
      (J(tx, {}).results || []).forEach(x => opt(res, x.name, [x.admin1, x.country].filter(Boolean).join(', '), () => {
        opts.wxCity = { name: x.name, area: x.country, lat: x.latitude, lon: x.longitude }; opts.wxGps = false; saveAll(); store.set('wx', null); weather(true); A.tick && A.tick(); redraw(stack[stack.length - 1]);
      }));
    }).catch(() => { res.innerHTML = ''; res.appendChild(el('div', 'note', 'Offline — try again when connected.')); }), 300);
  };
}
function backupPage(body, t) {
  t.textContent = 'Back up & restore';
  body.appendChild(el('div', 'note', 'Saves your app names (English and Malayalam), home list, folders, hidden apps, swipe actions, themes, fonts, clocks, holidays, Focus and widgets. Photos stay on your phone.'));
  const c = section(body, '');
  srow(c, { icon: 'down', title: 'Download setup', value: 'Saves to Downloads/Buddha in one tap', keys: 'download export setup', onClick: () => { if (A.downloadSetup) A.downloadSetup(backupJson()); else A.toast('Update Buddha to use this'); } });
  srow(c, { icon: 'save', title: 'Save a backup file', value: 'Choose Downloads or Google Drive', onClick: () => A.saveBackup(backupJson(), 'buddha-backup-' + new Date().toISOString().slice(0, 10) + '.json') });
  srow(c, { icon: 'up', title: 'Restore from a file', value: 'Pick a buddha-backup or stilla-backup file', onClick: () => A.openBackup() });
  srow(c, { icon: 'cal', title: 'Weekly copy to Downloads/Buddha', value: 'Also after you rename an app · keeps the last five', toggle: { get: () => opts.autoBackup !== false, set: v => { opts.autoBackup = v; saveAll(); if (v) autoBackupNow(); } } });
  body.appendChild(el('div', 'rgroup', 'As text'));
  const ta = el('textarea', 'backup'); ta.value = backupJson(); body.appendChild(ta);
  const b = el('div', 'btn-row'); const cp = el('button', 'btn', 'Copy'); const rs = el('button', 'btn pri', 'Restore this text');
  cp.onclick = () => { A.copy(ta.value); A.toast('Copied'); }; rs.onclick = () => restoreBackup(ta.value);
  b.append(cp, rs); body.appendChild(b);
  const r = section(body, 'Start over');
  srow(r, { icon: 'theme', title: 'Reset look & settings', value: 'Keeps your app names, home, folders and hidden apps', keys: 'reset default', onClick: () => confirmReset(false) });
  srow(r, { icon: 'trash', title: 'Reset everything', value: 'Back to a fresh Buddha — a copy is saved to Downloads first', keys: 'reset erase clear', warn: 1, onClick: () => confirmReset(true) });
}
function confirmReset(all) {
  openSheet(sh => {
    sh.appendChild(el('h3', '', all ? 'Reset everything?' : 'Reset look & settings?'));
    sh.appendChild(el('div', 'sub', (all ? 'Your names, home list, folders, hidden apps and every setting go back to a fresh start.' : 'Themes, fonts, background, clocks, holidays, widgets and all other settings go back to their defaults. Your app names, home list, folders and hidden apps stay.') + ' A copy of your current setup is saved to Downloads/Buddha first, so you can restore it.'));
    const b = el('div', 'btn-row'); const no = el('button', 'btn', 'Cancel'); const yes = el('button', 'btn pri', 'Reset');
    no.onclick = () => closeSheet();
    yes.onclick = () => {
      if (A.downloadSetup) A.downloadSetup(backupJson());
      const keep = all ? ['stilla.fontScale'] : ['stilla.fontScale', 'stilla.names', 'stilla.favs', 'stilla.folders', 'stilla.hidden'];
      Object.keys(localStorage).filter(k => k.startsWith('stilla.') && !keep.includes(k)).forEach(k => localStorage.removeItem(k));
      if (!all) localStorage.setItem('stilla.opts', '{}');
      if (A.removeImage) A.removeImage();
      setTimeout(() => location.reload(), 600);
    };
    b.append(no, yes); sh.appendChild(b);
  });
}
function backupJson() { return JSON.stringify({ app: 'buddha', v: 2, at: new Date().toISOString(), names, favs, hidden, folders, opts }); }
function restoreBackup(text) {
  const d = J(text, null);
  if (!d || !d.names) { A.toast('That is not a Buddha backup'); return false; }
  names = d.names; favs = d.favs || favs; hidden = d.hidden || []; folders = d.folders || folders;
  opts = Object.assign(opts, d.opts || {});
  saveAll(); favKey = ''; drawerKey = ''; themeKey = ''; dateKey = ''; clocksText = '';
  applyFonts(); applyTheme(); refresh(); renderDateLines(); renderClocks(); weather(true);
  A.toast('Restored');
  if (settingsOpen()) closeSettings();
  return true;
}
window.onBackupLoaded = text => {
  openSheet(sh => {
    const d = J(text, null);
    sh.appendChild(el('h3', '', 'Restore this backup?'));
    sh.appendChild(el('div', 'sub', d && d.names ? Object.keys(d.names).length + ' renamed apps · ' + (d.favs || []).length + ' on home' + (d.at ? ' · saved ' + new Date(d.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '') : 'This file doesn’t look like a backup.'));
    const b = el('div', 'btn-row'); const no = el('button', 'btn', 'Cancel'); const yes = el('button', 'btn pri', 'Restore');
    no.onclick = closeSheet; yes.onclick = () => { closeSheet(); restoreBackup(text); };
    b.append(no, yes); sh.appendChild(b);
  });
};
function autoBackupNow() { if (opts.autoBackup === false || !A.autoBackup) return; A.autoBackup(backupJson()); store.set('lastAuto', Date.now()); }
function maybeAutoBackup() { if (Date.now() - store.get('lastAuto', 0) > 7 * 864e5 || store.get('dirty', false)) { store.set('dirty', false); autoBackupNow(); } }

/* ---------- long-press menu: header · shortcuts (the app's) · customise (Buddha's) ---------- */
function appSheet(a) {
  const self = a.pkg === 'stilla:settings';   // Buddha's own entry: same menu, minus things only real apps have
  openSheet(sh => {
    sh.classList.add('lp');
    const head = el('div', 'lp-head');
    const iconBox = el('div', 'lp-icon'); const src = self ? '' : (A.icon(a.pkg) || ''); if (self) iconBox.appendChild(logoEl(false)); else if (src) { const i = el('img'); i.src = 'data:image/png;base64,' + src; iconBox.appendChild(i); } else iconBox.appendChild(el('span', 'ph', a.label.charAt(0)));
    const nm = el('div', 'lp-names'); nm.append(el('div', 'lp-name' + (isML(nameOf(a)) ? ' ml' : ''), nameOf(a)), el('div', 'lp-orig', names[a.pkg] ? 'Originally ' + a.label : self ? 'This launcher · opens its settings' : a.pkg));
    head.append(iconBox, nm); sh.appendChild(head);

    const sc = self ? [{ id: 'settings', label: 'Settings', self: 1 }, { id: 'pages', label: 'Pages', self: 1 }, { id: 'theme', label: 'Theme', self: 1 }] : J(A.shortcuts(a.pkg), []);
    if (sc.length) {
      sh.appendChild(el('div', 'lp-label', 'Shortcuts'));
      const row = el('div', 'lp-cards');
      sc.slice(0, 8).forEach(x => {
        const cd = el('button', 'lp-card' + (opts.swipe[a.pkg] && opts.swipe[a.pkg].id === x.id ? ' sel' : ''));
        if (x.icon) { const i = el('img'); i.src = 'data:image/png;base64,' + x.icon; cd.appendChild(i); } else cd.appendChild(ico('spark'));
        cd.appendChild(el('span', isML(x.label) ? 'ml' : '', x.label));
        if (opts.swipe[a.pkg] && opts.swipe[a.pkg].id === x.id) cd.appendChild(el('em', '', '← swipe'));
        press(cd, () => { closeSheet(); if (x.self) { closeSearch(); closeDrawer(); setTimeout(() => { settingsSheet(); if (x.id === 'pages') pushPage(pagesPage); if (x.id === 'theme') pushPage(themeSheet0); }, 280); return; } resetOnReturn = true; A.startShortcut(a.pkg, x.id); },
          () => { opts.swipe[a.pkg] = { id: x.id, label: x.label }; saveAll(); favKey = ''; renderFavs(); A.toast('Swipe left on ' + nameOf(a) + ' → ' + x.label); closeSheet(); });
        row.appendChild(cd);
      });
      sh.appendChild(row);
      sh.appendChild(el('div', 'lp-hint', 'Tap to open · press and hold to make it the swipe-left action'));
    }

    sh.appendChild(el('div', 'lp-label', 'Customise'));
    const card = el('div', 'sp-card'); sh.appendChild(card);
    // inline rename
    const rn = srow(card, { icon: 'rename', title: 'Rename', value: names[a.pkg] ? names[a.pkg] + ' · any language' : 'Any language, Malayalam too', onClick: () => {
      if (rn.nextSibling && rn.nextSibling.classList && rn.nextSibling.classList.contains('lp-rename')) return;
      const box = el('div', 'lp-rename'); const inp = el('input'); inp.value = renameStart(a); inp.placeholder = a.label;
      const sv = el('button', 'btn pri', 'Save'); const rs = el('button', 'btn', 'Original');
      const save = () => { const v = inp.value.trim(); if (v && v !== a.label) names[a.pkg] = v; else delete names[a.pkg]; store.set('dirty', true); closeSheet(); refresh(); };
      sv.onclick = save; rs.onclick = () => { delete names[a.pkg]; store.set('dirty', true); closeSheet(); refresh(); };
      inp.onkeydown = e => { if (e.key === 'Enter') save(); };
      box.append(inp, rs, sv); rn.after(box); setTimeout(() => { inp.focus(); const n = inp.value.length; inp.setSelectionRange(n, n); }, 80);
    }, go: false });
    const inFav = favs.includes(a.pkg);
    srow(card, { icon: 'home', title: inFav ? 'Remove from home' : 'Add to home', onClick: () => { favs = inFav ? favs.filter(p => p !== a.pkg) : [...favs, a.pkg]; closeSheet(); refresh(); }, go: false });
    if (inFav && favs.indexOf(a.pkg) > 0) srow(card, { icon: 'up', title: 'Move up on home', onClick: () => { const i = favs.indexOf(a.pkg); [favs[i - 1], favs[i]] = [favs[i], favs[i - 1]]; closeSheet(); refresh(); }, go: false });
    srow(card, { icon: 'folder', title: 'Add to folder', onClick: () => { closeSheet(); setTimeout(() => addToFolderSheet(a), 280); } });
    if (!self) srow(card, { icon: 'swipe', title: 'Swipe-left action', value: opts.swipe[a.pkg] ? opts.swipe[a.pkg].label : 'None', onClick: () => { closeSheet(); setTimeout(() => shortcutSheet(a), 280); } });
    const card2 = el('div', 'sp-card'); sh.appendChild(card2);
    srow(card2, { icon: 'hide', title: hidden.includes(a.pkg) ? 'Show in app list' : 'Hide from app list', onClick: () => { hidden = hidden.includes(a.pkg) ? hidden.filter(p => p !== a.pkg) : [...hidden, a.pkg]; closeSheet(); refresh(); }, go: false });
    srow(card2, { icon: 'info', title: 'App info', onClick: () => { closeSheet(); A.appInfo(self ? 'com.ranjith.buddha' : a.pkg); } });
  });
  A.tick && A.tick();
}

/* ---------- left screen: Buddha widgets ---------- */
const WIDGETS = [
  { id: 'maps', name: 'Maps', build: wMaps },
  { id: 'dict', name: 'Dictionary', build: wDict },
  { id: 'keep', name: 'Keep note', build: wKeep },
  { id: 'claude', name: 'Claude usage', build: wClaude }
];
function wOrder() { const o = (opts.wOrder || []).filter(id => WIDGETS.some(w => w.id === id)); WIDGETS.forEach(w => { if (!o.includes(w.id)) o.push(w.id); }); return o; }
function openLeft() { renderLeft(); document.body.classList.add('left-open', 'away-r'); A.tick && A.tick(); }
function closeLeft() { document.body.classList.remove('left-open', 'away-r'); document.activeElement && document.activeElement.blur(); }
function renderLeft() {
  const box = $('leftList'); if (box.dataset.built === JSON.stringify([opts.wOrder, opts.wHidden])) return;
  box.dataset.built = JSON.stringify([opts.wOrder, opts.wHidden]);
  box.innerHTML = '';
  wOrder().filter(id => !(opts.wHidden || []).includes(id)).forEach(id => {
    const w = WIDGETS.find(x => x.id === id); const card = el('section', 'wcard'); card.dataset.id = id;
    w.build(card); box.appendChild(card);
  });
  const more = el('button', 'wmore'); more.append(ico('box'), el('span', '', 'Android widgets'), ico('chev', 'chev')); more.onclick = () => { closeLeft(); A.openWidgets(); };
  box.appendChild(more);
}
function wTitle(card, icon, text) { const h = el('div', 'wt'); h.append(ico(icon), el('span', '', text)); card.appendChild(h); return h; }
function wField(card, ph) { const f = el('label', 'wfield'); const i = el('input'); i.placeholder = ph; i.autocomplete = 'off'; i.spellcheck = false; f.appendChild(i); card.appendChild(f); return i; }

/* Maps: OpenStreetMap suggestions, Google Maps to show or route */
function wMaps(card) {
  wTitle(card, 'pin', 'Maps');
  const inp = wField(card, 'Where to? A place, shop or address');
  const chips = el('div', 'wchips'); card.appendChild(chips);
  const res = el('div', 'wres'); card.appendChild(res);
  const places = () => store.get('places', []);
  const go = (p, dir) => {
    resetOnReturn = true;
    if (dir) A.openUrl('https://www.google.com/maps/dir/?api=1&destination=' + p.lat + ',' + p.lon + (p.name ? '&destination_place_id=&query=' + encodeURIComponent(p.name) : ''));
    else A.openUrl('geo:' + p.lat + ',' + p.lon + '?q=' + p.lat + ',' + p.lon + '(' + encodeURIComponent(p.name) + ')');
  };
  const drawChips = () => {
    chips.innerHTML = '';
    places().forEach((p, i) => { const c = el('button', 'chip2'); c.append(ico('route'), el('span', isML(p.name) ? 'ml' : '', p.name)); press(c, () => go(p, true), () => { const l = places(); l.splice(i, 1); store.set('places', l); drawChips(); A.toast('Removed ' + p.name); }); chips.appendChild(c); });
  };
  drawChips();
  let tm = null;
  inp.oninput = () => {
    clearTimeout(tm); const q = inp.value.trim(); if (q.length < 2) { res.innerHTML = ''; return; }
    tm = setTimeout(() => {
      const here = J(A.location(), null) || opts.wxCity;
      const bias = here ? '&lat=' + here.lat + '&lon=' + here.lon : '';
      fetchText('https://photon.komoot.io/api/?limit=6&lang=en' + bias + '&q=' + encodeURIComponent(q)).then(t => {
        res.innerHTML = '';
        const fs = (J(t, {}).features || []);
        if (!fs.length) { res.appendChild(el('div', 'note', 'Nothing found — try Google Maps directly.')); }
        fs.forEach(f => {
          const p = f.properties || {}, [lon, lat] = f.geometry.coordinates;
          const name = p.name || [p.street, p.housenumber].filter(Boolean).join(' ') || p.city;
          const area = [p.street && p.name ? p.street : '', p.city || p.county, p.country].filter(Boolean).join(', ');
          const r = el('div', 'wplace');
          const tx = el('div', 'wpt'); tx.append(el('div', 'wpn', name), el('div', 'wpa', area));
          const show = el('button', 'wbtn', 'Show'); show.onclick = () => go({ name, lat, lon }, false);
          const dir = el('button', 'wbtn pri', 'Directions'); dir.onclick = () => go({ name, lat, lon }, true);
          const star = el('button', 'wstar'); star.appendChild(ico('star')); star.title = 'Save as a chip';
          star.onclick = () => { const l = places(); if (!l.some(x => x.name === name)) { l.unshift({ name, lat, lon }); store.set('places', l.slice(0, 6)); drawChips(); A.toast('Saved ' + name); } };
          r.append(tx, star, show, dir); res.appendChild(r);
        });
      }).catch(() => { res.innerHTML = ''; const b = el('button', 'wbtn pri', 'Search Google Maps for “' + q + '”'); b.onclick = () => A.openUrl('geo:0,0?q=' + encodeURIComponent(q)); res.appendChild(b); });
    }, 280);
  };
  inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) { resetOnReturn = true; A.openUrl('geo:0,0?q=' + encodeURIComponent(inp.value.trim())); } };
}

/* Dictionary: suggestions (Datamuse), meanings, examples, synonyms, sound (Free Dictionary API) */
function wDict(card) {
  wTitle(card, 'book', 'Dictionary');
  const inp = wField(card, 'Look up an English word');
  const sug = el('div', 'wchips'); card.appendChild(sug);
  const out = el('div', 'wdict'); card.appendChild(out);
  const recent = () => store.get('words', []);
  const drawRecent = () => { sug.innerHTML = ''; recent().forEach(w => { const c = el('button', 'chip2 light', w); c.onclick = () => { inp.value = w; look(w); }; sug.appendChild(c); }); };
  drawRecent();
  const look = w => {
    w = w.trim().toLowerCase(); if (!w) return;
    out.innerHTML = ''; out.appendChild(el('div', 'note', 'Looking up “' + w + '”…'));
    fetchText('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w)).then(t => {
      const data = J(t, null); out.innerHTML = '';
      if (!Array.isArray(data) || !data.length) { out.appendChild(el('div', 'note', 'No entry for “' + w + '”.')); return; }
      const l = recent().filter(x => x !== w); l.unshift(w); store.set('words', l.slice(0, 8)); drawRecent();
      const e0 = data[0];
      const head = el('div', 'dh'); head.appendChild(el('span', 'dw', e0.word));
      const ph = (e0.phonetics || []).find(p => p.text) || {}; if (ph.text || e0.phonetic) head.appendChild(el('span', 'dp', ph.text || e0.phonetic));
      const au = (e0.phonetics || []).find(p => p.audio); if (au) { const b = el('button', 'dplay'); b.appendChild(ico('play')); b.onclick = () => { try { new Audio(au.audio).play(); } catch (x) {} }; head.appendChild(b); }
      out.appendChild(head);
      const seenPos = new Set();
      data.flatMap(e => e.meanings || []).forEach(m => {
        if (seenPos.has(m.partOfSpeech)) return; seenPos.add(m.partOfSpeech);
        out.appendChild(el('div', 'dpos', m.partOfSpeech));
        const ol = el('ol', 'ddefs');
        (m.definitions || []).slice(0, 3).forEach(d => { const li = el('li'); li.appendChild(el('div', 'dd', d.definition)); if (d.example) li.appendChild(el('div', 'dex', '“' + d.example + '”')); ol.appendChild(li); });
        out.appendChild(ol);
        const syn = [...new Set((m.synonyms || []).concat(...(m.definitions || []).map(d => d.synonyms || [])))].slice(0, 6);
        if (syn.length) { const s = el('div', 'dsyn'); s.appendChild(el('span', 'dl', 'Similar ')); syn.forEach(x => { const c = el('button', 'chip2 light', x); c.onclick = () => { inp.value = x; look(x); }; s.appendChild(c); }); out.appendChild(s); }
      });
      if (e0.origin) out.appendChild(el('div', 'dorig', 'Origin: ' + e0.origin));
      out.appendChild(el('div', 'dsrc', 'Free Dictionary API (Wiktionary)'));
    }).catch(() => { out.innerHTML = ''; out.appendChild(el('div', 'note', 'Offline — try again when connected.')); });
  };
  let tm = null;
  inp.oninput = () => {
    clearTimeout(tm); const q = inp.value.trim(); if (q.length < 2) { drawRecent(); return; }
    tm = setTimeout(() => fetchText('https://api.datamuse.com/sug?max=6&s=' + encodeURIComponent(q)).then(t => {
      sug.innerHTML = ''; (J(t, []) || []).forEach(x => { const c = el('button', 'chip2 light', x.word); c.onclick = () => { inp.value = x.word; look(x.word); }; sug.appendChild(c); });
    }).catch(() => {}), 220);
  };
  inp.onkeydown = e => { if (e.key === 'Enter') { inp.blur(); look(inp.value); } };
}

/* Keep: one tap → a new text note in Google Keep */
function wKeep(card) {
  card.classList.add('wtap');
  const b = el('button', 'wkeep'); b.append(ico('keep'), el('span', 'wk1', 'New note'), el('span', 'wk2', 'Opens Google Keep on a blank text note'));
  b.onclick = () => { resetOnReturn = true; A.keepNewNote ? A.keepNewNote() : A.openUrl('https://keep.new'); };
  card.appendChild(b);
}

/* Claude usage: opens Claude's usage page (there is no official feed to show the numbers here) */
function wClaude(card) {
  card.classList.add('wtap');
  const b = el('button', 'wkeep'); b.append(ico('spark'), el('span', 'wk1', 'Claude usage'), el('span', 'wk2', 'Opens your session and weekly limits'));
  b.onclick = () => { resetOnReturn = true; A.openUrl('https://claude.ai/settings/usage'); };
  card.appendChild(b);
}

function widgetsPage(body, t) {
  t.textContent = 'Widgets';
  body.appendChild(el('div', 'note', 'Swipe right on home to reach them. Toggle to show or hide, ↑ to move up.'));
  const card = section(body, '');
  wOrder().forEach((id, i) => {
    const w = WIDGETS.find(x => x.id === id);
    const r = srow(card, { icon: { maps: 'pin', dict: 'book', keep: 'keep', claude: 'spark' }[id], title: w.name, toggle: { get: () => !(opts.wHidden || []).includes(id), set: v => { opts.wHidden = v ? (opts.wHidden || []).filter(x => x !== id) : [...(opts.wHidden || []), id]; saveAll(); } } });
    if (i > 0) { const up = el('button', 'sp-up'); up.appendChild(ico('up')); up.onclick = e => { e.stopPropagation(); const o = wOrder(); [o[i - 1], o[i]] = [o[i], o[i - 1]]; opts.wOrder = o; saveAll(); redraw(stack[stack.length - 1]); }; r.insertBefore(up, r.lastChild); }
  });
}
function widgetFontPage(body, t) {
  t.textContent = 'Widget font';
  body.appendChild(el('div', 'note', 'The left-screen widgets can use their own fonts.'));
  body.appendChild(el('div', 'rgroup', 'English'));
  const o1 = el('div', 'opts'); body.appendChild(o1);
  [{ id: 'same', name: 'Same as home' }].concat(EN_FONTS).forEach(f => { const r = el('div', 'fontrow' + ((opts.wEn || 'same') === f.id ? ' on' : '')); const n = el('span', 'fn', f.name); if (f.id !== 'same') n.style.fontFamily = enFamily(f.id) + ', system-ui'; r.append(n, el('span', 'fk', f.kind || '')); r.onclick = () => { opts.wEn = f.id; saveAll(); applyFonts(); o1.querySelectorAll('.fontrow').forEach(x => x.classList.toggle('on', x === r)); }; o1.appendChild(r); });
  body.appendChild(el('div', 'rgroup', 'Malayalam'));
  const o2 = el('div', 'opts'); body.appendChild(o2);
  [{ id: 'same', ml: 'ഹോമിലേതു തന്നെ', name: 'Same as home' }].concat(ML_FONTS).forEach(f => { const r = el('div', 'fontrow' + ((opts.wMl || 'same') === f.id ? ' on' : '')); const n = el('span', 'fn ml', f.ml); if (f.id !== 'same') n.style.fontFamily = "'ML-" + f.id + "'"; r.append(n, el('span', 'fk', f.name)); r.onclick = () => { opts.wMl = f.id; saveAll(); applyFonts(); o2.querySelectorAll('.fontrow').forEach(x => x.classList.toggle('on', x === r)); }; o2.appendChild(r); });
}

/* ---------- font size balance: every font measured, then scaled to match Inter / Manjari ---------- */
const fontScale = store.get('fontScale', {});   // family -> size-adjust
async function balanceFonts() {
  const want = [...EN_FONTS.filter(f => !f.system).map(f => ['EN-' + f.id, 'x', `fonts/en/${f.file}-latin-400-normal.woff2`]),
    ...ML_FONTS.map(f => ['ML-' + f.id, 'ക', `fonts/ml/${f.files[0][0]}.woff2`])].filter(([fam]) => !(fam in fontScale));
  if (!want.length) return;
  const cv = document.createElement('canvas').getContext('2d');
  const h = (fam, ch) => { cv.font = '100px "' + fam + '"'; const m = cv.measureText(ch); return m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; };
  for (const [fam, ch, url] of want) {
    try {
      const probe = '__m_' + fam;
      const ff = new FontFace(probe, `url(${url})`); await ff.load(); document.fonts.add(ff);
      fontScale[fam] = h(probe, ch);
      document.fonts.delete(ff);
    } catch (e) { fontScale[fam] = 0; }
  }
  store.set('fontScale', fontScale);
  defineBalancedFonts();
}
function defineBalancedFonts() {
  const refEN = fontScale['EN-inter'], refML = fontScale['ML-manjari'];
  if (!refEN || !refML) return;
  let css = '';
  EN_FONTS.filter(f => !f.system).forEach(f => { const v = fontScale['EN-' + f.id]; if (!v) return; const adj = Math.max(0.82, Math.min(1.25, refEN / v));
    f.w.forEach(w => { css += `@font-face{font-family:'EN-${f.id}';font-weight:${w};font-display:block;src:url(fonts/en/${f.file}-latin-${w}-normal.woff2) format('woff2');size-adjust:${(adj * 100).toFixed(1)}%}\n`; }); });
  ML_FONTS.forEach(f => { const v = fontScale['ML-' + f.id]; if (!v) return; const adj = Math.max(0.8, Math.min(1.3, refML / v));
    css += `@font-face{font-family:'ML-${f.id}';font-weight:100 900;font-display:block;src:url(fonts/ml/${f.files[0][0]}.woff2) format('woff2');unicode-range:${ML_RANGE};size-adjust:${(adj * 100).toFixed(1)}%}\n`; });
  let st = document.getElementById('balanced'); if (!st) { st = document.createElement('style'); st.id = 'balanced'; document.head.appendChild(st); }
  st.textContent = css;
}
/* widget fonts ride on the same families */
const _applyFonts = applyFonts;
applyFonts = function () {
  _applyFonts();
  const en = opts.wEn && opts.wEn !== 'same' ? enFamily(opts.wEn) : null, ml = opts.wMl && opts.wMl !== 'same' ? `'ML-${opts.wMl}'` : null;
  const R = document.documentElement.style;
  if (en || ml) R.setProperty('--wfont', `${en || enFamily(opts.enFont)}, ${ml || `'ML-${opts.mlFont}'`}, system-ui, sans-serif`); else R.removeProperty('--wfont');
};

/* ---------- area units for the converter ---------- */
const AREA = { m2: 1, ha: 10000, km2: 1e6, acre: 4046.8564224, cent: 40.468564224, are: 100, sqft: 0.09290304, sqyd: 0.83612736, guntha: 101.17141056 };
const AREA_ALIAS = { ha: 'ha', hectare: 'ha', hectares: 'ha', sqm: 'm2', m2: 'm2', 'm²': 'm2', 'sq m': 'm2', 'sq.m': 'm2', sqmt: 'm2', km2: 'km2', 'km²': 'km2', sqkm: 'km2',
  acre: 'acre', acres: 'acre', ac: 'acre', cent: 'cent', cents: 'cent', are: 'are', ares: 'are', sqft: 'sqft', 'sq ft': 'sqft', ft2: 'sqft', 'ft²': 'sqft', 'sq.ft': 'sqft', sqyd: 'sqyd', 'sq yd': 'sqyd', yd2: 'sqyd', guntha: 'guntha', gunta: 'guntha' };
const AREA_LABEL = { m2: 'm²', ha: 'ha', km2: 'km²', acre: 'acres', cent: 'cents', are: 'ares', sqft: 'sq ft', sqyd: 'sq yd', guntha: 'guntha' };
const AREA_DEFAULT = { ha: ['m2', 'acre', 'cent'], m2: ['ha', 'sqft', 'cent'], km2: ['ha', 'acre'], acre: ['m2', 'ha', 'cent'], cent: ['m2', 'sqft', 'ha'], are: ['m2', 'cent'], sqft: ['m2', 'cent'], sqyd: ['m2', 'sqft'], guntha: ['m2', 'cent', 'acre'] };
const _convert = convert;
convert = function (raw) {
  const t = raw.trim().toLowerCase().replace(/,(?=\d{3}\b)/g, '');
  const m = t.match(/^(\d+(?:\.\d+)?)\s*([a-z²\. ]+?)(?:\s+(?:to|in)\s+([a-z²\. ]+))?$/);
  if (m && AREA_ALIAS[m[2].trim()] && (!m[3] || AREA_ALIAS[m[3].trim()])) {
    const v = parseFloat(m[1]), from = AREA_ALIAS[m[2].trim()], tos = m[3] ? [AREA_ALIAS[m[3].trim()]] : AREA_DEFAULT[from];
    return tos.map(to => { const out = v * AREA[from] / AREA[to]; return { big: fmtNum(out) + ' ' + AREA_LABEL[to], copy: String(+out.toFixed(4)) }; });
  }
  return _convert(raw);
};

/* ---------- first launch: offer to restore ---------- */
const NOTICE = 'Buddha was made by its author for personal use and is shared as it is. Support has ended: there will be no new features, fixes or help. You use it at your own risk.';
function firstRunOffer() {
  // shown when Buddha opens, until the person acknowledges it; then the welcome (restore) offer on a fresh install
  if (!store.get('noticeOk', false)) {
    setTimeout(() => openSheet(sh => {
      sh.appendChild(el('h3', '', 'Before you start'));
      sh.appendChild(el('div', 'sub', 'Buddha ' + ((A.version && A.version()) || '')));
      sh.appendChild(el('div', 'sub', NOTICE));
      const b = el('div', 'btn-row'); const ok = el('button', 'btn pri', 'I understand');
      ok.onclick = () => { store.set('noticeOk', true); closeSheet(); setTimeout(welcomeOffer, 450); };
      b.append(ok); sh.appendChild(b);
    }), 700);
    return;
  }
  welcomeOffer();
}
function welcomeOffer() {
  if (!window.__freshInstall) return;
  setTimeout(() => openSheet(sh => {
    sh.appendChild(el('h3', '', 'Welcome to Buddha'));
    sh.appendChild(el('div', 'sub', 'Bring back your app names, home list and settings from a backup file?'));
    const b = el('div', 'btn-row'); const no = el('button', 'btn', 'Start fresh'); const yes = el('button', 'btn pri', 'Restore from a file');
    no.onclick = closeSheet; yes.onclick = () => { closeSheet(); A.openBackup(); };
    b.append(no, yes); sh.appendChild(b);
  }), 900);
}

/* Side screens. Towards home: home comes back with the finger. The other way: carry on round to the other side screen
   (Home → News → Widgets → Home, in a loop). sign = the direction that goes home (-1 = to the left). */
function sideDrag(S, sign, close, O, openO, oSide) {
  let x0 = 0, y0 = 0, t0 = 0, lock = null, way = 0, lx = 0, lt = 0, v = 0;
  const h = $('home');
  const freeze = (...els) => els.forEach(x => { x.style.transition = 'none'; });
  S.addEventListener('touchstart', e => { x0 = lx = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = lt = Date.now(); lock = null; v = 0;
    // a row of chips (or a text field) scrolls on its own: it never moves the page, even when it reaches its end
    if (e.target.closest && e.target.closest('.nchips, .wchips, input, textarea')) lock = 'x'; }, { passive: true });
  S.addEventListener('touchmove', e => {
    const cx = e.touches[0].clientX, dx = cx - x0, dy = e.touches[0].clientY - y0, now = Date.now();
    if (now > lt) v = 0.6 * v + 0.4 * (cx - lx) / (now - lt); lx = cx; lt = now;
    if (!lock) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dx) <= Math.abs(dy) * 1.2) { lock = 'x'; return; }
      way = Math.sign(dx);
      if (way !== sign && (!O || (O === $('right') && opts.newsOn === false))) { lock = 'x'; return; }
      lock = 'h'; freeze(S, h); if (way !== sign) { freeze(O); oSide(); }
    }
    if (lock !== 'h') return;
    const W = innerWidth, x = way < 0 ? Math.min(0, dx) : Math.max(0, dx);
    S.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
    if (way === sign) h.style.transform = 'translateX(' + (x - sign * W).toFixed(1) + 'px)';
    else O.style.transform = 'translateX(' + (x - way * W).toFixed(1) + 'px)';
  }, { passive: true });
  const end = e => {
    if (lock !== 'h') return; lock = null;
    const dx = ((e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientX : lx) - x0;
    const go = Math.abs(dx) > innerWidth * 0.25 || (Math.abs(dx) > 24 && Math.abs(v) > 0.3 && Math.sign(v) === Math.sign(dx));
    const W = innerWidth;
    if (way === sign) {
      S.style.transition = ''; S.style.transform = ''; h.style.transition = ''; h.style.transform = '';
      if (go) close();
      return;
    }
    // the other way round
    S.style.transition = ''; O.style.transition = '';
    if (go) {
      S.style.transform = 'translateX(' + (way * W) + 'px)';            // current screen leaves on the finger's side
      O.style.transform = '';
      h.style.transition = 'none';                                       // home jumps (off screen) to its new side without crossing
      openO();
      void h.offsetWidth; requestAnimationFrame(() => { h.style.transition = ''; });
      setTimeout(() => { S.style.transition = 'none'; S.style.transform = ''; void S.offsetWidth; S.style.transition = ''; }, 480);
    } else {
      S.style.transform = ''; O.style.transform = 'translateX(' + (-way * W) + 'px)';
      setTimeout(() => { O.style.transition = 'none'; O.style.transform = ''; void O.offsetWidth; O.style.transition = ''; }, 480);
    }
  };
  S.addEventListener('touchend', end, { passive: true });
  S.addEventListener('touchcancel', end, { passive: true });
}
/* All apps: swipe left-to-right to slide back to home (home comes in from the left) */
(() => {
  const D = $('drawer'), h = $('pager'); let x0 = 0, y0 = 0, lock = null, lx = 0, lt = 0, v = 0;
  D.addEventListener('touchstart', e => { x0 = lx = e.touches[0].clientX; y0 = e.touches[0].clientY; lt = Date.now(); lock = null; v = 0; drawerSideways = false;
    if (e.target.closest && e.target.closest('#scrub')) lock = 'x'; }, { passive: true });
  D.addEventListener('touchmove', e => {
    const cx = e.touches[0].clientX, dx = cx - x0, dy = e.touches[0].clientY - y0, now = Date.now();
    if (now > lt) v = 0.6 * v + 0.4 * (cx - lx) / (now - lt); lx = cx; lt = now;
    if (!lock) { if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; lock = dx > 0 && dx > Math.abs(dy) * 1.2 ? 'h' : 'x';
      if (lock === 'h') { drawerSideways = true; D.style.transition = 'none'; h.style.transition = 'none'; } }
    if (lock !== 'h') return;
    const x = Math.max(0, dx);
    D.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
    h.style.transform = 'translateX(' + (x - innerWidth).toFixed(1) + 'px)';
  }, { passive: true });
  const end = e => {
    if (lock !== 'h') { drawerSideways = false; return; } lock = null;
    const dx = ((e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientX : lx) - x0;
    const go = dx > innerWidth * 0.25 || (dx > 24 && v > 0.3);
    D.style.transition = ''; h.style.transition = '';
    if (go) {
      D.style.transform = 'translateX(' + innerWidth + 'px)'; h.style.transform = '';
      closeDrawer();
      setTimeout(() => { D.style.transition = 'none'; D.style.transform = ''; void D.offsetWidth; D.style.transition = ''; }, 480);
    } else { D.style.transform = ''; h.style.transform = 'translateX(' + (-innerWidth) + 'px)'; setTimeout(() => { h.style.transition = 'none'; h.style.transform = ''; void h.offsetWidth; h.style.transition = ''; }, 460); }
    setTimeout(() => { drawerSideways = false; }, 0);
  };
  D.addEventListener('touchend', end, { passive: true });
  D.addEventListener('touchcancel', end, { passive: true });
})();
/* ---------- wiring ---------- */
(() => {
  // left screen: swipe left (or back) closes it
  let x0 = 0, y0 = 0;
  const L = $('left');

  // settings pages: swipe right goes back
  const S = $('settings');
  S.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  S.addEventListener('touchend', e => { const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; if (x0 < 60 && dx > 70 && Math.abs(dx) > Math.abs(dy) * 1.4) popPage(); }, { passive: true });
  const _onBack = window.onBack;
  window.onBack = () => {
    if (document.body.classList.contains('sheet-open')) return closeSheet();
    if (settingsOpen()) return popPage();
    if (document.body.classList.contains('left-open')) return closeLeft();
    if (document.body.classList.contains('right-open')) return closeRight();
    return _onBack();
  };
  const _onHome = window.onHome;
  window.onHome = (fromHome) => { closeSettings(); if (fromHome !== false) { closeLeft(); closeRight(); } return _onHome(); };
  const _onResume = window.onResume;
  window.onResume = () => { _onResume(); maybeAutoBackup(); };
  // the app-list entry for the launcher itself shows the logo with a gear
  const _icon = icon;
  icon = function (a, size) { if (a.pkg === 'stilla:settings') return logoEl(true); return _icon(a, size); };
  apps.forEach(a => { if (a.pkg === 'stilla:settings') a.label = 'Buddha'; });
  const _loadApps = loadApps;
  loadApps = function () { _loadApps(); apps.forEach(a => { if (a.pkg === 'stilla:settings') a.label = 'Buddha'; }); };
  if (fontScale['EN-inter']) defineBalancedFonts();
  setTimeout(balanceFonts, 1500);
  applyFonts();
  firstRunOffer();
  maybeAutoBackup();
})();

/* ---------- modular cards on home ---------- */
function applyCards() { document.body.classList.toggle('cards', opts.homeCards !== false); }
(function cardsInit() {
  const clock = $('clock'), hero = el('div', 'hero');
  hero.id = 'hero';
  ['time', 'wx', 'date', 'dateRow2'].forEach(() => {});
  const top = clock.querySelector('.toprow');
  clock.insertBefore(hero, top);
  [top, $('date'), $('dateRow2')].forEach(n => hero.append(n));
  applyCards();
  // Cards rise in only the very first time Buddha starts after an install or update — never when Android restarts it in the background.
  const ver = A.version ? String(A.version()) : '1';
  if (store.get('bootSeen', '') !== ver) {
    store.set('bootSeen', ver);
    document.body.classList.add('boot');
    setTimeout(() => document.body.classList.remove('boot'), 1400);
  }
})();

/* ---------- v5: fluid home details — weather glyphs, screen-time ring ---------- */
const WXI = {
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  part: '<circle cx="9" cy="9" r="3.4"/><path d="M9 2.8v1.4M3 9h1.4M4.7 4.7l1 1M13.3 4.7l-1 1"/><path d="M8.5 19h9a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.5 1.2A2.9 2.9 0 0 0 8.5 19z"/>',
  cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18.5z"/>',
  rain: '<path d="M7 14.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 14.5z"/><path d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3"/>',
  snow: '<path d="M7 14.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 14.5z"/><path d="M8 18.5h.01M12 20h.01M16 18.5h.01" stroke-width="2.6"/>',
  fog: '<path d="M4 9h16M6 13h12M4 17h16"/>',
  storm: '<path d="M7 14.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 14.5z"/><path d="M12.5 15.5l-2 3.5h3l-2 3.5"/>'
};
function wxGlyph(w) {
  const k = /storm/.test(w) ? 'storm' : /snow/.test(w) ? 'snow' : /rain|shower|drizzle/.test(w) ? 'rain' : /fog/.test(w) ? 'fog' : /partly/.test(w) ? 'part' : /cloud/.test(w) ? 'cloud' : 'sun';
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'wxi'); s.innerHTML = WXI[k]; return s;
}
const _renderWx = renderWx;
renderWx = function (text) {
  _renderWx(text);
  const ww = $('wx').querySelector('.ww'); if (!ww) return;
  const t = $('wx').querySelector('.wt'), top = el('div', 'wtop'); top.append(wxGlyph(ww.textContent), t); $('wx').prepend(top);
};
renderScreenTime = function () {
  let ms = null;
  if (opts.screenTime && A.usageAccess()) { const u = J(A.usageToday(), {}); if (u.total != null) ms = u.total; }
  const key = ms == null ? '' : hm(ms);
  if (key === stText) return; stText = key;
  const st = $('st'); st.innerHTML = '';
  if (ms == null) return;
  const f = Math.min(1, ms / (4 * 3600000)), C = 2 * Math.PI * 19;
  st.innerHTML = '<svg viewBox="0 0 48 48" class="ring"><circle cx="24" cy="24" r="19" class="rb"/><circle cx="24" cy="24" r="19" class="rf" stroke-dasharray="' + (C * f).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg>';
  const tx = el('div', 'stx'); tx.append(el('div', 'stv', key), el('div', 'stl', 'screen today')); st.append(tx);
};
stText = 'x'; renderScreenTime();
try { const c = store.get('wx', null); if (c && c.text) renderWx(c.text); } catch (e) {}

/* ---------- v6: polished details — date chips, day/night clocks, holiday countdown, rolling time ---------- */
const _renderDateLines = renderDateLines;
renderDateLines = function () {
  const before = dateKey; _renderDateLines();
  if (dateKey === before && $('dayNum').dataset.done) return;
  const dn = $('dayNum'), parts = dn.textContent ? dn.textContent.split(' · ') : [];
  dn.innerHTML = ''; parts.forEach(p => dn.append(el('span', 'chip0', p))); dn.dataset.done = '1';
  const up = (opts.countries || []).length ? upcomingHolidays() : [], today = new Date(ymdLocal(new Date()) + 'T00:00');
  [...$('hol').children].forEach((row, i) => {
    const h = up[i]; if (!h) return;
    const days = Math.round((new Date(h.date + 'T00:00') - today) / 864e5);
    const when = row.querySelector('.hw'), name = row.querySelector('.hn');
    const meta = el('span', 'hmeta', (when ? when.textContent : '') + (days > 1 ? ' · in ' + days + ' days' : ''));
    if (when) when.remove();
    const txt = el('span', 'htx'); if (name) { row.insertBefore(txt, name); txt.append(name, meta); }
    if (i === 0) row.classList.add('first');
  });
};
const _renderClocks = renderClocks;
renderClocks = function () {
  const before = clocksText; _renderClocks();
  if (clocksText === before && $('clocks').dataset.done === clocksText) return;
  const now = new Date(), myDay = now.getDate();
  const list = (opts.clocks || []).map(c => c.split('|'));
  [...$('clocks').children].forEach(cell => {
    const name = cell.querySelector('.ckn').textContent, c = list.find(x => x[1] === name); if (!c) return;
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: c[0], hour: 'numeric', day: 'numeric', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
      const h = +p.hour, night = h < 6 || h >= 19;
      cell.classList.toggle('night', night);
      const dot = el('i', 'dn'); cell.querySelector('.ckn').prepend(dot);
      const dd = +p.day - myDay; if (dd) cell.querySelector('.ckt').append(el('sup', 'dd', (dd > 0 || dd < -20 ? '+1' : '−1')));
    } catch (e) {}
  });
  $('clocks').dataset.done = clocksText;
};
let rollQuiet = 0;   // no roll animation just after coming back to Buddha: the time simply updates in place
document.addEventListener('visibilitychange', () => { rollQuiet = Date.now() + 2500; });
{ const _r = window.onResume; window.onResume = function () { rollQuiet = Date.now() + 2500; return _r && _r.apply(this, arguments); }; }
(function rollTime() {
  const t = $('time'); let last = t.textContent;
  new MutationObserver(() => {
    if (t.textContent === last) return; last = t.textContent;
    if (document.visibilityState !== 'visible' || !document.body.classList.contains('cards') || Date.now() < rollQuiet) return;
    t.classList.remove('roll'); void t.offsetWidth; t.classList.add('roll');
  }).observe(t, { childList: true, characterData: true, subtree: true });
})();
dateKey = ''; renderDateLines(); clocksText = ''; renderClocks();

/* ---------- home apps in one or two columns ---------- */
function applyFavCols() { document.body.classList.toggle('fav2', opts.favCols !== 1); }
applyFavCols();

/* ---------- week & day chips sit right under the clock ---------- */
(function chipsUnderClock() {
  const time = $('time'), top = time.parentNode, col = el('div', 'tcol');
  top.insertBefore(col, time); col.append(time, $('dayNum'));
})();

/* ---------- names hug their icon: a wrapped name is only as wide as its longest line ---------- */
function tightenNames(root) {
  if (!root) return;
  const spans = root.querySelectorAll('.fav > span:not(.dot):not(.ph):not(.mi), .row > span:not(.dot):not(.ph):not(.mi)');
  spans.forEach(s => {
    s.style.width = '';
    // keep every word whole: Malayalam has no spaces inside a word, so the browser would otherwise break it between letters
    if (!s.dataset.words && s.childElementCount === 0 && /\s/.test(s.textContent.trim())) {
      const words = s.textContent.trim().split(/\s+/); s.textContent = '';
      words.forEach((w, i) => { if (i) s.appendChild(document.createTextNode(' ')); s.appendChild(el('span', 'w', w)); });
      s.dataset.words = '1';
    } else if (!s.dataset.words && s.childElementCount === 0) { s.classList.add('one'); s.dataset.words = '1'; }
  });
  // a single long word that doesn't fit its column: shrink it a little (down to 80%), and only then let it wrap
  spans.forEach(s => {
    if (!s.classList.contains('one') || !s.offsetParent) return;
    s.style.fontSize = ''; s.style.whiteSpace = '';
    let k = 1; const base = parseFloat(getComputedStyle(s).fontSize);
    while (s.scrollWidth > s.clientWidth + 1 && k > 0.8) { k -= 0.05; s.style.fontSize = (base * k).toFixed(1) + 'px'; }
    if (s.scrollWidth > s.clientWidth + 1) s.style.setProperty('white-space', 'normal', 'important');
  });
  const r = document.createRange();
  spans.forEach(s => {
    if (!s.offsetParent) return;
    r.selectNodeContents(s);
    const rects = [...r.getClientRects()]; if (rects.length < 2) return;
    let l = 1e9, rt = -1e9; rects.forEach(x => { l = Math.min(l, x.left); rt = Math.max(rt, x.right); });
    s.style.width = Math.ceil(rt - l + 1) + 'px';
  });
}
{
  // Tighten in the same task as the rebuild (no frame is ever painted with loose names), and only when the list was actually rebuilt.
  const _rf = renderFavs; renderFavs = function () { const k = favKey, out = _rf.apply(this, arguments); if (favKey !== k) tightenNames($('favs')); return out; };
  const _rd = renderDrawer; renderDrawer = function () { const k = drawerKey, out = _rd.apply(this, arguments); if (drawerKey !== k) { delete $('appList').dataset.tight; if (document.body.classList.contains('drawer')) { tightenNames($('appList')); $('appList').dataset.tight = '1'; } } return out; };
  const _od = openDrawer; openDrawer = function () { const out = _od.apply(this, arguments); if (!$('appList').dataset.tight) { tightenNames($('appList')); $('appList').dataset.tight = '1'; } return out; };
  document.fonts && document.fonts.ready.then(() => { tightenNames($('favs')); tightenNames($('appList')); });
  window.addEventListener('resize', () => { tightenNames($('favs')); tightenNames($('appList')); });
}

/* one Font page: English and Malayalam side by side */
function fontsPage(body, t) {
  t.textContent = 'Font';
  const c = section(body, '');
  const en = EN_FONTS.find(f => f.id === opts.enFont) || EN_FONTS[0], ml = ML_FONTS.find(f => f.id === opts.mlFont) || ML_FONTS[0];
  srow(c, { icon: 'type', title: 'English', value: en.name, onClick: () => pushPage(enFontSheet0), keys: 'english font' });
  srow(c, { icon: 'ml', title: 'മലയാളം', value: ml.ml, onClick: () => pushPage(mlFontSheet0), keys: 'malayalam font' });
  srow(c, { icon: 'grid', title: 'Widgets screen font', value: opts.wEn && opts.wEn !== 'same' ? 'Own choice' : 'Same as above', onClick: () => pushPage(widgetFontPage), keys: 'widget font' });
}

/* ---------- News: Google News headlines for the topics, places and searches you choose ---------- */
const NEWS_ED = { 'GB:en': ['English · UK', 'hl=en-GB&gl=GB&ceid=GB:en'], 'IN:en': ['English · India', 'hl=en-IN&gl=IN&ceid=IN:en'], 'US:en': ['English · US', 'hl=en-US&gl=US&ceid=US:en'],
  'IN:ml': ['മലയാളം', 'hl=ml&gl=IN&ceid=IN:ml'], 'IT:it': ['Italiano', 'hl=it&gl=IT&ceid=IT:it'] };
const NEWS_TOPICS = [['TOP', 'Top stories'], ['WORLD', 'World'], ['NATION', 'Country'], ['BUSINESS', 'Business'], ['TECHNOLOGY', 'Technology'], ['SCIENCE', 'Science'], ['HEALTH', 'Health'], ['SPORTS', 'Sports'], ['ENTERTAINMENT', 'Entertainment']];
function newsFeeds() {
  return opts.newsFeeds || [{ k: 'TOP', ed: 'GB:en', label: 'Top stories' }, { k: 'TOP', ed: 'IN:ml', label: 'മലയാളം' }, { q: 'Kerala', ed: 'IN:en', label: 'Kerala' }, { k: 'TECHNOLOGY', ed: 'GB:en', label: 'Technology' }];
}
function newsUrl(f) {
  const ed = (NEWS_ED[f.ed] || NEWS_ED['GB:en'])[1];
  if (f.q) return 'https://news.google.com/rss/search?q=' + encodeURIComponent(f.q + ' when:3d') + '&' + ed;
  if (f.k && f.k !== 'TOP') return 'https://news.google.com/rss/headlines/section/topic/' + f.k + '?' + ed;
  return 'https://news.google.com/rss?' + ed;
}
function parseNews(xml, feed) {
  const d = new DOMParser().parseFromString(xml, 'text/xml');
  return [...d.querySelectorAll('item')].slice(0, 100).map(it => {
    const g = s => (it.querySelector(s) || {}).textContent || '';
    const src = g('source'); let title = g('title');
    if (src && title.endsWith(' - ' + src)) title = title.slice(0, -(src.length + 3));
    return { title, src, link: g('link'), at: Date.parse(g('pubDate')) || 0, feed: feed.label };
  });
}
let newsSel = 'all', newsBusy = false;
function newsAgo(t) { const m = Math.max(1, Math.round((Date.now() - t) / 60000)); return m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' d'; }
function loadNews(force) {
  const cache = store.get('news', null), key = JSON.stringify(newsFeeds());
  if (!force && cache && cache.key === key && Date.now() - cache.at < 20 * 60000) { drawNews(cache.items); return; }
  if (cache && cache.key === key) drawNews(cache.items);
  if (newsBusy) return; newsBusy = true; $('newsRef').classList.add('spin');
  Promise.all(newsFeeds().map(f => fetchText(newsUrl(f)).then(t => parseNews(t, f)).catch(() => [])))
    .then(lists => {
      const items = [].concat(...lists);
      if (items.length) { store.set('news', { key, at: Date.now(), items }); drawNews(items); }
      else if (!cache) drawNews([], true);
    })
    .finally(() => { newsBusy = false; $('newsRef').classList.remove('spin'); });
}
function drawNews(items, failed) {
  const chips = $('newsChips'), keep = chips.scrollLeft; chips.innerHTML = '';
  const chipList = [{ label: 'For you', all: 1 }].concat(newsFeeds());
  const one = () => chipList.forEach(f => {
    const id = f.all ? 'all' : f.label, c = el('button', 'nchip' + (newsSel === id ? ' on' : '') + (isML(f.label) ? ' ml' : ''), f.label);
    c.onclick = () => { newsSel = id; drawNews(items); A.tick && A.tick(); }; chips.appendChild(c);
  });
  one();
  // endless chips: if they don't all fit, lay out three copies and keep the view in the middle one, wrapping silently at the ends
  const setW = chips.scrollWidth, fits = setW <= chips.clientWidth + 2;
  chips.classList.toggle('loop', !fits);
  if (!fits) {
    const gap = parseFloat(getComputedStyle(chips).columnGap || getComputedStyle(chips).gap) || 8, period = setW - parseFloat(getComputedStyle(chips).paddingLeft) - parseFloat(getComputedStyle(chips).paddingRight) + gap;
    one(); one(); chips.dataset.period = period;
    chips.scrollLeft = keep && chips.dataset.ready ? keep : period;
    chips.dataset.ready = '1';
  }
  const box = $('newsList'); box.innerHTML = '';
  if (failed) { box.appendChild(el('div', 'note', 'Couldn’t reach Google News. Check the connection and tap refresh.')); return; }
  let list = newsSel === 'all' ? items : items.filter(x => x.feed === newsSel);
  const seen = new Set(); list = list.filter(x => { const k = x.title.toLowerCase().slice(0, 60); if (seen.has(k)) return false; seen.add(k); return true; });
  newsAll = list.sort((a, b) => b.at - a.at); newsShown = 0;
  moreNews(true);
}
// headlines come 20 at a time: scrolling to the end brings in older ones
let newsAll = [], newsShown = 0;
function moreNews(first) {
  const box = $('newsList'); if (!box) return false;
  const tail = box.querySelector('.news-tail'); if (tail) tail.remove();
  const next = newsAll.slice(newsShown, newsShown + 20);
  next.forEach((x, k) => {
    const c = el('button', 'ncard' + (newsShown + k === 0 ? ' lead' : ''));
    c.append(el('div', 'nt' + (isML(x.title) ? ' ml' : ''), x.title), el('div', 'nm', [x.src, x.at ? newsAgo(x.at) : '', newsSel === 'all' ? x.feed : ''].filter(Boolean).join(' · ')));
    c.onclick = () => A.openUrl(x.link);
    box.appendChild(c);
  });
  newsShown += next.length;
  const t = el('div', 'news-tail');
  if (newsShown < newsAll.length) t.append(el('div', 'note small', 'Scroll for older news'));
  else {
    t.append(el('div', 'note small', newsAll.length ? 'That’s all the news for now' : 'No news yet'));
    const g = el('button', 'wmore'); g.append(ico('news'), el('span', '', 'Open Google News'), ico('chev', 'chev')); g.onclick = () => A.openUrl('https://news.google.com/'); t.appendChild(g);
  }
  box.appendChild(t);
  if (typeof scrollFlags === 'function') setTimeout(scrollFlags, 0);
  return next.length > 0;
}
function openRight() { document.body.classList.add('right-open', 'away-l'); A.tick && A.tick(); loadNews(false); }
function closeRight() { document.body.classList.remove('right-open', 'away-l'); }
function newsPage(body, t) {
  t.textContent = 'News';
  body.appendChild(el('div', 'note', 'Swipe from right to left on home to open your news. Headlines come from Google News; tap one to read it.'));
  const top = section(body, '');
  srow(top, { icon: 'news', title: 'News screen', keys: 'news on off', toggle: { get: () => opts.newsOn !== false, set: v => { opts.newsOn = v; saveAll(); } } });
  const c = section(body, 'Your news'); c.classList.add('rmlist');
  let redrawTopics = () => {};
  const draw = () => {
    c.innerHTML = '';
    newsFeeds().forEach((f, i) => srow(c, { icon: f.q ? 'search' : 'news', title: f.label, value: (f.q ? 'Search' : 'Topic') + ' · ' + (NEWS_ED[f.ed] || NEWS_ED['GB:en'])[0], onClick: () => {
      const l = newsFeeds().slice(); if (l.length <= 1) return A.toast('Keep at least one');
      l.splice(i, 1); opts.newsFeeds = l; saveAll(); draw(); redrawTopics(); A.toast('Stopped following ' + f.label);
    } }));
    c.appendChild(el('div', 'note small', 'Tap × to stop following.'));
  };
  draw();
  const add = section(body, 'Add'); add.classList.add('padded');
  let ed = opts.newsEd || 'GB:en';
  const edRow = el('div', 'wchips'); add.appendChild(el('div', 'note small', 'Language and region'));
  add.appendChild(edRow);
  const drawEd = () => { edRow.innerHTML = ''; Object.entries(NEWS_ED).forEach(([k, v]) => { const b = el('button', 'chip2 light' + (k === ed ? ' on' : '') + (isML(v[0]) ? ' ml' : ''), v[0]); b.onclick = () => { ed = opts.newsEd = k; saveAll(); drawEd(); redrawTopics(); }; edRow.appendChild(b); }); };
  drawEd();
  add.appendChild(el('div', 'note small', 'Topics'));
  const tp = el('div', 'wchips'); add.appendChild(tp);
  // a topic you already follow (in this language and region) shows as selected; tapping it again stops following
  const drawTopics = () => { tp.innerHTML = ''; NEWS_TOPICS.forEach(([k, n]) => {
    const has = newsFeeds().findIndex(f => f.k === k && f.ed === ed);
    const b = el('button', 'chip2 light' + (has >= 0 ? ' on' : ''), (has >= 0 ? '✓ ' : '') + n);
    b.onclick = () => {
      const i = newsFeeds().findIndex(f => f.k === k && f.ed === ed);
      if (i >= 0) { const l = newsFeeds().slice(); if (l.length <= 1) return A.toast('Keep at least one'); l.splice(i, 1); opts.newsFeeds = l; A.toast('Stopped following ' + n); }
      else { const lab = n + (ed === 'GB:en' ? '' : ' · ' + NEWS_ED[ed][0]); opts.newsFeeds = newsFeeds().concat([{ k, ed, label: k === 'TOP' && ed === 'IN:ml' ? 'മലയാളം' : lab }]); A.toast('Following ' + n); }
      saveAll(); draw(); drawTopics(); A.tick && A.tick();
    }; tp.appendChild(b); }); };
  drawTopics(); redrawTopics = drawTopics;
  add.appendChild(el('div', 'note small', 'A place, person or subject — e.g. Kerala, Milan, Rovuma LNG'));
  const f = el('form', 'wfield nfollow'); const inp = el('input'); inp.placeholder = 'Follow…'; inp.enterKeyHint = 'done'; inp.type = 'text';
  const go = el('button', 'wbtn pri', 'Follow'); go.type = 'submit'; f.append(inp, go); add.appendChild(f);
  const follow = () => { const q = inp.value.trim(); if (!q) return;
    if (newsFeeds().some(f => f.q && f.q.toLowerCase() === q.toLowerCase())) { A.toast('Already following ' + q); inp.value = ''; return; }
    const label = q.charAt(0).toUpperCase() + q.slice(1);
    opts.newsFeeds = newsFeeds().concat([{ q, ed, label }]); saveAll(); inp.value = ''; inp.blur(); draw(); A.toast('Following ' + q); };
  f.onsubmit = e => { e.preventDefault(); follow(); };
  inp.onkeydown = e => { if (e.key === 'Enter' || e.keyCode === 13 || e.key === 'Tab') { e.preventDefault(); follow(); } };
}
(() => {
  $('newsTune').appendChild(ico('tune')); $('newsRef').appendChild(ico('refresh'));
  $('newsChips').addEventListener('scroll', () => {
    const c = $('newsChips'), p = +c.dataset.period; if (!c.classList.contains('loop') || !p) return;
    if (c.scrollLeft < p * 0.5) c.scrollLeft += p; else if (c.scrollLeft > p * 1.5) c.scrollLeft -= p;
  }, { passive: true });
  $('newsTune').onclick = () => { newsReturn = true; pushPage(newsPage); };
  $('newsRef').onclick = () => { loadNews(true); A.tick && A.tick(); };

})();

/* All apps: if the list ever comes to rest a few pixels short of the top, settle it at the top */
(() => {
  const L = $('appList'); let t = 0, touching = false;
  L.addEventListener('touchstart', () => { touching = true; }, { passive: true });
  L.addEventListener('touchend', () => { touching = false; }, { passive: true });
  L.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { if (!touching && L.scrollTop > 0 && L.scrollTop < 40) L.scrollTo({ top: 0, behavior: 'smooth' }); }, 140); }, { passive: true });
})();

/* every app with its Malayalam name; tap to write your own */
function mlNamesPage(body, t) {
  t.textContent = 'Malayalam names';
  body.appendChild(el('div', 'note', 'Names written automatically from the English name. Tap one to write it your way — your own name always wins. Search still finds apps by their English names.'));
  const c = section(body, '');
  apps.filter(a => a.pkg !== 'stilla:settings').slice().sort((x, y) => x.label.localeCompare(y.label)).forEach(a => {
    const own = names[a.pkg];
    srow(c, { title: own || autoML(a.label), value: a.label + (own ? ' · your name' : ''), keys: (a.label + ' ' + (own || autoML(a.label))).toLowerCase(), onClick: () => { closeSettings(); appSheet(a); } });
  });
}

$('upHint').onclick = () => openDrawer();
{ const fs = () => { const f = $('favs'); f.classList.toggle('scrolls', f.scrollHeight > f.clientHeight + 2); };
  const _rf2 = renderFavs; renderFavs = function () { const o = _rf2.apply(this, arguments); fs(); return o; }; addEventListener('resize', fs); fs(); }

/* weather with no city: tapping the prompt opens the city search */
$('wx').addEventListener('click', e => { if (!opts.wxCity) { e.stopPropagation(); e.preventDefault(); settingsSheet(); pushPage(weatherPage); } }, true);

/* the version, so it's easy to check which build is installed (and a quiet note after an update) */
(() => {
  const ver = (A.version && A.version()) || '';
  if (ver && store.get('lastVer', '') && store.get('lastVer', '') !== ver) setTimeout(() => A.toast('Buddha updated to ' + ver), 1500);
  if (ver) store.set('lastVer', ver);
})();

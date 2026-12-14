/* Buddha — a calm launcher. Native calls go through window.Android (MainActivity.java). */
'use strict';
window.__freshInstall = localStorage.getItem('stilla.opts') === null && localStorage.getItem('stilla.favs') === null;

const MOCK_APPS = [['Phone','com.google.android.dialer'],['Messages','com.google.android.apps.messaging'],['Chrome','com.android.chrome'],['Camera','com.google.android.GoogleCamera'],['WhatsApp','com.whatsapp'],['Gmail','com.google.android.gm'],['Maps','com.google.android.apps.maps'],['Claude','com.anthropic.claude'],['Spotify','com.spotify.music'],['Settings','com.android.settings'],['Photos','com.google.android.apps.photos'],['Calendar','com.google.android.calendar'],['Clock','com.google.android.deskclock'],['Files','com.google.android.apps.nbu.files'],['Hevy','com.hevy'],['Garmin Connect','com.garmin.android.apps.connectmobile'],['YouTube','com.google.android.youtube'],['Kindle','com.amazon.kindle'],['Uber','com.ubercab'],['Revolut','com.revolut.revolut'],['Notion','notion.id'],['Obsidian','md.obsidian'],['Duolingo','com.duolingo'],['Instagram','com.instagram.android']];
const A = window.Android || {
  apps: () => JSON.stringify(MOCK_APPS.map(([label, pkg]) => ({ label, pkg }))),
  icon: () => '', launch: p => console.log('launch', p), appInfo: p => console.log('info', p),
  askClaude: q => console.log('claude', q), webSearch: q => console.log('web', q), openUrl: u => console.log('url', u),
  toast: t => console.log('toast', t), copy: t => console.log('copy', t),
  location: () => '', isDark: () => false, setTheme: () => {},
  hasContacts: () => false, requestContacts: () => {}, contacts: () => '[]', openContact: () => {},
  openWidgets: () => console.log('widgets'), tick: () => {}, haptic: () => {}, pickImage: () => console.log('pick'), removeImage: () => {}, pickImages: () => console.log('picks'),
  features: () => JSON.stringify({ notif: true, usage: true }), notifAccess: () => true, requestNotifAccess: () => {}, openNotification: () => false,
  notifications: () => JSON.stringify({ 'com.whatsapp': { count: 3, items: [{ title: 'Sruthi', text: 'Reached Swansea, call when free', when: Date.now() - 6e5, key: 'a' }, { title: 'Family', text: 'Amma: photos from the temple', when: Date.now() - 36e5, key: 'b' }] }, 'com.google.android.gm': { count: 1, items: [{ title: 'Rovuma LNG', text: 'MoC-118 approved', when: Date.now() - 9e5, key: 'c' }] } }),
  media: () => JSON.stringify({ title: 'Pavizha Mazha', artist: 'Radio Velvet · Club FM', pkg: 'com.ranjithkb.radio', playing: true }), mediaAction: a => console.log('media', a),
  shortcuts: p => JSON.stringify(p === 'com.whatsapp' ? [{ id: 's1', label: 'Sruthi' }, { id: 's2', label: 'Family' }, { id: 'cam', label: 'Camera' }] : p === 'com.google.android.apps.maps' ? [{ id: 'home', label: 'Home' }, { id: 'work', label: 'Work' }] : []), startShortcut: (p, i) => console.log('shortcut', p, i),
  torch: () => true, setAlarm: (h, m, l) => console.log('alarm', h, m, l), setTimer: (sec, l) => console.log('timer', sec, l), settingsPanel: w => console.log('panel', w),
  phones: q => JSON.stringify([{ name: 'Sruthi', number: '+447700900123' }]),
  usageAccess: () => true, requestUsageAccess: () => {}, usageToday: () => JSON.stringify({ total: 8040000, apps: [{ pkg: 'com.whatsapp', ms: 2900000 }, { pkg: 'com.google.android.youtube', ms: 2100000 }, { pkg: 'com.android.chrome', ms: 1700000 }, { pkg: 'com.google.android.gm', ms: 800000 }] }), expandNotifications: () => console.log('notifications')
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
let folders = store.get('folders', {});      // id -> { name, apps:[pkg] }; on home as 'folder:id'
let notifs = {};                             // pkg -> { count, items }
let opts = Object.assign({ mode: 'auto', palette: 'stilla', textScale: 1, density: 'comfortable', wall: null, icons: false, h24: true, weather: true, enFont: 'inter', mlFont: 'manjari', mlCal: true, naal: true, weekNo: true, countries: ['in', 'kl'], holCount: 2, iconTint: 'accent',
  iconsIn: 'home', notifDots: true, media: true, screenTime: true, swipe: {}, currencies: ['EUR', 'GBP', 'INR', 'USD'],
  clocks: [],
  focus: { on: false, apps: [], from: '09:00', to: '18:00', days: [1, 2, 3, 4, 5] }, wallDaily: null }, store.get('opts', {}));
if (opts.theme) { opts.mode = opts.theme; delete opts.theme; }
if (opts.icons === true) opts.icons = 'original'; if (opts.icons === false) opts.icons = 'off';
const saveAll = () => { store.set('names', names); store.set('favs', favs); store.set('hidden', hidden); store.set('opts', opts); store.set('folders', folders); };
const nameOf = a => names[a.pkg] || (opts.mlAll && a.pkg !== 'stilla:settings' && typeof autoML === 'function' ? autoML(a.label) : a.label);   // own name first, then Malayalam script if switched on
const iconCache = {};
const monoCache = {};
function icon(a, size) {
  if (opts.icons === 'themed') {
    if (!(a.pkg in monoCache)) monoCache[a.pkg] = (A.themedIcon && A.themedIcon(a.pkg)) || '';
    const m = monoCache[a.pkg];
    if (m) { const i = el('span', 'mi'); i.style.webkitMaskImage = i.style.maskImage = 'url(data:image/png;base64,' + m + ')'; return i; }
    return el('span', 'ph mono', a.label.charAt(0));
  }
  if (!(a.pkg in iconCache)) iconCache[a.pkg] = A.icon(a.pkg) || '';
  const src = iconCache[a.pkg];
  if (src) { const i = el('img'); i.src = 'data:image/png;base64,' + src; i.alt = ''; return i; }
  return el('span', 'ph', a.label.charAt(0));
}
function label(a) { const s = el('span', isML(nameOf(a)) ? 'ml' : '', nameOf(a)); return s; }

function loadApps() {
  apps = J(A.apps(), []);
  apps.push({ label: 'Buddha', pkg: 'stilla:settings' });   // Buddha itself: opens its settings
  const pk = new Set(apps.map(a => a.pkg));
  if (!favs) {
    const pref = ['com.google.android.dialer', 'com.google.android.apps.messaging', 'com.whatsapp', 'com.android.chrome', 'com.google.android.gm', 'com.google.android.apps.maps', 'com.google.android.GoogleCamera', 'com.anthropic.claude'];
    favs = pref.filter(p => pk.has(p)).slice(0, 6);
    if (!favs.length) favs = apps.slice(0, 5).map(a => a.pkg);
    saveAll();
  }
  favs = favs.filter(p => pk.has(p) || (p.startsWith('folder:') && folders[p.slice(7)]));
  Object.values(folders).forEach(f => { f.apps = f.apps.filter(p => pk.has(p)); });
}
const appBy = pkg => apps.find(a => a.pkg === pkg);
const FEAT = Object.assign({ notif: true, usage: true, contacts: true, location: true }, A.features ? J(A.features(), {}) : {});

/* ---------- long press ---------- */
function press(node, onTap, onLong) {
  let t = null, fired = false, x = 0, y = 0;
  node.addEventListener('pointerdown', e => { fired = false; x = e.clientX; y = e.clientY; clearTimeout(t); t = setTimeout(() => { fired = true; A.haptic(); onLong && onLong(); }, 460); });
  node.addEventListener('pointermove', e => { if (Math.abs(e.clientX - x) > 8 || Math.abs(e.clientY - y) > 8) { clearTimeout(t); } });
  ['pointerup', 'pointercancel'].forEach(ev => node.addEventListener(ev, () => clearTimeout(t)));
  node.addEventListener('click', e => { e.stopPropagation(); if (fired) { fired = false; return; } onTap && onTap(); });
  node.addEventListener('contextmenu', e => e.preventDefault());
}
// Launch, and tidy the drawer/search away the moment we come back — instantly, with no animation to flicker.
let resetOnReturn = false;
function open(a) { if (a.pkg.startsWith('stilla:')) { closeSearch(); closeDrawer(); setTimeout(settingsSheet, 250); return; } resetOnReturn = true; A.launch(a.pkg); setTimeout(() => { if (resetOnReturn && document.visibilityState === 'visible') settleHome(); }, 1200); }
function settleHome() {
  resetOnReturn = false;
  document.body.classList.add('no-anim');
  closeSheet(); closeSearch(); closeDrawer();
  void document.body.offsetHeight;
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('no-anim')));
}

/* ---------- fonts ---------- */
const EN_FONTS = [
  { id: 'inter', name: 'Inter', kind: 'Modern', file: 'inter', w: [300, 400, 500] },
  { id: 'jost', name: 'Jost', kind: 'Modern', file: 'jost', w: [300, 400, 500] },
  { id: 'poppins', name: 'Poppins', kind: 'Modern', file: 'poppins', w: [300, 400, 500], size: 0.94 },
  { id: 'montserrat', name: 'Montserrat', kind: 'Modern', file: 'montserrat', w: [300, 400, 500], size: 0.94 },
  { id: 'raleway', name: 'Raleway', kind: 'Modern', file: 'raleway', w: [300, 400, 500] },
  { id: 'cormorant', name: 'Cormorant', kind: 'Classic', file: 'cormorant-garamond', w: [300, 400, 500], size: 1.14 },
  { id: 'playfair', name: 'Playfair', kind: 'Classic', file: 'playfair-display', w: [400, 500] },
  { id: 'lora', name: 'Lora', kind: 'Classic', file: 'lora', w: [400, 500] },
  { id: 'plex', name: 'IBM Plex Mono', kind: 'Terminal', file: 'ibm-plex-mono', w: [300, 400, 500], size: 0.9 },
  { id: 'courier', name: 'Courier Prime', kind: 'Typewriter', file: 'courier-prime', w: [400], size: 0.94 },
  { id: 'phone', name: 'Phone font', kind: 'System', system: true }
];
// SMC = Swathanthra Malayalam Computing, RIT = Rachana Institute of Typography. All SIL Open Font License.
const ML_FONTS = [
  { id: 'manjari', ml: 'മഞ്ജരി', name: 'Manjari', by: 'SMC', files: [['Manjari-Regular']] },
  { id: 'gayathri', ml: 'ഗായത്രി', name: 'Gayathri', by: 'SMC', files: [['Gayathri-Regular']] },
  { id: 'chilanka', ml: 'ചിലങ്ക', name: 'Chilanka', by: 'SMC', files: [['Chilanka-Regular']] },
  { id: 'malini', ml: 'മാലിനി', name: 'Malini', by: 'SMC', files: [['Malini-VF']] },
  { id: 'nupuram', ml: 'നൂപുരം', name: 'Nupuram', by: 'SMC', files: [['Nupuram-VF']] },
  { id: 'nupuramcal', ml: 'നൂപുരം കാലിഗ്രഫി', name: 'Nupuram Calligraphy', by: 'SMC', files: [['Nupuram-Calligraphy-VF']] },
  { id: 'nupuramdisp', ml: 'നൂപുരം ഡിസ്‌പ്ലേ', name: 'Nupuram Display', by: 'SMC', files: [['Nupuram-Display']] },
  { id: 'nupuramdots', ml: 'നൂപുരം ഡോട്സ്', name: 'Nupuram Dots', by: 'SMC', files: [['Nupuram-Dots']] },
  { id: 'rachana', ml: 'രചന', name: 'Rachana', by: 'RIT', files: [['RIT-Rachana-Regular']] },
  { id: 'meera', ml: 'മീര', name: 'Meera New', by: 'RIT', files: [['RIT-MeeraNew']] },
  { id: 'sundar', ml: 'സുന്ദർ', name: 'Sundar', by: 'RIT', files: [['RIT-Sundar']] },
  { id: 'tnjoy', ml: 'ടി.എൻ. ജോയ്', name: 'TN Joy', by: 'RIT', files: [['RIT-tnjoy-regular']] },
  { id: 'keraleeyam', ml: 'കേരളീയം', name: 'Keraleeyam', by: 'RIT', files: [['RIT-Keraleeyam-Bold']] },
  { id: 'uroob', ml: 'ഉറൂബ്', name: 'Uroob', by: 'RIT', files: [['RIT-Uroob']] },
  { id: 'panmana', ml: 'പന്മന', name: 'Panmana', by: 'RIT', files: [['RIT-Panmana-Regular']] },
  { id: 'ezhuthu', ml: 'എഴുത്ത്', name: 'Ezhuthu', by: 'RIT', files: [['RIT-Ezhuthu-Regular']] },
  { id: 'karuna', ml: 'കരുണ', name: 'Karuna', by: 'RIT', files: [['RIT-Karuna-Bold']] },
  { id: 'chingam', ml: 'ചിങ്ങം', name: 'Chingam', by: 'RIT', files: [['RITChingam']] },
  { id: 'kutty', ml: 'കുട്ടി', name: 'Kutty', by: 'RIT', files: [['RIT-Kutty-Bold']] },
  { id: 'thaara', ml: 'താര', name: 'Thaara', by: 'RIT', files: [['RIT-Thaara']] },
  { id: 'ala', ml: 'അല', name: 'Ala', by: 'RIT', files: [['RIT-Ala']] },
  { id: 'indira', ml: 'ഇന്ദിര', name: 'Indira', by: 'RIT', files: [['RIT-Indira-Bold']] },
  { id: 'keram', ml: 'കേരം', name: 'Keram', by: 'RIT', files: [['RIT-Keram-Bold']] },
  { id: 'lasya', ml: 'ലാസ്യ', name: 'Lasya', by: 'RIT', files: [['RIT-Lasya']] },
  { id: 'lekha', ml: 'ലേഖ', name: 'Lekha', by: 'RIT', files: [['RIT-Lekha']] }
];
const ML_RANGE = 'U+0D00-0D7F,U+200C-200D,U+25CC';
(function defineFonts() {
  let css = '';
  EN_FONTS.filter(f => !f.system).forEach(f => f.w.forEach(w => {
    css += `@font-face{font-family:'EN-${f.id}';font-weight:${w};font-display:block;src:url(fonts/en/${f.file}-latin-${w}-normal.woff2) format('woff2')${f.size ? ';size-adjust:' + Math.round(f.size * 100) + '%' : ''}}\n`;
  }));
  ML_FONTS.forEach(f => f.files.forEach(([file, w], i) => {
    const range = f.files.length === 1 ? '100 900' : (i === 0 ? '100 599' : '600 900');
    css += `@font-face{font-family:'ML-${f.id}';font-weight:${range};font-display:block;src:url(fonts/ml/${file}.woff2) format('woff2');unicode-range:${ML_RANGE}}\n`;
  }));
  const st = document.createElement('style'); st.textContent = css; document.head.prepend(st);
})();
const enFamily = id => id === 'phone' ? 'system-ui' : `'EN-${id}'`;
function applyFonts() {
  const en = EN_FONTS.find(f => f.id === opts.enFont) || EN_FONTS[0];
  const ml = ML_FONTS.find(f => f.id === opts.mlFont) || ML_FONTS[0];
  document.documentElement.style.setProperty('--font', `${enFamily(en.id)}, 'ML-${ml.id}', system-ui, sans-serif`);
}
function enFontSheet() {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'English font'));
    sh.appendChild(el('div', 'sub', 'Malayalam names keep their own font.'));
    const box = el('div', 'opts'); sh.appendChild(box);
    EN_FONTS.forEach(f => {
      const r = el('div', 'fontrow' + (opts.enFont === f.id ? ' on' : ''));
      const n = el('span', 'fn', f.system ? 'Phone font' : f.name); n.style.fontFamily = enFamily(f.id) + ', system-ui'; n.style.fontWeight = '300';
      r.append(n, el('span', 'fk', f.kind));
      r.addEventListener('click', () => { opts.enFont = f.id; saveAll(); applyFonts(); [...box.children].forEach(x => x.classList.toggle('on', x === r)); A.tick(); });
      box.appendChild(r);
    });
  });
}
function mlFontSheet() {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Malayalam font'));
    sh.appendChild(el('div', 'sub', 'Free fonts from SMC and the Rachana Institute of Typography.'));
    const box = el('div', 'opts'); sh.appendChild(box);
    let grp = null;
    ML_FONTS.forEach(f => {
      if (f.by !== grp) { grp = f.by; box.appendChild(el('div', 'fgroup', grp === 'SMC' ? 'Swathanthra Malayalam Computing' : 'Rachana Institute of Typography')); }
      const r = el('div', 'fontrow' + (opts.mlFont === f.id ? ' on' : ''));
      const n = el('span', 'fn', f.ml); n.style.fontFamily = `'ML-${f.id}'`;
      r.append(n, el('span', 'fk', f.name));
      r.addEventListener('click', () => { opts.mlFont = f.id; saveAll(); applyFonts(); box.querySelectorAll('.fontrow').forEach(x => x.classList.toggle('on', x === r)); A.tick(); });
      box.appendChild(r);
    });
  });
}

/* ---------- colour themes (same palettes as Radio Velvet) ---------- */
const THEMES = [
  // id, name, Malayalam, meaning, group, bg, ink, soft, accent
  ['stilla', 'Nishchalam', 'നിശ്ചലം', 'Quiet', 'Quiet', '#F2F0EB', '#24272B', '#9A9C9C', '#5F7D72'],
  ['velvet', 'Velvet', 'വെൽവെറ്റ്', 'Velvet', 'Elegant', '#F0EDE6', '#2A1424', '#6A6266', '#6B2D5C'],
  ['nilavu', 'Nilavu', 'നിലാവ്', 'Moonlight', 'Elegant', '#EEF0F4', '#14203A', '#5E6577', '#2B4C8C'],
  ['kaavu', 'Kaavu', 'കാവ്', 'Sacred grove', 'Elegant', '#EEF2EC', '#12321F', '#5B6A60', '#1F6B45'],
  ['mashi', 'Mashi', 'മഷി', 'Ink', 'Elegant', '#F5F3EE', '#111111', '#5F5F5F', '#111111'],
  ['kasavu', 'Kasavu', 'കസവ്', 'Golden border', 'Elegant', '#FBF7EC', '#3A2E1A', '#6E6452', '#9A6B16'],
  ['manju', 'Manju', 'മഞ്ഞ്', 'Mist', 'Subtle', '#F1F3F4', '#2E3A40', '#6B767B', '#5D7480'],
  ['chandanam', 'Chandanam', 'ചന്ദനം', 'Sandalwood', 'Subtle', '#F6F0E7', '#3E3226', '#7A6D5E', '#9C7A57'],
  ['aambal', 'Aambal', 'ആമ്പൽ', 'Water lily', 'Subtle', '#F7F1F3', '#3D2A33', '#7A6A71', '#A0687F'],
  ['kaayal', 'Kaayal', 'കായൽ', 'Backwaters', 'Subtle', '#EFF4F2', '#22372F', '#66776F', '#4F7F6E'],
  ['mazha', 'Mazha', 'മഴ', 'Rain', 'Subtle', '#F0F1F3', '#262B33', '#6B707A', '#5A6372'],
  ['ila', 'Ila', 'ഇല', 'Leaf', 'Vibrant', '#F2F8EE', '#123B1C', '#4E6B55', '#1E9E45'],
  ['sandhya', 'Sandhya', 'സന്ധ്യ', 'Dusk', 'Vibrant', '#FFF3EF', '#3B1220', '#7A5560', '#E8454F'],
  ['kadal', 'Kadal', 'കടൽ', 'Sea', 'Vibrant', '#EEF9F9', '#0B3440', '#4E6E75', '#0FA3A8'],
  ['maambazham', 'Maambazham', 'മാമ്പഴം', 'Ripe mango', 'Vibrant', '#FFF8E6', '#3D2400', '#7A6440', '#F08A00'],
  ['peeli', 'Peeli', 'പീലി', 'Peacock feather', 'Vibrant', '#EEF5F8', '#0D2340', '#566577', '#0E7C86'],
  ['pakalnizhal', 'Pakal Nizhal', 'പകൽ നിഴൽ', 'Day & shadow', 'Monochrome', '#FFFFFF', '#000000', '#6E6E6E', '#000000'],
  ['rathri', 'Rathri', 'രാത്രി', 'Night & moonlight', 'Monochrome', '#000000', '#FFFFFF', '#9A9A9A', '#FFFFFF']
].map(([id, name, ml, en, group, bg, ink, soft, accent]) => ({ id, name, ml, en, group, bg, ink, soft, accent }));

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lum = c => { const f = v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); const [r, g, b] = c.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const BLACK = [0, 0, 0], WHITE = [1, 1, 1];

function palette(t, dark) {
  if (t.id === 'rathri') return { bg: '#000000', surface: '#121212', ink: '#FFFFFF', ink2: '#D6D6D6', muted: '#9A9A9A', line: '#2A2A2A', accent: '#FFFFFF' };   // always night
  if (t.id === 'pakalnizhal' && dark) return { bg: '#000000', surface: '#121212', ink: '#FFFFFF', ink2: '#D6D6D6', muted: '#9A9A9A', line: '#2A2A2A', accent: '#FFFFFF' };
  if (t.id === 'pakalnizhal') return { bg: '#FFFFFF', surface: '#F5F5F5', ink: '#000000', ink2: '#2B2B2B', muted: '#6E6E6E', line: '#E2E2E2', accent: '#000000' };
  const bg = rgb(t.bg), ink = rgb(t.ink), soft = rgb(t.soft), acc = rgb(t.accent);
  if (!dark) return { bg: t.bg, surface: hex(mix(bg, WHITE, 0.6)), ink: t.ink, ink2: hex(mix(ink, bg, 0.25)), muted: t.soft, line: hex(mix(bg, ink, 0.1)), accent: t.accent };
  const dbg = mix(ink, BLACK, 0.55);                              // the theme's ink, deepened, becomes the night background
  let dacc = mix(acc, WHITE, 0.3); if (contrast(dacc, dbg) < 4) dacc = mix(acc, WHITE, 0.55);
  return { bg: hex(dbg), surface: hex(mix(dbg, bg, 0.07)), ink: hex(mix(bg, WHITE, 0.3)), ink2: hex(mix(bg, dbg, 0.25)), muted: hex(mix(soft, bg, 0.25)), line: hex(mix(dbg, bg, 0.12)), accent: hex(dacc) };
}
function isNight() { return opts.mode === 'dark' || (opts.mode === 'auto' && (A.isDark() === true || A.isDark() === 'true' || (!window.Android && matchMedia('(prefers-color-scheme: dark)').matches))); }
let themeKey = '';
function applyTheme() {
  const t = THEMES.find(x => x.id === opts.palette) || THEMES[0], dark = t.id === 'rathri' || isNight(), p = palette(t, dark), R = document.documentElement.style;
  const tk = JSON.stringify([t.id, dark, opts.textScale, opts.density, opts.wall, opts.iconTint]);
  if (tk === themeKey) return; themeKey = tk;
  Object.entries(p).forEach(([k, v]) => R.setProperty('--' + k, v));
  document.documentElement.classList.toggle('dark', dark);
  R.setProperty('--itint', opts.iconTint === 'ink' ? 'var(--ink)' : 'var(--accent)');
  R.setProperty('--fs', opts.textScale); R.setProperty('--pad', { compact: 0.7, comfortable: 1, spacious: 1.45 }[opts.density] || 1);
  applyWall(p);
  if (A.setColors) A.setColors(JSON.stringify({ bg: p.bg, ink: p.ink, muted: p.muted, surface: p.surface, dark }));
  else A.setTheme(dark ? 'dark' : 'light');
}


/* ---------- background image ---------- */
// opts.wall = { url, ink, dim, sug } — dim -1..1 (negative lightens, positive darkens); sug = suggested ink
function applyWall(p) {
  const w = opts.wall, R = document.documentElement.style;
  document.body.classList.toggle('has-wall', !!(w && w.url));
  if (!w || !w.url) { R.removeProperty('--wall-img'); R.removeProperty('--wall-tint'); return; }
  R.setProperty('--wall-img', `url("${w.url}")`);
  R.setProperty('--wall-op', w.opacity == null ? 1 : w.opacity);
  R.setProperty('--wall-mono', w.mono || 0);
  R.setProperty('--wall-blur', (w.blur || 0) + 'px');
  R.setProperty('--wall-scale', w.blur ? 1.06 : 1);   // hides blurred edges
  const d = w.dim || 0;
  R.setProperty('--wall-tint', d >= 0 ? `rgba(0,0,0,${(d * 0.6).toFixed(2)})` : `rgba(255,255,255,${(-d * 0.6).toFixed(2)})`);
  const ink = rgb(w.ink || '#ffffff'), light = lum(ink) > 0.5;
  R.setProperty('--wink', w.ink || '#ffffff');
  R.setProperty('--wmuted', hex(mix(ink, light ? BLACK : WHITE, 0.25)));
  R.setProperty('--wshadow', light ? '0 1px 12px rgba(0,0,0,.28)' : '0 1px 12px rgba(255,255,255,.35)');
  R.setProperty('--glass', light ? 'rgba(20,20,20,.28)' : 'rgba(255,255,255,.55)');
  const va = w.veil == null ? 0.9 : w.veil;
  R.setProperty('--veil', p.bg + Math.round(va * 255).toString(16).padStart(2, '0'));
  R.setProperty('--veil-blur', va < 0.98 ? Math.round((1 - va) * 40) + 'px' : '0px');
}
// Suggest a text colour for the picture. stats come from Java: luminance and average colour of the clock area and the app list area.
function suggestInk(st) {
  const w = opts.wall || {}, t = THEMES.find(x => x.id === opts.palette) || THEMES[0];
  const d = w.dim || 0, op = w.opacity == null ? 1 : w.opacity, mono = w.mono || 0, base = rgb(palette(t, isNight()).bg);
  // what the eye actually sees: photo → greyed → blended over the theme colour → darkened/lightened
  const seen = [rgb(st.top), rgb(st.bottom)].map(c => {
    const g = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    let v = mix(c, [g, g, g], mono);
    v = mix(base, v, op);
    return d >= 0 ? mix(v, BLACK, d * 0.6) : mix(v, WHITE, -d * 0.6);
  });
  const avg = mix(seen[0], seen[1], 0.5);
  // candidates: ivory, charcoal, the theme's own colours, and a soft tint of the picture's own hue pushed far from its brightness
  const tintLight = mix(avg, WHITE, 0.85), tintDark = mix(avg, BLACK, 0.8);
  const cands = [['#F7F3EA', 'Ivory'], ['#1C1D1F', 'Charcoal'], [t.ink, t.name + ' ink'], [hex(mix(rgb(t.bg), WHITE, 0.3)), t.name + ' paper'], [hex(tintLight), 'Picture tint, light'], [hex(tintDark), 'Picture tint, dark']];
  const scored = cands.map(([h, n]) => ({ h, n, c: Math.min(...seen.map(s => contrast(rgb(h), s))) })).sort((a, b) => b.c - a.c);
  // prefer a tinted colour if it is nearly as legible as the best — it feels more of a piece with the picture
  const tinted = scored.find(x => x.n.startsWith('Picture') && x.c >= 4.5);
  const best = tinted && tinted.c > scored[0].c * 0.8 ? tinted : scored[0];
  return { best, all: scored, needsDim: best.c < 4.5 };
}
window.onImagesPicked = list => {
  if (!list || !list.length) return;
  opts.wallDaily = list; opts.wall = null; applyDaily(true); wallSheet();
};
function applyDaily(force) {
  const list = opts.wallDaily; if (!list || !list.length) return;
  const d = new Date(), st = list[(dayOfYear(d) + d.getFullYear() * 7) % list.length];
  if (!force && opts.wall && opts.wall.url === st.url) return;
  opts.wall = { url: st.url, dim: 0, stats: st, daily: true };
  let s = suggestInk(st);
  if (s.needsDim) { opts.wall.dim = lum(mix(rgb(st.top), rgb(st.bottom), 0.5)) > 0.4 ? -0.35 : 0.35; s = suggestInk(st); }
  opts.wall.ink = opts.wall.sug = s.best.h;
  saveAll(); applyTheme();
}
window.onImagePicked = stats => {
  opts.wallDaily = null;
  if (!stats || !stats.url) return;
  opts.wall = { url: stats.url, dim: 0, stats };
  let s = suggestInk(stats);
  if (s.needsDim) { opts.wall.dim = lum(mix(rgb(stats.top), rgb(stats.bottom), 0.5)) > 0.4 ? -0.35 : 0.35; s = suggestInk(stats); }
  opts.wall.ink = s.best.h; opts.wall.sug = s.best.h;
  saveAll(); applyTheme(); wallSheet();
};

/* ---------- appearance sheets ---------- */
function themeSheet() {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Theme'));
    sh.appendChild(el('div', 'sub', 'The colour themes from Radio Velvet, each with a day and night look.'));
    const seg = el('div', 'seg');
    [['auto', 'Auto'], ['light', 'Day'], ['dark', 'Night']].forEach(([m, l]) => { const b = el('button', opts.mode === m ? 'on' : '', l); b.onclick = () => { opts.mode = m; saveAll(); applyTheme(); [...seg.children].forEach(x => x.classList.toggle('on', x === b)); draw(); }; seg.appendChild(b); });
    sh.appendChild(seg);
    const holder = el('div'); sh.appendChild(holder);
    function draw() {
      holder.innerHTML = ''; let g = null, grid = null;
      THEMES.forEach(t => {
        if (t.group !== g) { g = t.group; holder.appendChild(el('div', 'fgroup', g)); grid = el('div', 'swatches'); holder.appendChild(grid); }
        const p = palette(t, isNight());
        const c = el('div', 'sw' + (opts.palette === t.id ? ' on' : '')); c.style.background = p.bg; c.style.color = p.ink;
        const dots = el('div', 'dots'); [p.ink, p.accent, p.muted].forEach(x => { const i = el('i'); i.style.background = x; dots.appendChild(i); });
        c.append(dots, el('span', 'ml', t.ml), el('span', 'en', t.name + (t.en !== t.name ? ' · ' + t.en : '')));
        c.onclick = () => { opts.palette = t.id; saveAll(); applyTheme(); A.tick(); holder.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === c)); };
        grid.appendChild(c);
      });
    }
    draw();
  });
}
function wallSheet() {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Background'));
    const w = opts.wall;
    if (!w || !w.url) {
      sh.appendChild(el('div', 'sub', 'Choose one photo, or several for a new one each day. Buddha looks at each and picks a text colour that stays readable.'));
      const b = el('div', 'btn-row'); const pick = el('button', 'btn', 'One photo'); pick.onclick = () => { closeSheet(); A.pickImage(); };
      const many = el('button', 'btn pri', 'Daily photos'); many.onclick = () => { closeSheet(); A.pickImages(); }; b.append(pick, many); sh.appendChild(b);
      return;
    }
    const prev = el('div', 'wall-prev'); prev.style.backgroundImage = `url("${w.url}")`;
    const tint = el('div', 'tint'), tt = el('div', 't', $('time').textContent), ff = el('div', 'f');
    ff.innerHTML = favs.slice(0, 3).map(p => appBy(p)).filter(Boolean).map(a => nameOf(a).replace(/</g, '&lt;')).join('<br>');
    prev.append(tint, tt, ff); sh.appendChild(prev);
    prev.style.backgroundImage = 'none'; prev.style.background = 'var(--bg)';
    const pimg = el('div', 'pimg'); pimg.style.backgroundImage = `url("${w.url}")`; prev.prepend(pimg);
    const paint = () => {
      const d = w.dim || 0; tint.style.background = d >= 0 ? `rgba(0,0,0,${d * 0.6})` : `rgba(255,255,255,${-d * 0.6})`;
      pimg.style.opacity = w.opacity == null ? 1 : w.opacity; pimg.style.filter = `grayscale(${w.mono || 0}) blur(${(w.blur || 0) / 2}px)`;
      tt.style.color = ff.style.color = w.ink;
    };
    paint();
    const s = w.stats ? suggestInk(w.stats) : null;
    const note = el('div', 'note'); sh.appendChild(note);
    const inks = el('div', 'inks'); sh.appendChild(inks);
    const drawInks = () => {
      inks.innerHTML = '';
      const list = s ? suggestInk(w.stats).all : [{ h: '#F7F3EA', n: 'Ivory' }, { h: '#1C1D1F', n: 'Charcoal' }];
      list.forEach(x => { const d = el('button', 'ink' + (w.ink === x.h ? ' on' : '') + (w.sug === x.h ? ' sug' : '')); d.style.background = x.h; d.title = x.n; d.onclick = () => { w.ink = x.h; saveAll(); applyTheme(); paint(); drawInks(); }; inks.appendChild(d); });
      if (s) { const cur = suggestInk(w.stats).all.find(x => x.h === w.ink); note.textContent = (w.ink === w.sug ? 'Suggested: ' : 'Text colour: ') + (cur ? cur.n + ' · contrast ' + cur.c.toFixed(1) + ':1' + (cur.c >= 4.5 ? ' (easy to read)' : cur.c >= 3 ? ' (fine for large text)' : ' (hard to read)') : ''); }
    };
    drawInks();
    const slider = (title, min, max, get, set) => {
      sh.appendChild(el('div', 'rgroup', title));
      const r = el('input'); r.type = 'range'; r.min = min; r.max = max; r.value = get();
      r.oninput = () => { set(+r.value); paint(); drawInks(); applyTheme(); };
      r.onchange = () => { saveAll(); };
      sh.appendChild(r);
    };
    slider('Darken or lighten', -100, 100, () => Math.round((w.dim || 0) * 100), v => { w.dim = v / 100; });
    slider('Photo strength (transparency)', 10, 100, () => Math.round((w.opacity == null ? 1 : w.opacity) * 100), v => { w.opacity = v / 100; });
    slider('Monochrome', 0, 100, () => Math.round((w.mono || 0) * 100), v => { w.mono = v / 100; });
    slider('Soft focus (blur)', 0, 24, () => w.blur || 0, v => { w.blur = v; });
    slider('Veil over photo in All apps & search', 30, 100, () => Math.round((w.veil == null ? 0.9 : w.veil) * 100), v => { w.veil = v / 100; });
    const b = el('div', 'btn-row');
    const sug = el('button', 'btn', 'Use suggestion'); sug.onclick = () => { const x = suggestInk(w.stats); w.ink = w.sug = x.best.h; saveAll(); applyTheme(); paint(); drawInks(); A.tick(); };
    const other = el('button', 'btn', 'Change photo'); other.onclick = () => { closeSheet(); A.pickImage(); };
    const rm = el('button', 'btn', 'Remove'); rm.onclick = () => { opts.wall = null; opts.wallDaily = null; A.removeImage(); saveAll(); applyTheme(); closeSheet(); };
    if (opts.wallDaily) { sh.insertBefore(el('div', 'note', 'Daily: ' + opts.wallDaily.length + ' photos, a new one each morning. The text colour is chosen for each.'), prev.nextSibling); other.textContent = 'Change photos'; other.onclick = () => { closeSheet(); A.pickImages(); }; }
    b.append(sug, other, rm); sh.appendChild(b);
  });
}
function sizeSheet() {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Text & spacing'));
    sh.appendChild(el('div', 'rgroup', 'Text size'));
    const s1 = el('div', 'seg');
    [[0.88, 'Small'], [1, 'Default'], [1.14, 'Large'], [1.3, 'Extra large']].forEach(([v, l]) => { const b = el('button', opts.textScale === v ? 'on' : '', l); b.onclick = () => { opts.textScale = v; saveAll(); applyTheme(); [...s1.children].forEach(x => x.classList.toggle('on', x === b)); A.tick(); }; s1.appendChild(b); });
    sh.appendChild(s1);
    sh.appendChild(el('div', 'rgroup', 'Spacing'));
    const s2 = el('div', 'seg');
    [['compact', 'Compact'], ['comfortable', 'Comfortable'], ['spacious', 'Spacious']].forEach(([v, l]) => { const b = el('button', opts.density === v ? 'on' : '', l); b.onclick = () => { opts.density = v; saveAll(); applyTheme(); [...s2.children].forEach(x => x.classList.toggle('on', x === b)); A.tick(); }; s2.appendChild(b); });
    sh.appendChild(s2);
    sh.appendChild(el('div', 'note', 'Changes the clock, your home list and the app list. You can see them behind this sheet as you tap.'));
  });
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
  if (tick.day !== d.getDate()) { tick.day = d.getDate(); renderDateLines(); applyDaily(); }
  renderClocks();
  if (tick.min !== d.getMinutes() && d.getMinutes() % 5 === 0) { tick.min = d.getMinutes(); renderScreenTime(); favKey = ''; renderFavs(); }
}
setInterval(tick, 5000);

/* ---------- Malayalam calendar ---------- */
/* Malayalam (Kollam era) calendar: the month changes at the solar sankranti (sun entering a sidereal sign, Lahiri ayanamsa).
   Kerala rule: if the sankranti falls before ~3/5 of the daytime (≈13:12 IST) that day is day 1, otherwise the next day. */
const ML_MONTHS = ['മേടം', 'ഇടവം', 'മിഥുനം', 'കർക്കടകം', 'ചിങ്ങം', 'കന്നി', 'തുലാം', 'വൃശ്ചികം', 'ധനു', 'മകരം', 'കുംഭം', 'മീനം'];
function sunSidereal(ms) {
  const jd = ms / 86400000 + 2440587.5, T = (jd - 2451545) / 36525, r = Math.PI / 180;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * r;
  const C = (1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  const app = L0 + C - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * r);
  const ayan = 23.85306 + 1.39722 * T + 0.00031 * T * T;           // Lahiri
  return ((app - ayan) % 360 + 360) % 360;
}
const cutoff = (y, m, d) => Date.UTC(y, m, d, 13 - 5, 12 - 30);        // 13:12 IST in UTC
function signOn(y, m, d) { return Math.floor(sunSidereal(cutoff(y, m, d)) / 30); }
function malayalamDate(date) {
  const y = date.getFullYear(), m = date.getMonth(), d = date.getDate();
  const idx = signOn(y, m, d);
  let n = 1;
  while (n < 33 && signOn(y, m, d - n) === idx) n++;
  const ke = idx >= 4 && idx <= 8 && m >= 7 ? y - 824 : y - 825;   // the Kollam year turns at Chingam 1
  return { month: ML_MONTHS[idx], idx, day: n, year: ke };
}

/* Naal (nakshatram): sidereal Moon (Meeus ch. 47, main terms; Lahiri), Kerala rule —
   the star at sunrise counts unless it ends within 6 nazhika (2h24m) of sunrise. Kerala sunrise ≈ 06:20 IST. */
const NAALS = ['അശ്വതി', 'ഭരണി', 'കാർത്തിക', 'രോഹിണി', 'മകയിരം', 'തിരുവാതിര', 'പുണർതം', 'പൂയം', 'ആയില്യം', 'മകം', 'പൂരം', 'ഉത്രം', 'അത്തം', 'ചിത്തിര', 'ചോതി', 'വിശാഖം', 'അനിഴം', 'തൃക്കേട്ട', 'മൂലം', 'പൂരാടം', 'ഉത്രാടം', 'തിരുവോണം', 'അവിട്ടം', 'ചതയം', 'പൂരുരുട്ടാതി', 'ഉത്രട്ടാതി', 'രേവതി'];
const MOON_TERMS = [[6288774,0,0,1,0],[1274027,2,0,-1,0],[658314,2,0,0,0],[213618,0,0,2,0],[-185116,0,1,0,0],[-114332,0,0,0,2],[58793,2,0,-2,0],[57066,2,-1,-1,0],[53322,2,0,1,0],[45758,2,-1,0,0],[-40923,0,1,-1,0],[-34720,1,0,0,0],[-30383,0,1,1,0],[15327,2,0,0,-2],[-12528,0,0,1,2],[10980,0,0,1,-2],[10675,4,0,-1,0],[10034,0,0,3,0],[8548,4,0,-2,0],[-7888,2,1,-1,0],[-6766,2,1,0,0],[-5163,1,0,-1,0],[4987,1,1,0,0],[4036,2,-1,1,0],[3994,2,0,2,0],[3861,4,0,0,0],[3665,2,0,-3,0],[-2689,0,1,-2,0],[-2602,2,0,-1,2],[2390,2,-1,-2,0],[-2348,1,0,1,0],[2236,2,-2,0,0],[-2120,0,1,2,0],[-2069,0,2,0,0]];
function moonSidereal(ms) {
  const T = ((ms + 69000) / 86400000 + 2440587.5 - 2451545) / 36525, r = Math.PI / 180;
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const F = 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let sl = 0;
  for (const [c, d, m, mp, f] of MOON_TERMS) sl += c * Math.pow(E, Math.abs(m)) * Math.sin((d * D + m * M + mp * Mp + f * F) * r);
  sl += 3958 * Math.sin((119.75 + 131.849 * T) * r) + 1962 * Math.sin((Lp - F) * r) + 318 * Math.sin((53.09 + 479264.29 * T) * r);
  const lon = Lp + sl / 1e6 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * r);
  const ayan = 23.85306 + 1.39722 * T + 0.00031 * T * T;
  return ((lon - ayan) % 360 + 360) % 360;
}
const naalAt = ms => Math.floor(moonSidereal(ms) / (360 / 27));
function naalOfDay(date) {
  const y = date.getFullYear(), m = date.getMonth(), d = date.getDate();
  const t = Date.UTC(y, m, d, 6 - 5, 20 - 30) + 144 * 60000;   // sunrise 06:20 IST + 6 nazhika
  const i = naalAt(t);
  // when does this star end? (for "until" time) — step forward in 10-minute hops, then refine
  let e = t; while (naalAt(e) === i && e - t < 36 * 3600000) e += 600000;
  let lo = e - 600000, hi = e; while (hi - lo > 30000) { const mid = (lo + hi) / 2; naalAt(mid) === i ? lo = mid : hi = mid; }
  return { name: NAALS[i], index: i, ends: new Date(hi) };
}

/* ---------- day of year & ISO week ---------- */
function dayOfYear(d) { return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 864e5) + 1; }
function isoWeek(d) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / 864e5 + 1) / 7); }

/* ---------- public holidays ---------- */
// Google's public holiday calendars (fetched natively, no key). Countries Google doesn't cover fall back to Nager.Date.
const COUNTRIES = [
  ['in', 'India', 'indian'], ['kl', 'Kerala', null], ['it', 'Italy', 'italian'], ['gb', 'United Kingdom', 'uk'], ['us', 'United States', 'usa'], ['cn', 'China', 'china'],
  ['kr', 'South Korea', 'south_korea'], ['mz', 'Mozambique', null], ['ae', 'UAE', null], ['sa', 'Saudi Arabia', null], ['qa', 'Qatar', null],
  ['au', 'Australia', 'australian'], ['at', 'Austria', 'austrian'], ['br', 'Brazil', 'brazilian'], ['ca', 'Canada', 'canadian'], ['dk', 'Denmark', 'danish'],
  ['fi', 'Finland', 'finnish'], ['fr', 'France', 'french'], ['de', 'Germany', 'german'], ['gr', 'Greece', 'greek'], ['hk', 'Hong Kong', 'hong_kong'],
  ['id', 'Indonesia', 'indonesian'], ['ie', 'Ireland', 'irish'], ['jp', 'Japan', 'japanese'], ['my', 'Malaysia', 'malaysia'], ['mx', 'Mexico', 'mexican'],
  ['nl', 'Netherlands', 'dutch'], ['nz', 'New Zealand', 'new_zealand'], ['no', 'Norway', 'norwegian'], ['ph', 'Philippines', 'philippines'], ['pl', 'Poland', 'polish'],
  ['pt', 'Portugal', 'portuguese'], ['sg', 'Singapore', 'singapore'], ['za', 'South Africa', 'sa'], ['es', 'Spain', 'spain'], ['se', 'Sweden', 'swedish'],
  ['ch', 'Switzerland', null], ['tw', 'Taiwan', 'taiwan'], ['th', 'Thailand', 'thai'], ['vn', 'Vietnam', 'vietnamese']
].map(([code, name, g]) => ({ code, name, g }));
const flag = code => code === 'kl' ? '🌴' : code.toUpperCase().replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
let holidays = store.get('holidays', {});        // code -> { at, list:[{date:'YYYY-MM-DD', name}] }
function parseIcs(text) {
  const out = [];
  text.replace(/\r\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1).forEach(ev => {
    const d = (ev.match(/DTSTART[^:]*:(\d{8})/) || [])[1], n = (ev.match(/SUMMARY[^:]*:(.*)/) || [])[1], desc = (ev.match(/DESCRIPTION[^:]*:(.*)/) || [''])[0];
    if (!d || !n) return;
    if (/Observance/i.test(desc)) return;                              // keep holidays, skip "observances" like Valentine's Day
    out.push({ date: d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8), name: n.replace(/\\,/g, ',').replace(/\;/g, ';').trim() });
  });
  return out;
}
function fetchHolidays(force) {
  (opts.countries || []).forEach(code => {
    const c = COUNTRIES.find(x => x.code === code); if (!c) return;
    if (code === 'kl') { holidays.kl = { at: Date.now(), list: keralaHolidays() }; renderDateLines(); return; }   // built in, works offline
    const h = holidays[code];
    if (!force && h && Date.now() - h.at < 7 * 864e5 && h.list.length) return;
    const y = new Date().getFullYear();
    const done = list => { if (list && list.length) { holidays[code] = { at: Date.now(), list }; store.set('holidays', holidays); renderDateLines(); } };
    const nager = () => Promise.all([y, y + 1].map(yy => fetchText('https://date.nager.at/api/v3/PublicHolidays/' + yy + '/' + code.toUpperCase())))
      .then(r => done(r.flatMap(t => J(t, [])).map(x => ({ date: x.date, name: x.name || x.localName })))).catch(() => {});
    const gid = c.g ? 'en.' + c.g : 'en.' + code + '.official';
    fetchText('https://calendar.google.com/calendar/ical/' + encodeURIComponent(gid + '#holiday@group.v.calendar.google.com') + '/public/basic.ics')
      .then(t => { const l = parseIcs(t); if (l.length) done(l); else nager(); }).catch(nager);
  });
}
// native fetch (no browser CORS limits); falls back to window.fetch in a desktop browser
const pending = {};
function fetchText(url) {
  if (!window.Android || !A.fetchText) return fetch(url).then(r => { if (!r.ok) throw 0; return r.text(); });
  return new Promise((res, rej) => { const id = 'f' + Math.random().toString(36).slice(2); pending[id] = { res, rej }; A.fetchText(url, id); });
}
window.onFetched = (id, ok, text) => { const p = pending[id]; if (!p) return; delete pending[id]; ok ? p.res(text) : p.rej(); };
function upcomingHolidays() {
  const today = ymdLocal(new Date()), until = ymdLocal(new Date(Date.now() + 45 * 864e5));
  const map = {};
  (opts.countries || []).forEach(code => ((holidays[code] || {}).list || []).forEach(h => {
    if (h.date < today || h.date > until) return;
    // merge the same holiday across countries ("Christmas" = "Christmas Day")
    const norm = h.name.toLowerCase().replace(/\(.*?\)|'s|\bday\b|\bthe\b|[^a-z\u0D00-\u0D7F ]/g, ' ').replace(/\s+/g, ' ').trim();
    const k = Object.keys(map).find(x => x.startsWith(h.date + '|') && (x.slice(11).includes(norm) || norm.includes(x.slice(11)))) || h.date + '|' + norm;
    const e = (map[k] = map[k] || { date: h.date, name: h.name, codes: [] });
    if (!e.codes.includes(code)) e.codes.push(code);
    if (h.name.length < e.name.length) e.name = h.name;
  }));
  return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
}
const ymdLocal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
let dateKey = '';
function renderDateLines() {
  const d = new Date();
  const k = [d.toDateString(), opts.mlCal, opts.naal, opts.weekNo, JSON.stringify(opts.countries), JSON.stringify(upcomingHolidays())].join('|');
  if (k === dateKey) return; dateKey = k;
  if (opts.mlCal) {
    const m = malayalamDate(d);
    $('mlDate').innerHTML = '';
    $('mlDate').append(el('span', 'ml', m.month + ' ' + m.day + ', ' + m.year));
    if (opts.naal) {
      const nl = naalOfDay(d);
      const t = el('span', 'naal'); t.append(el('span', 'ml', nl.name));
      $('mlDate').append(el('span', 'sep', ' · '), t);
      $('mlDate').onclick = () => A.toast('നക്ഷത്രം: ' + nl.name + ' · until ' + nl.ends.toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }));
    }
  } else $('mlDate').textContent = '';
  $('dayNum').textContent = opts.weekNo ? 'W' + isoWeek(d) + ' · Day ' + dayOfYear(d) : '';
  $('dateRow2').style.display = opts.mlCal || opts.weekNo ? '' : 'none';
  const box = $('hol'); box.innerHTML = '';
  if (!(opts.countries || []).length) return;
  const up = upcomingHolidays(), today = ymdLocal(d);
  up.slice(0, opts.holCount || 2).forEach(h => {
    const days = Math.round((new Date(h.date + 'T00:00') - new Date(today + 'T00:00')) / 864e5);
    const when = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : days < 7 ? DAYS[new Date(h.date + 'T00:00').getDay()] : new Date(h.date + 'T00:00').getDate() + ' ' + MONTHS[new Date(h.date + 'T00:00').getMonth()].slice(0, 3);
    const r = el('div', 'holrow' + (days === 0 ? ' now' : ''));
    r.append(el('span', 'hw', when), el('span', 'hn', h.name), el('span', 'hf', h.codes.map(flag).join(' ')));
    box.appendChild(r);
  });
}
function holidaySheet() {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Holidays'));
    sh.appendChild(el('div', 'sub', 'Choose any countries. Today’s and the next holidays show under the date, with flags.'));
    const o = el('div', 'opts'); sh.appendChild(o);
    const sel = new Set(opts.countries || []);
    const order = [...COUNTRIES].sort((a, b) => (sel.has(b.code) - sel.has(a.code)) || 0);
    order.forEach(c => {
      const r = opt(o, flag(c.code) + '  ' + c.name, sel.has(c.code) ? '✓' : '', () => {
        sel.has(c.code) ? sel.delete(c.code) : sel.add(c.code);
        opts.countries = [...sel]; saveAll(); r.querySelector('.v').textContent = sel.has(c.code) ? '✓' : ''; A.tick();
        fetchHolidays(false); renderDateLines();
      });
      if (!r.querySelector('.v')) r.appendChild(el('span', 'v', ''));
    });
  });
}

/* ---------- weather (one quiet line) ---------- */
function wxWord(c) { return c === 0 ? 'clear' : c <= 2 ? 'partly cloudy' : c === 3 ? 'cloudy' : c <= 48 ? 'fog' : c <= 57 ? 'drizzle' : c <= 67 ? 'rain' : c <= 77 ? 'snow' : c <= 82 ? 'showers' : c <= 86 ? 'snow' : 'storm'; }
function renderWx(text) {
  const [t, w, c0] = text.includes('|') ? text.split('|') : [text.split(' ')[0], text.split(' ').slice(1).join(' ')];
  const c = (opts.wxCity && opts.wxCity.name) || c0 || '';
  $('wx').innerHTML = ''; $('wx').append(el('span', 'wt', t), el('span', 'ww', w || ''));
  if (c) $('wx').append(el('span', 'wc' + (isML(c) ? ' ml' : ''), c));
}
async function weather(force) {
  if (!opts.weather) { $('wx').innerHTML = ''; return; }
  const c = store.get('wx', null);
  if (c && c.text) renderWx(c.text);
  if (!force && c && Date.now() - c.at < 30 * 60000) return;
  const loc = opts.wxCity || (FEAT.location && opts.wxGps !== false && J(A.location(), null));
  if (!loc) { renderWx('|Set your city|'); return; }   // no city yet: a gentle prompt instead of guessing
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + loc.lat + '&longitude=' + loc.lon + '&current=temperature_2m,weather_code&timezone=auto');
    const j = await r.json();
    let place = (opts.wxCity && opts.wxCity.name) || '';
    if (!place && !loc.name) {
      const pc = store.get('wxPlace', null);
      if (pc && Math.abs(pc.lat - loc.lat) < 0.05 && Math.abs(pc.lon - loc.lon) < 0.05) place = pc.name;
      else try {
        const g = await (await fetch('https://photon.komoot.io/reverse?lat=' + loc.lat + '&lon=' + loc.lon + '&limit=1&lang=en')).json();
        const pr = (g.features && g.features[0] && g.features[0].properties) || {};
        place = pr.city || pr.town || pr.village || pr.district || pr.county || pr.name || '';
        if (place) store.set('wxPlace', { lat: loc.lat, lon: loc.lon, name: place });
      } catch (e) {}
    }
    const text = Math.round(j.current.temperature_2m) + '°|' + wxWord(j.current.weather_code) + '|' + (place || loc.name || '');
    store.set('wx', { at: Date.now(), text });
    renderWx(text);
  } catch (e) {}
}

/* ---------- home favourites ---------- */
let favKey = '', firstPaint = true, rowSwiped = false;
const openFolders = new Set();
let favBase = '';
function renderFavs() {
  // Coming back to home must not repaint: rebuild only when something shown actually changed.
  const focusNow = focusActive();
  const key = JSON.stringify([favs, folders, favs.map(p => names[p] || ''), opts.icons, opts.iconTint, apps.length, opts.notifDots && dotCounts(), opts.swipe, focusNow && opts.focus.apps, [...openFolders]]);
  if (key === favKey) return;
  // Only notification counts changed (typical when coming back from an app): update the dots in place, no rebuild, no flicker.
  const base = JSON.stringify([favs, folders, favs.map(p => names[p] || ''), opts.icons, opts.iconTint, apps.length, opts.swipe, focusNow && opts.focus.apps, [...openFolders]]);
  if (base === favBase && $('favs').firstChild) {
    favKey = key;
    $('favs').querySelectorAll('.fav[data-pkg]').forEach(r => {
      const n = opts.notifDots && notifs[r.dataset.pkg], d = r.querySelector(':scope > .dot');
      if (!n) { if (d) d.remove(); return; }
      const txt = n.count > 1 ? String(n.count) : '';
      if (d) { if (d.textContent !== txt) d.textContent = txt; } else r.appendChild(el('span', 'dot', txt));
    });
    $('favs').querySelectorAll('.fav[data-folder]').forEach(r => {
      const f = folders[r.dataset.folder]; if (!f) return;
      const unread = f.apps.reduce((t, p) => t + ((opts.notifDots && notifs[p]) ? notifs[p].count : 0), 0), d = r.querySelector(':scope > .dot');
      if (!unread) { if (d) d.remove(); return; }
      const txt = unread > 1 ? String(unread) : '';
      if (d) d.textContent = txt; else r.insertBefore(el('span', 'dot', txt), r.querySelector('.chev'));
    });
    return;
  }
  favBase = base;
  favKey = key;
  const box = $('favs'); box.innerHTML = '';
  box.classList.toggle('intro', firstPaint); firstPaint = false;
  if (!favs.length) { box.appendChild(el('div', 'empty-hint', 'Long-press any app and choose “Add to home”.')); return; }
  let i = 0;
  favs.forEach(p => {
    if (p.startsWith('folder:')) { const f = folders[p.slice(7)]; if (f) box.appendChild(folderRow(p.slice(7), f, i++)); return; }
    const a = appBy(p); if (!a || isResting(a.pkg)) return;
    box.appendChild(appRow(a, 'fav', i++));
  });
}
function dotCounts() { const o = {}; Object.keys(notifs).forEach(k => o[k] = notifs[k].count); return o; }
function appRow(a, cls, i) {
  const wrap = el('div', 'fav-wrap');
  const r = el('div', cls); r.dataset.pkg = a.pkg;
  if (i != null && $('favs').classList.contains('intro')) r.style.animationDelay = (i * 45) + 'ms';
  if (opts.icons !== 'off') r.appendChild(icon(a));
  r.appendChild(label(a));
  const n = opts.notifDots && notifs[a.pkg];
  if (n) r.appendChild(el('span', 'dot', n.count > 1 ? String(n.count) : ''));
  if (opts.swipe[a.pkg]) r.title = 'Swipe left: ' + opts.swipe[a.pkg].label;
  press(r, () => open(a), () => appSheet(a));
  swipeRow(r, () => togglePreview(a, wrap), () => swipeAction(a));
  wrap.appendChild(r);
  return wrap;
}
function folderRow(id, f, i) {
  const wrap = el('div', 'fav-wrap folder' + (openFolders.has(id) ? ' open' : ''));
  const r = el('div', 'fav'); r.dataset.folder = id;
  if ($('favs').classList.contains('intro')) r.style.animationDelay = (i * 45) + 'ms';
  if (opts.icons !== 'off') r.appendChild(el('span', 'ph fold', '▦'));
  r.appendChild(el('span', isML(f.name) ? 'ml' : '', f.name));
  const unread = f.apps.reduce((t, p) => t + ((opts.notifDots && notifs[p]) ? notifs[p].count : 0), 0);
  if (unread) r.appendChild(el('span', 'dot', unread > 1 ? String(unread) : ''));
  r.appendChild(el('span', 'chev', '›'));
  const kids = el('div', 'kids');
  f.apps.map(appBy).filter(a => a && !isResting(a.pkg)).forEach(a => kids.appendChild(appRow(a, 'fav kid')));
  press(r, () => { openFolders.has(id) ? openFolders.delete(id) : openFolders.add(id); wrap.classList.toggle('open'); A.tick(); }, () => folderSheet(id));
  wrap.append(r, kids);
  return wrap;
}
/* horizontal swipe on an app name: right = notification preview, left = the app's chosen shortcut */
let pageSwipe = false, drawerSideways = false;   // set by the home gesture when a sideways swipe on a row should move the page instead
function swipeRow(r, onRight, onLeft) {
  let x0 = 0, y0 = 0, dx = 0, horiz = false;
  r.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; horiz = false; r.style.transition = 'none'; }, { passive: true });
  r.addEventListener('touchmove', e => {
    if (pageSwipe) { r.style.transform = ''; return; }
    dx = e.touches[0].clientX - x0; const dy = e.touches[0].clientY - y0;
    if (!horiz && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.3) horiz = true;
    if (horiz) r.style.transform = 'translateX(' + Math.max(-70, Math.min(70, dx * 0.4)).toFixed(1) + 'px)';
  }, { passive: true });
  const end = () => {
    r.style.transition = 'transform .45s cubic-bezier(.34,1.56,.64,1)'; r.style.transform = '';
    if (!horiz || pageSwipe) { horiz = false; return; }
    rowSwiped = true;
    if (dx > 60) { A.tick(); onRight(); } else if (dx < -60) { A.tick(); onLeft(); }
    horiz = false;
  };
  r.addEventListener('touchend', end, { passive: true });
  r.addEventListener('touchcancel', end, { passive: true });
}
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'now' : m < 60 ? m + 'm' : m < 1440 ? Math.round(m / 60) + 'h' : Math.round(m / 1440) + 'd'; };
function togglePreview(a, wrap) {
  const old = wrap.querySelector('.preview');
  if (old) { old.classList.remove('on'); setTimeout(() => old.remove(), 300); return; }
  const n = notifs[a.pkg];
  if (!n) { if (!A.notifAccess()) A.toast('Turn on notification access in Settings → Notifications on home'); else A.toast('No new notifications'); return; }
  const pv = el('div', 'preview');
  n.items.forEach(it => {
    const row = el('div', 'pv');
    const top = el('div', 'pvt'); top.append(el('span', isML(it.title) ? 'ml' : '', it.title), el('span', 'pvw', ago(it.when)));
    row.append(top, el('div', 'pvx' + (isML(it.text) ? ' ml' : ''), it.text));
    row.onclick = () => { resetOnReturn = true; if (!A.openNotification(it.key)) A.launch(a.pkg); pv.remove(); };
    pv.appendChild(row);
  });
  if (n.count > n.items.length) pv.appendChild(el('div', 'pvmore', '+' + (n.count - n.items.length) + ' more'));
  wrap.appendChild(pv);
  requestAnimationFrame(() => pv.classList.add('on'));
}
function swipeAction(a) {
  const sw = opts.swipe[a.pkg];
  if (sw) { resetOnReturn = true; A.startShortcut(a.pkg, sw.id); }
  else shortcutSheet(a);
}

/* ---------- notifications & now playing ---------- */
function loadNotifs() { notifs = opts.notifDots && A.notifAccess() ? J(A.notifications(), {}) : {}; }
let mediaKey = '';
function renderMedia() {
  const m = opts.media && A.notifAccess() ? J(A.media(), {}) : {};
  const k = JSON.stringify(m); if (k === mediaKey) return; mediaKey = k;
  const box = $('media'); box.innerHTML = '';
  if (!m.title) { box.classList.remove('on'); return; }
  const t = el('div', 'mt'); t.append(el('span', 'mtt' + (isML(m.title) ? ' ml' : ''), m.title), el('span', 'mta', m.artist));
  t.onclick = () => { if (m.pkg) { resetOnReturn = true; A.launch(m.pkg); } };
  const btn = (svg, act) => { const b = el('button', 'mb'); b.innerHTML = svg; b.onclick = e => { e.stopPropagation(); A.tick(); A.mediaAction(act); setTimeout(() => { mediaKey = ''; renderMedia(); }, 350); }; return b; };
  box.append(t,
    btn('<svg viewBox="0 0 24 24"><path d="M7 6v12M18 6l-8 6 8 6z"/></svg>', 'prev'),
    btn(m.playing ? '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>', 'toggle'),
    btn('<svg viewBox="0 0 24 24"><path d="M17 6v12M6 6l8 6-8 6z"/></svg>', 'next'));
  box.classList.add('on');
}
window.onNotifChanged = () => { loadNotifs(); renderFavs(); renderMedia(); updateDrawerDots(); };
function updateDrawerDots() {
  document.querySelectorAll('#appList .row[data-pkg]').forEach(r => {
    const n = opts.notifDots && notifs[r.dataset.pkg], d = r.querySelector('.dot');
    if (n && !d) r.appendChild(el('span', 'dot', n.count > 1 ? String(n.count) : ''));
    else if (!n && d) d.remove();
    else if (n && d) d.textContent = n.count > 1 ? String(n.count) : '';
  });
}

/* ---------- world clocks ---------- */
const CITY_LIST = [['Europe/London', 'Swansea'], ['Europe/London', 'London'], ['Europe/Rome', 'Milan'], ['Asia/Kolkata', 'Kerala'], ['Asia/Kolkata', 'Bangalore'],
  ['America/Chicago', 'Houston'], ['America/New_York', 'New York'], ['America/Los_Angeles', 'San Francisco'], ['Asia/Shanghai', 'Qidong'], ['Asia/Shanghai', 'Beijing'],
  ['Asia/Seoul', 'Seoul'], ['Africa/Maputo', 'Maputo'], ['Asia/Dubai', 'Dubai'], ['Asia/Qatar', 'Doha'], ['Asia/Singapore', 'Singapore'], ['Asia/Tokyo', 'Tokyo'],
  ['Australia/Perth', 'Perth'], ['Australia/Sydney', 'Sydney'], ['Europe/Paris', 'Paris'], ['Europe/Berlin', 'Berlin'], ['Europe/Oslo', 'Oslo'], ['Asia/Riyadh', 'Riyadh']];
let clocksText = '';
function renderClocks() {
  const now = new Date(), here = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const offset = tz => { try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false, day: 'numeric' }).formatToParts(now); return p.map(x => x.value).join(''); } catch (e) { return ''; } };
  const mine = offset(here);
  const parts = (opts.clocks || []).map(c => c.split('|')).filter(([tz]) => offset(tz) !== mine).map(([tz, name]) => {
    let t = ''; try { t = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: !opts.h24 }).format(now).replace(' ', ''); } catch (e) {}
    return [name, t];
  });
  const k = JSON.stringify(parts); if (k === clocksText) return; clocksText = k;
  const box = $('clocks'); box.innerHTML = '';
  parts.forEach(([n, t]) => { const c = el('span', 'ck'); c.append(el('span', 'ckn', n), el('span', 'ckt', t)); box.appendChild(c); });
  layoutClocks();
}
/* One row for up to 4 cities, otherwise balanced rows (7 → 4 + 3); fewer columns only if a time itself won't fit. */
function layoutClocks() {
  const box = $('clocks'), cells = [...box.children], n = cells.length; if (!n) return;
  const W = box.clientWidth || (window.innerWidth - 60);
  let cols = n <= 4 ? n : Math.ceil(n / Math.ceil(n / 4));
  const timeW = Math.max(...cells.map(c => c.lastChild.scrollWidth)) + 10;
  while (cols > 1 && W / cols < timeW) cols--;
  const rows = Math.ceil(n / cols); cols = Math.ceil(n / rows);
  box.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
  box.style.columnGap = (cols <= 2 ? 28 : 12) + 'px';
}
window.addEventListener('resize', () => setTimeout(layoutClocks, 60));
function clocksSheet() {
  const MAX = 8;
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'World clocks'));
    sh.appendChild(el('div', 'sub', 'Up to ' + MAX + ' cities. The row arranges itself to fit. Cities in your own time zone are hidden automatically.'));
    const mine = el('div', 'opts'); sh.appendChild(mine);
    const drawMine = () => {
      mine.innerHTML = '';
      if (!opts.clocks.length) mine.appendChild(el('div', 'note', 'No cities yet — search below.'));
      opts.clocks.forEach((k, i) => {
        const [tz, name] = k.split('|');
        const r = opt(mine, name, tz.split('/').pop().replace(/_/g, ' ') + '   ✕', () => { opts.clocks.splice(i, 1); saveAll(); clocksText = ''; renderClocks(); drawMine(); A.tick(); });
        if (i > 0) { const up = el('span', 'v', '↑'); up.style.marginLeft = '10px'; up.onclick = e => { e.stopPropagation(); [opts.clocks[i - 1], opts.clocks[i]] = [opts.clocks[i], opts.clocks[i - 1]]; saveAll(); clocksText = ''; renderClocks(); drawMine(); }; r.appendChild(up); }
      });
    };
    drawMine();
    const add = (tz, name) => {
      const k = tz + '|' + name;
      if (opts.clocks.includes(k)) return;
      if (opts.clocks.length >= MAX) return A.toast(MAX + ' is the most');
      opts.clocks.push(k); saveAll(); clocksText = ''; renderClocks(); drawMine(); A.tick();
    };
    sh.appendChild(el('div', 'rgroup', 'Add a city'));
    const fl = el('div', 'field'); const inp = el('input'); inp.placeholder = 'Search any city — Kochi, Doha, Perth…'; fl.appendChild(inp); sh.appendChild(fl);
    const res = el('div', 'opts'); sh.appendChild(res);
    const suggest = () => { res.innerHTML = ''; CITY_LIST.filter(([tz, n]) => !opts.clocks.includes(tz + '|' + n)).slice(0, 10).forEach(([tz, n]) => opt(res, n, tz.split('/')[0].replace('America', 'Americas'), () => { add(tz, n); suggest(); })); };
    let tmr = null;
    inp.oninput = () => {
      clearTimeout(tmr); const q = inp.value.trim();
      if (q.length < 2) return suggest();
      tmr = setTimeout(() => fetchText('https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&name=' + encodeURIComponent(q)).then(t => {
        const list = (J(t, {}).results || []).filter(x => x.timezone);
        res.innerHTML = '';
        if (!list.length) { res.appendChild(el('div', 'note', 'No match — try the nearest big city.')); return; }
        list.forEach(x => opt(res, x.name, [x.admin1, x.country].filter(Boolean).join(', '), () => { add(x.timezone, x.name); inp.value = ''; suggest(); }));
      }).catch(() => { res.innerHTML = ''; res.appendChild(el('div', 'note', 'Offline — pick from the list instead.')); suggest(); }), 300);
    };
    suggest();
  });
}

/* ---------- focus: rest chosen apps during set hours ---------- */
function focusActive() {
  const f = opts.focus; if (!f || !f.on || !f.apps.length) return false;
  const d = new Date(), mins = d.getHours() * 60 + d.getMinutes();
  const [fh, fm] = f.from.split(':').map(Number), [th, tm] = f.to.split(':').map(Number), a = fh * 60 + fm, b = th * 60 + tm;
  const inside = a <= b ? mins >= a && mins < b : mins >= a || mins < b;
  const day = a > b && mins < b ? (d.getDay() + 6) % 7 : d.getDay();   // overnight windows belong to the day they started
  return inside && f.days.includes(day);
}
const isResting = pkg => focusActive() && opts.focus.apps.includes(pkg);
function focusUntil() { return opts.focus.to; }
function focusOpenSheet(a) {
  openSheet(sh => {
    sh.appendChild(el('h3', isML(nameOf(a)) ? 'ml' : '', nameOf(a)));
    sh.appendChild(el('div', 'sub', 'Resting until ' + focusUntil() + '. Take a breath — open it anyway?'));
    const b = el('div', 'btn-row'); const c = el('button', 'btn', 'Not now'); const g = el('button', 'btn pri', 'Wait 5');
    c.onclick = closeSheet; g.disabled = true;
    let n = 5; const t = setInterval(() => { n--; g.textContent = n ? 'Wait ' + n : 'Open anyway'; if (!n) { clearInterval(t); g.disabled = false; } }, 1000);
    g.onclick = () => { if (g.disabled) return; closeSheet(); open(a); };
    b.append(c, g); sh.appendChild(b);
  });
}
function focusSheet() {
  openSheet(sh => {
    const f = opts.focus;
    sh.appendChild(el('h3', '', 'Focus'));
    sh.appendChild(el('div', 'sub', 'Chosen apps rest during these hours: they leave home and the app list, and search asks you to wait 5 seconds.'));
    const seg = el('div', 'seg');
    [[true, 'On'], [false, 'Off']].forEach(([v, l]) => { const b = el('button', f.on === v ? 'on' : '', l); b.onclick = () => { f.on = v; saveAll(); favKey = ''; drawerKey = ''; renderFavs(); [...seg.children].forEach(x => x.classList.toggle('on', x === b)); }; seg.appendChild(b); });
    sh.appendChild(seg);
    const times = el('div', 'times');
    const mk = (k, l) => { const w = el('label', 'tf'); w.appendChild(el('span', '', l)); const i = el('input'); i.type = 'time'; i.value = f[k]; i.onchange = () => { f[k] = i.value; saveAll(); favKey = ''; renderFavs(); }; w.appendChild(i); return w; };
    times.append(mk('from', 'From'), mk('to', 'Until')); sh.appendChild(times);
    const days = el('div', 'days');
    ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((l, d) => { const b = el('button', f.days.includes(d) ? 'on' : '', l); b.onclick = () => { f.days = f.days.includes(d) ? f.days.filter(x => x !== d) : [...f.days, d]; b.classList.toggle('on'); saveAll(); favKey = ''; renderFavs(); }; days.appendChild(b); });
    sh.appendChild(days);
    sh.appendChild(el('div', 'rgroup', 'Apps that rest'));
    const o = el('div', 'opts'); sh.appendChild(o);
    [...apps].sort((x, y) => (f.apps.includes(y.pkg) - f.apps.includes(x.pkg)) || nameOf(x).localeCompare(nameOf(y))).forEach(a => {
      const r = opt(o, nameOf(a), f.apps.includes(a.pkg) ? '✓' : '', () => { f.apps = f.apps.includes(a.pkg) ? f.apps.filter(x => x !== a.pkg) : [...f.apps, a.pkg]; saveAll(); favKey = ''; drawerKey = ''; renderFavs(); r.querySelector('.v').textContent = f.apps.includes(a.pkg) ? '✓' : ''; });
    });
  });
}

/* ---------- screen time ---------- */
const hm = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };
let stText = '';
function renderScreenTime() {
  let t = '';
  if (opts.screenTime && A.usageAccess()) { const u = J(A.usageToday(), {}); if (u.total != null) t = hm(u.total) + ' on screen today'; }
  if (t === stText) return; stText = t;
  $('st').textContent = t;
}
function usageSheet() {
  const u = J(A.usageToday(), {});
  openSheet(sh => {
    sh.appendChild(el('h3', '', hm(u.total || 0) + ' today'));
    sh.appendChild(el('div', 'sub', 'Time each app was open since midnight.'));
    const max = Math.max(1, ...(u.apps || []).map(x => x.ms));
    (u.apps || []).forEach(x => {
      const a = appBy(x.pkg); const r = el('div', 'ubar');
      const top = el('div', 'ut'); top.append(el('span', '', a ? nameOf(a) : x.pkg), el('span', 'v', hm(x.ms)));
      const bar = el('div', 'ub'); const i = el('i'); i.style.width = (x.ms / max * 100).toFixed(1) + '%'; bar.appendChild(i);
      r.append(top, bar); sh.appendChild(r);
    });
  });
}

/* ---------- folders ---------- */
function folderSheet(id) {
  const f = folders[id]; if (!f) return;
  openSheet(sh => {
    sh.appendChild(el('h3', isML(f.name) ? 'ml' : '', f.name));
    const fl = el('div', 'field'); const inp = el('input'); inp.value = f.name; inp.placeholder = 'Folder name'; fl.appendChild(inp); sh.appendChild(fl);
    inp.onchange = () => { if (inp.value.trim()) { f.name = inp.value.trim(); saveAll(); favKey = ''; renderFavs(); } };
    const o = el('div', 'opts'); sh.appendChild(o);
    f.apps.map(appBy).filter(Boolean).forEach(a => opt(o, nameOf(a), 'remove', () => { f.apps = f.apps.filter(p => p !== a.pkg); saveAll(); favKey = ''; renderFavs(); closeSheet(); setTimeout(() => folderSheet(id), 300); }));
    opt(o, '+ Add apps', null, () => { closeSheet(); setTimeout(() => pickAppsSheet('Add to ' + f.name, f.apps, sel => { f.apps = sel; saveAll(); favKey = ''; renderFavs(); }), 300); });
    const i = favs.indexOf('folder:' + id);
    if (i > 0) opt(o, 'Move up on home', null, () => { [favs[i - 1], favs[i]] = [favs[i], favs[i - 1]]; closeSheet(); refresh(); });
    opt(o, 'Delete folder (apps stay installed)', null, () => { delete folders[id]; favs = favs.filter(p => p !== 'folder:' + id); closeSheet(); refresh(); }, 'warn');
  });
}
function pickAppsSheet(title, chosen, done) {
  const sel = new Set(chosen);
  openSheet(sh => {
    sh.appendChild(el('h3', '', title));
    const fl = el('div', 'field'); const inp = el('input'); inp.placeholder = 'Filter'; fl.appendChild(inp); sh.appendChild(fl);
    const o = el('div', 'opts'); sh.appendChild(o);
    const draw = () => {
      o.innerHTML = ''; const f = inp.value.trim().toLowerCase();
      [...apps].filter(a => !f || nameOf(a).toLowerCase().includes(f) || a.label.toLowerCase().includes(f)).sort((x, y) => nameOf(x).localeCompare(nameOf(y))).forEach(a => {
        const r = opt(o, nameOf(a), sel.has(a.pkg) ? '✓' : '', () => { sel.has(a.pkg) ? sel.delete(a.pkg) : sel.add(a.pkg); r.querySelector('.v').textContent = sel.has(a.pkg) ? '✓' : ''; });
      });
    };
    inp.oninput = draw; draw();
    const b = el('div', 'btn-row'); const d = el('button', 'btn pri', 'Done'); d.onclick = () => { done([...sel]); closeSheet(); }; b.appendChild(d); sh.appendChild(b);
  });
}
function addToFolderSheet(a) {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Add to folder'));
    const o = el('div', 'opts'); sh.appendChild(o);
    Object.entries(folders).forEach(([id, f]) => opt(o, f.name, f.apps.includes(a.pkg) ? '✓' : '', () => { if (!f.apps.includes(a.pkg)) f.apps.push(a.pkg); favs = favs.filter(p => p !== a.pkg); closeSheet(); refresh(); }));
    const fl = el('div', 'field'); const inp = el('input'); inp.placeholder = 'New folder name — e.g. Travel'; fl.appendChild(inp); sh.appendChild(fl);
    const b = el('div', 'btn-row'); const c = el('button', 'btn pri', 'Create folder');
    c.onclick = () => { const n = inp.value.trim(); if (!n) return; const id = Date.now().toString(36); folders[id] = { name: n, apps: [a.pkg] }; favs = favs.filter(p => p !== a.pkg); favs.push('folder:' + id); openFolders.add(id); closeSheet(); refresh(); };
    b.appendChild(c); sh.appendChild(b);
  });
}
function shortcutSheet(a) {
  const list = J(A.shortcuts(a.pkg), []);
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Swipe left on ' + nameOf(a)));
    sh.appendChild(el('div', 'sub', list.length ? 'Choose what a left swipe opens. These are the shortcuts the app offers right now.' : 'This app offers no shortcuts. Buddha must be your home app to read them.'));
    const o = el('div', 'opts'); sh.appendChild(o);
    list.forEach(x => opt(o, x.label, opts.swipe[a.pkg] && opts.swipe[a.pkg].id === x.id ? '✓' : '', () => { opts.swipe[a.pkg] = { id: x.id, label: x.label }; saveAll(); favKey = ''; renderFavs(); closeSheet(); A.toast('Swipe left on ' + nameOf(a) + ' → ' + x.label); }));
    if (opts.swipe[a.pkg]) opt(o, 'No swipe action', null, () => { delete opts.swipe[a.pkg]; saveAll(); favKey = ''; renderFavs(); closeSheet(); }, 'warn');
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
let drawerKey = '';
function renderDrawer(force) {
  const key = JSON.stringify([apps.length, names, hidden, opts.drawerCols, opts.icons, opts.iconsIn, opts.iconTint, focusActive() && opts.focus.apps]);
  if (!force && key === drawerKey && $('appList').firstChild) return;   // nothing changed: reuse the built list (opens instantly)
  drawerKey = key;
  const outer = $('appList'), scrub = $('scrub');
  outer.innerHTML = ''; scrub.innerHTML = '';
  const list = el('div', 'app-inner'); outer.appendChild(list);
  const vis = apps.filter(a => !hidden.includes(a.pkg) && !isResting(a.pkg)).sort((a, b) => {
    const ma = isML(nameOf(a).charAt(0)), mb = isML(nameOf(b).charAt(0));
    if (ma !== mb) return ma ? 1 : -1;               // Latin names first, Malayalam after
    return sortKey(a).localeCompare(sortKey(b), ma ? 'ml' : 'en');
  });
  $('appCount').textContent = vis.length;
  let cur = null, grp = list, gi = 0;
  const cols2 = opts.drawerCols !== 1;
  list.classList.add('cardlist'); list.classList.toggle('two', cols2);
  vis.forEach(a => {
    const f = firstChar(a);
    if (f !== cur) {
      cur = f; const s = el('div', 'sec', f); s.id = 'sec-' + f;
      const g = el('div', 'grp'); g.appendChild(s); grp = el('div', 'gcols'); g.appendChild(grp); list.appendChild(g); gi = 0;
      const l = el('span', '', f); l.dataset.k = f; scrub.appendChild(l);
    }
    const r = el('div', 'row' + (cols2 ? (gi++ % 2 ? ' rc' : ' lc') : '')); r.dataset.pkg = a.pkg;
    if (opts.icons !== 'off' && opts.iconsIn === 'everywhere') r.appendChild(icon(a));
    r.appendChild(label(a));
    const n = opts.notifDots && notifs[a.pkg]; if (n) r.appendChild(el('span', 'dot', n.count > 1 ? String(n.count) : ''));
    press(r, () => open(a), () => appSheet(a));
    grp.appendChild(r);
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
    if (sec) { const L = $('appList'); L.scrollTop += sec.getBoundingClientRect().top - L.getBoundingClientRect().top; }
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

/* ends of the list: Android-style stretch, and a firm pull down at the top closes the drawer */
(() => {
  const L = $('appList'); let y0 = null, edge = 0, pull = 0, t0 = 0, t1 = 0;
  const inner = () => L.firstChild;
  let xs = 0;
  L.addEventListener('touchstart', e => {
    y0 = e.touches[0].clientY; xs = e.touches[0].clientX; pull = 0; t0 = Date.now();
    edge = L.scrollTop <= 0 ? 1 : (L.scrollTop + L.clientHeight >= L.scrollHeight - 1 ? -1 : 0);
    const i = inner(); if (i) i.classList.remove('bounce');
  }, { passive: true });
  L.addEventListener('touchmove', e => {
    if (y0 == null || drawerSideways) return;
    if (Math.abs(e.touches[0].clientX - xs) > Math.abs(e.touches[0].clientY - y0) * 1.2 && Math.abs(e.touches[0].clientX - xs) > 10 && !pull) return;   // sideways: not a pull-down
    if (!edge && L.scrollTop <= 0 && e.touches[0].clientY > y0) { edge = 1; y0 = e.touches[0].clientY; t0 = Date.now(); }   // reached the top mid-gesture: keep pulling to close
    if (!edge) return;
    const dy = e.touches[0].clientY - y0;
    if (edge === 1 && dy > 0) {          // at the top, pulling down: the sheet follows the finger
      pull = dy; t1 = Date.now();
      const d = $('drawer'), hm = $('home');
      d.style.transition = 'none'; d.style.transform = 'translateY(' + (dy * (hm.offsetHeight + 84) / hm.offsetHeight).toFixed(1) + 'px)';
      hm.style.transition = 'none'; hm.style.transform = 'translateY(' + (dy - hm.offsetHeight).toFixed(1) + 'px)';
      return;
    }
    if (edge === -1 && dy < 0) {
      pull = Math.abs(dy);
      const i = inner(); if (!i) return;
      i.style.transformOrigin = edge === 1 ? '50% 0' : '50% 100%';
      i.style.transform = 'scaleY(' + (1 + Math.min(0.08, pull / 2400)).toFixed(4) + ')';
    }
  }, { passive: true });
  const release = () => {
    const i = inner();
    if (i && i.style.transform) { i.classList.add('bounce'); i.style.transform = ''; }
    const d = $('drawer');
    if (edge === 1 && d.style.transform) {
      const v = pull / Math.max(1, Date.now() - t0);         // px per ms
      const hm = $('home'); d.style.transition = ''; d.style.transform = ''; hm.style.transition = ''; hm.style.transform = '';
      if (pull > 110 || (pull > 30 && v > 0.45)) closeDrawer();
    }
    y0 = null; edge = 0; pull = 0;
  };
  L.addEventListener('touchend', release, { passive: true });
  L.addEventListener('touchcancel', release, { passive: true });
})();

/* ---------- home gestures: home and the screen coming in move together under the finger ---------- */
(() => {
  let x0 = 0, y0 = 0, t0 = 0, on = false, lock = null, dir = '', allowH = true;
  const h = $('home');
  const favsScrolls = e => { const f = e.target.closest && e.target.closest('.favs'); return f && f.scrollHeight > f.clientHeight + 2 && f.scrollTop + f.clientHeight < f.scrollHeight - 2; };
  const still = (...els) => els.forEach(x => { x.style.transition = 'none'; });
  const loose = (...els) => els.forEach(x => { x.style.transition = ''; x.style.transform = ''; });
  let rowPkg = null, lastX = 0, lastY = 0, lastT = 0, vx = 0, vy = 0;
  h.addEventListener('touchstart', e => {
    on = true; lock = null; dir = ''; pageSwipe = false; x0 = lastX = e.touches[0].clientX; y0 = lastY = e.touches[0].clientY; t0 = lastT = Date.now(); vx = vy = 0;
    const row = e.target.closest && e.target.closest('.fav[data-pkg]'); rowPkg = row ? row.dataset.pkg : null;
    allowH = !(e.target.closest && e.target.closest('#media, .preview'));
    if (favsScrolls(e)) lock = 'x';
  }, { passive: true });
  h.addEventListener('touchmove', e => {
    if (!on || lock === 'x' || rowSwiped || document.body.classList.contains('away')) return;
    const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0, now = Date.now();
    if (now > lastT) { vx = 0.6 * vx + 0.4 * (t.clientX - lastX) / (now - lastT); vy = 0.6 * vy + 0.4 * (t.clientY - lastY) / (now - lastT); }   // finger speed near the end, px/ms
    lastX = t.clientX; lastY = t.clientY; lastT = now;
    if (!lock) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.2) { lock = dy < 0 ? 'v' : 'x'; if (lock === 'v') { renderDrawer(); still($('drawer'), h); } }
      else if (allowH) {
        dir = dx > 0 ? 'L' : 'R';
        if (dir === 'R' && opts.newsOn === false) { lock = 'x'; return; }
        // on an app row: its own swipe wins only if it has something to do (a chosen action, or notifications to preview)
        if (rowPkg && ((dir === 'R' && opts.swipe[rowPkg]) || (dir === 'L' && opts.notifDots && notifs[rowPkg]))) { lock = 'x'; return; }
        pageSwipe = true; lock = 'h'; if (dir === 'L') renderLeft(); else loadNews(false);
        still($(dir === 'L' ? 'left' : 'right'), h);
      } else lock = 'x';
      if (lock === 'x') return;
    }
    if (lock === 'v') {
      const Hh = h.offsetHeight, y = Math.min(0, dy);
      $('drawer').style.transform = 'translateY(' + Math.max(0, (Hh + 84) * (1 + y / Hh)).toFixed(1) + 'px)';   // starts hidden below the search bar, meets home's edge
      h.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    } else {
      const W = innerWidth;
      if (dir === 'L') { const x = Math.max(0, dx); $('left').style.transform = 'translateX(' + (x - W).toFixed(1) + 'px)'; h.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; }
      else { const x = Math.min(0, dx); $('right').style.transform = 'translateX(' + (W + x).toFixed(1) + 'px)'; h.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; }
    }
  }, { passive: true });
  const finish = e => {
    if (!on) return; on = false;
    const t = (e.changedTouches && e.changedTouches[0]) || { clientX: lastX, clientY: lastY }, dx = t.clientX - x0, dy = t.clientY - y0, ms = Math.max(1, Date.now() - t0);
    setTimeout(() => { pageSwipe = false; }, 0);
    if (lock === 'v') {
      const go = -dy > innerHeight * 0.16 || (-dy > 24 && -vy > 0.3);
      loose($('drawer'), h); lock = null;
      if (go) openDrawer();
      return;
    }
    if (lock === 'h') {
      const go = Math.abs(dx) > innerWidth * 0.25 || (Math.abs(dx) > 24 && Math.abs(vx) > 0.3 && Math.sign(vx) === Math.sign(dx));
      loose($(dir === 'L' ? 'left' : 'right'), h); lock = null;
      if (go) dir === 'L' ? openLeft() : openRight();
      return;
    }
    if (rowSwiped) { rowSwiped = false; return; }
    if (ms > 600 || e.type === 'touchcancel') return;
    if (dy > 70 && Math.abs(dy) > Math.abs(dx) * 1.4) A.expandNotifications();
  };
  h.addEventListener('touchend', finish, { passive: true });
  h.addEventListener('touchcancel', finish, { passive: true });   // never leave a screen half-way
  // long-press on empty space opens settings
  let lt = null, lx = 0, ly = 0;
  h.addEventListener('pointerdown', e => { if (e.target.closest('.fav, .preview, #media, #clocks, #st, #mlDate')) return; lx = e.clientX; ly = e.clientY; lt = setTimeout(settingsSheet, 520); });
  h.addEventListener('pointermove', e => { if (Math.abs(e.clientX - lx) > 8 || Math.abs(e.clientY - ly) > 8) clearTimeout(lt); });
  ['pointerup', 'pointercancel'].forEach(ev => h.addEventListener(ev, () => clearTimeout(lt)));
  h.addEventListener('contextmenu', e => e.preventDefault());
})();

/* ---------- global search ---------- */
const q = $('q');
function score(a, s) {
  const fields = [nameOf(a), a.label, a.pkg.split('.').pop()].concat(a.pkg === 'stilla:settings' ? ['launcher settings', 'home settings', 'theme', 'wallpaper', 'fonts'] : []).map(x => x.toLocaleLowerCase());
  let best = 0;
  fields.forEach((f, i) => {
    const w = i === 2 ? 0.5 : 1;
    if (f === s) best = Math.max(best, 100 * w);
    else if (f.startsWith(s)) best = Math.max(best, 80 * w);
    else if (f.split(/[\s\-_.]+/).some(p => p.startsWith(s))) best = Math.max(best, 60 * w);
    else if (f.includes(s)) best = Math.max(best, 40 * w);
    else if (s.length >= 2) best = Math.max(best, fuzzy(f, s) * w);
  });
  return best;
}
/* Fuzzy app matching: initials ("gm" → Google Maps), letters in order ("wtsp" → WhatsApp) and small typos ("whatsap", "chorme"). */
function editDist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = null, prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v); low = Math.min(low, v);
    }
    if (low > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}
function fuzzy(f, s) {
  const words = f.split(/[\s\-_.]+/).filter(Boolean);
  if (words.length > 1 && words.map(w => w[0]).join('').startsWith(s)) return 35;
  if (s.length >= 3) {
    const max = s.length <= 4 ? 1 : 2;
    for (const w of words.concat([f.replace(/\s+/g, '')])) {
      if (editDist(w.slice(0, s.length), s, max) <= max || editDist(w, s, max) <= max) return s.length <= 4 ? 22 : 28;
    }
  }
  let i = 0; for (const ch of f) if (ch === s[i]) i++;
  if (i === s.length && s.length >= 3 && f[0] === s[0]) return 18;
  return 0;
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
/* ---------- search commands, quick settings and converters ---------- */
const QUICK = [
  [/^(torch|flash ?light|flash)$/, 'torch', 'Torch on / off'], [/^(wi-?fi)/, 'wifi', 'Wi-Fi'], [/^internet/, 'internet', 'Internet'],
  [/^(bluetooth|bt)$/, 'bluetooth', 'Bluetooth'], [/^(dnd|do not disturb|silent|silence)/, 'dnd', 'Do Not Disturb'], [/^battery/, 'battery', 'Battery saver'],
  [/^(location|gps)/, 'location', 'Location'], [/^(airplane|aeroplane|flight)/, 'airplane', 'Airplane mode'], [/^volume/, 'volume', 'Volume'],
  [/^nfc/, 'nfc', 'NFC'], [/^hotspot/, 'hotspot', 'Hotspot & tethering'], [/^(mobile )?data$/, 'data', 'Mobile data'],
  [/^(display|brightness)/, 'display', 'Display & brightness'], [/^settings$/, 'settings', 'Settings']
];
const CUR_ALIAS = { '€': 'EUR', 'eur': 'EUR', 'euro': 'EUR', 'euros': 'EUR', '£': 'GBP', 'gbp': 'GBP', 'pound': 'GBP', 'pounds': 'GBP', '$': 'USD', 'usd': 'USD', 'dollar': 'USD', 'dollars': 'USD',
  '₹': 'INR', 'inr': 'INR', 'rs': 'INR', 'rupee': 'INR', 'rupees': 'INR', '¥': 'CNY', 'cny': 'CNY', 'rmb': 'CNY', 'yuan': 'CNY', 'aed': 'AED', 'dirham': 'AED', 'krw': 'KRW', 'won': 'KRW',
  'jpy': 'JPY', 'yen': 'JPY', 'chf': 'CHF', 'sek': 'SEK', 'nok': 'NOK', 'dkk': 'DKK', 'aud': 'AUD', 'cad': 'CAD', 'sgd': 'SGD', 'qar': 'QAR', 'sar': 'SAR', 'mzn': 'MZN' };
const CUR_SIGN = { EUR: '€', GBP: '£', USD: '$', INR: '₹', CNY: '¥', JPY: '¥', KRW: '₩' };
let fx = store.get('fx', null);
function ensureFx() {
  if (fx && Date.now() - fx.at < 12 * 36e5) return;
  if (ensureFx.busy) return; ensureFx.busy = true;
  const done = t => { const j = J(t, null); if (j && j.rates) { fx = { at: Date.now(), rates: Object.assign({ EUR: 1 }, j.rates) }; store.set('fx', fx); if (document.body.classList.contains('searching')) runSearch(); } ensureFx.busy = false; };
  fetchText('https://api.frankfurter.dev/v1/latest?base=EUR').then(done).catch(() => fetchText('https://api.frankfurter.app/latest?from=EUR').then(done).catch(() => { ensureFx.busy = false; }));
}
const UNITS = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
  mass: { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.028349523125, st: 6.35029318 },
  volume: { l: 1, ml: 0.001, gal: 3.785411784, floz: 0.0295735295625, cup: 0.2365882365 },
  speed: { kmh: 1, mph: 1.609344, ms: 3.6, kn: 1.852 }
};
const UNIT_ALIAS = { km: 'km', kms: 'km', kilometre: 'km', kilometres: 'km', kilometer: 'km', kilometers: 'km', m: 'm', metre: 'm', metres: 'm', meter: 'm', meters: 'm', cm: 'cm', mm: 'mm',
  mi: 'mi', mile: 'mi', miles: 'mi', yd: 'yd', yard: 'yd', yards: 'yd', ft: 'ft', foot: 'ft', feet: 'ft', in: 'in', inch: 'in', inches: 'in', '"': 'in',
  kg: 'kg', kgs: 'kg', kilo: 'kg', kilos: 'kg', g: 'g', gram: 'g', grams: 'g', lb: 'lb', lbs: 'lb', pound: 'lb', oz: 'oz', ounce: 'oz', ounces: 'oz', st: 'st', stone: 'st',
  l: 'l', litre: 'l', litres: 'l', liter: 'l', liters: 'l', ml: 'ml', gal: 'gal', gallon: 'gal', gallons: 'gal', floz: 'floz', cup: 'cup', cups: 'cup',
  kmh: 'kmh', 'km/h': 'kmh', kph: 'kmh', mph: 'mph', 'm/s': 'ms', ms: 'ms', kn: 'kn', knots: 'kn',
  c: 'c', '°c': 'c', celsius: 'c', f: 'f', '°f': 'f', fahrenheit: 'f', k: 'k', kelvin: 'k' };
const UNIT_DEFAULT = { km: 'mi', mi: 'km', m: 'ft', ft: 'm', cm: 'in', in: 'cm', mm: 'in', yd: 'm', kg: 'lb', lb: 'kg', g: 'oz', oz: 'g', st: 'kg', l: 'gal', gal: 'l', ml: 'floz', floz: 'ml', cup: 'ml', kmh: 'mph', mph: 'kmh', ms: 'kmh', kn: 'kmh', c: 'f', f: 'c', k: 'c' };
const fmtNum = v => v.toLocaleString('en', { maximumFractionDigits: Math.abs(v) >= 100 ? 2 : 4 });
function convert(raw) {
  const t = raw.trim().toLowerCase().replace(/,(?=\d{3}\b)/g, '');
  // currency: "100 eur", "€100", "100 eur to inr", "£20 in rupees"
  let m = t.match(/^([€£$₹¥])?\s*(\d+(?:\.\d+)?)\s*([a-z€£$₹¥]+)?(?:\s+(?:to|in)\s+([a-z€£$₹¥]+))?$/);
  if (m && (m[1] || (m[3] && CUR_ALIAS[m[3]]))) {
    const from = CUR_ALIAS[m[1] || m[3]], to = m[4] ? CUR_ALIAS[m[4]] : null, amt = parseFloat(m[2]);
    if (from && (!m[4] || to)) {
      ensureFx();
      if (!fx) return [{ big: 'Getting today’s rates…' }];
      if (!fx.rates[from]) return [{ big: from + ' isn’t in the daily ECB rates' }];
      const targets = to ? [to] : opts.currencies.filter(c => c !== from);
      return targets.filter(c => fx.rates[c]).map(c => { const v = amt / fx.rates[from] * fx.rates[c]; return { big: (CUR_SIGN[c] || '') + fmtNum(v), tag: c, copy: v.toFixed(2) }; })
        .concat([{ note: 'ECB rates, ' + new Date(fx.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }]);
    }
  }
  // units: "5 km", "70 kg to lb", "21 c"
  m = t.match(/^(-?\d+(?:\.\d+)?)\s*([a-z°"/]+(?:\/[a-z]+)?)(?:\s+(?:to|in)\s+([a-z°"/]+(?:\/[a-z]+)?))?$/);
  if (m && UNIT_ALIAS[m[2]]) {
    const v = parseFloat(m[1]), from = UNIT_ALIAS[m[2]], to = m[3] ? UNIT_ALIAS[m[3]] : UNIT_DEFAULT[from];
    if (!to) return null;
    const temp = { c: x => x, f: x => (x - 32) * 5 / 9, k: x => x - 273.15 }, untemp = { c: x => x, f: x => x * 9 / 5 + 32, k: x => x + 273.15 };
    let out = null;
    if (temp[from] && untemp[to]) out = untemp[to](temp[from](v));
    else for (const g of Object.values(UNITS)) if (g[from] && g[to]) out = v * g[from] / g[to];
    if (out == null) return null;
    const lab = { c: '°C', f: '°F', k: 'K', kmh: 'km/h', ms: 'm/s', floz: 'fl oz' };
    return [{ big: fmtNum(out) + ' ' + (lab[to] || to), copy: String(+out.toFixed(4)) }];
  }
  return null;
}
function parseTimer(t) {
  let sec = 0, ok = false;
  t.replace(/(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours?|m|min|mins|minutes?|s|sec|secs|seconds?)?/g, (_, n, u) => {
    ok = true; n = parseFloat(n); u = (u || 'm')[0];
    sec += u === 'h' ? n * 3600 : u === 's' ? n : n * 60; return '';
  });
  return ok ? Math.round(sec) : 0;
}
const tlabel = sec => [sec >= 3600 ? Math.floor(sec / 3600) + ' h' : '', sec % 3600 >= 60 ? Math.floor(sec % 3600 / 60) + ' min' : '', sec % 60 ? sec % 60 + ' s' : ''].filter(Boolean).join(' ');
/* returns true when the query was a command and the normal results should be skipped */
function searchCommands(raw, row, group, box) {
  const t = raw.trim(), lo = t.toLowerCase();
  let m = lo.match(/^(wa|whatsapp)\s+(.+)$/);
  if (m) {
    group('WhatsApp');
    if (!FEAT.contacts) { row('Open WhatsApp', 'app', () => A.openUrl('whatsapp://send?text=' + encodeURIComponent(t.slice(m[1].length).trim()))); return true; }
    if (!(A.hasContacts() && A.hasContacts() !== 'false')) { row('Allow contacts to message people on WhatsApp', 'allow', () => A.requestContacts()); return true; }
    const ps = J(A.phones(t.slice(m[1].length).trim()), []);
    if (!ps.length) row('No contact called “' + t.slice(m[1].length).trim() + '”', '', () => {});
    ps.forEach(p => row(p.name + '  ' + p.number, 'chat', () => { resetOnReturn = true; A.openUrl('https://wa.me/' + p.number.replace(/[^0-9]/g, '')); }));
    return true;
  }
  const pref = [[/^(yt|youtube)\s+(.+)$/, 'YouTube', q => A.openUrl('https://www.youtube.com/results?search_query=' + encodeURIComponent(q))],
    [/^(maps?|m)\s+(.+)$/, 'Maps', q => A.openUrl('geo:0,0?q=' + encodeURIComponent(q))],
    [/^(sp|spotify)\s+(.+)$/, 'Spotify', q => A.openUrl('spotify:search:' + encodeURIComponent(q))],
    [/^(c|claude|ask)\s+(.+)$/, 'Claude', q => A.askClaude(q)],
    [/^(g|web|google)\s+(.+)$/, 'Web', q => A.webSearch(q)],
    [/^(play|store)\s+(.+)$/, 'Play Store', q => A.openUrl('market://search?q=' + encodeURIComponent(q))]];
  for (const [re, name, fn] of pref) {
    m = t.match(new RegExp(re.source, 'i'));
    if (m) { group(name); row(name + ': ' + m[2], 'go', () => { resetOnReturn = true; closeSearch(); fn(m[2]); }); return true; }
  }
  m = lo.match(/^alarm\s+(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\s*(.*)$/);
  if (m) {
    let h = +m[1], mi = +(m[2] || 0); if (m[3] === 'pm' && h < 12) h += 12; if (m[3] === 'am' && h === 12) h = 0;
    if (h < 24 && mi < 60) { group('Alarm'); row('Set alarm for ' + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + (m[4] ? ' · ' + m[4] : ''), 'alarm', () => { A.setAlarm(h, mi, m[4] || ''); A.toast('Alarm set'); closeSearch(); }); return true; }
  }
  m = lo.match(/^timer\s+(.+)$/);
  if (m) { const sec = parseTimer(m[1]); if (sec > 0) { group('Timer'); row('Start a ' + tlabel(sec) + ' timer', 'timer', () => { A.setTimer(sec, ''); A.toast('Timer started'); closeSearch(); }); return true; } }
  const conv = convert(t);
  if (conv) {
    group('Convert');
    conv.forEach(c => {
      if (c.note) { box.appendChild(el('div', 'rgroup', c.note)); return; }
      const d = el('div', 'calc conv'); d.append(el('span', '', c.big)); if (c.tag) d.append(el('span', 'tag', c.tag));
      if (c.copy) press(d, () => { A.copy(c.copy); A.toast('Copied ' + c.copy); });
      box.appendChild(d);
    });
  }
  if (lo.length >= 2) {
    const qk = QUICK.filter(([re]) => re.test(lo));
    if (qk.length) { group('Quick settings'); qk.forEach(([, k, l]) => row(l, 'quick', () => { if (k === 'torch') { const on = A.torch(); A.toast('Torch ' + (on ? 'on' : 'off')); } else { closeSearch(); A.settingsPanel(k); } })); }
  }
  return false;
}

let firstAction = null;
function runSearch() {
  const raw = q.value, s = raw.trim().toLocaleLowerCase();
  $('bar').querySelector('.search').classList.toggle('has', !!raw);
  const box = $('resList'); box.innerHTML = ''; firstAction = null;
  if (!s) { box.appendChild(el('div', 'rgroup', 'Apps, maths, 100 eur, 5 km, alarm 6:30, timer 10m, torch, wifi · wa / yt / maps / sp / c + words')); return; }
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
  if (searchCommands(raw, row, group, box)) return;
  const v = calc(raw);
  if (v != null) { const c = el('div', 'calc', '= ' + v.toLocaleString('en', { maximumFractionDigits: 10 })); press(c, () => { A.copy(String(v)); A.toast('Copied ' + v); }); box.appendChild(c); }
  const hits = apps.map(a => ({ a, sc: score(a, s) })).filter(x => x.sc > 0).sort((x, y) => y.sc - x.sc || nameOf(x.a).localeCompare(nameOf(y.a))).slice(0, 6);
  if (hits.length) {
    group('Apps');
    hits.forEach(({ a }) => {
      const resting = isResting(a.pkg);
      const t = row(nameOf(a), resting ? 'resting till ' + focusUntil() : hidden.includes(a.pkg) ? 'hidden' : '', () => resting ? focusOpenSheet(a) : open(a), opts.icons !== 'off' && opts.iconsIn === 'everywhere' ? icon(a) : null);
      if (names[a.pkg]) t.appendChild(el('span', 'orig', a.label));
      t.parentNode.addEventListener('contextmenu', e => e.preventDefault());
    });
  }
  if (s.length >= 2 && A.hasContacts() && A.hasContacts() !== 'false') {
    const cs = FEAT.contacts ? J(A.contacts(raw.trim()), []) : [];
    if (cs.length) { group('Contacts'); cs.forEach(c => row(c.name, '', () => { closeSearch(); A.openContact(c.uri); })); }
  }
  group('Search');
  const goG = () => row('Search Google for “' + raw.trim() + '”', 'google', () => { resetOnReturn = true; closeSearch(); A.webSearch(raw.trim()); });
  const goC = () => row('Ask Claude “' + raw.trim() + '”', 'claude', () => { resetOnReturn = true; A.askClaude(raw.trim()); });
  if (opts.searchDefault === 'claude') { goC(); goG(); } else { goG(); goC(); }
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
function refresh() { saveAll(); favKey = ''; renderFavs(); drawerKey = ''; if (document.body.classList.contains('drawer')) renderDrawer(); if (document.body.classList.contains('searching')) runSearch(); }

function appSheet(a) {
  if (a.pkg.startsWith('stilla:')) { closeSearch(); closeDrawer(); return setTimeout(settingsSheet, 250); }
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
    opt(o, 'Add to folder…', null, () => { closeSheet(); setTimeout(() => addToFolderSheet(a), 300); });
    opt(o, 'Swipe-left action', opts.swipe[a.pkg] ? opts.swipe[a.pkg].label : 'none', () => { closeSheet(); setTimeout(() => shortcutSheet(a), 300); });
    opt(o, 'App info', null, () => { closeSheet(); A.appInfo(a.pkg); });
    const sc = J(A.shortcuts(a.pkg), []).slice(0, 4);
    if (sc.length) { const g = el('div', 'rgroup', 'Shortcuts'); o.before(g); const so = el('div', 'opts'); g.after(so); sc.forEach(x => opt(so, x.label, '↗', () => { closeSheet(); resetOnReturn = true; A.startShortcut(a.pkg, x.id); })); }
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
    sh.appendChild(el('h3', '', 'Buddha'));
    sh.appendChild(el('div', 'sub', 'Swipe up for all apps · right for widgets · down for notifications'));
    const o = el('div', 'opts'); sh.appendChild(o);
    const later = fn => () => { closeSheet(); setTimeout(fn, 300); };
    const th = THEMES.find(x => x.id === opts.palette) || THEMES[0];
    opt(o, 'Theme', th.ml + ' · ' + { auto: 'auto', light: 'day', dark: 'night' }[opts.mode], later(themeSheet));
    opt(o, 'Background', opts.wall && opts.wall.url ? 'photo' : 'none', later(wallSheet));
    opt(o, 'Text & spacing', { 0.88: 'small', 1: 'default', 1.14: 'large', 1.3: 'extra large' }[opts.textScale] + ' · ' + opts.density, later(sizeSheet));
    opt(o, 'English font', (EN_FONTS.find(f => f.id === opts.enFont) || EN_FONTS[0]).name, () => { closeSheet(); setTimeout(enFontSheet, 300); });
    opt(o, 'Malayalam font', (ML_FONTS.find(f => f.id === opts.mlFont) || ML_FONTS[0]).ml, () => { closeSheet(); setTimeout(mlFontSheet, 300); });
    const icm = ['off', 'themed', 'original'];
    opt(o, 'App icons', opts.icons, () => { opts.icons = icm[(icm.indexOf(opts.icons) + 1) % 3]; closeSheet(); refresh(); settingsSheet(); });
    if (opts.icons !== 'off') opt(o, 'Icons shown', opts.iconsIn === 'home' ? 'home only' : 'home & app list', () => { opts.iconsIn = opts.iconsIn === 'home' ? 'everywhere' : 'home'; closeSheet(); refresh(); settingsSheet(); });
    if (opts.icons === 'themed') opt(o, 'Icon colour', opts.iconTint === 'accent' ? 'theme accent' : 'text colour', () => { opts.iconTint = opts.iconTint === 'accent' ? 'ink' : 'accent'; saveAll(); applyTheme(); closeSheet(); settingsSheet(); });
    opt(o, 'Malayalam date', opts.mlCal ? 'on' : 'off', () => { opts.mlCal = !opts.mlCal; saveAll(); renderDateLines(); closeSheet(); settingsSheet(); });
    if (opts.mlCal) opt(o, 'Naal (star of the day)', opts.naal ? 'on' : 'off', () => { opts.naal = !opts.naal; saveAll(); renderDateLines(); closeSheet(); settingsSheet(); });
    opt(o, 'Day & ISO week number', opts.weekNo ? 'on' : 'off', () => { opts.weekNo = !opts.weekNo; saveAll(); renderDateLines(); closeSheet(); settingsSheet(); });
    opt(o, 'Holidays', (opts.countries || []).map(flag).join(' ') || 'none', later(holidaySheet));
    opt(o, '24-hour clock', opts.h24 ? 'on' : 'off', () => { opts.h24 = !opts.h24; saveAll(); tick(); closeSheet(); settingsSheet(); });
    opt(o, 'Weather under the date', opts.weather ? 'on' : 'off', () => { opts.weather = !opts.weather; saveAll(); weather(true); closeSheet(); settingsSheet(); });
    const na = A.notifAccess();
    if (FEAT.notif) opt(o, 'Notifications on home', na ? (opts.notifDots ? 'on' : 'off') : 'allow', () => { if (!na) { closeSheet(); A.requestNotifAccess(); return; } opts.notifDots = !opts.notifDots; saveAll(); loadNotifs(); favKey = ''; renderFavs(); closeSheet(); settingsSheet(); });
    if (FEAT.notif) opt(o, 'Now playing line', na ? (opts.media ? 'on' : 'off') : 'allow', () => { if (!na) { closeSheet(); A.requestNotifAccess(); return; } opts.media = !opts.media; saveAll(); mediaKey = ''; renderMedia(); closeSheet(); settingsSheet(); });
    opt(o, 'World clocks', opts.clocks.map(c => c.split('|')[1]).join(', ') || 'none', later(clocksSheet));
    opt(o, 'Focus', opts.focus.on ? opts.focus.from + '–' + opts.focus.to + ' · ' + opts.focus.apps.length + ' apps' : 'off', later(focusSheet));
    const ua = A.usageAccess();
    if (FEAT.usage) opt(o, 'Screen time today', ua ? (opts.screenTime ? 'on' : 'off') : 'allow', () => { if (!ua) { closeSheet(); A.requestUsageAccess(); return; } opts.screenTime = !opts.screenTime; saveAll(); stText = 'x'; renderScreenTime(); closeSheet(); settingsSheet(); });
    opt(o, 'Currencies in search', opts.currencies.join(' · '), later(currencySheet));
    opt(o, 'Contacts in search', A.hasContacts() && A.hasContacts() !== 'false' ? 'on' : 'allow', () => { A.requestContacts(); closeSheet(); });
    if (hidden.length) opt(o, 'Hidden apps', hidden.length, () => { closeSheet(); setTimeout(hiddenSheet, 300); });
    opt(o, 'Back up names & home', null, () => { closeSheet(); setTimeout(backupSheet, 300); });
  });
}
function currencySheet() {
  const ALL = ['EUR', 'GBP', 'INR', 'USD', 'CNY', 'AED', 'QAR', 'SAR', 'CHF', 'JPY', 'KRW', 'SGD', 'AUD', 'CAD', 'SEK', 'NOK', 'DKK'];
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Currencies')); sh.appendChild(el('div', 'sub', 'Type “100 eur” in search to see it in these. Daily ECB rates; no Mozambican metical, sorry.'));
    const o = el('div', 'opts'); sh.appendChild(o);
    ALL.forEach(c => { const r = opt(o, (CUR_SIGN[c] ? CUR_SIGN[c] + '  ' : '') + c, opts.currencies.includes(c) ? '✓' : '', () => { opts.currencies = opts.currencies.includes(c) ? opts.currencies.filter(x => x !== c) : [...opts.currencies, c]; saveAll(); r.querySelector('.v').textContent = opts.currencies.includes(c) ? '✓' : ''; }); });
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
    r.onclick = () => { const d = J(t.value, null); if (!d || !d.names) return A.toast('That is not a Buddha backup'); names = d.names; favs = d.favs || favs; hidden = d.hidden || []; opts = Object.assign(opts, d.opts || {}); closeSheet(); applyFonts(); applyTheme(); refresh(); };
    b.append(c, r); sh.appendChild(b);
  });
}

/* ---------- called from Java ---------- */
window.onBack = () => {
  if (document.body.classList.contains('sheet-open')) return closeSheet();
  if (document.body.classList.contains('searching')) return closeSearch();
  if (document.body.classList.contains('drawer')) return closeDrawer();
};
window.onHome = () => { if (resetOnReturn) return settleHome(); closeSheet(); closeSearch(); closeDrawer(); };
window.onResume = () => { if (resetOnReturn) settleHome(); loadApps(); loadNotifs(); applyDaily(); renderMedia(); renderScreenTime(); renderClocks(); applyFonts(); applyTheme(); tick(); renderFavs(); weather(false); fetchHolidays(false); };
window.onContactsGranted = () => { if (document.body.classList.contains('searching')) runSearch(); A.toast('Contacts now appear in search'); };
window.onThemeChanged = () => applyTheme();

$('st').onclick = usageSheet;
loadApps(); loadNotifs(); applyDaily(); applyFonts(); applyTheme(); tick(); renderFavs(); renderMedia(); renderScreenTime(); weather(false); fetchHolidays(false);

/* keep the page pinned: focusing inputs must never scroll the whole screen */
const pin = () => { if (document.body.scrollTop || document.documentElement.scrollTop || window.scrollY) { document.body.scrollTop = 0; document.documentElement.scrollTop = 0; window.scrollTo(0, 0); } };
document.body.addEventListener('scroll', pin); window.addEventListener('scroll', pin); window.addEventListener('resize', () => setTimeout(pin, 50));

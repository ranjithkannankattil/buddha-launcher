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
  openWidgets: () => console.log('widgets'), tick: () => {}, haptic: () => {}, pickImage: () => console.log('pick'), removeImage: () => {}, expandNotifications: () => console.log('notifications')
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
let opts = Object.assign({ mode: 'auto', palette: 'stilla', textScale: 1, density: 'comfortable', wall: null, icons: false, h24: true, weather: true, enFont: 'inter', mlFont: 'manjari', mlCal: true, naal: true, weekNo: true, countries: ['in', 'kl', 'it', 'gb'], holCount: 2, iconTint: 'accent' }, store.get('opts', {}));
if (opts.theme) { opts.mode = opts.theme; delete opts.theme; }
if (opts.icons === true) opts.icons = 'original'; if (opts.icons === false) opts.icons = 'off';
const saveAll = () => { store.set('names', names); store.set('favs', favs); store.set('hidden', hidden); store.set('opts', opts); };
const nameOf = a => names[a.pkg] || a.label;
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
// Launch, and tidy the drawer/search away the moment we come back — instantly, with no animation to flicker.
let resetOnReturn = false;
function open(a) { resetOnReturn = true; A.launch(a.pkg); setTimeout(() => { if (resetOnReturn && document.visibilityState === 'visible') settleHome(); }, 1200); }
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
  { id: 'jost', name: 'Jost', kind: 'Modern', file: 'jost', w: [300, 400, 500, 700] },
  { id: 'poppins', name: 'Poppins', kind: 'Modern', file: 'poppins', w: [300, 400, 500, 700], size: 0.94 },
  { id: 'montserrat', name: 'Montserrat', kind: 'Modern', file: 'montserrat', w: [300, 400, 500, 700], size: 0.94 },
  { id: 'raleway', name: 'Raleway', kind: 'Modern', file: 'raleway', w: [300, 400, 500, 700] },
  { id: 'cormorant', name: 'Cormorant', kind: 'Classic', file: 'cormorant-garamond', w: [300, 400, 500, 700], size: 1.14 },
  { id: 'playfair', name: 'Playfair', kind: 'Classic', file: 'playfair-display', w: [400, 500, 700] },
  { id: 'lora', name: 'Lora', kind: 'Classic', file: 'lora', w: [400, 500, 700] },
  { id: 'plex', name: 'IBM Plex Mono', kind: 'Terminal', file: 'ibm-plex-mono', w: [300, 400, 500, 700], size: 0.9 },
  { id: 'courier', name: 'Courier Prime', kind: 'Typewriter', file: 'courier-prime', w: [400, 700], size: 0.94 },
  { id: 'phone', name: 'Phone font', kind: 'System', system: true }
];
// SMC = Swathanthra Malayalam Computing, RIT = Rachana Institute of Typography. All SIL Open Font License.
const ML_FONTS = [
  { id: 'manjari', ml: 'മഞ്ജരി', name: 'Manjari', by: 'SMC', files: [['Manjari-Regular', 400], ['Manjari-Bold', 700]] },
  { id: 'gayathri', ml: 'ഗായത്രി', name: 'Gayathri', by: 'SMC', files: [['Gayathri-Regular', 400], ['Gayathri-Bold', 700]] },
  { id: 'chilanka', ml: 'ചിലങ്ക', name: 'Chilanka', by: 'SMC', files: [['Chilanka-Regular']] },
  { id: 'malini', ml: 'മാലിനി', name: 'Malini', by: 'SMC', files: [['Malini-VF']] },
  { id: 'nupuram', ml: 'നൂപുരം', name: 'Nupuram', by: 'SMC', files: [['Nupuram-VF']] },
  { id: 'nupuramcal', ml: 'നൂപുരം കാലിഗ്രഫി', name: 'Nupuram Calligraphy', by: 'SMC', files: [['Nupuram-Calligraphy-VF']] },
  { id: 'nupuramdisp', ml: 'നൂപുരം ഡിസ്‌പ്ലേ', name: 'Nupuram Display', by: 'SMC', files: [['Nupuram-Display']] },
  { id: 'nupuramdots', ml: 'നൂപുരം ഡോട്സ്', name: 'Nupuram Dots', by: 'SMC', files: [['Nupuram-Dots']] },
  { id: 'rachana', ml: 'രചന', name: 'Rachana', by: 'RIT', files: [['RIT-Rachana-Regular', 400], ['RIT-Rachana-Bold', 700]] },
  { id: 'meera', ml: 'മീര', name: 'Meera New', by: 'RIT', files: [['RIT-MeeraNew']] },
  { id: 'sundar', ml: 'സുന്ദർ', name: 'Sundar', by: 'RIT', files: [['RIT-Sundar']] },
  { id: 'tnjoy', ml: 'ടി.എൻ. ജോയ്', name: 'TN Joy', by: 'RIT', files: [['RIT-tnjoy-regular', 400], ['RIT-tnjoy-bold', 700]] },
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
    css += `@font-face{font-family:'EN-${f.id}';font-weight:${w};font-display:swap;src:url(fonts/en/${f.file}-latin-${w}-normal.woff2) format('woff2')${f.size ? ';size-adjust:' + Math.round(f.size * 100) + '%' : ''}}\n`;
  }));
  ML_FONTS.forEach(f => f.files.forEach(([file, w], i) => {
    const range = f.files.length === 1 ? '100 900' : (i === 0 ? '100 599' : '600 900');
    css += `@font-face{font-family:'ML-${f.id}';font-weight:${range};font-display:swap;src:url(fonts/ml/${file}.woff2) format('woff2');unicode-range:${ML_RANGE}}\n`;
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
  ['stilla', 'Stilla', 'നിശ്ചലം', 'Quiet', 'Quiet', '#F2F0EB', '#24272B', '#9A9C9C', '#5F7D72'],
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
  ['peeli', 'Peeli', 'പീലി', 'Peacock feather', 'Vibrant', '#EEF5F8', '#0D2340', '#566577', '#0E7C86']
].map(([id, name, ml, en, group, bg, ink, soft, accent]) => ({ id, name, ml, en, group, bg, ink, soft, accent }));

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lum = c => { const f = v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); const [r, g, b] = c.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const BLACK = [0, 0, 0], WHITE = [1, 1, 1];

function palette(t, dark) {
  const bg = rgb(t.bg), ink = rgb(t.ink), soft = rgb(t.soft), acc = rgb(t.accent);
  if (!dark) return { bg: t.bg, surface: hex(mix(bg, WHITE, 0.6)), ink: t.ink, ink2: hex(mix(ink, bg, 0.25)), muted: t.soft, line: hex(mix(bg, ink, 0.1)), accent: t.accent };
  const dbg = mix(ink, BLACK, 0.55);                              // the theme's ink, deepened, becomes the night background
  let dacc = mix(acc, WHITE, 0.3); if (contrast(dacc, dbg) < 4) dacc = mix(acc, WHITE, 0.55);
  return { bg: hex(dbg), surface: hex(mix(dbg, bg, 0.07)), ink: hex(mix(bg, WHITE, 0.3)), ink2: hex(mix(bg, dbg, 0.25)), muted: hex(mix(soft, bg, 0.25)), line: hex(mix(dbg, bg, 0.12)), accent: hex(dacc) };
}
function isNight() { return opts.mode === 'dark' || (opts.mode === 'auto' && (A.isDark() === true || A.isDark() === 'true' || (!window.Android && matchMedia('(prefers-color-scheme: dark)').matches))); }
let themeKey = '';
function applyTheme() {
  const t = THEMES.find(x => x.id === opts.palette) || THEMES[0], dark = isNight(), p = palette(t, dark), R = document.documentElement.style;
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
  if (!w || !w.url) { $('wall').style.backgroundImage = ''; R.removeProperty('--wall-tint'); return; }
  $('wall').style.backgroundImage = `url("${w.url}")`;
  const d = w.dim || 0;
  R.setProperty('--wall-tint', d >= 0 ? `rgba(0,0,0,${(d * 0.6).toFixed(2)})` : `rgba(255,255,255,${(-d * 0.6).toFixed(2)})`);
  const ink = rgb(w.ink || '#ffffff'), light = lum(ink) > 0.5;
  R.setProperty('--wink', w.ink || '#ffffff');
  R.setProperty('--wmuted', hex(mix(ink, light ? BLACK : WHITE, 0.25)));
  R.setProperty('--wshadow', light ? '0 1px 12px rgba(0,0,0,.28)' : '0 1px 12px rgba(255,255,255,.35)');
  R.setProperty('--glass', light ? 'rgba(20,20,20,.28)' : 'rgba(255,255,255,.55)');
  R.setProperty('--veil', p.bg + 'E6');
}
// Suggest a text colour for the picture. stats come from Java: luminance and average colour of the clock area and the app list area.
function suggestInk(st) {
  const areas = [rgb(st.top), rgb(st.bottom)];
  const d = (opts.wall && opts.wall.dim) || 0;
  const seen = areas.map(c => d >= 0 ? mix(c, BLACK, d * 0.6) : mix(c, WHITE, -d * 0.6));
  const t = THEMES.find(x => x.id === opts.palette) || THEMES[0];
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
window.onImagePicked = stats => {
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
      sh.appendChild(el('div', 'sub', 'Choose a photo. Stilla looks at it and picks a text colour that stays readable.'));
      const b = el('div', 'btn-row'); const pick = el('button', 'btn pri', 'Choose a photo'); pick.onclick = () => { closeSheet(); A.pickImage(); }; b.appendChild(pick); sh.appendChild(b);
      return;
    }
    const prev = el('div', 'wall-prev'); prev.style.backgroundImage = `url("${w.url}")`;
    const tint = el('div', 'tint'), tt = el('div', 't', $('time').textContent), ff = el('div', 'f');
    ff.innerHTML = favs.slice(0, 3).map(p => appBy(p)).filter(Boolean).map(a => nameOf(a).replace(/</g, '&lt;')).join('<br>');
    prev.append(tint, tt, ff); sh.appendChild(prev);
    const paint = () => { const d = w.dim || 0; tint.style.background = d >= 0 ? `rgba(0,0,0,${d * 0.6})` : `rgba(255,255,255,${-d * 0.6})`; tt.style.color = ff.style.color = w.ink; };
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
    sh.appendChild(el('div', 'rgroup', 'Darken or lighten the photo'));
    const r = el('input'); r.type = 'range'; r.min = -100; r.max = 100; r.value = Math.round((w.dim || 0) * 100);
    r.oninput = () => { w.dim = r.value / 100; paint(); drawInks(); };
    r.onchange = () => { saveAll(); applyTheme(); };
    sh.appendChild(r);
    const b = el('div', 'btn-row');
    const sug = el('button', 'btn', 'Use suggestion'); sug.onclick = () => { const x = suggestInk(w.stats); w.ink = w.sug = x.best.h; saveAll(); applyTheme(); paint(); drawInks(); A.tick(); };
    const other = el('button', 'btn', 'Change photo'); other.onclick = () => { closeSheet(); A.pickImage(); };
    const rm = el('button', 'btn', 'Remove'); rm.onclick = () => { opts.wall = null; A.removeImage(); saveAll(); applyTheme(); closeSheet(); };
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
  if (tick.day !== d.getDate()) { tick.day = d.getDate(); renderDateLines(); }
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
      $('mlDate').onclick = () => A.toast(nl.name + ' until ' + nl.ends.toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }));
    }
  } else $('mlDate').textContent = '';
  $('dayNum').textContent = opts.weekNo ? 'Day ' + dayOfYear(d) + ' · W' + isoWeek(d) : '';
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
let favKey = '', firstPaint = true;
function renderFavs() {
  // Coming back to home must not repaint: rebuild only when the list, names, icons or theme actually changed.
  const key = JSON.stringify([favs, favs.map(p => names[p] || ''), opts.icons, opts.iconTint, apps.length]);
  if (key === favKey) return;
  favKey = key;
  const box = $('favs'); box.innerHTML = '';
  box.classList.toggle('intro', firstPaint); firstPaint = false;
  if (!favs.length) { box.appendChild(el('div', 'empty-hint', 'Long-press any app and choose “Add to home”.')); return; }
  favs.forEach((p, i) => {
    const a = appBy(p); if (!a) return;
    const r = el('div', 'fav');
    if (box.classList.contains('intro')) r.style.animationDelay = (i * 45) + 'ms';
    if (opts.icons !== 'off') r.appendChild(icon(a));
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
let drawerKey = '';
function renderDrawer(force) {
  const key = JSON.stringify([apps.length, names, hidden, opts.icons, opts.iconTint]);
  if (!force && key === drawerKey && $('appList').firstChild) return;   // nothing changed: reuse the built list (opens instantly)
  drawerKey = key;
  const outer = $('appList'), scrub = $('scrub');
  outer.innerHTML = ''; scrub.innerHTML = '';
  const list = el('div', 'app-inner'); outer.appendChild(list);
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
    if (opts.icons !== 'off') r.appendChild(icon(a));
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
  const L = $('appList'); let y0 = null, edge = 0, pull = 0;
  const inner = () => L.firstChild;
  L.addEventListener('touchstart', e => {
    y0 = e.touches[0].clientY; pull = 0;
    edge = L.scrollTop <= 0 ? 1 : (L.scrollTop + L.clientHeight >= L.scrollHeight - 1 ? -1 : 0);
    const i = inner(); if (i) i.classList.remove('bounce');
  }, { passive: true });
  L.addEventListener('touchmove', e => {
    if (y0 == null || !edge) return;
    const dy = e.touches[0].clientY - y0;
    if (edge === 1 && dy > 0 || edge === -1 && dy < 0) {
      pull = Math.abs(dy);
      const i = inner(); if (!i) return;
      i.style.transformOrigin = edge === 1 ? '50% 0' : '50% 100%';
      i.style.transform = 'scaleY(' + (1 + Math.min(0.08, pull / 2400)).toFixed(4) + ')';
    }
  }, { passive: true });
  const release = () => {
    const i = inner();
    if (i && i.style.transform) { i.classList.add('bounce'); i.style.transform = ''; }
    if (edge === 1 && pull > 140) closeDrawer();
    y0 = null; edge = 0; pull = 0;
  };
  L.addEventListener('touchend', release, { passive: true });
  L.addEventListener('touchcancel', release, { passive: true });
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
      const t = row(nameOf(a), hidden.includes(a.pkg) ? 'hidden' : '', () => open(a), opts.icons !== 'off' ? icon(a) : null);
      if (names[a.pkg]) t.appendChild(el('span', 'orig', a.label));
      t.parentNode.addEventListener('contextmenu', e => e.preventDefault());
    });
  }
  if (s.length >= 2 && A.hasContacts() && A.hasContacts() !== 'false') {
    const cs = J(A.contacts(raw.trim()), []);
    if (cs.length) { group('Contacts'); cs.forEach(c => row(c.name, '', () => { closeSearch(); A.openContact(c.uri); })); }
  }
  group('Search');
  row('Ask Claude “' + raw.trim() + '”', 'claude', () => { resetOnReturn = true; A.askClaude(raw.trim()); });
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
function refresh() { saveAll(); favKey = ''; renderFavs(); drawerKey = ''; if (document.body.classList.contains('drawer')) renderDrawer(); if (document.body.classList.contains('searching')) runSearch(); }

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
    const later = fn => () => { closeSheet(); setTimeout(fn, 300); };
    const th = THEMES.find(x => x.id === opts.palette) || THEMES[0];
    opt(o, 'Theme', th.ml + ' · ' + { auto: 'auto', light: 'day', dark: 'night' }[opts.mode], later(themeSheet));
    opt(o, 'Background', opts.wall && opts.wall.url ? 'photo' : 'none', later(wallSheet));
    opt(o, 'Text & spacing', { 0.88: 'small', 1: 'default', 1.14: 'large', 1.3: 'extra large' }[opts.textScale] + ' · ' + opts.density, later(sizeSheet));
    opt(o, 'English font', (EN_FONTS.find(f => f.id === opts.enFont) || EN_FONTS[0]).name, () => { closeSheet(); setTimeout(enFontSheet, 300); });
    opt(o, 'Malayalam font', (ML_FONTS.find(f => f.id === opts.mlFont) || ML_FONTS[0]).ml, () => { closeSheet(); setTimeout(mlFontSheet, 300); });
    const icm = ['off', 'themed', 'original'];
    opt(o, 'App icons', opts.icons, () => { opts.icons = icm[(icm.indexOf(opts.icons) + 1) % 3]; closeSheet(); refresh(); settingsSheet(); });
    if (opts.icons === 'themed') opt(o, 'Icon colour', opts.iconTint === 'accent' ? 'theme accent' : 'text colour', () => { opts.iconTint = opts.iconTint === 'accent' ? 'ink' : 'accent'; saveAll(); applyTheme(); closeSheet(); settingsSheet(); });
    opt(o, 'Malayalam date', opts.mlCal ? 'on' : 'off', () => { opts.mlCal = !opts.mlCal; saveAll(); renderDateLines(); closeSheet(); settingsSheet(); });
    if (opts.mlCal) opt(o, 'Naal (star of the day)', opts.naal ? 'on' : 'off', () => { opts.naal = !opts.naal; saveAll(); renderDateLines(); closeSheet(); settingsSheet(); });
    opt(o, 'Day & ISO week number', opts.weekNo ? 'on' : 'off', () => { opts.weekNo = !opts.weekNo; saveAll(); renderDateLines(); closeSheet(); settingsSheet(); });
    opt(o, 'Holidays', (opts.countries || []).map(flag).join(' ') || 'none', later(holidaySheet));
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
    r.onclick = () => { const d = J(t.value, null); if (!d || !d.names) return A.toast('That is not a Stilla backup'); names = d.names; favs = d.favs || favs; hidden = d.hidden || []; opts = Object.assign(opts, d.opts || {}); closeSheet(); applyFonts(); applyTheme(); refresh(); };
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
window.onResume = () => { if (resetOnReturn) settleHome(); loadApps(); applyFonts(); applyTheme(); tick(); renderFavs(); weather(false); fetchHolidays(false); };
window.onContactsGranted = () => { if (document.body.classList.contains('searching')) runSearch(); A.toast('Contacts now appear in search'); };
window.onThemeChanged = () => applyTheme();

loadApps(); applyFonts(); applyTheme(); tick(); renderFavs(); weather(false); fetchHolidays(false);

/* keep the page pinned: focusing inputs must never scroll the whole screen */
const pin = () => { if (document.body.scrollTop || document.documentElement.scrollTop || window.scrollY) { document.body.scrollTop = 0; document.documentElement.scrollTop = 0; window.scrollTo(0, 0); } };
document.body.addEventListener('scroll', pin); window.addEventListener('scroll', pin); window.addEventListener('resize', () => setTimeout(pin, 50));

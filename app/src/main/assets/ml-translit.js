/* English app names → Malayalam script.
   1) a dictionary of words that appear in app names, written the way they are said in Malayalam;
   2) for anything else, a phonetic spelling of the English letters.
   A name the person writes themselves always wins over this. */
const ML_WORDS = {
  phone: 'ഫോൺ', messages: 'മെസേജസ്', message: 'മെസേജ്', messaging: 'മെസേജിങ്', contacts: 'കോൺടാക്ട്സ്', contact: 'കോൺടാക്ട്',
  camera: 'ക്യാമറ', gallery: 'ഗാലറി', photos: 'ഫോട്ടോസ്', photo: 'ഫോട്ടോ', calendar: 'കലണ്ടർ', clock: 'ക്ലോക്ക്', alarm: 'അലാറം',
  calculator: 'കാൽക്കുലേറ്റർ', settings: 'സെറ്റിങ്സ്', files: 'ഫയൽസ്', file: 'ഫയൽ', recorder: 'റെക്കോർഡർ', safety: 'സേഫ്റ്റി',
  weather: 'വെതർ', wallet: 'വാലറ്റ്', watch: 'വാച്ച്', translate: 'ട്രാൻസ്‌ലേറ്റ്', keep: 'കീപ്പ്', notes: 'നോട്ട്സ്', note: 'നോട്ട്',
  google: 'ഗൂഗിൾ', gmail: 'ജിമെയിൽ', mail: 'മെയിൽ', email: 'ഇമെയിൽ', chrome: 'ക്രോം', maps: 'മാപ്സ്', map: 'മാപ്പ്', drive: 'ഡ്രൈവ്',
  docs: 'ഡോക്സ്', sheets: 'ഷീറ്റ്സ്', slides: 'സ്ലൈഡ്സ്', meet: 'മീറ്റ്', chat: 'ചാറ്റ്', home: 'ഹോം', fit: 'ഫിറ്റ്', news: 'ന്യൂസ്',
  play: 'പ്ലേ', store: 'സ്റ്റോർ', games: 'ഗെയിംസ്', game: 'ഗെയിം', books: 'ബുക്സ്', book: 'ബുക്ക്', lens: 'ലെൻസ്', pay: 'പേ', gpay: 'ജിപേ',
  assistant: 'അസിസ്റ്റന്റ്', gemini: 'ജെമിനി', youtube: 'യൂട്യൂബ്', music: 'മ്യൂസിക്', tv: 'ടിവി', podcasts: 'പോഡ്‌കാസ്റ്റ്സ്', podcast: 'പോഡ്‌കാസ്റ്റ്',
  whatsapp: 'വാട്സ്ആപ്പ്', wa: 'വാ', business: 'ബിസിനസ്', instagram: 'ഇൻസ്റ്റാഗ്രാം', facebook: 'ഫേസ്ബുക്ക്', messenger: 'മെസഞ്ചർ',
  telegram: 'ടെലിഗ്രാം', signal: 'സിഗ്നൽ', wechat: 'വീചാറ്റ്', linkedin: 'ലിങ്ക്ഡ്ഇൻ', twitter: 'ട്വിറ്റർ', x: 'എക്സ്', threads: 'ത്രെഡ്സ്',
  reddit: 'റെഡ്ഡിറ്റ്', discord: 'ഡിസ്കോർഡ്', slack: 'സ്ലാക്ക്', teams: 'ടീംസ്', zoom: 'സൂം', outlook: 'ഔട്ട്‌ലുക്ക്', microsoft: 'മൈക്രോസോഫ്റ്റ്',
  office: 'ഓഫീസ്', word: 'വേഡ്', excel: 'എക്സൽ', powerpoint: 'പവർപോയിന്റ്', onedrive: 'വൺഡ്രൈവ്', onenote: 'വൺനോട്ട്', authenticator: 'ഓതന്റിക്കേറ്റർ',
  spotify: 'സ്പോട്ടിഫൈ', netflix: 'നെറ്റ്ഫ്ലിക്സ്', prime: 'പ്രൈം', video: 'വീഡിയോ', hotstar: 'ഹോട്ട്സ്റ്റാർ', disney: 'ഡിസ്നി', audible: 'ഓഡിബിൾ',
  kindle: 'കിൻഡിൽ', amazon: 'ആമസോൺ', flipkart: 'ഫ്ലിപ്കാർട്ട്', shopping: 'ഷോപ്പിങ്', shop: 'ഷോപ്പ്', ebay: 'ഇബേ', vinted: 'വിന്റഡ്',
  uber: 'ഊബർ', eats: 'ഈറ്റ്സ്', bolt: 'ബോൾട്ട്', ola: 'ഓല', lyft: 'ലിഫ്റ്റ്', swiggy: 'സ്വിഗ്ഗി', zomato: 'സൊമാറ്റോ', deliveroo: 'ഡെലിവറൂ',
  trainline: 'ട്രെയിൻലൈൻ', train: 'ട്രെയിൻ', trains: 'ട്രെയിൻസ്', rail: 'റെയിൽ', irctc: 'ഐആർസിടിസി', airways: 'എയർവേയ്സ്', airlines: 'എയർലൈൻസ്',
  air: 'എയർ', flight: 'ഫ്ലൈറ്റ്', flights: 'ഫ്ലൈറ്റ്സ്', booking: 'ബുക്കിങ്', airbnb: 'എയർബിഎൻബി', trip: 'ട്രിപ്പ്', travel: 'ട്രാവൽ', hotels: 'ഹോട്ടൽസ്',
  rewards: 'റിവാർഡ്സ്', bank: 'ബാങ്ക്', banking: 'ബാങ്കിങ്', revolut: 'റെവൊലൂട്ട്', wise: 'വൈസ്', monzo: 'മോൺസോ', paypal: 'പേപാൽ', phonepe: 'ഫോൺപേ',
  paytm: 'പേടിഎം', money: 'മണി', card: 'കാർഡ്', cards: 'കാർഡ്സ്', sbi: 'എസ്ബിഐ', hdfc: 'എച്ച്ഡിഎഫ്സി', icici: 'ഐസിഐസിഐ', federal: 'ഫെഡറൽ',
  garmin: 'ഗാർമിൻ', connect: 'കണക്ട്', explore: 'എക്സ്പ്ലോർ', strava: 'സ്ട്രാവ', hevy: 'ഹെവി', health: 'ഹെൽത്ത്', fitness: 'ഫിറ്റ്നസ്', fitbit: 'ഫിറ്റ്ബിറ്റ്',
  claude: 'ക്ലോഡ്', chatgpt: 'ചാറ്റ്ജിപിടി', perplexity: 'പെർപ്ലെക്സിറ്റി', duolingo: 'ഡ്യുവോലിംഗോ', notion: 'നോഷൻ', obsidian: 'ഒബ്സിഡിയൻ',
  trilium: 'ട്രിലിയം', standard: 'സ്റ്റാൻഡേർഡ്', smart: 'സ്മാർട്ട്', solarman: 'സോളാർമാൻ', supernote: 'സൂപ്പർനോട്ട്', goodnotes: 'ഗുഡ്‌നോട്ട്സ്',
  dropbox: 'ഡ്രോപ്പ്ബോക്സ്', github: 'ഗിറ്റ്ഹബ്', reader: 'റീഡർ', printer: 'പ്രിന്റർ', print: 'പ്രിന്റ്', scanner: 'സ്കാനർ', scan: 'സ്കാൻ',
  kodak: 'കൊഡാക്', ihg: 'ഐഎച്ച്ജി', atm: 'എടിഎം', milan: 'മിലാൻ', public: 'പബ്ലിക്', transport: 'ട്രാൻസ്പോർട്ട്', organic: 'ഓർഗാനിക്',
  omio: 'ഒമിയോ', ko: 'കോ', iq: 'ഐക്യു', appstore: 'ആപ്പ്സ്റ്റോർ', app: 'ആപ്പ്', apps: 'ആപ്പ്സ്', trollspack: 'ട്രോൾസ്പാക്ക്', buddha: 'ബുദ്ധ',
  sky: 'സ്കൈ', go: 'ഗോ', bbc: 'ബിബിസി', iplayer: 'ഐപ്ലെയർ', sounds: 'സൗണ്ട്സ്', radio: 'റേഡിയോ', velvet: 'വെൽവെറ്റ്', live: 'ലൈവ്', my: 'മൈ',
  the: 'ദ', and: 'ആൻഡ്', for: 'ഫോർ', of: 'ഓഫ്', by: 'ബൈ', to: 'ടു', one: 'വൺ', plus: 'പ്ലസ്', pro: 'പ്രോ', lite: 'ലൈറ്റ്', mobile: 'മൊബൈൽ',
  digital: 'ഡിജിറ്റൽ', cloud: 'ക്ലൗഡ്', backup: 'ബാക്കപ്പ്', security: 'സെക്യൂരിറ്റി', vpn: 'വിപിഎൻ', password: 'പാസ്‌വേഡ്', manager: 'മാനേജർ',
  browser: 'ബ്രൗസർ', firefox: 'ഫയർഫോക്സ്', edge: 'എഡ്ജ്', opera: 'ഒപ്പേറ', search: 'സെർച്ച്', voice: 'വോയ്സ്', sound: 'സൗണ്ട്', tag: 'ടാഗ്',
  pixel: 'പിക്സൽ', tips: 'ടിപ്സ്', screenshots: 'സ്ക്രീൻഷോട്ട്സ്', magnifier: 'മാഗ്നിഫയർ', compass: 'കോമ്പസ്', torch: 'ടോർച്ച്', flashlight: 'ഫ്ലാഷ്‌ലൈറ്റ്',
  learn: 'ലേൺ', class: 'ക്ലാസ്', classroom: 'ക്ലാസ്റൂം', dictionary: 'ഡിക്ഷണറി', kerala: 'കേരള', india: 'ഇന്ത്യ', uk: 'യുകെ', gov: 'ഗവ്', nhs: 'എൻഎച്ച്എസ്',
  hmrc: 'എച്ച്എംആർസി', post: 'പോസ്റ്റ്', office365: 'ഓഫീസ്365', jio: 'ജിയോ', airtel: 'എയർടെൽ', vodafone: 'വോഡഫോൺ', ee: 'ഇഇ', three: 'ത്രീ',
  tesco: 'ടെസ്കോ', sainsburys: 'സെയിൻസ്ബറീസ്', lidl: 'ലിഡിൽ', ikea: 'ഐക്കിയ', boots: 'ബൂട്ട്സ്', costa: 'കോസ്റ്റ', starbucks: 'സ്റ്റാർബക്സ്',
  pinterest: 'പിൻട്രസ്റ്റ്', snapchat: 'സ്നാപ്ചാറ്റ്', tiktok: 'ടിക്ടോക്', vlc: 'വിഎൽസി', player: 'പ്ലെയർ', cast: 'കാസ്റ്റ്', remote: 'റിമോട്ട്',
  adobe: 'അഡോബി', acrobat: 'അക്രോബാറ്റ്', lightroom: 'ലൈറ്റ്റൂം', snapseed: 'സ്നാപ്സീഡ്', canva: 'കാൻവ', capcut: 'ക്യാപ്കട്ട്', editor: 'എഡിറ്റർ',
  qidong: 'ചിതോങ്', alipay: 'അലിപേ', taobao: 'താവോബാവോ', didi: 'ദീദി', baidu: 'ബൈദു', trip_com: 'ട്രിപ്പ്.കോം'
};
const ML_SIGN = { a: '', aa: 'ാ', i: 'ി', ee: 'ീ', ea: 'ീ', ie: 'ീ', u: 'ു', oo: 'ൂ', e: 'െ', ai: 'ൈ', ay: 'േ', ey: 'േ', ei: 'ൈ', o: 'ൊ', oa: 'ോ', ou: 'ൗ', ow: 'ൗ', au: 'ൗ' };
const ML_VOW = { a: 'അ', aa: 'ആ', i: 'ഇ', ee: 'ഈ', ea: 'ഈ', ie: 'ഈ', u: 'അ', oo: 'ഊ', e: 'എ', ai: 'ഐ', ay: 'എ', ey: 'എ', ei: 'ഐ', o: 'ഒ', oa: 'ഓ', ou: 'ഔ', ow: 'ഔ', au: 'ഓ' };
const ML_CON = { sh: 'ഷ', ch: 'ച', th: 'ത', ph: 'ഫ', gh: 'ഗ', kh: 'ഖ', dh: 'ധ', bh: 'ഭ', wh: 'വ', ck: 'ക്ക', qu: 'ക്വ', x: 'ക്സ', k: 'ക', c: 'ക', g: 'ഗ', j: 'ജ',
  t: 'ട', d: 'ഡ', n: 'ന', p: 'പ', b: 'ബ', m: 'മ', y: 'യ', r: 'റ', l: 'ല', v: 'വ', w: 'വ', s: 'സ', h: 'ഹ', f: 'ഫ', z: 'സ', q: 'ക' };
const ML_CHILLU = { n: 'ൻ', l: 'ൽ', r: 'ർ', m: 'ം' };
const VIRAMA = '്';
function mlWord(w) {
  const low = w.toLowerCase();
  if (ML_WORDS[low]) return ML_WORDS[low];
  if ((/^[a-z]{1,3}$/.test(low) && !/[aeiou]/.test(low)) || /^[A-Z]{2,4}$/.test(w)) return [...low].map(ch => ({ a: 'എ', b: 'ബി', c: 'സി', d: 'ഡി', e: 'ഇ', f: 'എഫ്', g: 'ജി', h: 'എച്ച്', i: 'ഐ', j: 'ജെ', k: 'കെ', l: 'എൽ', m: 'എം', n: 'എൻ', o: 'ഒ', p: 'പി', q: 'ക്യു', r: 'ആർ', s: 'എസ്', t: 'ടി', u: 'യു', v: 'വി', w: 'ഡബ്ല്യു', x: 'എക്സ്', y: 'വൈ', z: 'സെഡ്' })[ch] || ch).join('');   // initials: BBC → ബിബിസി
  if (!/^[a-z]+$/.test(low)) return w;
  // magic e: "lime" → laim, "waze" → waiz, "rates" → raits; then drop the silent e
  let s = low.replace(/([aiou])([bcdfgklmnprstvz])e(s?)$/, (m, v, c, pl) => ({ a: 'A', i: 'I', o: 'O', u: 'U' })[v] + c + pl).replace(/([^aeiou])e$/, '$1');
  s = s.replace(/([bcdfghjklmnpqrstvwxz])y(?![aeiou])/g, '$1i').replace(/y$/, 'i');   // y as a vowel
  s = s.replace(/ue$/, 'oo').replace(/nt/g, 'N').replace(/ce$/, 's').replace(/([AIOU])c$/, '$1s').replace(/([aeiou])y([aeiou])/g, '$1Y$2');
  const SIGN = Object.assign({}, ML_SIGN, { A: 'േ', I: 'ൈ', O: 'ോ', U: 'ൂ', o: 'ോ' }), VOW = Object.assign({}, ML_VOW, { A: 'എ', I: 'ഐ', O: 'ഓ', U: 'യൂ', o: 'ഒ' });
  const isV = ch => /[aeiouAIOU]/.test(ch || '');
  let out = '', i = 0, prevCon = false, prevC = '', prevV = false, lastV = '';
  const vowelAt = j => { for (const v of ['aa', 'ee', 'ea', 'ie', 'oo', 'ai', 'ay', 'ey', 'ei', 'oa', 'ou', 'ow', 'au', 'A', 'I', 'O', 'U', 'a', 'e', 'i', 'o', 'u']) if (s.startsWith(v, j)) return v; return null; };
  const conAt = j => { for (const c of ['sh', 'ch', 'th', 'ph', 'gh', 'kh', 'dh', 'bh', 'wh', 'ck', 'qu']) if (s.startsWith(c, j)) return c; return /[bcdfghjklmnpqrstvwxyzNY]/.test(s[j]) ? s[j] : null; };
  while (i < s.length) {
    const v = vowelAt(i);
    if (v) {
      let sign = prevCon ? SIGN[v] : VOW[v];
      if (!prevCon && prevV) sign = (/[ieIA]$/.test(lastV) ? 'യ' : 'വ') + SIGN[v];   // two vowels in a row: ia → ിയ, oi → ോയി
      // a short "a" in a closed syllable sounds long in English names: band → ബാൻഡ്
      if (v === 'a' && prevCon && !isV(s[i + 1]) && (i + 1 >= s.length - 1 || !isV(s[i + 2]))) sign = 'ാ';
      out += sign; i += v.length; prevCon = false; prevV = true; lastV = v; continue;
    }
    prevV = false;
    const c = conAt(i); if (!c) { out += s[i]; i++; prevCon = false; continue; }
    let glyph = c === 'N' ? 'ന്റ' : c === 'Y' ? 'യ' : ML_CON[c];
    const nx = s[i + c.length] || '', end = i + c.length >= s.length;
    if (c === 'c' && /[eiyI]/.test(nx)) glyph = 'സ';
    if (c === 'g' && /[eiyI]/.test(nx) && i === 0) glyph = 'ജ';
    if (c === 'r' && prevCon) glyph = 'ര';                          // tr, pr, dr → ട്ര
    if (c === 't' && !prevCon && i > 0 && (end || (isV(nx) && i > 0))) glyph = end ? 'റ്റ' : 'റ്റ';   // English t after a vowel → റ്റ
    const double = c.length === 1 && nx === c;
    if (double) { if (i + 2 >= s.length) { i++; } else { glyph = glyph + VIRAMA + glyph; i++; } }
    i += c.length;
    const next = vowelAt(i), atEnd = i >= s.length;
    // n, l, r before another consonant or at the end become chillu: band → ബാൻഡ്, hilton → ഹിൽട്ടൺ
    if (!next && ML_CHILLU[c] && out && !double && !(c === 'r' && prevCon) && !(c === 'm' && /[pb]/.test(s[i] || ''))) {
      if (prevCon) out += VIRAMA;
      out += (c === 'n' && /[kg]/.test(s[i] || '')) ? 'ങ്' : ML_CHILLU[c]; prevCon = false; continue;
    }
    if (prevCon) out += VIRAMA;
    out += glyph; prevCon = true; prevC = c;
    if (!next && atEnd) { out += VIRAMA; prevCon = false; }
  }
  return out;
}
const mlCache = {};
function autoML(label) {
  if (mlCache[label]) return mlCache[label];
  const r = label.replace(/[A-Za-z][A-Za-z']*/g, w => mlWord(w.replace(/'/g, ''))).replace(/\s+/g, ' ').trim();
  return (mlCache[label] = r);
}

/* Malayalam script → English letters, and a loose "sounds like" form, so Malayalam names can be found by typing in English. */
const ML_C = { 'ക': 'k', 'ഖ': 'kh', 'ഗ': 'g', 'ഘ': 'gh', 'ങ': 'ng', 'ച': 'ch', 'ഛ': 'chh', 'ജ': 'j', 'ഝ': 'jh', 'ഞ': 'nj', 'ട': 't', 'ഠ': 'th', 'ഡ': 'd', 'ഢ': 'dh', 'ണ': 'n',
  'ത': 'th', 'ഥ': 'th', 'ദ': 'd', 'ധ': 'dh', 'ന': 'n', 'പ': 'p', 'ഫ': 'f', 'ബ': 'b', 'ഭ': 'bh', 'മ': 'm', 'യ': 'y', 'ര': 'r', 'റ': 'r', 'ല': 'l', 'ള': 'l', 'ഴ': 'zh',
  'വ': 'v', 'ശ': 'sh', 'ഷ': 'sh', 'സ': 's', 'ഹ': 'h' };
const ML_V = { 'അ': 'a', 'ആ': 'aa', 'ഇ': 'i', 'ഈ': 'ee', 'ഉ': 'u', 'ഊ': 'oo', 'ഋ': 'ru', 'എ': 'e', 'ഏ': 'e', 'ഐ': 'ai', 'ഒ': 'o', 'ഓ': 'o', 'ഔ': 'au' };
const ML_S = { 'ാ': 'aa', 'ി': 'i', 'ീ': 'ee', 'ു': 'u', 'ൂ': 'oo', 'ൃ': 'ru', 'െ': 'e', 'േ': 'e', 'ൈ': 'ai', 'ൊ': 'o', 'ോ': 'o', 'ൌ': 'au', 'ൗ': 'au' };
const ML_CH = { 'ൻ': 'n', 'ർ': 'r', 'ൽ': 'l', 'ൾ': 'l', 'ൺ': 'n', 'ൿ': 'k', 'ം': 'm', 'ഃ': 'h' };
function mlToLatin(s) {
  s = s.replace(/[\u200c\u200d]/g, '').replace(/റ്റ/g, '\u0001').replace(/ന്റ/g, '\u0002');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], nx = s[i + 1];
    if (c === '\u0001' || c === '\u0002') { out += c === '\u0001' ? 'tt' : 'nt'; if (!(nx in ML_S) && nx !== '്') out += 'a'; continue; }
    if (ML_C[c]) { out += ML_C[c]; if (!(nx in ML_S) && nx !== '്') out += 'a'; continue; }
    if (ML_V[c]) { out += ML_V[c]; continue; }
    if (ML_S[c]) { out += ML_S[c]; continue; }
    if (ML_CH[c]) { out += ML_CH[c]; continue; }
    if (c === '്') { if (!nx || /\s/.test(nx)) out += 'u'; continue; }   // a final virama is said as a short "u": ഫോൺ… ആപ്പ് → aappu
    out += c;
  }
  return out;
}
/* loose spelling, so "vatsap", "whatsapp" and "vaattsaappu" all meet in the middle */
function soundsLike(s) {
  return s.toLowerCase().replace(/[^a-z\s]/g, '')
    .replace(/\bchr/g, 'kr').replace(/wh/g, 'v').replace(/ge\b/g, 'j').replace(/([^aeiou\s])e\b/g, '$1').replace(/\bg(?=[^aeiouhr\s])/g, 'ji')
    .replace(/ph/g, 'f').replace(/w/g, 'v').replace(/zh/g, 'l').replace(/q/g, 'k').replace(/ck/g, 'k').replace(/x/g, 'ks').replace(/c(?!h)/g, 'k')
    .replace(/chh/g, 'ch').replace(/([kgjtdb])h/g, '$1').replace(/sh/g, 's').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/aa/g, 'a').replace(/[ae]i|ay|ey/g, 'e').replace(/ou|au|ow/g, 'au').replace(/ki(?=a)/g, 'k').replace(/y/g, 'i')
    .replace(/([a-z])\1+/g, '$1').replace(/u(\s|$)/g, '$1').replace(/\s+/g, ' ').trim();
}
const phCache = {};
function phoneticOf(name) { if (!/[\u0d00-\u0d7f]/.test(name)) return ''; return phCache[name] || (phCache[name] = soundsLike(mlToLatin(name))); }

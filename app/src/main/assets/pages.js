/* Buddha — pages and blocks.
   The screens are a loop of pages. Each page holds blocks in an order you choose; any block can live on any page.
   Long-press a block to move it, or open Settings → Pages to see and change the whole layout. */

let blockDrag = null;
const pullEl = (() => { const d = document.createElement('div'); d.className = 'pull-ref'; d.innerHTML = '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.05-4.95M19 5v4h-4"/></svg>'; return d; })();   // the block being moved by long-press and drag
const BLOCKS = {
  hero:    { name: 'Time, weather & date', icon: 'clock' },
  clocks:  { name: 'World clocks', icon: 'globe' },
  hol:     { name: 'Holidays', icon: 'cal' },
  st:      { name: 'Screen time', icon: 'hour', when: () => FEAT.usage },
  media:   { name: 'Now playing', icon: 'music', when: () => FEAT.notif },
  apps:    { name: 'Your apps', icon: 'grid' },
  news:    { name: 'News', icon: 'news' },
  maps:    { name: 'Maps search', icon: 'pin' },
  dict:    { name: 'Dictionary', icon: 'book' },
  keep:    { name: 'Keep note', icon: 'keep' },
  claude:  { name: 'Claude usage', icon: 'spark' },
  android: { name: 'Android widgets', icon: 'box' }
};
const blockOk = id => BLOCKS[id] && (!BLOCKS[id].when || BLOCKS[id].when());

function defaultPages() {
  const w = wOrder().filter(id => !(opts.wHidden || []).includes(id)).concat(['android']);
  const pages = [
    { id: 'pw', name: 'Widgets', blocks: w },
    { id: 'home', name: 'Home', blocks: ['hero', 'clocks', 'hol', 'st', 'media', 'apps'] }
  ];
  if (opts.newsOn !== false) pages.push({ id: 'pn', name: 'News', blocks: ['news'] });
  return pages;
}
function pagesCfg() {
  if (!Array.isArray(opts.pages) || !opts.pages.length) { opts.pages = defaultPages(); opts.homePage = 'home'; }
  if (!opts.pages.some(p => p.id === opts.homePage)) opts.homePage = opts.pages[0].id;
  // a block lives on one page only
  const seen = new Set();
  opts.pages.forEach(p => { p.blocks = (p.blocks || []).filter(b => BLOCKS[b] && !seen.has(b) && seen.add(b)); });
  return opts.pages;
}

/* ---------- the block elements (each exists once and is moved between pages) ---------- */
const blockEl = {};
function makeBlocks() {
  const wrap = (id, node) => { node.dataset.block = id; node.classList.add('blk'); blockEl[id] = node; };
  wrap('hero', $('hero')); wrap('clocks', $('clocks')); wrap('hol', $('hol')); wrap('st', $('st')); wrap('media', $('media')); wrap('apps', $('favs'));
  // News: its own small header with the adjust and refresh buttons
  const n = el('section', 'newsblk'); const nh = el('div', 'nb-head'); nh.append(el('span', '', 'News'), $('newsTune'), $('newsRef'));
  n.append(nh, $('newsChips'), $('newsList')); wrap('news', n);
  WIDGETS.forEach(w => { const card = el('section', 'wcard'); card.dataset.id = w.id; w.build(card); wrap(w.id, card); });
  const more = el('button', 'wmore'); more.append(ico('box'), el('span', '', 'Android widgets'), ico('chev', 'chev'));
  more.onclick = () => A.openWidgets(); wrap('android', more);
  $('left').style.display = 'none'; $('right').style.display = 'none';
  $('clock').style.display = 'none';
}
renderLeft = () => {};   // widget cards are built once, as blocks

/* ---------- page elements ---------- */
let pageEls = [], cur = 0;
const parking = el('div'); parking.style.display = 'none'; document.body.appendChild(parking);
function buildPages(keepId) {
  const cfg = pagesCfg(), pager = $('pager'), curId = keepId || (pageEls[cur] && pageEls[cur].dataset.page) || opts.homePage;
  Object.values(blockEl).forEach(b => parking.appendChild(b));
  pageEls.forEach(p => { if (p.id !== 'home') p.remove(); });
  pageEls = cfg.map(p => {
    let sec;
    if (p.id === opts.homePage) { sec = $('home'); }
    else { sec = el('section', 'page gen'); const hd = el('div', 'page-head'); hd.appendChild(el('span', isML(p.name) ? 'ml' : '', p.name)); sec.appendChild(hd); pager.appendChild(sec); }
    sec.dataset.page = p.id;
    let list = sec.querySelector(':scope > .page-list'); if (!list) { list = el('div', 'page-list'); sec.insertBefore(list, sec.querySelector(':scope > .uphint')); }
    list.innerHTML = ''; list.classList.toggle('home-list', p.id === opts.homePage);
    const bl = p.blocks.filter(blockOk);
    for (let i = 0; i < bl.length; i++) {
      const id = bl[i], nx = bl[i + 1];
      if ((id === 'hol' && nx === 'st') || (id === 'st' && nx === 'hol')) {   // holidays and screen time sit side by side
        const g = el('div', 'glance pair'); g.append(blockEl[id], blockEl[nx]); list.appendChild(g); i++;
      } else list.appendChild(blockEl[id]);
    }
    if (!bl.length) list.appendChild(el('div', 'note page-empty', 'An empty page. Long-press here or use Settings → Pages to add blocks.'));
    return sec;
  });
  if (blockEl.news) blockEl.news.classList.toggle('solo', (pageOf('news') || {}).name === 'News');   // no second "News" title under the page's own
  $('home').style.display = cfg.some(p => p.id === opts.homePage) ? '' : 'none';
  cur = Math.max(0, pageEls.findIndex(p => p.dataset.page === curId));
  if (cur < 0) cur = 0;
  layoutPages(false);
  scrollFlags();
}
function scrollFlags() { pageEls.forEach(p => { const l = p.querySelector('.page-list'); if (l) l.classList.toggle('scrolls', l.scrollHeight > l.clientHeight + 2); }); if (typeof newsTouchMode === 'function') newsTouchMode(); }
addEventListener('resize', () => { layoutPages(false); scrollFlags(); });

/* ---------- the pager ---------- */
const W = () => innerWidth;
const idx = i => ((i % pageEls.length) + pageEls.length) % pageEls.length;
function place(p, x, anim) { p.classList.toggle('anim', !!anim); p.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; p.style.visibility = ''; }
function layoutPages(anim) {
  pageEls.forEach((p, i) => { if (i === cur) place(p, 0, anim); else { p.classList.remove('anim'); p.style.transform = 'translateX(' + (2 * W()) + 'px)'; p.style.visibility = 'hidden'; } });
  const onHome = pageEls[cur] && pageEls[cur].dataset.page === opts.homePage;
  document.body.classList.toggle('off-home', !onHome);
  shown(pageEls[cur]);
}
function shown(p) {
  if (!p) return;
  if (p.querySelector('[data-block="news"]')) loadNews(false);
  A.tick && A.tick();
}
/* move to page i; dir +1 = it comes in from the right, -1 from the left */
function goPage(i, dir) {
  if (!pageEls.length) return;
  i = idx(i); if (i === cur) { layoutPages(true); return; }
  if (!dir) { const f = idx(i - cur), b = idx(cur - i); dir = f <= b ? 1 : -1; }
  const from = pageEls[cur], to = pageEls[i];
  place(to, dir * W(), false); void to.offsetWidth;
  place(from, -dir * W(), true); place(to, 0, true);
  const old = cur; cur = i;
  setTimeout(() => { if (cur !== old) { pageEls[old].style.visibility = 'hidden'; pageEls[old].classList.remove('anim'); } }, 470);
  document.body.classList.toggle('off-home', pageEls[cur].dataset.page !== opts.homePage);
  shown(to);
}
const homeIndex = () => Math.max(0, pageEls.findIndex(p => p.dataset.page === opts.homePage));
function goHome(anim) { const h = homeIndex(); if (h === cur) return; if (anim === false) { cur = h; layoutPages(false); } else goPage(h); }
openLeft = () => goPage(homeIndex() - 1, -1);
openRight = () => goPage(homeIndex() + 1, 1);
closeLeft = () => goHome(); closeRight = () => goHome();

/* ---------- gestures on the pager: sideways = pages (with the finger), up = All apps, down = notifications ---------- */
(() => {
  const P = $('pager');
  let on = false, x0 = 0, y0 = 0, t0 = 0, lx = 0, ly = 0, lt = 0, vx = 0, vy = 0, lock = null, dir = 0, nb = null, rowPkg = null, allowH = true, list = null;
  P.addEventListener('touchstart', e => {
    on = true; lock = null; nb = null; pageSwipe = false;
    x0 = lx = e.touches[0].clientX; y0 = ly = e.touches[0].clientY; t0 = lt = Date.now(); vx = vy = 0;
    const t = e.target;
    const row = t.closest && t.closest('.fav[data-pkg]'); rowPkg = row ? row.dataset.pkg : null;
    allowH = !(t.closest && t.closest('.nchips, .wchips, input, textarea, #media, .preview, .wres'));
    list = t.closest && t.closest('.page-list');
    if (document.body.classList.contains('away') || document.body.classList.contains('sheet-open')) on = false;
  }, { passive: true });
  P.addEventListener('touchmove', e => {
    if (blockDrag) { on = false; return; }
    if (!on || lock === 'x' || rowSwiped) return;
    const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0, now = Date.now();
    if (now > lt) { vx = 0.6 * vx + 0.4 * (t.clientX - lx) / (now - lt); vy = 0.6 * vy + 0.4 * (t.clientY - ly) / (now - lt); }
    lx = t.clientX; ly = t.clientY; lt = now;
    if (!lock) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.2) {
        const scrolls = list && list.scrollHeight > list.clientHeight + 2;
        const newsPage = pageEls[cur].dataset.page !== opts.homePage && pageEls[cur].querySelector('[data-block="news"]');
        if (newsPage) { lock = list && dy > 0 && (!scrolls || list.scrollTop <= 0) ? 'pull' : 'x'; if (dy < 0) moreNews(); }
        else if (dy < 0) lock = scrolls && list.scrollTop + list.clientHeight < list.scrollHeight - 2 ? 'x' : 'v';
        else lock = scrolls && list.scrollTop > 0 ? 'x' : 'down';
        if (lock === 'pull') { pullEl.classList.remove('done'); list.style.transition = 'none'; }
        if (lock === 'v') { renderDrawer(); $('drawer').style.transition = 'none'; P.style.transition = 'none'; }
      } else if (allowH && pageEls.length > 1) {
        dir = dx < 0 ? 1 : -1;   // finger to the left = next page comes from the right
        if (rowPkg && ((dir === 1 && opts.swipe[rowPkg]) || (dir === -1 && opts.notifDots && notifs[rowPkg]))) { lock = 'x'; return; }
        pageSwipe = true; lock = 'h';
        nb = pageEls[idx(cur + dir)];
        [pageEls[cur], nb].forEach(p => p.classList.remove('anim'));
        nb.style.visibility = '';
        if (nb.querySelector('[data-block="news"]')) loadNews(false);
      } else lock = 'x';
      if (lock === 'x' || lock === 'down') return;
    }
    if (lock === 'pull') {
      const y = Math.max(0, dy), k = Math.min(1, y / 110);
      list.style.transform = 'translateY(' + (y * 0.45).toFixed(1) + 'px)';
      pullEl.style.opacity = k; pullEl.style.transform = 'rotate(' + (k * 300).toFixed(0) + 'deg) scale(' + (0.6 + 0.4 * k).toFixed(2) + ')';
      pullEl.classList.toggle('ready', y > 110);
      return;
    }
    if (lock === 'v') {
      const Hh = P.offsetHeight, y = Math.min(0, dy);
      $('drawer').style.transform = 'translateY(' + Math.max(0, (Hh + 84) * (1 + y / Hh)).toFixed(1) + 'px)';
      P.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    } else if (lock === 'h') {
      const x = dir === 1 ? Math.min(0, dx) : Math.max(0, dx);
      pageEls[cur].style.transform = 'translateX(' + x.toFixed(1) + 'px)';
      if (nb !== pageEls[cur]) nb.style.transform = 'translateX(' + (x + dir * W()).toFixed(1) + 'px)';
    }
  }, { passive: true });
  const finish = e => {
    if (blockDrag) { on = false; }
    if (!on) return; on = false;
    const t = (e.changedTouches && e.changedTouches[0]) || { clientX: lx, clientY: ly }, dx = t.clientX - x0, dy = t.clientY - y0, ms = Math.max(1, Date.now() - t0);
    setTimeout(() => { pageSwipe = false; }, 0);
    if (lock === 'pull') {
      lock = null; list.style.transition = ''; list.style.transform = '';
      if (dy > 110) { pullEl.classList.add('spin'); loadNews(true); A.tick && A.tick(); setTimeout(() => pullEl.classList.remove('spin'), 1200); }
      pullEl.style.opacity = ''; pullEl.style.transform = ''; pullEl.classList.remove('ready');
      return;
    }
    if (lock === 'v') {
      const go = -dy > innerHeight * 0.16 || (-dy > 24 && -vy > 0.3);
      $('drawer').style.transition = ''; $('drawer').style.transform = ''; P.style.transition = ''; P.style.transform = ''; lock = null;
      if (go) openDrawer();
      return;
    }
    if (lock === 'h') {
      lock = null;
      const go = Math.abs(dx) > W() * 0.25 || (Math.abs(dx) > 24 && Math.abs(vx) > 0.3 && Math.sign(vx) === Math.sign(dx));
      const from = pageEls[cur];
      if (go) {
        place(from, -dir * W(), true); place(nb, 0, true);
        const old = cur; cur = idx(cur + dir);
        setTimeout(() => { if (cur !== old) { pageEls[old].style.visibility = 'hidden'; pageEls[old].classList.remove('anim'); } }, 470);
        document.body.classList.toggle('off-home', pageEls[cur].dataset.page !== opts.homePage);
        shown(pageEls[cur]);
      } else {
        place(from, 0, true); const n = nb; place(n, dir * W(), true);
        setTimeout(() => { if (pageEls[cur] !== n) n.style.visibility = 'hidden'; }, 470);
      }
      return;
    }
    if (rowSwiped) { rowSwiped = false; return; }
    if (lock === 'down' && e.type !== 'touchcancel' && ms < 600 && dy > 70) A.expandNotifications();
    lock = null;
  };
  P.addEventListener('touchend', finish, { passive: true });
  P.addEventListener('touchcancel', finish, { passive: true });

})();

/* ---------- moving blocks and pages ---------- */
const pageOf = id => pagesCfg().find(p => p.blocks.includes(id));
function savePages(keepId) { saveAll(); buildPages(keepId); favKey = ''; favBase = ''; renderFavs(); }
function moveBlock(id, toPageId, pos) {
  const cfg = pagesCfg(); cfg.forEach(p => { p.blocks = p.blocks.filter(b => b !== id); });
  const to = cfg.find(p => p.id === toPageId); if (!to) return;
  if (pos == null || pos > to.blocks.length) pos = to.blocks.length;
  to.blocks.splice(pos, 0, id);
}
function newPage(name) { const p = { id: 'p' + Date.now().toString(36), name: name || 'Page ' + (pagesCfg().length + 1), blocks: [] }; pagesCfg().push(p); return p; }
function blockMenu(id) {
  const B = BLOCKS[id], p = pageOf(id);
  openSheet(sh => {
    sh.appendChild(el('h3', '', B.name));
    sh.appendChild(el('div', 'sub', p ? 'On the ' + p.name + ' page' : 'Not on any page'));
    const o = el('div', 'opts'); sh.appendChild(o);
    if (p) {
      const i = p.blocks.indexOf(id);
      if (i > 0) opt(o, 'Move up', null, () => { p.blocks.splice(i, 1); p.blocks.splice(i - 1, 0, id); closeSheet(); savePages(); });
      if (i < p.blocks.length - 1) opt(o, 'Move down', null, () => { p.blocks.splice(i, 1); p.blocks.splice(i + 1, 0, id); closeSheet(); savePages(); });
    }
    o.appendChild(el('div', 'rgroup', 'Move to'));
    pagesCfg().filter(x => x !== p).forEach(x => opt(o, x.name + (x.id === opts.homePage ? ' (home)' : ''), null, () => { moveBlock(id, x.id); closeSheet(); savePages(x.id); goPage(pageEls.findIndex(pe => pe.dataset.page === x.id)); }));
    opt(o, '＋ A new page', null, () => { const np = newPage(); moveBlock(id, np.id); closeSheet(); savePages(np.id); goPage(pageEls.findIndex(pe => pe.dataset.page === np.id)); A.toast('Added “' + np.name + '” — rename it in Settings → Pages'); });
    if (p) opt(o, 'Remove from this page', 'add it back from Settings → Pages', () => { p.blocks = p.blocks.filter(b => b !== id); closeSheet(); savePages(); }, 'warn');
    opt(o, 'All pages…', null, () => { closeSheet(); settingsSheet(); pushPage(pagesPage); });
  });
}
function pagesPage(body, t) {
  t.textContent = 'Pages';
  body.appendChild(el('div', 'note', 'Swipe left and right to move between pages; they go round in a loop. Long-press any block on a page to move it.'));
  const cfg = pagesCfg();
  cfg.forEach((p, pi) => {
    const c = section(body, (p.id === opts.homePage ? '⌂ ' : '') + p.name);
    p.blocks.forEach(b => blockOk(b) && srow(c, { icon: BLOCKS[b].icon, title: BLOCKS[b].name, onClick: () => blockMenu(b) }));
    if (!p.blocks.length) c.appendChild(el('div', 'note small', 'No blocks yet.'));
    srow(c, { icon: 'up', title: 'Add a block here', onClick: () => addBlockSheet(p) });
    srow(c, { icon: 'rename', title: 'Rename page', value: p.name, onClick: () => renamePage(p) });
    if (cfg.length > 1) {
      if (pi > 0) srow(c, { icon: 'back', title: 'Move page left', onClick: () => { cfg.splice(pi, 1); cfg.splice(pi - 1, 0, p); savePages(); redraw(stack[stack.length - 1]); } });
      if (pi < cfg.length - 1) srow(c, { icon: 'chev', title: 'Move page right', onClick: () => { cfg.splice(pi, 1); cfg.splice(pi + 1, 0, p); savePages(); redraw(stack[stack.length - 1]); } });
      if (p.id !== opts.homePage) srow(c, { icon: 'home', title: 'Make this the home page', onClick: () => { opts.homePage = p.id; savePages(p.id); redraw(stack[stack.length - 1]); A.toast(p.name + ' is now home'); } });
      if (p.id !== opts.homePage) srow(c, { icon: 'trash', title: 'Delete page', value: 'its blocks can be added again later', warn: 1, onClick: () => { cfg.splice(pi, 1); savePages(); redraw(stack[stack.length - 1]); A.toast('Deleted ' + p.name); } });
    }
  });
  const a = section(body, '');
  srow(a, { icon: 'layers', title: 'Add a page', onClick: () => { const np = newPage(); savePages(); redraw(stack[stack.length - 1]); A.toast('Added ' + np.name); } });
  srow(a, { icon: 'refresh', title: 'Back to the standard layout', value: 'Widgets · Home · News', onClick: () => { opts.pages = null; savePages(); redraw(stack[stack.length - 1]); } });
}
function addBlockSheet(p) {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Add to ' + p.name));
    const o = el('div', 'opts'); sh.appendChild(o);
    Object.keys(BLOCKS).filter(b => blockOk(b) && !p.blocks.includes(b)).forEach(b => {
      const on = pageOf(b);
      opt(o, BLOCKS[b].name, on ? 'moves from ' + on.name : 'not on a page', () => { moveBlock(b, p.id); closeSheet(); savePages(); if (stack.length) redraw(stack[stack.length - 1]); });
    });
  });
}
function renamePage(p) {
  openSheet(sh => {
    sh.appendChild(el('h3', '', 'Rename page'));
    const f = el('label', 'wfield'); const i = el('input'); i.value = p.name; f.appendChild(i); sh.appendChild(f);
    const b = el('div', 'btn-row'); const ok = el('button', 'btn pri', 'Save');
    ok.onclick = () => { const v = i.value.trim(); if (v) { p.name = v; savePages(); } closeSheet(); if (stack.length) redraw(stack[stack.length - 1]); };
    b.append(ok); sh.appendChild(b); setTimeout(() => i.focus(), 300);
  });
}

/* ---------- back / home ---------- */
{
  const _b = window.onBack; window.onBack = function () {
    if (!document.body.classList.contains('settings-open') && !document.body.classList.contains('sheet-open') && !document.body.classList.contains('drawer') && !document.body.classList.contains('searching') && document.body.classList.contains('off-home')) return goHome();
    return _b && _b.apply(this, arguments);
  };
  const _h = window.onHome; window.onHome = function (fromHome) { const r = _h && _h.apply(this, arguments); if (fromHome !== false) goHome(); return r; };
}

makeBlocks();
buildPages(opts.homePage);
$('pager').appendChild(pullEl);
// news pages: scrolling near the end brings in older headlines
// at the very top of a news page the browser may only scroll down, so a pull down stays ours (refresh)
function newsTouchMode() { pageEls.forEach(p => { const l = p.querySelector('.page-list'); if (!l) return; l.style.touchAction = (p.dataset.page !== opts.homePage && l.querySelector('[data-block="news"]') && l.scrollTop <= 0) ? 'pan-down' : ''; }); }
document.addEventListener('scroll', e => { const l = e.target; if (!(l.classList && l.classList.contains('page-list') && l.querySelector('[data-block="news"]'))) return;
  if (l.scrollTop + l.clientHeight > l.scrollHeight - 300) moreNews(); newsTouchMode(); }, true);
setTimeout(newsTouchMode, 300);
// whenever a block grows or shrinks (news arriving, holidays loading…), re-check which pages are long enough to scroll
if (window.ResizeObserver) { const ro = new ResizeObserver(() => scrollFlags()); Object.values(blockEl).forEach(b => ro.observe(b)); }
setTimeout(scrollFlags, 600);
{ const _rf = renderFavs; renderFavs = function () { const o = _rf.apply(this, arguments); scrollFlags(); return o; }; }

/* ---------- size of the app names on home (smaller fits more apps) ---------- */
const FAV_SIZES = [[0.8, 'Small'], [0.9, 'Compact'], [1, 'Standard'], [1.12, 'Large']];
function applyFavSize() { document.documentElement.style.setProperty('--fk', opts.favSize || 1); scrollFlags(); }
function favSizePage(body, t) {
  t.textContent = 'Size of home apps';
  body.appendChild(el('div', 'note', 'Smaller names and icons leave room for more apps on home.'));
  const c = section(body, '');
  FAV_SIZES.forEach(([k, n]) => srow(c, { icon: 'size', title: n, value: (opts.favSize || 1) === k ? 'In use' : '', onClick: () => { opts.favSize = k; saveAll(); applyFavSize(); redraw(stack[stack.length - 1]); } }));
}
applyFavSize();

/* ---------- long-press: lift a block and drag it (same page, or hold at an edge to carry it to the next page) ---------- */
(() => {
  const P = $('pager');
  let timer = null, sx = 0, sy = 0, target = null, swallowClick = false, edgeT = null, edgeDir = 0;
  const lists = () => pageEls[cur].querySelector('.page-list');
  P.addEventListener('touchstart', e => {
    clearTimeout(timer); target = null; swallowClick = false;
    const t = e.target; if (!t.closest || e.touches.length > 1) return;
    if (t.closest('input, textarea, .fav, .fav-wrap, .preview, .nchips, .wchips, .wres, #clocks .ck, #mlDate')) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    const b = t.closest('[data-block]');
    timer = setTimeout(() => { if (b) lift(b, sx, sy); else { A.tick && A.tick(); swallowClick = true; settingsSheet(); } }, 480);
  }, { passive: true });
  // listen on the whole document: once lifted, the block (the touch's target) is no longer inside the pager
  document.addEventListener('touchmove', e => {
    const x = e.touches[0].clientX, y = e.touches[0].clientY;
    if (!blockDrag) { if (Math.abs(x - sx) > 8 || Math.abs(y - sy) > 8) clearTimeout(timer); return; }
    e.preventDefault();   // the page must not scroll or swipe while a block is in the hand
    drag(x, y);
  }, { passive: false });
  const end = () => { clearTimeout(timer); clearTimeout(edgeT); edgeT = null; if (blockDrag) drop(); };
  document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
  document.addEventListener('click', e => { if (swallowClick && e.target.closest && e.target.closest('[data-block]')) { e.stopPropagation(); e.preventDefault(); swallowClick = false; } }, true);
  P.addEventListener('click', e => { if (swallowClick) { e.stopPropagation(); e.preventDefault(); swallowClick = false; } }, true);
  P.addEventListener('contextmenu', e => e.preventDefault());

  function lift(b, x, y) {
    A.haptic ? A.haptic() : (A.tick && A.tick());
    swallowClick = true;
    const r = b.getBoundingClientRect();
    const ph = el('div', 'drop-ph'); ph.style.height = r.height + 'px';
    b.parentNode.insertBefore(ph, b);
    document.body.appendChild(b);
    b.classList.add('lifted');
    Object.assign(b.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', zIndex: 60, margin: 0 });
    blockDrag = { id: b.dataset.block, el: b, ph, ox: x - r.left, oy: y - r.top, moved: false, x0: x, y0: y };
  }
  function drag(x, y) {
    const d = blockDrag;
    if (Math.abs(x - d.x0) > 10 || Math.abs(y - d.y0) > 10) d.moved = true;
    d.el.style.left = (x - d.ox) + 'px'; d.el.style.top = (y - d.oy) + 'px';
    // where would it land on this page?
    const list = lists(); if (!list) return;
    const kids = [...list.children].filter(c => c !== d.ph);
    let before = null;
    for (const c of kids) { const r = c.getBoundingClientRect(); if (y < r.top + r.height / 2) { before = c; break; } }
    if (d.ph.parentNode !== list || d.ph.nextSibling !== before) list.insertBefore(d.ph, before);
    // near an edge: wait a moment, then carry it to the next page
    const W = innerWidth, dir = x < 28 ? -1 : x > W - 28 ? 1 : 0;
    if (dir !== edgeDir) { clearTimeout(edgeT); edgeT = null; edgeDir = dir; }
    if (dir && !edgeT && pageEls.length > 1) edgeT = setTimeout(() => {
      edgeT = null; goPage(cur + dir, dir); A.tick && A.tick();
      setTimeout(() => { const l = lists(); if (l && blockDrag) l.appendChild(blockDrag.ph); }, 60);
    }, 520);
  }
  function drop() {
    const d = blockDrag; blockDrag = null;
    const list = d.ph.parentNode, sec = list && list.closest('.page');
    d.el.classList.remove('lifted'); ['position', 'left', 'top', 'width', 'zIndex', 'margin'].forEach(k => d.el.style[k] = '');
    if (!d.moved || !sec) { d.ph.replaceWith(d.el); setTimeout(() => blockMenu(d.id), 30); return; }
    const pageId = sec.dataset.page;
    const order = [...list.querySelectorAll('[data-block], .drop-ph')].filter(n => n !== d.el);
    const pos = order.indexOf(d.ph);
    d.ph.replaceWith(d.el);
    moveBlock(d.id, pageId, pos);
    savePages(pageId);
    A.tick && A.tick();
  }
})();

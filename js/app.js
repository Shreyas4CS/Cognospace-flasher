/* ==========================================================================
   COGGY FLASHER · the app
   ==========================================================================
   You rarely need to edit this file. The things that change live in:
     js/settings.js   boards, tables, announcements, Sparky
     js/catalogue.js  activities
     js/wiring.js     wiring sheets
   This file is an ES module, so the page must be served over http(s) or
   localhost (Web Serial needs that anyway).

   Sections:
     1. Theme            5. Flashing (ESP32 + Nano)   9. Pop-ups and upload scene
     2. Boards & paths   6. Serial monitor           10. Landing page extras
     3. Shelf & cards    7. Custom file / search     11. Boot
     4. Tables & connect 8. Wiring sheets & Wi-Fi    12. Announcement bar
   ========================================================================== */
import { AvrFlasher, parseIntelHex } from './avr-flasher.js';

/* ==========================================================================
   1. Theme
   ========================================================================== */
(function () {
  const KEY = 'cognospace-theme';
  const root = document.documentElement;
  const apply = (m) => {
    root.setAttribute('data-theme', m);
    root.style.colorScheme = m;
    document.querySelectorAll('[data-theme-toggle]').forEach((b) =>
      b.setAttribute('aria-label', m === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'));
  };
  apply(root.getAttribute('data-theme') || 'light');
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem(KEY, next);
      apply(next);
    }));
  requestAnimationFrame(() => document.body.classList.add('js-loaded'));
})();

/* ==========================================================================
   2. App
   ========================================================================== */
/* esptool-js used to be pulled from a CDN *inside* connect(), so the first
   press paid for a 200 KB download before a single byte hit the serial line —
   and on a throttled school network each dead mirror burned a full TCP timeout.
   Now: a self-hosted copy comes first, every attempt is capped, and the whole
   thing is started at page load so it is already in memory by the time anyone
   presses Connect.

   To self-host: npm pack esptool-js@0.5.4, then copy bundle.js out of the
   tarball to vendor/esptool-js/bundle.js next to this file. */
const ESPTOOL_VERSION = '0.5.4';
const ESPTOOL_SOURCES = [
  /* The leading './' matters: a dynamic import() treats 'vendor/...' as a bare
     module specifier and rejects it outright. */
  './vendor/esptool-js/bundle.js',
  `https://cdn.jsdelivr.net/npm/esptool-js@${ESPTOOL_VERSION}/bundle.js`,
  `https://unpkg.com/esptool-js@${ESPTOOL_VERSION}/bundle.js`,
  `https://esm.sh/esptool-js@${ESPTOOL_VERSION}`,
];
const SOURCE_TIMEOUT_MS = 5000;

const raceTimeout = (p, ms, what) => Promise.race([
  Promise.resolve(p),
  new Promise((_, rej) => setTimeout(() => rej(new Error(`${what} timed out`)), ms)),
]);

/* The promise is cached, not the module, so a prewarm still in flight is reused
   by the click rather than started over. A rejection clears it so a later press
   can try again once the network comes back. */
let _espPromise = null;
let _espTried = [];
function loadEsptool() {
  if (_espPromise) return _espPromise;
  _espTried = [];
  _espPromise = (async () => {
    for (const url of ESPTOOL_SOURCES) {
      const host = url.startsWith('http') ? new URL(url).host : 'this server';
      try {
        const mod = await raceTimeout(import(url), SOURCE_TIMEOUT_MS, `download from ${host}`);
        if (!mod.ESPLoader || !mod.Transport) throw new Error('bad module shape');
        _espTried.push({ host, ok: true });
        return mod;
      } catch (_) {
        _espTried.push({ host, ok: false });
      }
    }
    throw new Error('Could not load the ESP flasher library from any source. '
      + 'Check the internet connection or the school firewall, then reload the page.');
  })();
  _espPromise.catch(() => { _espPromise = null; });
  return _espPromise;
}

/* Called once from boot(). Silent — nothing is logged unless a real connect
   later needs to explain itself. */
function prewarmEsptool() { loadEsptool().catch(() => {}); }

const $ = (s, r = document) => r.querySelector(s);

/* localStorage can throw (privacy mode, some school policies), so wrap it. */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
};

/* ==========================================================================
   2. BOARDS & PATHS
   Boards, tables and the firmware path all come from js/settings.js.
   ========================================================================== */
const BOARD_LIST = (window.COGGY_BOARDS || []).length ? window.COGGY_BOARDS : [
  { id: 'esp32', label: 'ESP32', short: 'Coggy', model: 'ESP32 Dev Module', folder: 'esp32',
    ext: 'bin', flasher: 'esptool', offset: '0x0', wifi: true, usbVendors: [0x1a86, 0x10c4, 0x0403, 0x303a] },
];
const BOARDS = Object.fromEntries(BOARD_LIST.map((b) => [b.id, b]));
const FIRMWARE_PATH = window.COGGY_FIRMWARE_PATH || '/firmware/{board}/{grade}/{code}/{table}/firmware.{ext}';
const BOARD_KEY = 'cognospace-board';

/* the board picked on the right of the Flasher page */
const BOARD = () => BOARDS[state.board] || BOARD_LIST[0];
const isAvr = () => BOARD().flasher === 'stk500';
/* "Coggy" for the ESP32, "Nano" for the Arduino — used in sentences */
const dev = () => BOARD().short || BOARD().label;

const TABLES = (window.COGGY_TABLES || []).length ? window.COGGY_TABLES : [{ id: 'T1', name: 'Pi' }];
const TABLE_KEY = 'cognospace-table';

const state = {
  catalog: null, grade: 'all', query: '', category: 'all',
  board: BOARD_LIST[0].id,
  selected: null, custom: null, table: null,
  port: null, connected: false, busy: false,
  esp: null, transport: null,      // ESP32 (esptool-js)
  avr: null,                       // Arduino Nano (avr-flasher.js)
  flashing: false, lastFlashOk: false,
};

/* A lab machine lives at one bench, and usually one kind of board, so
   remember the last table and board used here. */
(function restoreChoices() {
  const saved = store.get(TABLE_KEY);
  if (saved && TABLES.some((t) => t.id === saved)) state.table = saved;
  const b = store.get(BOARD_KEY);
  if (b && BOARDS[b]) state.board = b;
  document.body.dataset.board = state.board;
})();

/* "grade-03" for 3, "grade-resources" for "resources" */
const gradeFolder = (g) => /^\d+$/.test(String(g)) ? `grade-${String(g).padStart(2, '0')}` : `grade-${g}`;

/* Which boards an activity has firmware for. No "boards" list = every board.
   Also hidden when its module is switched off for the board (BOARDS -> modules
   in js/settings.js), or when the activity says  nano: false  /  esp32: false. */
const supports = (a, boardId = state.board) => {
  if (!a) return false;
  if (a[boardId] === false) return false;
  if (BOARDS[boardId]?.modules?.[a.category] === false) return false;
  return !Array.isArray(a.boards) || !a.boards.length || a.boards.includes(boardId);
};

/* The firmware files of an activity on a board, {table} still in the path.
   Normally one file built from FIRMWARE_PATH; "parts" in the catalogue can
   override it per board for unusual builds. */
function partsOf(a, boardId = state.board) {
  const b = BOARDS[boardId] || BOARD();
  const custom = a?.parts?.[boardId];
  if (Array.isArray(custom) && custom.length) return custom;
  if (!a) return [];
  const file = FIRMWARE_PATH
    .replaceAll('{board}', b.folder || b.id)
    .replaceAll('{grade}', gradeFolder(a.grade))
    .replaceAll('{code}', a.code)
    .replaceAll('{ext}', b.ext || 'bin');
  return [{ file, offset: b.offset || '0x0' }];
}

const tableName = (id) => {
  const t = TABLES.find((x) => x.id === id);
  return t ? `${t.id} · ${t.name}` : id;
};

/* ---------- table wise vs universal code ----------
   Set per activity with "codeType" in the catalogue. Universal activities
   flash the T1 (Pi) build to every table; table wise ones use their own. */
const rawFiles = (a) => partsOf(a).map((p) => p.file || '').filter(Boolean);
const hasTableSlot = (a) => rawFiles(a).some((f) => f.includes('{table}'));
/* Universal activities all share the first table's build (T1 · Pi). */
const UNIVERSAL_TABLE = TABLES[0].id;
const universalPath = (file) => file.replaceAll('{table}', UNIVERSAL_TABLE);

const MODE = new Map();        // code -> 'table' | 'universal'
const MODE_JOBS = new Map();   // code -> in-flight check
function declaredType(a) {
  if (BOARD().codeType === 'universal') return 'universal';      // e.g. every Nano activity
  const t = String(a?.codeType || 'table').toLowerCase();
  return t === 'universal' ? 'universal' : 'table';
}
/* 'table' | 'universal' | 'pending' (still checking the server) */
function codeMode(a) {
  if (!a) return 'table';
  if (!hasTableSlot(a)) return 'universal';
  return declaredType(a);
}
function detectMode(a) {
  const now = codeMode(a);
  if (now !== 'pending') return Promise.resolve(now);
  if (MODE_JOBS.has(a.code)) return MODE_JOBS.get(a.code);
  const job = (async () => {
    const found = await Promise.all(rawFiles(a).map((f) => buildExists(universalPath(f))));
    const m = found.length && found.every(Boolean) ? 'universal' : 'table';
    MODE.set(a.code, m);
    return m;
  })();
  MODE_JOBS.set(a.code, job);
  return job;
}
function resetModes() { MODE.clear(); MODE_JOBS.clear(); }

/* Until the check finishes, treat an activity as table wise — the safer guess. */
const needsTable = (a) => codeMode(a) !== 'universal';

function resolvePath(file, a = state.selected) {
  if (!file.includes('{table}')) return file;
  if (codeMode(a) === 'universal') return universalPath(file);
  if (!state.table) throw new Error('No table selected — pick a table before flashing.');
  return file.replaceAll('{table}', state.table);
}

function ctypeTag(a) {
  if (a.soon) return '';
  const m = codeMode(a);
  if (m === 'pending') return '<span class="tag tag--ctype" data-ctype="checking" title="Looking on the server…">Checking…</span>';
  return m === 'table'
    ? '<span class="tag tag--ctype" data-ctype="table" title="Each table has its own program — pick the table before flashing">Table wise code</span>'
    : '<span class="tag tag--ctype" data-ctype="universal" title="One program for every table — no table to pick">Universal code</span>';
}

/* Repaint just the code-type tags, so the cards do not replay their animation. */
function refreshCodeTags() {
  const byCode = new Map(allActivities().map((a) => [a.code, a]));
  document.querySelectorAll('#cards .card').forEach((c) => {
    const a = byCode.get(c.dataset.code);
    const old = c.querySelector('.tag--ctype');
    if (!a || !old) return;
    old.outerHTML = ctypeTag(a);
  });
}

async function detectAllModes({ quiet = false } = {}) {
  const todo = shelf().filter((a) => !a.soon);
  await pooled(todo, 6, (a) => detectMode(a));
  refreshCodeTags();
  if (state.selected && !state.custom) { renderTables(); updateFlashButton(); warmFirmware(state.selected); }
  if (!quiet) {
    const u = todo.filter((a) => codeMode(a) === 'universal').length;
    log(`Code types checked — ${u} universal, ${todo.length - u} table wise.`, 'info');
  }
}

/* ---------- console ---------- */
const out = $('#console');
const lineCountEl = $('#lineCount');
const MAX_LINES = 600;
const stamp = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
};

/* esptool emits a burst of lines during the handshake. Appending one node at a
   time and then reading scrollHeight forced a synchronous reflow per line, so
   the page juddered exactly when the user was watching it. Queue instead, and
   flush the whole batch once per frame. */
let _pending = [];
let _flushQueued = false;

function log(text, kind = 'info') {
  _pending.push([text, kind, stamp()]);
  if (_flushQueued) return;
  _flushQueued = true;
  requestAnimationFrame(flushLog);
}

function flushLog() {
  _flushQueued = false;
  if (!_pending.length) return;
  if (out.dataset.empty === 'true') { out.textContent = ''; out.dataset.empty = 'false'; }
  const frag = document.createDocumentFragment();
  for (const [text, kind, ts] of _pending) {
    const el = document.createElement('span');
    el.className = `line line--${kind}`;
    const t = document.createElement('span');
    t.className = 'line__t';
    t.textContent = ts;
    el.append(t, document.createTextNode(text));
    frag.append(el);
  }
  _pending.length = 0;
  out.append(frag);
  /* An unbounded log makes the page crawl by the fourth period of the day. */
  while (out.childElementCount > MAX_LINES) out.firstElementChild.remove();
  out.scrollTop = out.scrollHeight;
  lineCountEl.textContent = `${out.childElementCount} lines`;
}
const espTerminal = {
  clean() {},
  writeLine(d) { log(String(d).trimEnd(), 'io'); },
  write(d) { const s = String(d).trim(); if (s) log(s, 'io'); },
};

/* ---------- toasts ---------- */
function toast(msg, kind = 'ok') {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span class="dot" data-state="${kind === 'error' ? 'error' : 'ok'}"></span><span></span>`;
  el.lastElementChild.textContent = msg;
  $('#toasts').append(el);
  setTimeout(() => { el.classList.add('is-out'); setTimeout(() => el.remove(), 240); }, 4200);
}

/* ==========================================================================
   3. SHELF & CARDS — the catalogue comes from js/catalogue.js
   ========================================================================== */
state.catalog = window.COGGY_CATALOGUE && Array.isArray(window.COGGY_CATALOGUE.grades)
  ? window.COGGY_CATALOGUE : { grades: [] };
if (!window.COGGY_CATALOGUE) {
  console.error('js/catalogue.js did not load, or has a typing mistake in it. Open the browser console to see the line.');
}
state.catalog.grades.forEach((g) => { if (!Array.isArray(g.activities)) g.activities = []; });

/* every activity, whatever the board */
const allActivities = () => state.catalog.grades.flatMap((g) =>
  g.activities.map((a) => ({ ...a, grade: g.grade, label: g.label, color: g.color, gradeTitle: g.title,
    codeType: BOARD().codeType || a.codeType,                      // a board can force one code type (Nano: universal)
    name: a.names?.[state.board] || a.name,                       // per-board name, if given
    description: a.descriptions?.[state.board] || a.description })));
/* the activities that have firmware for the board picked right now */
const shelf = () => allActivities().filter((a) => supports(a));
const shelfOf = (g) => g.activities.filter((a) => supports(a));

function renderHomeGrades() {
  const wrap = $('#homeGrades');
  wrap.innerHTML = '';
  for (const g of state.catalog.grades) {
    const ready = g.activities.filter((x) => !x.soon).length;
    const a = document.createElement('a');
    a.className = 'grade-card';
    a.href = '#/flash';
    a.dataset.grade = g.grade;
    if (g.color) a.style.setProperty('--gc', g.color);
    a.innerHTML = `<div class="grade-card__n">${g.short || g.grade}</div>
      <div class="grade-card__t"></div>
      <div class="grade-card__c">${ready} ready${g.activities.length > ready ? ` · ${g.activities.length - ready} coming` : ''}</div>
      <div class="grade-card__meter"><i style="width:${Math.round(ready / Math.max(1, g.activities.length) * 100)}%"></i></div>`;
    a.querySelector('.grade-card__t').textContent = g.title;
    a.addEventListener('click', () => { state.grade = String(g.grade); renderRail(); renderCards(); });
    wrap.append(a);
  }
  $('#factActivities').dataset.count = allActivities().filter((x) => !x.soon).length;
  $('#factGrades').dataset.count = state.catalog.grades.length;
}

/* short subtitle from the modules a class actually has: "Mechatronics · IoT · AI" */
function railTags(g) {
  const short = { 'IoT/Automation': 'IoT', 'Educator Resources': 'For teachers' };
  const seen = [];
  for (const a of shelfOf(g)) {          // only modules this board has
    const c = a.category;
    if (!c || /^universal$/i.test(c)) continue;
    const t = short[c] || c;
    if (!seen.includes(t)) seen.push(t);
  }
  return seen.join(' · ') || g.title || '';
}

function renderRail() {
  const wrap = $('#gradeRail');
  const rows = [
    { key: 'all', label: 'All classes', tags: `Every activity · ${dev()}`, n: shelf().length,
      ready: shelf().filter((a) => !a.soon).length },
    ...state.catalog.grades.map((g) => ({ key: String(g.grade), label: g.label || `Class ${g.grade}`, sub: g.title,
      tags: railTags(g), n: shelfOf(g).length, ready: shelfOf(g).filter((a) => !a.soon).length, color: g.color })),
  ];
  wrap.innerHTML = '';
  for (const r of rows) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rail__btn';
    b.setAttribute('aria-pressed', String(state.grade === r.key));
    if (r.color) b.style.setProperty('--gc', r.color);
    const badge = r.key === 'all' ? '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>'
      : /^\d+$/.test(r.key) ? r.key
      : '<svg viewBox="0 0 24 24"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7M8 11h5"/></svg>';
    const pct = r.n ? Math.round((r.ready / r.n) * 100) : 0;
    b.innerHTML = `<span class="rail__badge">${badge}</span>`
      + `<span class="rail__txt"><b>${r.label}</b><small>${r.tags}</small></span>`
      + `<span class="n" title="${r.ready} ready · ${r.n - r.ready} coming soon">${r.n}</span>`
      + `<span class="rail__meter" aria-hidden="true"><i style="width:${pct}%"></i></span>`;
    if (r.sub) b.title = r.sub;
    b.addEventListener('click', () => { state.grade = r.key; renderRail(); renderCards(); });
    wrap.append(b);
  }
  /* summary pinned to the bottom of the shelf, for whichever class is open */
  const cur = rows.find((r) => r.key === state.grade) || rows[0];
  const soon = cur.n - cur.ready;
  const foot = $('#railFoot');
  if (foot) {
    foot.style.setProperty('--gc', cur.color || 'var(--brand)');
    foot.innerHTML = `<div class="rail__foot-k">${cur.key === 'all' ? 'Whole shelf' : cur.label}</div>`
      + `<div class="rail__foot-big"><b>${cur.ready}</b><span>ready to flash</span></div>`
      + `<div class="rail__foot-bar"><i style="width:${cur.n ? (cur.ready / cur.n) * 100 : 0}%"></i></div>`
      + `<div class="rail__foot-row"><span><i class="ok"></i>${cur.ready} ready</span><span><i></i>${soon} coming soon</span></div>`;
  }
}

function renderCategories() {
  const cats = [...new Set(shelf().map((a) => a.category).filter(Boolean))].sort();
  if (state.category !== 'all' && !cats.includes(state.category)) state.category = 'all';
  $('#categoryFilter').innerHTML = '<option value="all">All modules</option>' +
    cats.map((c) => `<option value="${c}">${c}</option>`).join('');
  $('#categoryFilter').value = state.category;
}

function visible() {
  const q = state.query.trim().toLowerCase();
  return shelf().filter((a) => {
    if (state.grade !== 'all' && String(a.grade) !== state.grade) return false;
    if (state.category !== 'all' && a.category !== state.category) return false;
    if (!q) return true;
    return [a.code, a.name, a.description, a.category, ...(a.components || [])]
      .join(' ').toLowerCase().includes(q);
  });
}

function renderCards() {
  const wrap = $('#cards');
  const list = visible();
  $('#resultCount').textContent = `${list.length} ${list.length === 1 ? 'activity' : 'activities'}`;

  if (!list.length) {
    wrap.innerHTML = `<div class="empty" style="grid-column:1/-1">
      <strong>Nothing matches that yet</strong>
      Clear the search, pick another board on the right, or add the activity to js/catalogue.js.</div>`;
    return;
  }

  wrap.innerHTML = '';
  list.forEach((a, i) => {
    /* a div, not a button, so the Wiring button can live inside it */
    const card = document.createElement('div');
    card.className = 'card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.dataset.code = a.code;
    card.style.setProperty('--i', i);
    card.setAttribute('aria-selected', String(state.selected?.code === a.code));
    if (a.color) card.style.setProperty('--gc', a.color);
    const parts = (a.components || []).join(' · ');
    card.innerHTML = `<div class="card__top">
        <span class="card__icon">${actIcon(a)}</span>
        <span class="code">${a.code}</span>
        ${a.soon ? '' : `<button type="button" class="card__wire" title="Which pin each part connects to">${ICON_PLUG}Wiring</button>`}
      </div>
      <div class="card__name"></div>
      <div class="card__desc"></div>
      ${parts ? '<div class="card__parts"><b>Needs</b> <span></span></div>' : ''}
      ${hasWifi(a) ? `<button type="button" class="card__wire card__wifi" title="Network name and password for this activity">${ICON_WIFI}Wi-Fi credentials</button>` : ''}
      <div class="card__boards" title="Boards this activity has firmware for">${ICON_CHIP}<span></span></div>
      <div class="card__foot">
        <span class="tag">${a.label || `Class ${a.grade}`}</span>
        <span class="tag">v${a.version}</span>
        ${a.category ? `<span class="tag">${a.category}</span>` : ''}
        ${ctypeTag(a)}
      </div>`;
    card.querySelector('.card__name').textContent = a.name;
    card.querySelector('.card__desc').textContent = a.description || '';
    if (parts) card.querySelector('.card__parts span').textContent = parts;
    card.querySelector('.card__boards span').textContent =
      BOARD_LIST.filter((b) => supports(a, b.id)).map((b) => b.label).join(' · ');
    if (a.soon) card.dataset.soon = 'true';
    const pick = () => a.soon
      ? log(`${a.code} is a placeholder — no firmware written for it yet.`, 'warn')
      : select(a);
    card.addEventListener('click', (e) => { if (!e.target.closest('.card__wire')) pick(); });
    card.addEventListener('keydown', (e) => {
      if (e.target !== card) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
    });
    card.querySelector('.card__top .card__wire')?.addEventListener('click', (e) => { e.stopPropagation(); openWiring(a); });
    card.querySelector('.card__wifi')?.addEventListener('click', (e) => { e.stopPropagation(); openWifi(a); });
    wrap.append(card);
  });
}

/* Selecting only repaints the highlight, so the cards do not replay their
   entrance animation on every click. */
function markSelected() {
  $('#cards').querySelectorAll('.card').forEach((c) =>
    c.setAttribute('aria-selected', String(!!state.selected && !state.custom && c.dataset.code === state.selected.code)));
}

/* ---------- build availability ----------
   A HEAD request tells us whether a build exists without downloading it.
   Results are cached per path, so re-selecting an activity is instant. */
const buildCache = new Map();

async function buildExists(path) {
  if (buildCache.has(path)) return buildCache.get(path);
  const p = fetch(path.startsWith('/') ? path.slice(1) : path, { method: 'HEAD', cache: 'no-store' })
    .then((r) => r.ok)
    .catch(() => false);
  buildCache.set(path, p);
  return p;
}

/* Run jobs a few at a time so a full audit doesn't open 700 sockets. */
async function pooled(items, limit, fn) {
  const out = [];
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const n = i++;
      out[n] = await fn(items[n], n);
    }
  }));
  return out;
}

const tablePathFor = (a, id) => (partsOf(a)[0]?.file || '').replaceAll('{table}', id);

/* ---------- table picker ---------- */
function renderTables() {
  const row = $('#tableRow');
  const show = !!state.selected && !state.custom && codeMode(state.selected) === 'table';
  row.hidden = !show;
  paintUniversalHint();
  if (!show) return;

  const act = state.selected;
  const grid = $('#tableGrid');
  grid.innerHTML = '';

  for (const t of TABLES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tchip';
    b.innerHTML = '<span class="tchip__id"></span><span class="tchip__nm"></span>';
    b.querySelector('.tchip__id').textContent = t.id;
    b.querySelector('.tchip__nm').textContent = t.name;
    b.dataset.table = t.id;
    b.dataset.build = 'checking';
    b.style.setProperty('--i', grid.children.length);
    b.title = `${t.id} — ${t.name}`;    b.setAttribute('aria-pressed', String(state.table === t.id));
    b.addEventListener('click', () => pickTable(t.id));
    grid.append(b);
  }

  $('#tableNow').textContent = state.table ? tableName(state.table) : 'none picked';
  paintHint();
  probeTables(act);
}

/* Universal activities have no table picker, so they get their own
   "Program found" line, checked against the shared build on the server. */
async function paintUniversalHint() {
  const hint = $('#uniHint');
  const act = state.selected;
  if (!hint) return;
  if (!act || state.custom || codeMode(act) !== 'universal') { hint.hidden = true; return; }
  hint.hidden = false;
  hint.dataset.state = 'checking';
  hint.textContent = 'Checking for the program…';
  const files = rawFiles(act);
  const found = files.length ? (await Promise.all(files.map((f) => buildExists(universalPath(f))))).every(Boolean) : false;
  if (state.selected !== act) return;           // teacher moved on while we checked
  hint.dataset.state = found ? 'found' : 'missing';
  hint.innerHTML = '';
  if (found) {
    hint.textContent = 'Program found — same code for every table, ready to flash.';
  } else {
    const warn = document.createElement('b');
    warn.textContent = "This program hasn't been uploaded yet. Contact your CognoSpace admin to upload it.";
    hint.append(warn);
  }
}

function paintHint() {
  const hint = $('#tablePath');
  if (!state.table) { hint.innerHTML = `<b>Pick the table this ${dev()} belongs to.</b>`; return; }

  const t  = TABLES.find((x) => x.id === state.table);
  const nm = t ? t.name : state.table;                 // friendly bench name, e.g. "Tesla"
  const chip = $('#tableGrid')?.querySelector(`[data-table="${state.table}"]`);

  if (chip?.dataset.build === 'missing') {
    hint.innerHTML = '';
    const warn = document.createElement('b');
    warn.textContent = `${nm} doesn't have this program yet. Pick another table, or contact your CognoSpace admin to upload it.`;
    hint.append(warn);
  } else if (chip?.dataset.build === 'checking') {
    hint.textContent = `Checking ${nm}…`;
  } else {
    hint.textContent = `Program found for ${nm} — ready to flash.`;
  }
}

async function probeTables(act) {
  const results = await pooled(TABLES, 6, (t) => buildExists(tablePathFor(act, t.id)));

  if (state.selected !== act) return;           // teacher moved on while we probed

  const grid = $('#tableGrid');
  let ready = 0;
  TABLES.forEach((t, i) => {
    const b = grid.querySelector(`[data-table="${t.id}"]`);
    if (!b) return;
    b.dataset.build = results[i] ? 'ready' : 'missing';
    if (results[i]) ready++;
    else b.title = `${t.name} doesn't have this program yet`;
  });

  paintHint();

  if (!ready) log(`No builds uploaded yet for ${act.code}. Tables are still selectable.`, 'warn');
}

function pickTable(id) {
  state.table = id;
  store.set(TABLE_KEY, id);
  $('#tableGrid').querySelectorAll('.tchip').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.table === id)));
  bump($('#tableGrid')?.querySelector(`[data-table="${id}"]`), 'is-picked');
  $('#tableNow').textContent = tableName(id);
  paintHint();
  updateFlashButton();
  log(`Table set to ${tableName(id)}.`, 'info');
  warmFirmware(state.selected);
}

/* ---------- table guide ---------- */
function renderGuide() {
  const grid = $('#guideGrid');
  grid.innerHTML = '';
  for (const t of TABLES) {
    const row = document.createElement('div');
    row.className = 'guide__row';
    row.innerHTML = '<span class="guide__id"></span><span class="guide__name"></span>';
    row.querySelector('.guide__id').textContent = t.id;
    row.querySelector('.guide__name').textContent = t.name;
    grid.append(row);
  }
}

function openGuide() {
  renderGuide();
  $('#guide').hidden = false;
  document.body.style.overflow = 'hidden';
  $('#guide').querySelector('.modal__x')?.focus();
}

function closeGuide() {
  $('#guide').hidden = true;
  document.body.style.overflow = '';
  $('#guideBtn')?.focus();
}

function wireGuide() {
  $('#guideBtn')?.addEventListener('click', openGuide);
  $('#guide').addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeGuide();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#guide').hidden) closeGuide();
  });
}

/* ---------- driver picker: ESP32 (CP210x) or Nano (CH340) ---------- */
function wireDriverPick() {
  const btn = $('#navDrivers'), m = $('#driverPick');
  if (!btn || !m) return;
  const open = () => {
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    m.querySelector('.drvpick__opt')?.focus();
  };
  const close = () => { m.hidden = true; document.body.style.overflow = ''; btn.focus(); };
  btn.addEventListener('click', () => { if (requireAccess(open)) open(); });
  m.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
    else if (e.target.closest('.drvpick__opt')) setTimeout(close, 150); // let the download start
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) close(); });
}

/* ---------- driver guide: pick a board, then its PDF opens in the viewer ---------- */
function wireDriverGuide() {
  const btn = $('#navDriverGuide'), pick = $('#guidePick'), m = $('#driverGuide');
  if (!btn || !pick || !m) return;
  const lock = () => { document.body.style.overflow = 'hidden'; };
  const unlock = () => { document.body.style.overflow = ''; btn.focus(); };

  const openPick = () => { pick.hidden = false; lock(); pick.querySelector('.drvpick__opt')?.focus(); };
  const closePick = () => { pick.hidden = true; unlock(); };

  const openPdf = (pdf, title) => {
    const f = $('#driverGuideFrame');
    if (f.dataset.pdf !== pdf) { f.src = pdf + '#view=FitH'; f.dataset.pdf = pdf; }
    $('#driverGuideOpen').href = pdf;
    $('#driverGuideDl').href = pdf;
    $('#driverGuideDl').setAttribute('download', pdf.split('/').pop());
    $('#driverGuideTitle').textContent = title || 'USB driver install guide';
    pick.hidden = true;
    m.hidden = false;
    lock();
    m.querySelector('.modal__x')?.focus();
  };
  const closePdf = () => { m.hidden = true; unlock(); };

  btn.addEventListener('click', () => { if (requireAccess(openPick)) openPick(); });
  pick.addEventListener('click', (e) => {
    const opt = e.target.closest('.drvpick__opt');
    if (opt) openPdf(opt.dataset.pdf, opt.dataset.title);
    else if (e.target.closest('[data-close]')) closePick();
  });
  m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closePdf(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!m.hidden) closePdf(); else if (!pick.hidden) closePick();
  });
}

/* ---------- full audit ---------- */
async function auditBuilds() {
  const btn = $('#auditBtn');
  if (btn.disabled) return;
  btn.disabled = true;
  btn.textContent = 'Checking…';

  await detectAllModes({ quiet: true });
  log(`Checking builds for ${BOARD().label} (firmware/${BOARD().folder}/).`, 'info');
  const jobs = [];
  for (const a of shelf()) {
    if (a.soon) continue;
    if (codeMode(a) === 'universal') {
      for (const f of rawFiles(a)) jobs.push({ code: a.code, table: { name: `Universal (${tableName(UNIVERSAL_TABLE)})` }, path: universalPath(f) });
      continue;
    }
    for (const t of TABLES) jobs.push({ code: a.code, table: t, path: tablePathFor(a, t.id) });
  }

  log(`Checking ${jobs.length} builds…`, 'info');
  const found = await pooled(jobs, 8, (j) => buildExists(j.path));

  const missing = jobs.filter((_, i) => !found[i]);
  const byCode = new Map();
  for (const m of missing) {
    if (!byCode.has(m.code)) byCode.set(m.code, []);
    byCode.get(m.code).push(m.table.name);
  }

  log(`${jobs.length - missing.length} of ${jobs.length} builds present.`, missing.length ? 'warn' : 'ok');
  for (const [code, tables] of byCode) {
    log(`${code} — missing ${tables.length}: ${tables.join(', ')}`, 'warn');
  }
  if (!missing.length) log('Every table has a build. Nothing to upload.', 'ok');

  toast(missing.length ? `${missing.length} builds missing` : 'All builds present',
        missing.length ? 'error' : 'ok');

  btn.disabled = false;
  btn.textContent = 'Builds';
}

function select(a) {
  state.selected = a;
  state.custom = null;
  $('#customOffsetRow').hidden = true;
  syncTargetWire();
  $('#targetName').textContent = a.name;
  $('#targetMeta').textContent = `${a.code} · ${BOARD().model || BOARD().label} · v${a.version}`;
  $('#targetIco').innerHTML = actIcon(a);
  $('#targetIco').style.setProperty('--gc', a.color || 'var(--brand)');
  state.lastFlashOk = false;
  markSelected();
  bump(document.querySelector('.target'), 'is-bump');
  renderTables();
  updateFlashButton();
  log(`Selected ${a.code} — ${a.name}`, 'info');
  warmFirmware(a);
  if (codeMode(a) === 'pending') {
    detectMode(a).then(() => {
      if (state.selected?.code !== a.code || state.custom) return;
      refreshCodeTags(); renderTables(); updateFlashButton(); warmFirmware(a);
    });
  }
}

/* Pull the build down while the student is still plugging in the cable, so the
   write starts the moment Flash is pressed. */
function warmFirmware(a) {
  if (!a || codeMode(a) === 'pending' || (needsTable(a) && !state.table)) return;
  const defs = partsOf(a);
  for (const p of defs) {
    if (!p.file) continue;
    try { prefetchBinary(resolvePath(p.file, a)).catch(() => {}); } catch (_) {}
  }
}

/* ---------- board picker ("Choose your board" on the right) ----------
   Built from COGGY_BOARDS in js/settings.js. Switching board closes the
   connection (each board speaks its own protocol), re-filters the shelf and
   re-points every firmware path at that board's folder. */
function renderBoardPicker() {
  const wrap = $('#boardPick');
  if (!wrap) return;
  wrap.innerHTML = '';
  wrap.closest('.dsec').hidden = BOARD_LIST.length < 2;    // one board = nothing to choose
  for (const b of BOARD_LIST) {
    const n = allActivities().filter((a) => supports(a, b.id)).length;
    const opt = document.createElement('button');
    opt.type = 'button';
    opt.className = 'bopt';
    opt.setAttribute('role', 'radio');
    opt.dataset.board = b.id;
    if (b.color) opt.style.setProperty('--bc', b.color);
    opt.innerHTML = `<span class="bopt__ico">${ICON_CHIP}</span><span class="bopt__radio" aria-hidden="true"></span>
      <span class="bopt__txt"><b></b><small></small></span><span class="bopt__n"></span>`;
    opt.querySelector('b').textContent = b.label;
    opt.querySelector('small').textContent = b.sub || b.model || '';
    opt.querySelector('.bopt__n').textContent = `${n} ${n === 1 ? 'activity' : 'activities'}`;
    opt.addEventListener('click', () => setBoard(b.id));
    opt.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const i = BOARD_LIST.findIndex((x) => x.id === b.id);
      const next = BOARD_LIST[(i + (/Right|Down/.test(e.key) ? 1 : -1) + BOARD_LIST.length) % BOARD_LIST.length];
      setBoard(next.id).then(() => wrap.querySelector(`[data-board="${next.id}"]`)?.focus());
    });
    wrap.append(opt);
  }
  paintBoard();
}

/* Everything on the page that says which board is in use. */
function paintBoard() {
  const b = BOARD();
  const avr = isAvr();
  document.body.dataset.board = b.id;
  document.querySelectorAll('#boardPick .bopt').forEach((o) => {
    const on = o.dataset.board === b.id;
    o.setAttribute('aria-checked', String(on));
    o.tabIndex = on ? 0 : -1;
  });
  $('#roTarget').textContent = b.model || b.label;
  $('#baudRow').hidden = avr;
  $('#bootRow').hidden = !avr;
  $('#eraseRow').hidden = avr;
  if (avr) $('#eraseAll').checked = false;
  $('#macKey').textContent = avr ? 'Bootloader' : 'MAC';
  $('#dropExt').textContent = avr ? '.hex (or .bin)' : '.bin';
  $('#dropInput').accept = avr ? '.hex,.bin' : '.bin';
  $('#boardHelp').textContent = avr
    ? `Pick the Nano from the list (CH340 or FTDI). If it says the bootloader did not answer, set Bootloader to "Old (57600)": most clone Nanos use it. Close the Arduino IDE first, because only one program can hold the port. If the list is empty, install the CH340 driver; hold Shift and press Connect to see every port.`
    : `Every Coggy is an ESP32 dev module, so the only choice is which board — the list is filtered to ESP32 adapters, so it is usually one entry. If the list is empty, the CH340 or CP2102 driver is missing; hold Shift and press Connect to see every port. If a flash breaks up partway, lower the transfer speed.`;
  $('#boardNote').textContent = avr
    ? 'Programs are read from firmware/' + b.folder + '/ as firmware.' + b.ext + '. Wi-Fi activities need an ESP32.'
    : 'Programs are read from firmware/' + b.folder + '/ as firmware.' + b.ext + '.';
  if (!state.connected) {
    $('#connectBtn').textContent = `Connect a ${dev()}`;
    setReadout({ chip: 'Not connected', adapter: '—', usb: '—', mac: '—', flash: '—' });
  }
  if (!state.busy) $('#flashLabel').textContent = `Flash the ${dev()}`;
  $('#doneDiscLabel').textContent = `Disconnect ${dev()}`;
  $('#monOut').dataset.empty === 'true' && ($('#monOut').textContent =
    `Press Open, then pick the ${dev()}. Whatever the sketch prints with Serial.print() shows up here, and the box below unlocks so you can send lines back.`);
  $('#console').dataset.empty === 'true' && ($('#console').textContent =
    `Connect a ${dev()} to begin. Everything the flasher does is logged here.`);
}

function clearSelection() {
  state.selected = null;
  state.custom = null;
  state.lastFlashOk = false;
  $('#targetName').textContent = 'Nothing selected';
  $('#targetMeta').textContent = 'Pick an activity from the shelf';
  $('#targetIco').innerHTML = ICON_PLUG;
  $('#customOffsetRow').hidden = true;
  syncTargetWire();
  markSelected();
}

async function setBoard(id) {
  if (!BOARDS[id] || id === state.board) { paintBoard(); return; }
  if (state.busy) { toast('Wait for the current job to finish first.', 'error'); return; }
  if (state.connected) { await hardClose(); log('Disconnected, because a different board needs a fresh connection.', 'info'); }
  if (mon.open) await monClosePort({ silent: true });
  state.board = id;
  store.set(BOARD_KEY, id);
  /* re-read it from the shelf so it picks up this board's name */
  const keep = state.selected && supports(state.selected)
    ? shelf().find((a) => a.code === state.selected.code) || null : null;
  clearSelection();
  paintBoard();
  renderCategories();
  renderRail();
  renderCards();
  if (keep) select(keep); else { renderTables(); updateFlashButton(); }
  log(`Board set to ${BOARD().label}. Programs now come from firmware/${BOARD().folder}/.`, 'info');
}

/* ---------- connect ---------- */
function usbId(port) {
  const i = port.getInfo?.() || {};
  if (i.usbVendorId == null) return '—';
  const h = (n) => '0x' + n.toString(16).padStart(4, '0');
  return `${h(i.usbVendorId)}:${h(i.usbProductId ?? 0)}`;
}
function setStatus(s, text) {
  $('#statusDot').dataset.state = s === 'idle' ? '' : s;
  $('#statusText').textContent = text;
}
function setReadout(d) {
  $('#roChip').textContent = d.chip;
  $('#roAdapter').textContent = d.adapter;
  $('#roUsb').textContent = d.usb;
  $('#roMac').textContent = d.mac;
  $('#roFlash').textContent = d.flash;
}

/* esptool's own disconnect() spins forever if a stream never unlocks, so every
   teardown call is raced against a timer. A stuck close must not freeze the UI. */
const withTimeout = (p, ms) => Promise.race([
  Promise.resolve(p),
  new Promise((_, rej) => setTimeout(() => rej(new Error('teardown timed out')), ms)),
]);

/* The single biggest cause of "it connected once and now nothing works" is a
   SerialPort left open with locked streams after a failed handshake. Wait for
   the locks to clear, then close it for real. */
async function forceClosePort(port) {
  if (!port) return;
  /* Poll fast and give up early. The old 30 × 80 ms loop meant a child holding
     BOOT had to wait several seconds before the button came back. */
  const t0 = performance.now();
  while (performance.now() - t0 < 800) {
    if (!port.readable?.locked && !port.writable?.locked) break;
    await new Promise((r) => setTimeout(r, 20));
  }
  try { await port.close(); } catch (_) {}
}

/* A different Coggy comes to the bench on every flash, so the port must be
   chosen every time — reusing a remembered grant would hand back a stale entry
   for a board that has since been unplugged. The chooser always opens.

   What we can do is make that chooser short: filtering to the four USB-serial
   adapters an ESP32 ever ships with means the student sees one or two entries
   instead of every COM port on a school PC. */
/* The adapter list for each board is "usbVendors" in js/settings.js. */
const adapterVids = () => (BOARD().usbVendors?.length ? BOARD().usbVendors : [0x1a86, 0x10c4, 0x0403, 0x303a]);

async function pickPort({ allPorts = false } = {}) {
  /* Shift-click drops the filter, for the rare board with an adapter that is
     not on the list. */
  return allPorts
    ? navigator.serial.requestPort()
    : navigator.serial.requestPort({
        filters: adapterVids().map((usbVendorId) => ({ usbVendorId })),
      });
}

/* Bootloader speeds to try for a Nano: the Connection panel's choice, or
   every speed in settings.js when it is on Auto. */
function bootBauds() {
  const pick = $('#bootSelect')?.value || 'auto';
  const all = BOARD().bootBauds?.length ? BOARD().bootBauds : [115200, 57600];
  return pick === 'auto' ? all : [parseInt(pick, 10)];
}

function explainConnectError(msg) {
  if (isAvr() && /did not answer|bootloader|timed out|sync/i.test(msg))
    return 'The Nano did not answer. Set Bootloader to "Old (57600)" in the Connection panel (most clone Nanos need it), '
         + 'close the Arduino IDE or any serial monitor, and use a data cable. A Nano Every or a Uno R4 cannot be flashed here.';
  if (/already open/i.test(msg))
    return `That port was still open from the last attempt. Unplug the ${dev()}, plug it back in, and press Connect again.`;
  if (/Failed to fetch dynamically imported module|flasher library|timed out/i.test(msg)) {
    const tried = _espTried.filter((t) => !t.ok).map((t) => t.host).join(', ');
    return 'The flasher library could not be downloaded'
      + (tried ? ` (tried ${tried})` : '')
      + '. Put a copy at vendor/esptool-js/bundle.js on this server so the lab never depends on the internet for it.';
  }
  if (/wrong boot mode|Failed to connect|invalid head of packet|No serial data/i.test(msg))
    return 'The board never entered its bootloader. Hold the BOOT button, press Connect, and release BOOT once the log moves. '
         + 'If it still fails, the cable may be charge-only — use a data cable.';
  if (/No port selected|NotFoundError/i.test(msg))
    return 'No port was picked. If the list was empty, install the CH340 or CP2102 driver and replug the board. '
         + 'If the board uses an unusual adapter, hold Shift and press Connect to see every port.';
  return null;
}

async function connect({ allPorts = false } = {}) {
  if (!('serial' in navigator)) return;
  if (state.busy) return;
  let port = null;
  try {
    state.busy = true;
    $('#connectBtn').disabled = true;
    updateFlashButton();

    /* Only one of the two can hold the port. */
    if (mon.open) { log('Closing the serial monitor to free the port.', 'info'); await monClosePort(); }

    const t0 = performance.now();
    port = await pickPort({ allPorts });
    state.port = port;
    state.lastPort = port;          // the monitor reuses this, no second dialog
    setStatus('busy', 'Connecting\u2026');

    /* ---------- Arduino Nano: reset into the bootloader and say hello ---------- */
    if (isAvr()) {
      const avr = new AvrFlasher(port, { log });
      state.avr = avr;              // registered first, so a failed handshake still gets closed
      const info = await avr.handshake({ bauds: bootBauds() });
      const t3 = performance.now();
      state.connected = true;
      setStatus('ok', 'Connected');
      $('#connectBtn').textContent = 'Disconnect';
      setReadout({ chip: info.chip, adapter: 'USB serial', usb: usbId(port),
        mac: `${info.bootloader === 'old' ? 'Old' : 'New'} \u00b7 ${info.baud} baud`, flash: `${info.flashKB} KB` });
      log(`Connected to an ${info.chip} (signature ${info.signature}) \u2014 ${info.bootloader} bootloader at ${info.baud} baud.`, 'ok');
      log(`port + handshake ${(t3 - t0) | 0} ms`, 'info');
      if ($('#bootSelect').value === 'auto' && info.baud !== bootBauds()[0])
        log(`Tip: set Bootloader to "${info.bootloader === 'old' ? 'Old' : 'New'} (${info.baud})" to connect faster next time.`, 'info');
      toast(`${dev()} connected`);
      return;
    }

    const t1 = performance.now();
    const { ESPLoader, Transport } = await loadEsptool();
    const t2 = performance.now();

    const transport = new Transport(port, false);   // tracing off — it floods the console
    state.transport = transport;                    // register BEFORE main() so a
    const baud = parseInt($('#baudSelect').value, 10) || 115200;   // failed handshake
    const loader = new ESPLoader({ transport, baudrate: baud,      // can still be cleaned up
      romBaudrate: 115200, terminal: espTerminal });
    state.esp = loader;
    const chip = await loader.main();
    const t3 = performance.now();

    /* Report connected straight away. Reading the MAC is another ROM round trip
       and nobody should be made to wait through it. */
    state.connected = true;
    setStatus('ok', 'Connected');
    $('#connectBtn').textContent = 'Disconnect';
    setReadout({ chip, adapter: 'USB serial', usb: usbId(port), mac: 'reading\u2026', flash: 'read on flash' });
    log(`Connected to ${chip}.`, 'ok');
    log(`port ${(t1 - t0) | 0} ms \u00b7 library ${(t2 - t1) | 0} ms \u00b7 handshake ${(t3 - t2) | 0} ms`, 'info');
    toast(`${dev()} connected`);

    loader.chip.readMac(loader)
      .then((mac) => { if (state.esp === loader) $('#roMac').textContent = mac || '\u2014'; })
      .catch(() => { if (state.esp === loader) $('#roMac').textContent = '\u2014'; });
  } catch (err) {
    const msg = err?.message || String(err);
    log(msg, 'err');
    const hint = explainConnectError(msg);
    if (hint) log(hint, 'warn');
    await hardClose();                 // always leaves the port closed and unlocked
    setStatus('error', 'Not connected');
    toast(msg, 'error');
  } finally {
    state.busy = false;
    $('#connectBtn').disabled = false;
    updateFlashButton();
  }
}

async function hardClose() {
  const port = state.port;
  try { await withTimeout(state.transport?.disconnect(), 1200); } catch (_) {}
  try { await withTimeout(state.avr?.close(), 1200); } catch (_) {}
  await forceClosePort(port);
  state.esp = null; state.transport = null; state.avr = null; state.port = null;
  state.connected = false;
  state.lastFlashOk = false;
  $('#connectBtn').textContent = `Connect a ${dev()}`;
  setStatus('idle', 'Not connected');
  setReadout({ chip: 'Not connected', adapter: '—', usb: '—', mac: '—', flash: '—' });
  updateFlashButton();
}

/* ---------- flashing ---------- */
function syncNavButtons() {
  const c = $('#navConnect'), f = $('#navFlash');
  if (!c) return;
  const supported = 'serial' in navigator;
  c.disabled = !supported || (state.busy && !state.connected);
  c.classList.toggle('is-on', state.connected);
  c.querySelector('span').textContent = state.connected ? 'Disconnect' : (state.busy ? 'Connecting\u2026' : `Connect ${dev()}`);
  c.title = state.connected ? `Disconnect the ${dev()}` : `Plug in the ${dev()}, then press Connect`;
  f.disabled = !state.connected || state.busy;
  f.querySelector('span').textContent = state.flashing ? 'Flashing\u2026' : 'Flash';
  f.title = !state.connected ? `Connect a ${dev()} first` : $('#flashHint')?.textContent || 'Flash';
}

function updateFlashButton() {
  updateJourney();
  const pending = !!state.selected && !state.custom && codeMode(state.selected) === 'pending';
  const tableMissing = !!state.selected && !state.custom && !pending && needsTable(state.selected) && !state.table;
  const ready = state.connected && (state.selected || state.custom) && !pending && !tableMissing && !state.busy;
  $('#flashBtn').disabled = !ready;
  $('#flashHint').textContent = !state.connected
    ? `Connect a ${dev()} to begin.`
    : !(state.selected || state.custom)
      ? 'Pick an activity, or drop your own build below.'
      : pending
        ? 'Checking which program this activity uses…'
      : tableMissing
        ? 'Pick your table above — each table has its own program.'
        : `Ready to write${state.table && !state.custom ? ` to ${tableName(state.table)}` : ''}.`;
  syncNavButtons();
}

function setProgress(done, total, label) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  $('#progressBar').style.width = pct + '%';
  $('#progressPct').textContent = pct + '%';
  $('#progressLabel').textContent = label || '';
}

/* 'no-store' re-downloaded the same build on all fifteen flashes of a period.
   'no-cache' still revalidates, so a fresh build is never missed, but an
   unchanged file comes back as a 304. */
const _binCache = new Map();

function prefetchBinary(path) {
  const url = path.startsWith('/') ? path.slice(1) : path;
  if (_binCache.has(url)) return _binCache.get(url);
  const p = fetch(url, { cache: 'no-cache' }).then(async (res) => {
    if (res.status === 404 || res.status === 403) {
      const e = new Error(`No build uploaded at ${path}. Put a firmware.bin in that folder, or pick another table.`);
      e.code = 'NO_BUILD'; e.path = path;
      throw e;
    }
    if (!res.ok) throw new Error(`Firmware file not found at ${url} (HTTP ${res.status}).`);
    return new Uint8Array(await res.arrayBuffer());
  });
  p.catch(() => { _binCache.delete(url); });   // never cache a failure
  _binCache.set(url, p);
  return p;
}

async function fetchBinary(path) {
  return prefetchBinary(path);
}

/* ==========================================================================
   SERIAL MONITOR
   Runs on the plain Web Serial port, with no esptool in the way. Only one of
   the two can hold the port at a time, so opening either closes the other.
   ========================================================================== */
const mon = {
  port: null, reader: null, readTask: null,
  open: false, closing: false, tail: '',
};

/* Keyword values in the markup, real characters here — nothing to escape. */
const MON_EOL = { nl: '\n', cr: '\r', crlf: '\r\n', none: '' };

const monOut = $('#monOut');
let _monPending = [];
let _monQueued = false;

function monLog(text, kind = 'out') {
  _monPending.push([text, kind, stamp()]);
  if (_monQueued) return;
  _monQueued = true;
  requestAnimationFrame(monFlush);
}

function monFlush() {
  _monQueued = false;
  if (!_monPending.length) return;
  if (monOut.dataset.empty === 'true') { monOut.textContent = ''; monOut.dataset.empty = 'false'; }
  /* Stay pinned to the bottom only if the reader already was — otherwise a
     teacher scrolling back through output gets yanked away mid-sentence. */
  const pinned = monOut.scrollHeight - monOut.scrollTop - monOut.clientHeight < 40;
  const frag = document.createDocumentFragment();
  for (const [text, kind, ts] of _monPending) {
    const el = document.createElement('span');
    el.className = `mline mline--${kind}`;
    const t = document.createElement('span');
    t.className = 'mline__t';
    t.textContent = ts;
    el.append(t, document.createTextNode(text));
    frag.append(el);
  }
  _monPending.length = 0;
  monOut.append(frag);
  while (monOut.childElementCount > 800) monOut.firstElementChild.remove();
  if (pinned) monOut.scrollTop = monOut.scrollHeight;
}

/* Serial arrives in arbitrary chunks, so hold the unterminated tail back until
   its newline turns up rather than printing half a line. */
function monFeed(chunk) {
  mon.tail += chunk;
  const parts = mon.tail.split(/\r\n|\n|\r/);
  mon.tail = parts.pop();
  for (const line of parts) monLog(line, 'out');
  if (mon.tail.length > 4096) { monLog(mon.tail, 'out'); mon.tail = ''; }
}

function monSetOpen(isOpen) {
  mon.open = isOpen;
  $('#monState').textContent = isOpen ? `open · ${$('#monBaud').value}` : 'closed';
  $('#monToggle').textContent = isOpen ? 'Close' : 'Open';
  /* Baud only bites at open time, so it locks while running. The line ending is
     just a preference — it stays editable either way. */
  $('#monBaud').disabled = isOpen;
  $('#monReset').disabled = !isOpen;
  $('#monInput').disabled = !isOpen;
  $('#monSend').disabled = !isOpen;
  $('#monInput').placeholder = isOpen ? `Send a line to the ${dev()}…` : 'Press Open first…';
}

async function monOpenPort({ silent = false } = {}) {
  if (mon.open || mon.closing) return;
  if (!('serial' in navigator)) {
    monLog('This browser has no Web Serial. Use Chrome, Edge or Opera on a desktop.', 'err');
    return;
  }

  /* esptool and the monitor cannot share a port. */
  if (state.connected) {
    monLog('Closing the flasher connection first…', 'sys');
    await hardClose();
  }

  const baudRate = parseInt($('#monBaud').value, 10) || 115200;
  try {
    /* Reuse the port already granted for this session so no second dialog
       appears between flashing and watching the output. */
    const port = state.lastPort || await pickPort();
    await port.open({ baudRate, bufferSize: 4096 });
    /* Leave both lines idle: asserting DTR/RTS on open holds some boards in
       reset or drops them into the bootloader. */
    try { await port.setSignals({ dataTerminalReady: false, requestToSend: false }); } catch (_) {}

    mon.port = port;
    state.lastPort = port;
    mon.tail = '';
    monSetOpen(true);
    monLog(`Monitor open at ${baudRate} baud.`, 'sys');

    mon.readTask = monRead(port);
  } catch (err) {
    const msg = err?.message || String(err);
    monSetOpen(false);
    if (silent) return;
    if (/No port selected|NotFoundError/i.test(msg)) {
      monLog(`No port picked. Press Open again and choose the ${dev()} from the list.`, 'sys');
      return;
    }
    monLog(msg, 'err');
    toast(msg, 'error');
  }
}

async function monRead(port) {
  const dec = new TextDecoder();
  try {
    mon.reader = port.readable.getReader();
    for (;;) {
      const { value, done } = await mon.reader.read();
      if (done) break;
      if (value) monFeed(dec.decode(value, { stream: true }));
    }
  } catch (err) {
    if (!mon.closing) monLog(err?.message || String(err), 'err');
  } finally {
    try { mon.reader?.releaseLock(); } catch (_) {}
    mon.reader = null;
  }
}

async function monClosePort({ silent = false } = {}) {
  if (!mon.open || mon.closing) return;
  mon.closing = true;
  try {
    if (mon.tail) { monLog(mon.tail, 'out'); mon.tail = ''; }
    try { await mon.reader?.cancel(); } catch (_) {}
    try { await mon.readTask; } catch (_) {}
    await forceClosePort(mon.port);
    if (!silent) monLog('Monitor closed.', 'sys');
  } finally {
    mon.port = null; mon.readTask = null;
    mon.closing = false;
    monSetOpen(false);
  }
}

async function monSendLine() {
  if (!mon.open || !mon.port?.writable) return;
  const input = $('#monInput');
  const text = input.value;
  if (!text) return;
  const eol = MON_EOL[$('#monEol').value] ?? '\n';
  let writer;
  try {
    writer = mon.port.writable.getWriter();
    await writer.write(new TextEncoder().encode(text + eol));
    monLog(`> ${text}`, 'sent');
    input.value = '';
  } catch (err) {
    monLog(err?.message || String(err), 'err');
  } finally {
    try { writer?.releaseLock(); } catch (_) {}
  }
}

/* RTS drives EN on a Coggy, so pulsing it restarts the sketch without anyone
   reaching behind the board for the button. On a Nano it is DTR that reaches
   RESET (through a capacitor), so the Nano gets a DTR pulse instead. */
async function monResetBoard() {
  if (!mon.open || !mon.port) return;
  const pin = isAvr() ? 'dataTerminalReady' : 'requestToSend';
  try {
    await mon.port.setSignals({ dataTerminalReady: false, requestToSend: false, [pin]: true });
    await new Promise((r) => setTimeout(r, 120));
    await mon.port.setSignals({ dataTerminalReady: false, requestToSend: false });
    monLog('Board reset.', 'sys');
  } catch (err) {
    monLog(err?.message || String(err), 'err');
  }
}

function toBinaryString(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return s;
}

async function flashEsp() {
  const parts = [];
  if (state.custom) {
    parts.push({ data: toBinaryString(state.custom.bytes), address: parseInt($('#customOffset').value, 16) || 0x10000 });
    log(`Using uploaded file ${state.custom.name}.`, 'info');
  } else {
    const defs = partsOf(state.selected);
    for (const p of defs) {
      const path = resolvePath(p.file);
      const bytes = await fetchBinary(path);
      fxCheckCancel();
      parts.push({ data: toBinaryString(bytes), address: parseInt(p.offset, 16) });
      log(`Loaded ${state.selected.code}${state.table ? ` · ${tableName(state.table)}` : ''} → ${p.offset} (${bytes.length} bytes).`, 'info');
    }
  }
  fxCheckCancel();
  if ($('#eraseAll').checked) log('Erasing the whole flash first — this takes a few seconds.', 'warn');
  fxBegin(parts.map((p) => p.data.length));
  if ($('#eraseAll').checked) fx.touched = true;     // the erase runs first, inside writeFlash

  await state.esp.writeFlash({
    fileArray: parts,
    flashSize: 'keep', flashMode: 'keep', flashFreq: 'keep',
    eraseAll: $('#eraseAll').checked,
    compress: true,
    reportProgress: (i, written, total) => {
      fx.touched = true;               // flash_begin has already cleared this part's space
      fxCheckCancel();                 // stops between blocks, never in the middle of one
      setProgress(written, total, `part ${i + 1} · ${written} / ${total}`);
      fxPart(i, written, total);
    },
  });
  fxSet(100);
  fxStage('restart');
  try { await state.esp.after(); } catch (_) {}
  return parts.reduce((n, p) => n + p.data.length, 0);
}

/* A downloaded Nano build is the text of a .hex file; a dropped one may also
   be a raw .bin. Either way, end up with the bytes to write from address 0. */
function avrImage(bytes, name) {
  if (/\.bin$/i.test(name || '')) return bytes;
  return parseIntelHex(new TextDecoder().decode(bytes));
}

function checkAvrSize(image, name) {
  const max = BOARD().maxBytes || 30720;
  if (image.length <= max) return;
  const e = new Error(/with_bootloader/i.test(name || '') || image.length > 0x7800
    ? `${name || 'This file'} is ${image.length} bytes and reaches into the bootloader. Use the plain .hex from `
      + 'Arduino IDE → Sketch → Export Compiled Binary, not the "with_bootloader" one.'
    : `The program is ${image.length} bytes, but a Nano only has room for ${max}.`);
  e.code = 'TOO_BIG';
  throw e;
}

/* Arduino Nano: same pop-up and progress as the ESP32, through avr-flasher.js.
   Writing fills the bar to 88 %, reading it back for the check fills the rest. */
async function flashAvr() {
  let image, name;
  if (state.custom) {
    image = state.custom.image; name = state.custom.name;
    log(`Using uploaded file ${name}.`, 'info');
  } else {
    const p = partsOf(state.selected)[0];
    const path = resolvePath(p.file);
    const bytes = await fetchBinary(path);
    fxCheckCancel();
    name = path.split('/').pop();
    image = avrImage(bytes, name);
    log(`Loaded ${state.selected.code}${needsTable(state.selected) && state.table ? ` · ${tableName(state.table)}` : ''} — ${image.length} bytes of program.`, 'info');
  }
  checkAvrSize(image, name);
  fxCheckCancel();
  fxBegin([image.length]);
  let verifying = false;
  await state.avr.flash(image, {
    cancelCheck: fxCheckCancel,
    onProgress: (phase, done, total) => {
      fx.touched = true;
      if (phase === 'write') {
        fx.span = [0, 88];
        setProgress(done, total, `writing · ${done} / ${total}`);
        fxPart(0, done, total);
      } else {
        if (!verifying) { verifying = true; log('Written. Reading it back to check every byte…', 'info'); }
        fx.span = [88, 100];
        setProgress(done, total, `checking · ${done} / ${total}`);
        fxPart(0, done, total, 'Checking');
      }
    },
  });
  log('Every byte checked — the Nano holds exactly the program that was sent.', 'ok');
  fxSet(100);
  fxStage('restart');
  return image.length;
}

/* the console keeps the raw error; the pop-up gets the version a teacher can act on */
function explainFlashError(msg) {
  if (isAvr() && /bootloader did not answer|NO_BOOTLOADER/i.test(msg))
    return `The ${dev()} did not answer. Press Try again; if it keeps happening, change Bootloader in the Connection panel `
         + '(Old 57600 for most clones), close any other program using the port, and use a data cable.';
  if (isAvr() && /sync|refused a command|stopped answering/i.test(msg))
    return `The ${dev()} stopped answering partway. Press Try again. If it keeps happening, try another USB cable or port.`;
  if (isAvr() && /Check failed/i.test(msg))
    return msg;
  if (/head of packet|serial noise|corrupt|timed out|Timeout/i.test(msg))
    return 'The data stream broke up partway. The speed has been lowered one step — press Try again. '
         + 'If it keeps happening, use a shorter or different USB cable.';
  if (/disconnected|device has been lost|NetworkError|port is closed|not open/i.test(msg))
    return `The ${dev()} was unplugged or lost its connection. Plug it back in, press Connect, then Flash again.`;
  if (/Failed to fetch|NetworkError when attempting/i.test(msg))
    return 'The program could not be downloaded from the server. Check the lab network and try again.';
  return msg;
}

async function flash() {
  if (state.busy) return;
  state.busy = true;
  state.lastFlashOk = false;
  const fb = $('#flashBtn');
  fb.setAttribute('aria-busy', 'true');
  updateFlashButton();
  fxOpen();
  try {
    if (!state.custom) {
      $('#flashLabel').textContent = 'Checking the build…';
      await detectMode(state.selected);
      const missing = await missingBuildPaths(state.selected);
      if (missing.length) {
        fxClose();
        showMissing(state.selected, state.table, missing);
        return;                                  // finally{} puts the button back
      }
    }
    fxCheckCancel();
    state.flashing = true;
    $('#flashLabel').textContent = 'Writing…';
    updateFlashButton();
    $('#progressBar').classList.add('is-active');
    const t0 = performance.now();
    const written = isAvr() ? await flashAvr() : await flashEsp();
    const info = {
      name: state.custom ? state.custom.name : state.selected.name,
      code: state.custom ? 'Custom build' : state.selected.code,
      table: state.custom ? 'Not needed'
        : !needsTable(state.selected) ? 'All tables (universal)' : tableName(state.table),
      bytes: written,
      secs: (performance.now() - t0) / 1000,
    };
    $('#progressBar').classList.remove('is-active');
    setProgress(1, 1, 'Written');
    log(`Flash complete. The ${dev()} is restarting.`, 'ok');
    state.flashing = false;
    if ($('#monAfter').checked) {
      log('Handing the port to the serial monitor\u2026', 'info');
      await hardClose();                  // esptool must let go first
      await monOpenPort();
    }
    state.lastFlashOk = true;
    showFlashDone(info);
  } catch (err) {
    $('#progressBar').classList.remove('is-active');
    if (err?.code === 'CANCELLED') {
      setProgress(0, 1, 'Cancelled');
      log(fx.touched ? `Upload cancelled. The ${dev()} is only partly written, so flash it again before it is used.`
                     : 'Upload cancelled before anything was written.', 'warn');
      fxCancelled();
      return;
    }
    if (err?.code === 'NO_BUILD' && state.selected && !state.custom) {
      setProgress(0, 1, '');
      fxClose();
      showMissing(state.selected, state.table, [err.path]);
      return;
    }
    const msg = err.message || String(err);
    log(msg, 'err');
    if (!isAvr() && /head of packet|serial noise|corrupt|timed out|Timeout/i.test(msg)) {
      log('The data stream broke up. Drop the transfer speed one step and flash again; '
        + 'if it keeps happening, try a shorter or different USB cable.', 'warn');
      const sel = $('#baudSelect');
      if (sel.selectedIndex < sel.options.length - 1) {
        const slower = [...sel.options].map(o => +o.value).filter(v => v < +sel.value).sort((a, b) => b - a)[0];
        if (slower) { sel.value = String(slower); log(`Speed lowered to ${slower}. Reconnect and try again.`, 'info'); }
      }
    }
    fxFail(explainFlashError(msg));
  } finally {
    state.busy = false;
    state.flashing = false;
    fb.removeAttribute('aria-busy');
    $('#flashLabel').textContent = `Flash the ${dev()}`;
    updateFlashButton();
  }
}

/* ---------- custom file ---------- */
function wireDrop() {
  const zone = $('#drop'), input = $('#dropInput');
  /* ESP32 takes a .bin; a Nano takes the .hex from the Arduino IDE (or a raw .bin) */
  const accept = async (file) => {
    const ext = file.name.split('.').pop().toLowerCase();
    const okExt = isAvr() ? ['hex', 'bin'] : ['bin'];
    if (!okExt.includes(ext)) {
      toast(isAvr() ? 'A Nano needs the .hex file from Arduino IDE → Export Compiled Binary'
                    : 'Only .bin files can be flashed onto an ESP32', 'error');
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    let image = bytes;
    if (isAvr()) {
      try { image = avrImage(bytes, file.name); checkAvrSize(image, file.name); }
      catch (err) { toast(err.message, 'error'); log(err.message, 'err'); return; }
    }
    state.custom = { name: file.name, bytes, image, board: state.board, wiring: parseWiringFromBin(image) };
    state.selected = null;
    $('#targetName').textContent = file.name;
    $('#targetMeta').textContent = `Uploaded build · ${BOARD().label} · ${(image.length / 1024).toFixed(1)} KB`;
    $('#targetIco').innerHTML = ICON_FILE;
    $('#customOffsetRow').hidden = isAvr();
    state.lastFlashOk = false;
    markSelected();
    renderTables();
    updateFlashButton();
    log(`Staged ${file.name} (${bytes.length} bytes).`, 'info');
    log(state.custom.wiring
      ? `Wiring found inside ${file.name}: ${state.custom.wiring.pins.length} connections. Press Wiring to see them.`
      : `No wiring label inside ${file.name} — add COGGY_WIRING(…) to the sketch to get one.`,
      state.custom.wiring ? 'ok' : 'info');
    syncTargetWire();
  };
  zone.addEventListener('click', () => input.click());
  input.addEventListener('change', () => input.files[0] && accept(input.files[0]));
  ['dragenter', 'dragover'].forEach((e) => zone.addEventListener(e, (ev) => { ev.preventDefault(); zone.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((e) => zone.addEventListener(e, (ev) => { ev.preventDefault(); zone.classList.remove('is-over'); }));
  zone.addEventListener('drop', (ev) => ev.dataTransfer.files[0] && accept(ev.dataTransfer.files[0]));
}

/* ---------- routing ---------- */
/* ---------- activity finder: global + hero search ---------- */
function activityMatches(raw) {
  const q = raw.trim().toLowerCase();
  if (!q) return [];
  return allActivities().filter((a) =>
    [a.code, a.name, a.description, a.category, a.label, ...(a.components || []), ...Object.values(a.names || {})]
      .join(' ').toLowerCase().includes(q)
  ).slice(0, 8);
}

/* Open the flasher with an activity pre-selected — works from any page.
   An activity the current board has no firmware for switches the board first. */
function openActivity(a) {
  if (!supports(a)) {
    const to = BOARD_LIST.find((b) => supports(a, b.id));
    if (to) { setBoard(to.id).then(() => openActivity(a)); return; }
  }
  const goToFlash = !location.hash.startsWith('#/flash');

  if (a.soon) {
    if (goToFlash) location.hash = '#/flash'; else route();
    log(`${a.code} is a placeholder — no firmware written for it yet.`, 'warn');
    toast(`${a.code} has no firmware yet.`, 'error');
    return;
  }

  // Clear the shelf filters so the chosen activity's card is visible, then select it.
  state.grade = 'all'; state.category = 'all'; state.query = '';
  if ($('#searchInput'))     $('#searchInput').value = '';
  if ($('#categoryFilter'))  $('#categoryFilter').value = 'all';
  renderRail();
  renderCards();
  select(a);                       // loads it into the Write-firmware panel, ready to flash

  if (goToFlash) location.hash = '#/flash'; else route();

  // Land on the chosen activity once the router's own scroll has settled,
  // so it's clearly in front of the teacher and selected for flashing.
  setTimeout(() => {
    ($('.card[aria-selected="true"]') || $('#targetName'))
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 80);
}

/* Wire one search box and its results panel. Reused by the masthead and hero. */
function wireSearch(input, panel) {
  if (!input || !panel) return;
  let items = [], active = -1;

  const close = () => {
    panel.hidden = true; panel.innerHTML = '';
    input.setAttribute('aria-expanded', 'false'); active = -1;
  };

  const paint = () => {
    items = activityMatches(input.value);
    if (!input.value.trim()) { close(); return; }
    panel.innerHTML = '';

    if (!items.length) {
      const em = document.createElement('div');
      em.className = 'srch__empty';
      em.textContent = `No activity matches “${input.value.trim()}”.`;
      panel.append(em);
    } else {
      items.forEach((a) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'srch__row' + (a.soon ? ' is-soon' : '');
        row.setAttribute('role', 'option');
        if (a.color) row.style.setProperty('--gc', a.color);
        row.innerHTML =
          '<span class="srch__dot" aria-hidden="true"></span>' +
          '<span class="srch__body"><span class="srch__name"></span>' +
          '<span class="srch__meta"></span></span>' +
          '<span class="srch__go"></span>';
        row.querySelector('.srch__name').textContent = a.name;
        row.querySelector('.srch__meta').textContent =
          `${a.label || 'Class ' + a.grade}${a.category ? ' · ' + a.category : ''}`;
        row.querySelector('.srch__go').textContent = a.soon ? 'soon' : 'Flash →';
        row.addEventListener('mousedown', (e) => e.preventDefault()); // keep input focus
        row.addEventListener('click', () => { openActivity(a); input.value = ''; close(); });
        panel.append(row);
      });
    }
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    active = -1;
  };

  const move = (dir) => {
    const rows = [...panel.querySelectorAll('.srch__row')];
    if (!rows.length) return;
    active = (active + dir + rows.length) % rows.length;
    rows.forEach((r, i) => r.classList.toggle('is-active', i === active));
    rows[active].scrollIntoView({ block: 'nearest' });
  };

  input.addEventListener('input', paint);
  input.addEventListener('focus', () => { if (input.value.trim()) paint(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') {
      const pick = active >= 0 ? items[active] : items[0];
      if (pick) { e.preventDefault(); openActivity(pick); input.value = ''; close(); }
    } else if (e.key === 'Escape') { close(); input.blur(); }
  });

  document.addEventListener('click', (e) => {
    if (e.target === input) return;
    if (!input.closest('.navsearch, .herosearch')?.contains(e.target)) close();
  });
}

/* ---------- Flasher access: sign in with an email from js/access.js ---------- */
const ACCESS = window.COGGY_ACCESS || { enabled: false };
const ACCESS_KEY = 'coggy.access.email';
const ACCESS_VIA = 'coggy.access.via';                 // 'google' or 'email'
const GOOGLE_ID = String(ACCESS.googleClientId || '').trim();
const cleanEmail = (e) => String(e || '').trim().toLowerCase();
function emailAllowed(email) {
  const e = cleanEmail(email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return false;
  if ((ACCESS.emails || []).some((x) => cleanEmail(x) === e)) return true;
  return (ACCESS.domains || []).some((d) => { d = cleanEmail(d); return d && e.endsWith(d.startsWith('@') ? d : '@' + d); });
}
/* idle sign-out: the last time anyone used the page is kept in localStorage,
   so it is shared by every open tab and survives a reload */
const ACCESS_SEEN = 'coggy.access.seen';
const IDLE_MS = Math.max(0, Number(ACCESS.idleMinutes ?? 10)) * 60 * 1000;
const idleExpired = () => IDLE_MS > 0 && Date.now() - (Number(store.get(ACCESS_SEEN)) || 0) > IDLE_MS;
/* re-checked against the list every time, so removing an email locks it out */
const signedIn = () => !ACCESS.enabled || (emailAllowed(store.get(ACCESS_KEY))
  && (!GOOGLE_ID || store.get(ACCESS_VIA) === 'google')        // with Google on, a typed email isn't enough
  && !idleExpired());

/* ---- Google sign-in (Google Identity Services) ---- */
let _gReady = false;
function whenGoogle(cb, tries = 0) {
  if (window.google?.accounts?.id) return cb();
  if (tries > 100) {                                            // ~10 s: blocked or offline
    $('#googleWait').textContent = 'Google sign-in could not load. Check the internet connection, or allow accounts.google.com, then reload the page.';
    return;
  }
  setTimeout(() => whenGoogle(cb, tries + 1), 100);
}
/* read the signed token Google hands back: who is it, and is the email verified? */
function googleProfile(jwt) {
  try {
    const part = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(atob(part).split('').map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''));
    return JSON.parse(json);
  } catch (_) { return null; }
}
function onGoogle(resp) {
  const p = googleProfile(resp?.credential);
  const ok = p && p.aud === GOOGLE_ID && /accounts\.google\.com$/.test(p.iss || '') && p.exp * 1000 > Date.now();
  if (!ok) { showSignInErr('Google sign-in did not finish. Please try again.'); return; }
  if (!p.email_verified) { denyAccess(p.email); return; }
  grantAccess(p.email, 'google', p.given_name || p.name);
}
function drawGoogleButton() {
  whenGoogle(() => {
    if (!_gReady) {
      google.accounts.id.initialize({ client_id: GOOGLE_ID, callback: onGoogle, auto_select: false,
        cancel_on_tap_outside: true, context: 'signin', ux_mode: 'popup' });
      _gReady = true;
    }
    const box = $('#googleBtn');
    box.innerHTML = '';
    const dark = document.documentElement.dataset.theme === 'dark';
    google.accounts.id.renderButton(box, { type: 'standard', theme: dark ? 'filled_black' : 'outline',
      size: 'large', text: 'signin_with', shape: 'pill', logo_alignment: 'left', width: 300 });
    $('#googleWait').hidden = true;
  });
}

function showSignInErr(msg) { $('#signInErr').textContent = msg; $('#signInErr').hidden = false; }
function denyAccess(email) {
  $('#signInBad').textContent = email || 'This account';
  $('#signIn').dataset.state = 'denied';
  $('#signInRetry').focus();
}
function grantAccess(email, via, firstName) {
  email = cleanEmail(email);
  if (!emailAllowed(email)) { denyAccess(email); return; }
  store.set(ACCESS_KEY, email);
  store.set(ACCESS_VIA, via);
  store.set(ACCESS_SEEN, String(Date.now()));
  closeSignIn(false);
  paintAccess();
  toast(firstName ? `Welcome, ${firstName}! Signed in as ${email}` : `Signed in as ${email}`, 'ok');
  const next = _afterSignIn; _afterSignIn = null;
  if (next) { next(); return; }
  if (!location.hash.startsWith('#/flash')) location.hash = '#/flash'; else route();
}

function paintAccess() {
  const b = $('#navSignOut');
  if (!b) return;
  const on = ACCESS.enabled && signedIn();
  b.hidden = !on;
  b.title = on ? `Signed in as ${store.get(ACCESS_KEY)}. Click to sign out.` : 'Sign out';
}

function openSignIn() {
  const m = $('#signIn');
  if (!m || !m.hidden) return;
  m.dataset.state = 'ask';
  $('#signInErr').hidden = true;
  $('#signInGoogle').hidden = !GOOGLE_ID;
  $('#signInForm').hidden = !!GOOGLE_ID;
  $('#signInLede').textContent = GOOGLE_ID
    ? 'Sign in with the Google account CognoSpace registered for you.'
    : 'Enter the email address CognoSpace registered for you.';
  m.hidden = false;
  document.body.style.overflow = 'hidden';
  if (GOOGLE_ID) drawGoogleButton();
  else setTimeout(() => $('#signInEmail').focus(), 50);
}
function closeSignIn(toHome = true) {
  const m = $('#signIn');
  m.hidden = true;
  document.body.style.overflow = '';
  if (toHome) _afterSignIn = null;                 // closed without signing in
  if (toHome && !signedIn() && location.hash.startsWith('#/flash')) location.hash = '#/';
}
/* the gate: true = go ahead; false = the sign-in pop-up is showing instead */
let _afterSignIn = null;     // what to do once the sign-in succeeds (e.g. open the Drivers pop-up)
function requireAccess(then = null) {
  if (signedIn()) return true;
  _afterSignIn = then;
  openSignIn();
  return false;
}

function wireSignIn() {
  const m = $('#signIn');
  if (!m) return;
  $('#signInForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (GOOGLE_ID) return;                       // Google is on: typed emails aren't accepted
    const email = cleanEmail($('#signInEmail').value);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      showSignInErr('Type a full email address, like name@school.com.');
      return;
    }
    $('#signInErr').hidden = true;
    grantAccess(email, 'email');
  });
  $('#signInRetry').addEventListener('click', () => {
    m.dataset.state = 'ask';
    $('#signInErr').hidden = true;
    if (GOOGLE_ID) { drawGoogleButton(); return; }   // Google shows its account chooser again
    $('#signInEmail').select();
    $('#signInEmail').focus();
  });
  m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeSignIn(true); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) closeSignIn(true); });
  $('#navSignOut')?.addEventListener('click', () => {
    if (state.busy) { toast('Wait for the current job to finish first.', 'error'); return; }
    signOut('Signed out.');
  });
  wireIdleSignOut();
  paintAccess();
}

async function signOut(message) {
  if (state.connected) { try { await hardClose(); } catch (_) {} }
  try { [ACCESS_KEY, ACCESS_VIA, ACCESS_SEEN].forEach((k) => localStorage.removeItem(k)); } catch (_) {}
  try { window.google?.accounts?.id?.disableAutoSelect(); } catch (_) {}
  paintAccess();
  toast(message, 'ok');
  if (location.hash.startsWith('#/flash')) location.hash = '#/';
}

/* sign out after ACCESS.idleMinutes with no clicks, keys, touches or scrolling */
function wireIdleSignOut() {
  if (!ACCESS.enabled || !IDLE_MS) return;
  const hasLogin = () => !!store.get(ACCESS_KEY);
  /* came back to the page after the time ran out: clear the old sign-in */
  if (hasLogin() && idleExpired()) {
    try { [ACCESS_KEY, ACCESS_VIA, ACCESS_SEEN].forEach((k) => localStorage.removeItem(k)); } catch (_) {}
  }
  let last = 0;
  const seen = () => {
    const now = Date.now();
    if (now - last < 5000 || !hasLogin() || idleExpired()) return;   // write at most every 5 s
    last = now;
    store.set(ACCESS_SEEN, String(now));
  };
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'scroll', 'touchstart'].forEach((ev) =>
    window.addEventListener(ev, seen, { passive: true, capture: true }));
  const check = () => {
    if (!hasLogin()) return;
    if (state.busy) { store.set(ACCESS_SEEN, String(Date.now())); return; }   // never cut off an upload
    if (idleExpired()) {
      const mins = Math.round(IDLE_MS / 60000);
      signOut(`Signed out after ${mins} minute${mins === 1 ? '' : 's'} with no activity. Sign in again to continue.`);
    }
  };
  setInterval(check, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  /* another tab signed in or out: keep the navbar button in step */
  window.addEventListener('storage', (e) => {
    if (e.key !== ACCESS_KEY) return;
    paintAccess();
    if (!signedIn() && location.hash.startsWith('#/flash')) location.hash = '#/';
  });
}

function route() {
  let flashing = location.hash.startsWith('#/flash');
  if (flashing && !signedIn()) { flashing = false; openSignIn(); }   // locked: stay on Home behind the pop-up
  $('#viewHome').hidden = flashing;
  $('#viewFlash').hidden = !flashing;
  $('#statusPill').hidden = !flashing;
  document.body.dataset.view = flashing ? 'flash' : 'home';
  if (!flashing && location.hash && location.hash !== '#/') {
    document.querySelector(location.hash)?.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }
}
window.addEventListener('hashchange', route);

/* Lets the Sparky chat (outside this module) read the shelf and open an activity. */
window.CoggyApp = {
  activities: () => allActivities(),
  board: () => ({ ...BOARD() }),
  boards: () => BOARD_LIST.map((b) => ({ ...b })),
  setBoard: (id) => setBoard(id),
  /* the activities the picked board shows, and whether one runs on a board */
  shelf: () => shelf(),
  supports: (code, boardId = state.board) => supports(allActivities().find((x) => x.code === code), boardId),
  openActivity: (code) => { const a = allActivities().find((x) => x.code === code); if (a) openActivity(a); return !!a; },
  /* For Sparky: is the code on the server, and for table wise code, on which tables? */
  codeStatus: async (code) => {
    const a = allActivities().find((x) => x.code === code);
    if (!a) return null;
    const total = TABLES.filter((t) => t.name !== 'NA').length;
    if (a.soon) return { soon: true, type: declaredType(a), ready: false, tables: [], total };
    if (codeMode(a) === 'universal') {
      const files = rawFiles(a);
      const ready = files.length ? (await Promise.all(files.map((f) => buildExists(universalPath(f))))).every(Boolean) : false;
      return { soon: false, type: 'universal', ready, tables: [], total };
    }
    const found = await pooled(TABLES, 6, (t) => buildExists(tablePathFor(a, t.id)));
    const tables = TABLES.filter((_, i) => found[i]);
    return { soon: false, type: 'table', ready: tables.length > 0, tables, total: Math.max(total, tables.length) };
  },
};

/* ==========================================================================
   v2 — icons, wiring sheets, flash-done pop-up, journey strip, landing extras
   ========================================================================== */
const svg = (inner) => `<svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
const CAT_ICON = {
  'Mechatronics':       '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  'IoT/Automation':     '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
  'AI':                 '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
  'Educator Resources': '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7M8 11h5"/>',
};
const catIcon = (c) => svg(CAT_ICON[c] || CAT_ICON.Mechatronics);
/* the activity's own icon, picked from its name (js/activity-icons.js); module icon if none fits */
const actIcon = (a) => { const d = window.COGGY_ICONS?.svgFor?.(a); return d ? svg(d) : catIcon(a?.category); };
const ICON_PLUG = svg('<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>');
const ICON_WIFI = svg('<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>');
const ICON_CHIP = svg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>');
const ICON_FILE = svg('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>');

/* ---------- Wi-Fi credentials ----------
   Shown only when the catalogue says  wifiDetails: true  for the activity,
   and only for boards with Wi-Fi (wifi: false in settings.js hides it). */
const hasWifi = (a) => !!a && !a.soon && a.codeType !== 'universal' && a.wifiDetails === true && BOARD().wifi !== false;
let _wifiCur = { ssid: '', password: '', ip: '' }, _wifiShown = false, _wifiAct = null;

/* "Home_MS_{table}" -> "Home_MS_PI" for T1 (Pi). */
const wifiSsidFor = (a, tableId) => {
  const t = TABLES.find((x) => x.id === tableId) || TABLES[0];
  return String(a.ssid || '').replace(/\{table\}/gi, String(t?.name || '').toUpperCase().replace(/\s+/g, '_'));
};

function paintWifiSsid() {
  const a = _wifiAct;
  _wifiCur.ssid = wifiSsidFor(a, $('#wifiTable').value);
  const ss = $('#wifiSsid');
  ss.textContent = _wifiCur.ssid || 'Not added yet';
  ss.classList.toggle('is-empty', !_wifiCur.ssid);
  $('#wifiCopySsid').hidden = !_wifiCur.ssid;
}

function paintWifiPass() {
  const p = _wifiCur.password, el = $('#wifiPass');
  el.textContent = !p ? 'Not added yet' : _wifiShown ? p : '\u2022'.repeat(Math.min(14, Math.max(8, p.length)));
  el.classList.toggle('is-empty', !p);
  $('#wifiReveal').hidden = !p;
  $('#wifiReveal').textContent = _wifiShown ? 'Hide' : 'Show';
  $('#wifiCopyPass').hidden = !p;
}

function openWifi(a) {
  _wifiAct = a;
  _wifiCur = { ssid: '', password: String(a.password || ''), ip: String(a.ip || '') };
  _wifiShown = false;
  const perTable = /\{table\}/i.test(a.ssid || '');
  const sel = $('#wifiTable');
  sel.innerHTML = TABLES.map((t) => `<option value="${t.id}">${t.id} \u00b7 ${t.name}</option>`).join('');
  sel.value = state.table || TABLES[0].id;
  $('#wifiTableRow').hidden = !perTable;
  $('#wifiModal .wifi').style.setProperty('--gc', a.color || 'var(--brand)');
  $('#wifiCode').textContent = a.code;
  $('#wifiTitle').textContent = a.name;
  paintWifiSsid();
  const url = !_wifiCur.ip ? '' : /^https?:\/\//i.test(_wifiCur.ip) ? _wifiCur.ip : `http://${_wifiCur.ip}`;
  $('#wifiIpRow').hidden = !url;
  $('#wifiIp').textContent = url;
  $('#wifiOpen').href = url || '#';
  const blank = !_wifiCur.ssid && !_wifiCur.password;
  const note = $('#wifiNote');
  note.textContent = a.wifiNote || (blank
    ? 'Not filled in yet. Add "ssid" and "password" to this activity in the catalogue block of index.html.' : '');
  note.hidden = !note.textContent;
  paintWifiPass();
  openModal('#wifiModal');
}

async function copyText(text, what) {
  try { await navigator.clipboard.writeText(text); toast(`${what} copied`); }
  catch (_) { toast(`Could not copy the ${what.toLowerCase()}`, 'error'); }
}

const TRACK_INFO = {
  'Mechatronics':       { color: '#F5821E', blurb: 'Sensors, buzzers, displays and motors — the builds every class starts with.' },
  'IoT/Automation':     { color: '#2E8BC0', blurb: 'Wi-Fi, web servers and cloud dashboards, straight from the Coggy.' },
  'AI':                 { color: '#8A5CD4', blurb: 'Datasets and machine learning, grounded in real sensor readings.' },
  'Educator Resources': { color: '#C2517F', blurb: 'Kit testers and tools for the person running the lab.' },
};

/* ---------- wiring sheets ----------
   One list per board in js/wiring.js. A board without its own list falls
   back to nothing (an ESP32 pin list would be wrong on a Nano). */
const WIRING = window.COGGY_WIRING || {};
const WIRING_BY_BOARD = { esp32: WIRING, nano: window.COGGY_WIRING_NANO || {} };
const wiringFor = (code) => (WIRING_BY_BOARD[state.board] || {})[code];
/* flow: which way the dot runs along the wire — 'in' part → Coggy, 'out' Coggy → part */
const WIRE_KINDS = {
  input:  { label: 'Digital input', color: '#2E8BC0', flow: 'in',   icon: '<path d="M3 12h12M10 7l5 5-5 5M20 4v16"/>' },
  analog: { label: 'Analog input',  color: '#22A183', flow: 'in',   icon: '<path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/>' },
  output: { label: 'Output',        color: '#F5821E', flow: 'out',  icon: '<path d="M4 4v16M8 12h12M15 7l5 5-5 5"/>' },
  pwm:    { label: 'PWM · servo',   color: '#D9487A', flow: 'out',  icon: '<path d="M2 16h4V8h4v8h4V8h4v8h4"/>' },
  i2c:    { label: 'I²C bus',       color: '#8A5CD4', flow: 'both', icon: '<path d="M4 8h16M4 16h16M8 5v6M16 13v6"/>' },
  motor:  { label: 'Motor driver',  color: '#5DA33E', flow: 'out',  icon: '<circle cx="12" cy="12" r="7"/><path d="M12 5v3M12 16v3M5 12h3M16 12h3"/>' },
  power:  { label: 'Power',         color: '#E0484B', flow: 'none', icon: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>' },
  ground: { label: 'Ground',        color: '#6B7280', flow: 'none', icon: '<path d="M12 3v8M5 11h14M8 15h8M11 19h2"/>' },
  setup:    { label: 'Pick on setup page', color: '#A16207', flow: 'none', icon: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8"/>' },
  wireless: { label: 'Wireless',    color: '#0EA5B7', flow: 'none', icon: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>' },
};

function wireRow(p, i) {
  const kindKey = WIRE_KINDS[p.kind] ? p.kind : 'input';
  const k = WIRE_KINDS[kindKey];
  const row = document.createElement('div');
  row.className = 'wrow';
  row.style.setProperty('--k', k.color);
  row.style.setProperty('--i', i);
  row.dataset.flow = k.flow;
  row.innerHTML = `<div class="wrow__part"><span class="wrow__ico">${svg(k.icon)}</span>
      <span class="wrow__txt"><span class="wrow__name"></span><span class="wrow__lead"></span></span></div>
    <div class="wrow__wire" aria-hidden="true"></div>
    <div class="wrow__pin"></div>`;
  row.querySelector('.wrow__name').textContent = p.part || '—';
  row.querySelector('.wrow__lead').textContent = p.lead ? `${p.lead} pin` : k.label;
  row.querySelector('.wrow__pin').textContent = p.pin || '—';
  row.title = `${p.part}${p.lead ? ' ' + p.lead : ''} → ${p.pin}  (${k.label})`;
  return { row, kindKey };
}

/* ---------- wiring read straight from the firmware ----------
   A sketch that uses CoggyWiring.h carries a readable label inside its .bin:
     <<COGGY-WIRING>>HC-SR04|TRIG|5|output;OLED|SDA|21|i2c;NOTE|...<<END-WIRING>>
   The flasher finds that label in the downloaded (or dropped) .bin and builds
   the wiring sheet from it, so the sheet always matches the code on the board. */
const WIRE_START = '<<COGGY-WIRING>>';
const WIRE_END = '<<END-WIRING>>';

function parseWiringFromBin(u8) {
  if (!u8 || !u8.length) return null;
  const text = toBinaryString(u8);
  const s = text.indexOf(WIRE_START);
  if (s < 0) return null;
  const e = text.indexOf(WIRE_END, s);
  if (e < 0) return null;
  const body = text.slice(s + WIRE_START.length, e);
  const pins = [];
  const notes = [];
  for (const raw of body.split(/[;\n]/)) {
    const row = raw.trim();
    if (!row) continue;
    const f = row.split('|').map((x) => x.trim());
    if (f[0].toUpperCase() === 'NOTE') { if (f[1]) notes.push(f.slice(1).join(' | ')); continue; }
    let [part, lead, pin, kind] = f;
    if (!part || !pin) continue;
    if (/^\d+$/.test(pin)) pin = isAvr() ? `D${pin}` : `GPIO ${pin}`;
    kind = (kind || '').toLowerCase();
    if (!WIRE_KINDS[kind]) kind = 'input';
    pins.push({ part, lead: lead || '', pin, kind });
  }
  return pins.length ? { pins, note: notes.join(' ') } : null;
}

/* Builds are identical across tables for wiring purposes, so read whichever
   table's build is on the server — this bench's first. */
async function wiringFromServer(a) {
  await detectMode(a);
  const defs = partsOf(a);
  const candidates = [];
  for (const p of defs) {
    if (!p.file) continue;
    if (!p.file.includes('{table}') || codeMode(a) === 'universal') { candidates.push({ path: universalPath(p.file), table: null }); continue; }
    const order = [state.table, ...TABLES.map((t) => t.id)].filter((v, i, arr) => v && arr.indexOf(v) === i);
    for (const id of order) candidates.push({ path: p.file.replaceAll('{table}', id), table: id });
  }
  for (const c of candidates) {
    if (!(await buildExists(c.path))) continue;
    try {
      let bytes = await prefetchBinary(c.path);
      if (/\.hex$/i.test(c.path)) bytes = parseIntelHex(new TextDecoder().decode(bytes));
      const sheet = parseWiringFromBin(bytes);
      if (sheet) return { sheet, table: c.table };
    } catch (_) {}
    /* a build exists but has no label: stop scanning, another table won't differ */
    if (c.table) return null;
  }
  return null;
}

let _wireToken = 0;

function renderSheet({ code, name, desc, color, sheet, source, where }) {
  const box = $('#wireModal .wire');
  box.style.setProperty('--gc', color || 'var(--brand)');
  $('#wireCode').textContent = code;
  $('#wireTitle').textContent = name;
  $('#wireDesc').textContent = desc || '';
  $('#wireDraft').hidden = !(source === 'manual' && window.COGGY_WIRING_DRAFT);
  $('#wireSrc').hidden = source !== 'firmware';

  const list = $('#wireList'), legend = $('#wireLegend'), note = $('#wireNote');
  list.innerHTML = ''; legend.innerHTML = '';

  if (source === 'loading') {
    list.innerHTML = '<div class="wire__empty wire__loading"><span class="wire__spin"></span>Reading the wiring from the firmware…</div>';
    legend.hidden = true; note.hidden = true;
    $('#wireCount').textContent = ''; $('#wirePrint').hidden = true;
    return;
  }

  if (sheet && sheet.none) {
    list.innerHTML = '<div class="wire__empty"><strong>Pin config not required</strong><span></span></div>';
    list.querySelector('span').textContent = sheet.none;
    legend.hidden = true; note.hidden = true;
    $('#wireCount').textContent = ''; $('#wirePrint').hidden = true;
    return;
  }

  if (!sheet || !sheet.pins?.length) {
    list.innerHTML = '<div class="wire__empty"><strong>No wiring sheet yet</strong>'
      + 'Add <code>COGGY_WIRING(…)</code> to the sketch and rebuild, or add a block for '
      + '<code></code> in the COGGY_WIRING list in index.html.</div>';
    list.querySelectorAll('code')[1].textContent = code;
    legend.hidden = true; note.hidden = true;
    $('#wireCount').textContent = ''; $('#wirePrint').hidden = true;
    return;
  }

  const used = [];
  sheet.pins.forEach((p, i) => {
    const { row, kindKey } = wireRow(p, i);
    if (!used.includes(kindKey)) used.push(kindKey);
    list.append(row);
  });
  for (const key of used) {
    const chip = document.createElement('span');
    chip.className = 'wkind';
    chip.style.setProperty('--k', WIRE_KINDS[key].color);
    chip.textContent = WIRE_KINDS[key].label;
    legend.append(chip);
  }
  const hint = document.createElement('small');
  hint.textContent = 'dots run the way the signal flows';
  legend.append(hint);
  legend.hidden = false;
  note.hidden = !sheet.note;
  note.textContent = sheet.note || '';
  const n = sheet.pins.length;
  $('#wireCount').textContent = `${n} ${n === 1 ? 'connection' : 'connections'} · `
    + (source === 'firmware' ? `read from the firmware${where ? ` (${where})` : ''}` : 'from the wiring list');
  $('#wirePrint').hidden = false;
}

async function openWiring(a) {
  const token = ++_wireToken;
  const base = { code: a.code, name: a.name, desc: a.description, color: a.color };
  renderSheet({ ...base, source: 'loading' });
  openModal('#wireModal');

  let found = null;
  try { found = await raceTimeout(wiringFromServer(a), 8000, 'wiring read'); } catch (_) {}
  if (token !== _wireToken) return;          // teacher opened another card meanwhile

  if (found) {
    renderSheet({ ...base, sheet: found.sheet, source: 'firmware', where: found.table ? tableName(found.table) : 'universal code' });
  } else {
    const manual = wiringFor(a.code);
    renderSheet({ ...base, sheet: manual, source: manual ? 'manual' : 'none' });
  }
}

function openWiringCustom() {
  if (!state.custom) return;
  _wireToken++;
  const sheet = state.custom.wiring;
  renderSheet({
    code: 'Custom build', name: state.custom.name,
    desc: sheet ? 'Wiring read from the file you dropped.' : '',
    sheet, source: sheet ? 'firmware' : 'none', where: 'dropped file',
  });
  openModal('#wireModal');
}

function syncTargetWire() {
  const btn = $('#targetWire');
  if (!btn) return;
  btn.hidden = !(state.selected || state.custom);
}

/* ---------- pop-up plumbing ---------- */
let _modalReturn = null;
function openModal(sel) {
  const m = $(sel);
  _modalReturn = document.activeElement;
  m.hidden = false;
  document.body.style.overflow = 'hidden';
  const f = m.querySelector('[data-autofocus]') || m.querySelector('.modal__x');
  f?.focus({ preventScroll: true });
}
function closeModal(m) {
  if (!m || m.hidden || m.dataset.closing) return;
  m.dataset.closing = '1';
  const finish = () => {
    m.hidden = true;
    delete m.dataset.closing;
    if (!document.querySelector('.modal:not([hidden])')) document.body.style.overflow = '';
    if (_modalReturn && document.contains(_modalReturn)) _modalReturn.focus?.({ preventScroll: true });
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
  else setTimeout(finish, 170);
}
function wireModals() {
  for (const id of ['#wireModal', '#doneModal', '#wifiModal']) {
    const m = $(id);
    m.addEventListener('click', (e) => {
      if (m.dataset.state === 'flashing') return;           // never close mid-upload
      if (e.target.closest('[data-close]')) closeModal(m);
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const id of ['#doneModal', '#wifiModal', '#wireModal']) if (!$(id).hidden) {
      if ($(id).dataset.state !== 'flashing') closeModal($(id));
      break;
    }
  });
  $('#wirePrint').addEventListener('click', () => window.print());
  $('#fxRetry').addEventListener('click', () => { if (state.connected && !state.busy) flash(); });
  $('#fxCancel').addEventListener('click', requestCancel);
  wireScene();
  /* leaving the page mid-upload would leave the Coggy half-written */
  window.addEventListener('beforeunload', (e) => {
    if ($('#doneModal').dataset.state === 'flashing' && !$('#doneModal').hidden) { e.preventDefault(); e.returnValue = ''; }
  });
  $('#wifiReveal').addEventListener('click', () => { _wifiShown = !_wifiShown; paintWifiPass(); });
  $('#wifiCopySsid').addEventListener('click', () => copyText(_wifiCur.ssid, 'Network name'));
  $('#wifiCopyPass').addEventListener('click', () => copyText(_wifiCur.password, 'Password'));
  $('#wifiCopyIp').addEventListener('click', () => copyText($('#wifiIp').textContent, 'Web address'));
  $('#wifiTable').addEventListener('change', paintWifiSsid);

  $('#doneDisconnect').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    $('#doneDiscLabel').textContent = 'Disconnecting…';
    try {
      if (mon.open) await monClosePort({ silent: true });
      if (state.connected) await hardClose();
      log(`${dev()} disconnected — safe to unplug.`, 'ok');
      toast(`${dev()} disconnected. Safe to unplug.`);
    } finally {
      btn.disabled = false;
      $('#doneDiscLabel').textContent = `Disconnect ${dev()}`;
      closeModal($('#doneModal'));
    }
  });
  $('#doneMonitor').addEventListener('click', async () => {
    closeModal($('#doneModal'));
    if (state.connected) await hardClose();
    await monOpenPort();
    $('#monOut').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

/* ---------- upload pop-up ----------
   Opens the moment Flash is pressed and stays up until the board is written:
   live percentage, the stage it is on, bytes and time left. On success the same
   pop-up turns into the "Upload complete" card; on failure it says why. */
const fx = { t0: 0, wStart: 0, weights: [], total: 0, shown: 0, target: 0, raf: 0, title: '',
             cancel: false, touched: false, said: new Set(), sayT: {}, name: '' };

/* ---------- cancelling ----------
   Cancel only raises a flag. The upload checks it between blocks, so the
   serial line is never cut in the middle of a command and the Coggy stays
   connected, ready for "Flash again". */
function fxCheckCancel() {
  if (!fx.cancel) return;
  const e = new Error('Upload cancelled');
  e.code = 'CANCELLED';
  throw e;
}

function requestCancel() {
  if ($('#doneModal').dataset.state !== 'flashing' || fx.cancel) return;
  fx.cancel = true;
  $('#fxCancel').disabled = true;
  $('#fxCancelLabel').textContent = 'Stopping…';
  $('#fxScene').classList.add('is-stopping');
  $('#doneTitle').textContent = 'Stopping the upload…';
  fxQuiet('brain');
  fxSay('Okay, stopping!', 'bot', 0);
  $('#fxBytes').textContent = $('#fxScene').dataset.stage === 'erase'
    ? 'Stopping as soon as the erase finishes…' : 'Stopping safely…';
  $('#fxEta').textContent = '';
  log('Cancel pressed. Stopping the upload…', 'warn');
}

function fxCancelled() {
  const m = $('#doneModal');
  if (m.hidden) return;
  cancelAnimationFrame(fx.raf); fx.raf = 0;
  document.title = fx.title || document.title;
  const at = Math.round(fx.target);               // the real figure, not the eased one on screen
  $('#fxDial').classList.remove('is-indet');
  $('#fxDial').style.setProperty('--p', fx.target.toFixed(2));
  m.dataset.state = 'cancelled';
  $('#doneTitle').textContent = 'Upload cancelled';
  $('#doneLede').textContent = 'You stopped the upload before it finished.';
  $('#fxWhy').textContent = !fx.touched
    ? `Nothing was written, so the ${dev()} still has its old program.`
    : at < 1
      ? `The old program was already erased, so flash the ${dev()} again before the class uses it.`
      : `The upload stopped at ${at}%, so the program on the ${dev()} is only partly written and won’t run. Flash it again before the class uses it.`;
  $('#fxRetry').textContent = 'Flash again';
  $('#fxRetry').hidden = !state.connected;
  $('#fxRetry').focus({ preventScroll: true });
}

/* ---------- the courier scene ---------- */
const FX_TALK = {
  bot: ['Task: deliver the code!', 'Running files to the board!', 'I’m not the impostor, promise', 'One more folder…',
        'Speed run!', 'No dropping files today', 'Emergency meeting? After this upload.'],
  brain: ['There’s an ESP32 under my shield.', 'Yum, fresh code!', 'Keep the folders coming!', 'Coggy is learning…'],
  nano:  ['ATmega328P, reporting for duty!', 'Yum, fresh code!', '32 KB of pure fun.', 'Nano is learning…'],
};
const FX_MILESTONES = [[25, 'A quarter there!'], [50, 'Halfway there!'], [75, 'Three quarters done!'], [90, 'Nearly there!']];

function fxSay(text, who = 'bot', ms = 1800) {
  const el = who === 'brain' ? $('#fxSayBrain') : $('#fxSay');
  el.textContent = text;
  el.classList.add('is-on');
  clearTimeout(fx.sayT[who]);
  if (ms) fx.sayT[who] = setTimeout(() => el.classList.remove('is-on'), ms);
}
function fxQuiet(who) {
  clearTimeout(fx.sayT[who]);
  (who === 'brain' ? $('#fxSayBrain') : $('#fxSay')).classList.remove('is-on');
}
function fxPick(list) {
  fx.lastLine = list.filter((l) => l !== fx.lastLine)[Math.floor(Math.random() * (list.length - 1))] || list[0];
  return fx.lastLine;
}
function fxRestart(el, cls) {
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}

function wireScene() {
  const sc = $('#fxScene'), bot = $('#fxBot'), brain = $('#fxBrain');
  /* the board on the right is the same Coggy drawn on the home page */
  const art = document.querySelector('.board-stage .hb--esp .coggy-lift') || document.querySelector('.board-stage .coggy-lift');
  if (art) $('#fxBoard').append(art.cloneNode(true));
  else $('#fxBoard').innerHTML = '<image href="assets/coggy-icon-180.png" x="290" y="224" width="180" height="180"/>';
  /* the Coggy-NANO in the pop-up is the same model as the home page (same frame as the Coggy) */
  const nanoArt = document.querySelector('.board-stage .hb--nano .coggy-lift');
  if (nanoArt && $('#fxBoardNano')) {
    $('#fxBoardNano').setAttribute('viewBox', '20 86 720 456');
    $('#fxBoardNano').replaceChildren(nanoArt.cloneNode(true));
  }
  bot.addEventListener('click', () => {
    fxRestart(bot, 'is-hop');
    if (!fx.cancel) fxSay(fxPick(FX_TALK.bot));
  });
  bot.addEventListener('animationend', (e) => { if (e.animationName === 'fxJump') bot.classList.remove('is-hop'); });
  brain.addEventListener('click', () => {
    fxRestart(brain, 'is-poke');
    if (!fx.cancel) fxSay(Math.random() < .5 ? `${dev()} has ${Math.round(fx.shown)}% of the code` : fxPick(isAvr() ? FX_TALK.nano : FX_TALK.brain), 'brain');
  });
  brain.addEventListener('animationend', (e) => { if (e.animationName === 'fxWiggle') brain.classList.remove('is-poke'); });
  $('#fxPc').addEventListener('click', () => {
    if (!fx.cancel) fxSay(fx.name ? `Sending ${fx.name}` : 'Sending your code', 'bot');
  });
  /* the courier's eyes follow the pointer */
  sc.addEventListener('pointermove', (e) => {
    const r = bot.getBoundingClientRect();
    const flip = getComputedStyle(bot.querySelector('.fx__bot-flip')).transform.startsWith('matrix(-1') ? -1 : 1;
    const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 80)) * flip;
    const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + 18)) / 80));
    $('#fxEyes').style.transform = `translate(${(dx * 1.6).toFixed(2)}px,${(dy * 1.2).toFixed(2)}px)`;
  });
  sc.addEventListener('pointerleave', () => { $('#fxEyes').style.transform = ''; });
  /* redraw the arc at the scene's real width, so the bits stay round dots */
  const fitArc = () => {
    const svg = $('#fxArc'), w = svg.getBoundingClientRect().width;
    if (!w) return;
    svg.setAttribute('viewBox', `0 0 ${w.toFixed(1)} 46`);
    const d = `M2 44 C ${(w * .2).toFixed(1)} 0, ${(w * .8).toFixed(1)} 0, ${(w - 2).toFixed(1)} 44`;
    svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
  };
  if ('ResizeObserver' in window) new ResizeObserver(fitArc).observe(sc);
}

function fxStage(stage) {
  const order = ['prep', 'erase', 'write', 'restart'];
  const at = order.indexOf(stage);
  $('#fxSteps').querySelectorAll('li').forEach((li) => {
    const i = order.indexOf(li.dataset.s);
    li.classList.toggle('is-done', i < at);
    li.classList.toggle('is-now', i === at);
  });
  $('#fxDial').classList.toggle('is-indet', stage === 'erase' || stage === 'prep');
  const label = { prep: 'Getting the code ready…', erase: 'Erasing the old program…',
                  write: '', restart: `Restarting the ${dev()}…` }[stage];
  if (label && !fx.cancel) $('#fxBytes').textContent = label;
  if (stage !== 'write') $('#fxEta').textContent = '';
  const sc = $('#fxScene');
  const was = sc.dataset.stage;
  sc.dataset.stage = stage;
  $('#fxCancel').hidden = stage === 'restart';      // too late to stop once it is written
  if (fx.cancel || was === stage) return;
  if (stage === 'prep') fxSay('Fetching the code…', 'bot', 0);
  else if (stage === 'erase') { fxSay('Clearing out the old program…', 'bot', 0); fxSay('Making room!', 'brain', 2200); }
  else if (stage === 'write') fxSay('Here we go!', 'bot', 1400);
  else if (stage === 'restart') { fxQuiet('bot'); fxSay('Waking up with the new code!', 'brain', 0); }
}

function fxPaint() {
  /* ease the number toward the real value so it counts up instead of jumping */
  fx.shown += (fx.target - fx.shown) * 0.22;
  if (Math.abs(fx.target - fx.shown) < 0.15) fx.shown = fx.target;
  const p = Math.round(fx.shown);
  $('#fxPct').textContent = p;
  $('#fxDial').style.setProperty('--p', fx.shown.toFixed(2));
  $('#fxFill').style.width = fx.shown.toFixed(2) + '%';
  $('#fxDial').setAttribute('aria-valuenow', String(p));
  $('#fxBig').textContent = p;
  $('#fxScene').style.setProperty('--p', fx.shown.toFixed(2));
  $('#fxLane').setAttribute('aria-valuenow', String(p));
  let line = '';
  for (const [at, text] of FX_MILESTONES) if (p >= at && !fx.said.has(at)) { fx.said.add(at); line = text; }
  if (line && !fx.cancel && p < 100 && $('#doneModal').dataset.state === 'flashing') {
    fxSay(line, 'bot', 1700);
    fxRestart($('#fxBig').parentElement, 'is-bump');
  }
  if ($('#doneModal').dataset.state === 'flashing') document.title = `${p}% · Uploading — Coggy Flasher`;
  fx.raf = fx.shown === fx.target ? 0 : requestAnimationFrame(fxPaint);
}
function fxSet(pct) {
  fx.target = Math.max(fx.target, Math.min(100, pct));     // never runs backwards
  if (!fx.raf) fx.raf = requestAnimationFrame(fxPaint);
}

function fxOpen() {
  const m = $('#doneModal');
  const a = state.custom ? null : state.selected;
  const name = state.custom ? state.custom.name : a.name;
  const where = state.custom ? '' : needsTable(a) && state.table ? ` for ${tableName(state.table)}` : '';
  fx.t0 = performance.now(); fx.wStart = 0; fx.shown = 0; fx.target = 0; fx.span = [0, 100];
  fx.title = fx.title || document.title;
  cancelAnimationFrame(fx.raf); fx.raf = 0;
  m.dataset.state = 'flashing';
  $('#doneBurst').innerHTML = '';
  $('#doneTitle').textContent = 'Uploading code';
  $('#doneLede').textContent = `Writing ${name}${where} to the ${dev()}.`;
  $('#fxWarnTxt').textContent = `Keep the ${dev()} plugged in until this finishes.`;
  $('#fxPct').textContent = '0';
  $('#fxDial').style.setProperty('--p', '0');
  $('#fxFill').style.width = '0%';
  fx.cancel = false; fx.touched = false; fx.said = new Set(); fx.name = name;
  $('#fxBig').textContent = '0';
  $('#fxScene').style.setProperty('--p', '0');
  $('#fxScene').classList.remove('is-stopping');
  $('#fxScene').dataset.stage = '';
  $('#fxCancel').hidden = false;
  $('#fxCancel').disabled = false;
  $('#fxCancelLabel').textContent = 'Cancel upload';
  fxQuiet('bot'); fxQuiet('brain');
  const erase = $('#eraseAll').checked && !isAvr();
  $('#fxSteps [data-s="erase"]').hidden = !erase;
  $('#fxSteps').style.setProperty('--n', erase ? 4 : 3);
  fxStage('prep');
  if (m.hidden) openModal('#doneModal');
}

/* parts: byte length of each image being written, to weight a multi-part flash */
function fxBegin(lengths) {
  fx.weights = lengths;
  fx.total = lengths.reduce((n, x) => n + x, 0);
  fxStage($('#eraseAll').checked && !isAvr() ? 'erase' : 'write');
}

/* fx.span squeezes one pass into part of the bar: the Nano writes into 0–88 %
   and then reads back for the check into 88–100 %. The ESP32 uses 0–100 %. */
function fxPart(i, written, total, verb = '') {
  if (!fx.wStart) { fx.wStart = performance.now(); fxStage('write'); }
  const before = fx.weights.slice(0, i).reduce((n, x) => n + x, 0);
  const frac = total ? written / total : 0;
  const done = before + (fx.weights[i] || 0) * frac;
  const pct = fx.total ? (done / fx.total) * 100 : frac * 100;
  const [lo, hi] = fx.span || [0, 100];
  fxSet(lo + (pct * (hi - lo)) / 100);
  const kb = (n) => (n / 1024).toFixed(1);
  $('#fxBytes').textContent = `${verb ? verb + ' ' : ''}${kb(done)} of ${kb(fx.total)} KB`;
  if (verb) { $('#fxEta').textContent = ''; return; }
  const secs = (performance.now() - fx.wStart) / 1000;
  if (secs > 0.8 && done > 0) {
    const left = Math.max(0, (fx.total - done) / (done / secs));
    $('#fxEta').textContent = left < 1 ? 'almost there' : `about ${Math.ceil(left)} s left`;
  }
}

function fxClose() {
  document.title = fx.title || document.title;
  closeModal($('#doneModal'));
}

function fxFail(msg) {
  const m = $('#doneModal');
  if (m.hidden) return;
  cancelAnimationFrame(fx.raf); fx.raf = 0;
  document.title = fx.title || document.title;
  $('#fxDial').classList.remove('is-indet');
  m.dataset.state = 'error';
  $('#doneTitle').textContent = 'Upload didn’t finish';
  $('#doneLede').textContent = `Nothing is broken — the ${dev()} just needs another try.`;
  $('#fxWhy').textContent = msg;
  $('#fxRetry').textContent = 'Try again';
  $('#fxRetry').hidden = !state.connected;
  $('#fxRetry').focus({ preventScroll: true });
}

/* ---------- flash done ---------- */
function burst() {
  const b = $('#doneBurst');
  b.innerHTML = '';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#F5821E', '#2E8BC0', '#8A5CD4', '#22A183', '#E0A800', '#D9487A', '#2FAE63'];
  for (let i = 0; i < 54; i++) {
    const s = document.createElement('i');
    s.className = 'confetti';
    const ang = Math.random() * Math.PI * 2;
    const d = 80 + Math.random() * 190;
    const y = Math.sin(ang) * d * 0.75 - 30;
    s.style.setProperty('--x', `${(Math.cos(ang) * d).toFixed(1)}px`);
    s.style.setProperty('--y', `${y.toFixed(1)}px`);
    s.style.setProperty('--y2', `${(y + 110 + Math.random() * 80).toFixed(1)}px`);
    s.style.setProperty('--r', `${Math.round(Math.random() * 900 - 450)}deg`);
    s.style.setProperty('--c', colors[i % colors.length]);
    s.style.setProperty('--w', `${6 + Math.random() * 5}px`);
    s.style.setProperty('--delay', `${Math.round(Math.random() * 180)}ms`);
    b.append(s);
  }
}

/* a soft three-note chime, so a teacher across the room hears the board is done */
function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const t = ctx.currentTime + i * 0.11;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.55);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch (_) {}
}

function showFlashDone(info) {
  cancelAnimationFrame(fx.raf); fx.raf = 0;
  fx.shown = fx.target = 100;
  $('#fxPct').textContent = '100';
  $('#fxDial').style.setProperty('--p', '100');
  $('#fxDial').setAttribute('aria-valuenow', '100');
  $('#fxDial').classList.remove('is-indet');
  document.title = fx.title || document.title;
  $('#doneModal').dataset.state = 'done';
  $('#doneTitle').textContent = 'Upload complete!';
  $('#doneLede').textContent = `${info.name} is on the ${dev()}, and the board is restarting now.`;
  $('#doneTip').textContent = `Disconnect before unplugging, then hand the ${dev()} back to its table.`;  $('#doneAct').textContent = info.code;
  $('#doneAct').title = info.name;
  $('#doneTable').textContent = info.table;
  $('#doneBytes').textContent = `${(info.bytes / 1024).toFixed(1)} KB`;
  $('#doneTime').textContent = `${info.secs.toFixed(1)} s`;
  $('#doneMonitor').hidden = mon.open;
  $('#doneModal').querySelectorAll('.done__facts > div').forEach((d, i) => d.style.setProperty('--k', i));
  burst();
  chime();
  if ($('#doneModal').hidden) openModal('#doneModal');
  $('#doneDisconnect').focus({ preventScroll: true });
}

/* ---------- journey strip ---------- */
function updateJourney() {
  const j = $('#journey');
  if (!j) return;
  const picked = !!(state.selected || state.custom);
  const shared = state.selected && !needsTable(state.selected);
  const tableOk = picked && (!!state.custom || shared || !!state.table);
  const steps = [
    ['connect', state.connected, state.connected ? `${$('#roChip').textContent} connected` : 'Plug in, press Connect'],
    ['pick', picked, state.custom ? state.custom.name : state.selected ? `${state.selected.code} · ${state.selected.name}` : 'Choose from the shelf'],
    ['table', tableOk, state.custom ? 'Not needed' : state.selected && codeMode(state.selected) === 'pending' ? 'Checking…' : shared ? 'Same code for all tables' : state.table ? tableName(state.table) : 'Pick your bench'],
    ['flash', !!state.lastFlashOk, state.flashing ? 'Writing…' : state.lastFlashOk ? `Done — ${dev()} is ready` : 'Press Flash'],
  ];
  let current = false;
  steps.forEach(([key, done, sub], i) => {
    const el = j.querySelector(`[data-step="${key}"]`);
    const st = done ? 'done' : (!current ? (current = true, 'current') : 'todo');
    el.dataset.state = st;
    el.querySelector('.journey__n').textContent = done ? '✓' : String(i + 1);
    el.querySelector('small').textContent = sub;
    const line = el.nextElementSibling;
    if (line?.classList.contains('journey__line')) line.dataset.done = String(done);
  });
}

/* ---------- landing extras ---------- */
function renderTicker() {
  const track = $('#tickerTrack');
  if (!track) return;
  const ready = allActivities().filter((a) => !a.soon);
  const make = (hidden) => ready.map((a) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tick';
    b.style.setProperty('--gc', a.color || '#F5821E');
    b.innerHTML = '<span class="tick__dot"></span><span class="tick__nm"></span><span class="tick__cd"></span>';
    b.querySelector('.tick__nm').textContent = a.name;
    b.querySelector('.tick__cd').textContent = a.code;
    b.addEventListener('click', () => openActivity(a));
    if (hidden) { b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1; }
    return b;
  });
  track.innerHTML = '';
  track.append(...make(false), ...make(true));
  track.style.animationDuration = `${Math.max(40, ready.length * 2.4)}s`;
}

function renderTracks() {
  const wrap = $('#tracks');
  if (!wrap) return;
  const acts = allActivities().filter((a) => !a.soon);
  wrap.innerHTML = '';
  for (const [cat, info] of Object.entries(TRACK_INFO)) {
    const n = acts.filter((a) => a.category === cat).length;
    if (!n) continue;
    const b = document.createElement('a');
    b.className = 'track';
    b.href = '#/flash';
    b.style.setProperty('--gc', info.color);
    b.innerHTML = `<span class="track__n">${n}</span><span class="track__icon">${catIcon(cat)}</span>
      <h3></h3><p></p><span class="track__go">See activities →</span>`;
    b.querySelector('h3').textContent = cat;
    b.querySelector('p').textContent = info.blurb;
    b.addEventListener('click', () => {
      state.grade = 'all'; state.category = cat; state.query = '';
      $('#categoryFilter').value = cat; $('#searchInput').value = '';
      renderRail(); renderCards();
    });
    wrap.append(b);
  }
}

function renderPromo() {
  const list = $('#promoList');
  if (!list) return;
  const code = 'CS-G04-A02';
  const a = allActivities().find((x) => x.code === code);
  const sheet = WIRING[code];
  if (!a || !sheet) { list.closest('.section')?.setAttribute('hidden', ''); return; }
  $('#promoName').textContent = a.name;
  $('#promoCode').textContent = code;
  sheet.pins.slice(0, 4).forEach((p, i) => list.append(wireRow(p, i).row));
}

function countUp(el) {
  const raw = el.dataset.count;
  if (raw == null) return;
  const target = parseFloat(raw), suffix = el.dataset.suffix || '';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !target) { el.textContent = raw + suffix; return; }
  const t0 = performance.now(), dur = 1100;
  (function step(now) {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * e) + suffix;
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

function setupReveal() {
  document.querySelectorAll('.stagger').forEach((s) =>
    [...s.children].forEach((c, i) => c.style.setProperty('--k', i)));
  const targets = document.querySelectorAll('.sr, .stagger');
  const show = (el) => {
    el.classList.add('in');
    el.querySelectorAll('[data-count]').forEach(countUp);
  };
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    targets.forEach(show);
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach((t) => io.observe(t));
}

/* ==========================================================================
   v3 — "no code uploaded" pop-up, and the motion layer
   ========================================================================== */

/* A fresh look at the server just before flashing. The picker's cached answer
   could be minutes old, and a teacher may have uploaded the build since.
   'unknown' (server unreachable, HEAD not allowed) lets the flash go ahead and
   fail normally, rather than wrongly claiming the build is missing. */
async function checkBuild(path) {
  const url = path.startsWith('/') ? path.slice(1) : path;
  try {
    const r = await raceTimeout(fetch(url, { method: 'HEAD', cache: 'no-store' }), 6000, 'build check');
    if (r.ok) { buildCache.set(path, Promise.resolve(true)); return 'ready'; }
    /* nginx says 404; S3 and CloudFront say 403 for a file that isn't there */
    if (r.status === 404 || r.status === 403) { buildCache.set(path, Promise.resolve(false)); return 'missing'; }
    return 'unknown';
  } catch (_) {
    return 'unknown';
  }
}

async function missingBuildPaths(act) {
  const defs = partsOf(act);
  const out = [];
  for (const p of defs) {
    if (!p.file) continue;
    const path = resolvePath(p.file, act);
    if ((await checkBuild(path)) === 'missing') out.push(path);
  }
  return out;
}

/* a soft two-note "uh-oh", so the room hears something went wrong */
function uhOh() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [[440, 0], [349.23, 0.16]].forEach(([f, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      const t = ctx.currentTime + d;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.4);
    });
    setTimeout(() => ctx.close(), 900);
  } catch (_) {}
}

let _missToken = 0;

async function showMissing(act, tableId, paths) {
  const token = ++_missToken;
  const perTable = needsTable(act) && !!tableId;
  const tName = perTable ? tableName(tableId) : 'All tables';
  const bench = perTable ? (TABLES.find((t) => t.id === tableId)?.name || tableId) : '';

  const lede = $('#missLede');
  lede.textContent = '';
  lede.append('The program for ');
  const a = document.createElement('b'); a.textContent = act.name; lede.append(a);
  if (perTable) {
    lede.append(' hasn\'t been added for the ');
    const t = document.createElement('b'); t.textContent = bench; lede.append(t);
    lede.append(' table yet.');
  } else {
    lede.append(` hasn't been added yet. All tables use the ${TABLES.find((t) => t.id === UNIVERSAL_TABLE)?.name || UNIVERSAL_TABLE} table's program.`);
  }

  $('#missAct').textContent = act.name;
  $('#missAct').title = act.name;
  $('#missSafeTxt').textContent = `Don't worry — nothing was changed. The ${dev()} still has its old program.`;
  $('#missTable').textContent = tName;
  /* The technical detail is tucked away for whoever maintains the server. */
  const mp = $('#missPath');
  mp.innerHTML = '<b>Missing file:</b> <span data-p="miss"></span><br><br>'
    + (perTable
      ? '<b>Same program for every table?</b> Set <code>"codeType": "universal"</code> for this activity in the catalogue, and every table will use the <span data-p="u"></span> build.'
      : 'This is a universal activity, so every table uses the <span data-p="u"></span> build. Upload it to the folder above.');
  mp.querySelector('[data-p="miss"]').textContent = paths[0] || '';
  mp.querySelector('[data-p="u"]').textContent = tableName(UNIVERSAL_TABLE);
  $('#missModal .miss__tech').open = false;
  $('#missModal').querySelectorAll('.miss__facts > div').forEach((d, i) => d.style.setProperty('--k', i));

  /* where else this activity IS uploaded — only meaningful for per-table builds */
  const alt = $('#missAlt'), chips = $('#missChips'), none = $('#missNone');
  alt.hidden = !perTable;
  chips.innerHTML = '';
  none.hidden = true;
  $('#missAlt .miss__alt-t').hidden = false;
  if (perTable) {
    none.hidden = false;
    none.textContent = 'Looking at the other tables…';
  }

  /* repaint the table picker so the dashed "missing" look matches */
  const chip = $('#tableGrid')?.querySelector(`[data-table="${tableId}"]`);
  if (chip) { chip.dataset.build = 'missing'; paintHint(); }

  log(perTable
    ? `${act.code} has no program for ${tName} yet. Nothing was written to the board.`
    : `${act.code} has no program uploaded yet. Nothing was written to the board.`, 'warn');
  uhOh();
  openModal('#missModal');

  if (!perTable) return;
  const results = await pooled(TABLES, 6, (t) => buildExists(tablePathFor(act, t.id)));
  if (token !== _missToken || $('#missModal').hidden) return;
  const ready = TABLES.filter((t, i) => results[i] && t.id !== tableId);
  if (!ready.length) {
    $('#missAlt .miss__alt-t').hidden = true;
    none.textContent = 'This activity isn\'t ready on any table yet. Contact your CognoSpace admin to upload it.';
    return;
  }
  none.hidden = true;
  ready.forEach((t, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'miss__chip';
    b.style.setProperty('--i', i);
    b.textContent = tableName(t.id);
    b.addEventListener('click', () => {
      closeModal($('#missModal'));
      pickTable(t.id);
      toast(`Switched to ${tableName(t.id)} — press Flash when you're ready.`);
    });
    chips.append(b);
  });
}

function wireMissModal() {
  const m = $('#missModal');
  m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(m); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) closeModal(m); });
  $('#missPick').addEventListener('click', () => {
    closeModal(m);
    const s = $('#searchInput');
    s.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => s.focus({ preventScroll: true }), 350);
  });
}

/* ---------- motion layer ---------- */
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function bump(el, cls) {
  if (!el || REDUCED) return;
  el.classList.remove(cls);
  void el.offsetWidth;            // restart the animation
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}

function setupMotion() {
  /* ink ripple on every button */
  document.addEventListener('pointerdown', (e) => {
    if (REDUCED) return;
    const btn = e.target.closest('.btn');
    if (!btn || btn.disabled) return;
    const r = btn.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.left = `${e.clientX - r.left}px`;
    dot.style.top = `${e.clientY - r.top}px`;
    dot.style.setProperty('--rs', String(Math.ceil(Math.hypot(r.width, r.height) / 6)));
    btn.append(dot);
    dot.addEventListener('animationend', () => dot.remove(), { once: true });
  });

  /* header depth + reading progress on the landing page */
  const bar = document.createElement('div');
  bar.className = 'scrollbar';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      document.body.classList.toggle('is-scrolled', y > 8);
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (REDUCED || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  /* cards lean toward the pointer */
  const cards = $('#cards');
  cards.addEventListener('pointermove', (e) => {
    const c = e.target.closest('.card');
    if (!c) return;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--ry', `${((x - 0.5) * 7).toFixed(2)}deg`);
    c.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
    c.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    c.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    c.classList.add('is-tilt');
  });
  cards.addEventListener('pointerout', (e) => {
    const c = e.target.closest('.card');
    if (c && !c.contains(e.relatedTarget)) c.classList.remove('is-tilt');
  });

  /* the hero board turns a little toward the pointer */
  const stage = document.querySelector('.board-stage');
  const art = stage?.querySelector('.coggy');
  if (stage && art) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      art.style.setProperty('--hx', `${(((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(2)}deg`);
      art.style.setProperty('--hy', `${((0.5 - (e.clientY - r.top) / r.height) * 8).toFixed(2)}deg`);
    });
    stage.addEventListener('pointerleave', () => {
      art.style.setProperty('--hx', '0deg');
      art.style.setProperty('--hy', '0deg');
    });
  }
}

/* ---------- home: the Coggy-ESP32 / Coggy-NANO cards ---------- */
function wireBrains() {
  document.querySelectorAll('.brain__art[data-model]').forEach((svg) => {
    const art = document.querySelector(`.board-stage .hb--${svg.dataset.model} .coggy-lift`);
    if (art) svg.replaceChildren(art.cloneNode(true));
  });
  document.querySelectorAll('[data-pick-board]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.pickBoard;
    if (BOARDS[id]) await setBoard(id);
    location.hash = '#/flash';
  }));
}

/* ---------- boot ---------- */
(function boot() {
  const supported = 'serial' in navigator;
  $('#banner').hidden = supported;
  $('#supportDot').dataset.state = supported ? 'ok' : 'error';
  $('#supportText').textContent = supported
    ? 'Web Serial is available — this browser can flash boards.'
    : 'This browser cannot flash. Open the page in Chrome, Edge or Opera on a desktop.';
  if (!supported) { setStatus('error', 'Browser not supported'); $('#connectBtn').disabled = true; }

  /* Fetch the flasher library now, not on the first click. */
  if (supported) prewarmEsptool();

  renderHomeGrades();
  renderBoardPicker();
  renderRail();
  renderCategories();
  renderCards();
  renderTables();
  detectAllModes();
  log(`Board: ${BOARD().label}. Change it under "Choose your board".`, 'info');

  /* the Nano bootloader choice is remembered per machine, like the table */
  const BOOT_KEY = 'cognospace-nano-boot';
  const savedBoot = store.get(BOOT_KEY);
  if (savedBoot && [...$('#bootSelect').options].some((o) => o.value === savedBoot)) $('#bootSelect').value = savedBoot;
  $('#bootSelect').addEventListener('change', (e) => store.set(BOOT_KEY, e.target.value));
  log(`Catalogue loaded — ${allActivities().length} activities across ${state.catalog.grades.length} classes.`, 'info');
  if (state.table) log(`This machine last flashed ${tableName(state.table)}. Change it in the write panel.`, 'info');

  /* Shift-click shows every serial port, not just known ESP32 adapters. */
  $('#connectBtn').addEventListener('click', (e) => {
    if (state.connected) { hardClose().then(() => log('Port closed.', 'info')); return; }
    connect({ allPorts: e.shiftKey });
  });
  $('#flashBtn').addEventListener('click', flash);
  /* Navbar copies of the same two actions. */
  /* Sensor Testing opens in a new tab, but only once signed in */
  $('#navSensor')?.addEventListener('click', (e) => {
    if (signedIn()) return;
    e.preventDefault();
    requireAccess(() => {
      location.hash = location.hash.startsWith('#/flash') ? location.hash : '#/';
      $('#navSensor').focus();
      toast('You\'re signed in. Press Sensor Testing again to open it.', 'ok');
    });
  });
  $('#navConnect').addEventListener('click', (e) => {
    if (!requireAccess()) return;
    if (state.connected) { hardClose().then(() => log('Port closed.', 'info')); return; }
    if (!location.hash.startsWith('#/flash')) location.hash = '#/flash';
    connect({ allPorts: e.shiftKey });
  });
  $('#navFlash').addEventListener('click', () => {
    if (!requireAccess()) return;
    if (!state.connected) return;
    if (!location.hash.startsWith('#/flash')) location.hash = '#/flash';
    if (!$('#flashBtn').disabled) { flash(); return; }
    toast($('#flashHint').textContent, 'error');
    const target = !(state.selected || state.custom) ? '#cards' : '#flashBtn';
    $(target)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('#searchInput').addEventListener('input', (e) => { state.query = e.target.value; renderCards(); });
  $('#categoryFilter').addEventListener('change', (e) => { state.category = e.target.value; renderCards(); });
  wireSearch($('#navSearch'), $('#navSearchResults'));
  wireSearch($('#heroSearch'), $('#heroSearchResults'));
  $('#clearConsole').addEventListener('click', () => {
    _pending.length = 0;                 // drop anything queued for the next frame
    out.textContent = `Console cleared. Connect a ${dev()} to begin.`;
    out.dataset.empty = 'true';
    lineCountEl.textContent = '0 lines';
  });
  /* Checking builds is the natural "look at the server again" action, so let it
     throw away anything held in memory from an earlier build. */
  $('#auditBtn').addEventListener('click', () => { _binCache.clear(); buildCache.clear(); resetModes(); auditBuilds(); });

  /* ---------- serial monitor ---------- */
  $('#monToggle').addEventListener('click', () =>
    (mon.open ? monClosePort() : monOpenPort()));
  $('#monReset').addEventListener('click', monResetBoard);
  $('#monSend').addEventListener('click', monSendLine);
  $('#monInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); monSendLine(); }
  });
  $('#monClear').addEventListener('click', () => {
    _monPending.length = 0;
    monOut.textContent = `Open the monitor to read what the ${dev()} prints over Serial.`;
    monOut.dataset.empty = 'true';
  });
  $('#monSave').addEventListener('click', () => {
    const blob = new Blob([monOut.innerText], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `coggy-serial-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  /* A port yanked mid-session should not leave the UI claiming it is open. */
  if ('serial' in navigator) {
    navigator.serial.addEventListener('disconnect', (e) => {
      if (mon.open && e.target === mon.port) {
        monLog(`The ${dev()} was unplugged.`, 'err');
        monClosePort({ silent: true });
      }
    });
  }
  window.addEventListener('beforeunload', () => { if (mon.open) monClosePort({ silent: true }); });
  $('#saveLog').addEventListener('click', () => {
    const blob = new Blob([out.innerText], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cognospace-flash-log-${Date.now()}.txt`;
    a.click();
  });

  wireDrop();
  wireGuide();
  wireDriverPick();
  wireDriverGuide();
  wireModals();
  wireMissModal();
  setupMotion();
  $('#targetWire').addEventListener('click', () =>
    state.custom ? openWiringCustom() : state.selected && openWiring(state.selected));
  renderTicker();
  renderTracks();
  renderPromo();
  updateFlashButton();
  navigator.serial?.addEventListener('disconnect', () => {
    if (state.connected) { log(`The ${dev()} was unplugged.`, 'warn'); hardClose(); }
  });

  const fd = $('#footDot'), ft = $('#footText'), fy = $('#footYear');
  if (fd) { fd.dataset.state = supported ? 'ok' : 'error';
            ft.textContent = supported ? 'this browser can flash' : 'this browser cannot flash'; }
  if (fy) fy.textContent = new Date().getFullYear();

  wireSignIn();
  wireBrains();
  route();
  setupReveal();
})();

/* ---------- Coggy says ---------- */
(function () {
  const el = document.getElementById('coggyLine');
  if (!el) return;
  const LINES = [
    "Hi, I'm Coggy-ESP32.",
    "Designed and developed by CognoSpace.",
    "There's an ESP32 under my shield.",
    "Six motor ports. Six sensor ports.",
    "Plug me in, pick a code, press flash.",
    "No IDE. No drivers. Just a browser.",
    "I speak I2C, PWM and plain old GPIO.",
    "Built for Educators and Mentors.",
    "One board, for all grades.",
    "Give me thirty seconds and I'm someone new.",
    "Wi-Fi robot today, weather station tomorrow.",
    "Wi-Fi and Bluetooth, both already on board.",
    "Build me, fix me, learn something.",
    "45+ activities are waiting on the shelf.",
    "Ready when you are.",
    "I can handle Robotics, IoT, Automation, AI",
  ];
  const NANO_LINES = [
    "Hi, I'm Coggy-NANO.",
    "An Arduino Nano is my brain.",
    "ATmega328P inside, flashed from the browser.",
    "Four motor ports, with a heatsink to keep cool.",
    "Six sensor ports and an ultrasonic header.",
    "Green, yellow, red. I have my own traffic light.",
    "A buzzer, an I2C port and a Bluetooth header.",
    "Battery in, steady 5 V out.",
    "Mechatronics is my favourite module.",
    "Plug in my mini-USB, pick a code, press flash.",
  ];
  /* the hero board changes every few lines: ESP32, then NANO, then back */
  const PER_BOARD = 3;
  const stageSvg = document.getElementById('heroBoards');
  const SETS = { esp: LINES, nano: NANO_LINES };
  const at = { esp: 0, nano: 0 };
  let showing = 'esp', said = 0;
  function nextLine() {
    if (said >= PER_BOARD && stageSvg && stageSvg.querySelector('.hb--nano')) {
      showing = showing === 'esp' ? 'nano' : 'esp';
      stageSvg.dataset.show = showing;
      said = 0;
    }
    said++;
    const set = SETS[showing];
    return set[at[showing]++ % set.length];
  }

  // a teacher who prefers less motion still gets to read them
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = nextLine();
    setInterval(() => { el.textContent = nextLine(); }, 5000);
    return;
  }

  let line = nextLine(), c = 0, erasing = false;
  (function tick() {
    el.textContent = line.slice(0, c);
    let wait = erasing ? 24 : 52 + Math.random() * 46;

    if (!erasing && c === line.length) { erasing = true; wait = 2100; }
    else if (erasing && c === 0) { erasing = false; line = nextLine(); wait = 380; }
    else { c += erasing ? -1 : 1; }

    setTimeout(tick, wait);
  })();
})();


/* ==========================================================================
   12. Announcement bar — built from COGGY_ANNOUNCEMENTS in js/settings.js
   ========================================================================== */
/* Builds the announcement bar from COGGY_ANNOUNCEMENTS (set near the top of
   the Flasher view). The text is laid out twice so the loop never shows a gap,
   and the duration comes from the speed so long and short lists move alike. */
(function buildTicker() {
  const cfg = window.COGGY_ANNOUNCEMENTS || {};
  const bar = document.getElementById('newsbar');
  const track = document.getElementById('newsTrack');
  const msgs = (cfg.messages || []).map((m) => String(m).trim()).filter(Boolean);
  if (!bar || !track || cfg.enabled === false || !msgs.length) return;
  bar.hidden = false;
  const group = () => {
    const g = document.createElement('div');
    g.className = 'newsbar__group';
    for (const m of msgs) {
      const item = document.createElement('span');
      item.className = 'newsbar__item';
      item.textContent = m;
      g.append(item);
    }
    return g;
  };
  const first = group();
  const second = group();
  second.setAttribute('aria-hidden', 'true');
  track.append(first, second);
  const speed = Math.max(5, Number(cfg.speed) || 60);
  const fit = () => {
    const w = first.getBoundingClientRect().width;
    if (w) track.style.animationDuration = (w / speed) + 's';
  };
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', () => requestAnimationFrame(fit));
  document.fonts?.ready.then(fit);
})();

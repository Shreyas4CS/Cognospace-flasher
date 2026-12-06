/* ==========================================================================
   SPARKY · the help chat in the corner
   Its name, e-mail, "about" texts and extra questions are in js/settings.js
   (SPARKY_CONFIG). This file is its brain: plain keyword matching, no server.
   Activities come from js/catalogue.js, so new ones show up here by themselves.
   ========================================================================== */
/* Sparky's brain: plain keyword matching, no server needed. Activities come
   from the catalogue, so new activities show up here by themselves. */
(function sparky() {
  const C = window.SPARKY_CONFIG || {};
  const NAME = C.name || 'Sparky';
  const EMAIL = C.email || '';
  const $ = (id) => document.getElementById(id);
  const root = $('sparky'), win = $('spWin'), fab = $('spFab'), log = $('spLog'),
        chipsEl = $('spChips'), form = $('spForm'), input = $('spIn'), hello = $('spHello');
  if (!root) return;
  $('spName').textContent = NAME;
  const MINI = '<svg viewBox="0 0 40 40"><rect x="7" y="9" width="26" height="21" rx="8" fill="#fff"/><rect x="13" y="16" width="4" height="6" rx="2" fill="#414042"/><rect x="23" y="16" width="4" height="6" rx="2" fill="#414042"/></svg>';
  const IC = {
    down: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    out:  '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    web:  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    guide: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
  };

  /* ---------- links shared with the navbar ---------- */
  const navLink = (id) => document.getElementById(id);
  /* the navbar Drivers button opens the ESP32 / Nano picker, so reuse it */
  const driversBtn = () => navLink('navDrivers')
    ? { label: 'Download drivers', run: () => navLink('navDrivers').click(), icon: 'down' } : null;
  const driverGuideBtn = () => navLink('navDriverGuide')
    ? { label: 'Open install guide', run: () => navLink('navDriverGuide').click(), icon: 'guide' } : null;
  const sensorBtn = () => {
    const a = navLink('navSensor');
    return a ? { label: 'Open Sensor Testing', href: a.getAttribute('href'), newTab: true, icon: 'out' } : null;
  };
  const mailBtn = () => EMAIL ? { label: 'Email us', href: 'mailto:' + EMAIL, icon: 'mail' } : null;
  const flasherBtn = () => ({ label: 'Open the flasher', run: () => { location.hash = '#/flash'; }, icon: 'bolt' });

  /* ---------- catalogue ---------- */
  function activities() {
    if (window.CoggyApp?.activities) return window.CoggyApp.activities();
    try {
      const cat = window.COGGY_CATALOGUE;
      return cat.grades.flatMap((g) => g.activities.map((a) => ({ ...a, grade: g.grade, label: g.label })));
    } catch { return []; }
  }
  const gradeLabel = (g) => g === 'resources' ? 'Educator Resources' : `Class ${g}`;
  const grades = () => [...new Set(activities().map((a) => a.grade))];
  const CATS = ['Mechatronics', 'IoT/Automation', 'AI', 'Educator Resources'];
  const catOf = (a) => CATS.includes(a.category) ? a.category : 'Mechatronics';

  /* ---------- is the code ready? (asks the flasher, which checks the server) ---------- */
  const STATUS = new Map();      // "board:code" -> promise of { soon, type, ready, tables, total }
  const boardNow = () => window.CoggyApp?.board?.() || { id: 'esp32', label: 'ESP32', short: 'Coggy' };
  function codeStatus(a) {
    const key = `${boardNow().id}:${a.code}`;
    if (!STATUS.has(key)) {
      const guess = { soon: !!a.soon, type: String(a.codeType).toLowerCase() === 'universal' ? 'universal' : 'table', ready: !a.soon, tables: [], total: 0, unknown: true };
      const job = window.CoggyApp?.codeStatus ? window.CoggyApp.codeStatus(a.code).then((s) => s || guess).catch(() => guess) : Promise.resolve(guess);
      STATUS.set(key, job);
    }
    return STATUS.get(key);
  }
  /* the short line under an activity in a list */
  function statusLabel(s) {
    if (s.soon) return 'coming soon';
    if (s.type === 'universal') return s.ready ? 'Universal · code ready ✓' : 'Universal · not uploaded yet';
    if (s.unknown) return 'Table wise';
    if (!s.tables.length) return 'Table wise · not uploaded yet';
    return s.tables.length >= s.total ? `Table wise · all ${s.total} tables ✓` : `Table wise · ${s.tables.length}/${s.total} tables`;
  }
  /* the full answer to "is the code ready?" */
  function statusHtml(s) {
    if (s.soon) return '⏳ This activity is <b>coming soon</b>. Its program hasn\'t been written yet.';
    if (s.type === 'universal') {
      return s.ready
        ? '✅ <b>Code is ready.</b> It\'s <b>Universal code</b>, so the same program works on every table.'
        : '⏳ <b>Code isn\'t uploaded yet.</b> It\'s Universal code, so once it\'s uploaded every table can flash it.';
    }
    if (s.unknown) return 'It uses <b>Table wise code</b>, so each table has its own program.';
    const n = s.tables.length;
    if (!n) return `⏳ <b>Code isn't uploaded yet</b> for any table. It's <b>Table wise code</b>, so each of the ${s.total} tables needs its own program.`;
    const names = s.tables.map((t) => t.name).join(', ');
    if (n >= s.total) return `✅ <b>Code is ready on all ${s.total} tables.</b> It's <b>Table wise code</b>, so pick your table before flashing.`;
    return `✅ <b>Table wise code is ready on ${n} of ${s.total} tables:</b> ${names}.<br>The other tables don't have their program yet.`;
  }

  /* ---------- rendering ---------- */
  let busy = false;
  const scroll = () => { log.scrollTop = log.scrollHeight; };

  function userSays(text) {
    const row = document.createElement('div');
    row.className = 'sp__row sp__row--me';
    const b = document.createElement('div');
    b.className = 'sp__bub';
    b.textContent = text;
    row.append(b);
    log.append(row); scroll();
  }

  function actionEl(x) {
    let el;
    if (x.href) {
      el = document.createElement('a');
      el.href = x.href;
      if (x.download) el.setAttribute('download', x.download === true ? '' : x.download);
      if (x.newTab || /^https?:/.test(x.href)) { el.target = '_blank'; el.rel = 'noopener'; }
    } else {
      el = document.createElement('button');
      el.type = 'button';
      el.addEventListener('click', x.run);
    }
    el.className = 'sp__act' + (x.ghost ? ' sp__act--ghost' : '');
    el.innerHTML = (IC[x.icon] || '') + '<span></span>';
    el.querySelector('span').textContent = x.label;
    return el;
  }

  /* say(html, {actions, list, chips, after}) — shows a typing dot first */
  function say(html, opt = {}) {
    busy = true;
    const row = document.createElement('div');
    row.className = 'sp__row';
    row.innerHTML = `<span class="sp__mini">${MINI}</span><div class="sp__bub"><span class="sp__typing"><i></i><i></i><i></i></span></div>`;
    log.append(row); scroll();
    const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.min(1100, 380 + html.length * 3);
    return new Promise((done) => setTimeout(() => {
      const b = row.querySelector('.sp__bub');
      b.innerHTML = html;
      const acts = (opt.actions || []).filter(Boolean);
      if (acts.length) {
        const box = document.createElement('div');
        box.className = 'sp__acts';
        acts.forEach((x) => box.append(actionEl(x)));
        b.append(box);
      }
      if (opt.list?.length) {
        const box = document.createElement('div');
        box.className = 'sp__list';
        opt.list.forEach((x) => box.append(x));
        b.append(box);
      }
      row.style.animation = 'none'; void row.offsetWidth; row.style.animation = '';
      if (opt.chips) setChips(opt.chips);
      busy = false; scroll(); done();
    }, delay));
  }

  function setChips(list) {
    chipsEl.innerHTML = '';
    list.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sp__chip';
      b.textContent = c.label || c;
      b.addEventListener('click', () => {
        if (busy) return;
        if (c.run) { if (!c.quiet) userSays(c.label); c.run(); }
        else handle(c.say || c);
      });
      chipsEl.append(b);
    });
    chipsEl.hidden = !list.length;
  }

  const MENU = [
    'How do I flash a Coggy?', 'What\'s ready to flash?', 'Browse activities', 'Download drivers', 'Sensor testing',
    'Coggy not connecting', 'Table wise or Universal?', 'About CognoSpace', 'Who developed this?',
  ];

  /* ---------- follow-up ---------- */
  function askHelped() {
    setChips([
      { label: '👍 Yes, solved', run: () => closing() },
      { label: '👎 Not yet', run: () => notYet() },
      ...MENU.slice(0, 4),
    ]);
  }
  function closing() {
    return say(`I hope your issue is solved. Thank you for using Coggy Flasher! 🎉<br><br>For more details and queries, you can mail us at <a href="mailto:${EMAIL}">${EMAIL}</a>.`,
      { actions: [mailBtn()], chips: MENU });
  }
  function notYet() {
    return say('Sorry about that. Try asking in different words, or pick a topic below. You can also mail our team and we\'ll get back to you.',
      { actions: [mailBtn()], chips: MENU });
  }
  const answer = (html, actions) => say(html, { actions }).then(askHelped);

  /* ---------- class → module → activity ---------- */
  function showClasses(intro) {
    const list = grades().map((g) => {
      const b = itemBtn(gradeLabel(g), `${activities().filter((a) => a.grade === g && !a.soon).length} ready`);
      b.addEventListener('click', () => { userSays(gradeLabel(g)); showModules(g); });
      return b;
    });
    return say(typeof intro === 'string' ? intro : 'Which class are you teaching? 🎒', { list, chips: MENU });
  }

  function showModules(g) {
    const acts = activities().filter((a) => String(a.grade) === String(g));
    if (!acts.length) {
      return say(`I couldn't find ${gradeLabel(g)} on the shelf. These classes are available:`, {})
        .then(showClasses);
    }
    const cats = CATS.filter((c) => acts.some((a) => catOf(a) === c));
    if (cats.length === 1) return showActivities(g, cats[0]);
    const list = cats.map((c) => {
      const n = acts.filter((a) => catOf(a) === c && !a.soon).length;
      const b = itemBtn(c, n ? `${n} ready` : 'coming soon');
      b.addEventListener('click', () => { userSays(c); showActivities(g, c); });
      return b;
    });
    return say(`Great, <b>${gradeLabel(g)}</b>! Which module?`, { list, chips: [{ label: '← All classes', run: showClasses }, ...MENU] });
  }

  function showActivities(g, cat) {
    const acts = activities().filter((a) => String(a.grade) === String(g) && catOf(a) === cat)
      .sort((a, b) => (a.soon ? 1 : 0) - (b.soon ? 1 : 0));
    const list = acts.map((a) => activityBtn(a));
    const ready = acts.filter((a) => !a.soon).length;
    return say(`<b>${gradeLabel(g)} · ${cat}</b>: ${ready ? 'pick an activity and I\'ll open it in the flasher.' : 'these activities are coming soon.'}`,
      { list, chips: [{ label: `← ${gradeLabel(g)} modules`, run: () => showModules(g) }, { label: '← All classes', run: showClasses }] });
  }

  function itemBtn(title, sub, code) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sp__item';
    b.innerHTML = (code ? '<code></code>' : '') + '<span></span><small></small>';
    if (code) b.querySelector('code').textContent = code;
    b.querySelector('span').textContent = title;
    b.querySelector('small').textContent = sub || '';
    return b;
  }

  function activityBtn(a) {
    const b = itemBtn(a.name, a.soon ? 'coming soon' : 'checking code…', a.code);
    // name on top, code status underneath, so long names keep their width
    const txt = document.createElement('span');
    txt.className = 'sp__txt';
    txt.append(b.querySelector('span'), b.querySelector('small'));
    b.append(txt);
    if (a.soon) { b.disabled = true; return b; }
    codeStatus(a).then((s) => {
      const sm = b.querySelector('small');
      sm.textContent = statusLabel(s);
      sm.dataset.ok = s.unknown ? '' : s.ready ? 'yes' : 'no';
    });
    b.addEventListener('click', () => { if (busy) return; userSays(a.name); offerGuide(a); });
    return b;
  }

  /* ---------- "guide me, or just open it?" ---------- */
  async function offerGuide(a) {
    const grade = a.grade ? ` · ${gradeLabel(a.grade)}` : '';
    const st = await codeStatus(a);
    if (!st.ready) {
      return say(`I found <b>${a.name}</b> (${a.code}${grade}). 🔎<br><br>${statusHtml(st)}<br><br>Ask your CognoSpace trainer if you need it soon.`,
        { actions: [mailBtn()], chips: [{ label: 'Check another activity', run: () => readyStart() }, ...MENU] });
    }
    let chosen = false;
    const pick = (guide) => () => {
      if (chosen || busy) return;
      chosen = true;
      log.querySelectorAll('.sp__acts--choice button').forEach((x) => { x.disabled = true; });
      userSays(guide ? 'Guide me step by step' : 'Just open the card');
      guide ? startGuide(a) : openAct(a);
    };
    return say(`I found <b>${a.name}</b> (${a.code}${grade}). 🎯<br><br>${statusHtml(st)}<br><br>Do you want me to <b>guide you step by step</b> on the screen, or just open the card?`,
      { actions: [
          { label: 'Guide me', run: pick(true), icon: 'guide' },
          { label: 'Just open the card', run: pick(false), ghost: true },
        ],
        chips: [{ label: '🧭 Guide me', run: pick(true), quiet: true }, { label: '📂 Just open it', run: pick(false), quiet: true }, ...MENU.slice(0, 3)] })
      .then(() => { log.lastElementChild?.querySelector('.sp__acts')?.classList.add('sp__acts--choice'); });
  }

  function startGuide(a) {
    if (window.CoggyApp?.openActivity) window.CoggyApp.openActivity(a.code);
    else location.hash = '#/flash';
    return say(`Let's go! 🧭 Follow the glowing box and the arrow on the screen. I'll hide for a moment so you can see everything.`)
      .then(() => setTimeout(() => {
        close();
        runTour(a);
      }, 500));
  }

  /* ---------- the on-screen tour ---------- */
  function tourSteps(a) {
    const q = (s) => document.querySelector(s);
    const card = () => q(`.card[data-code="${a.code}"]`) || q('.card[aria-selected="true"]');
    const uni = String(a.codeType).toLowerCase() === 'universal';
    const tableNow = () => (q('#tableNow')?.textContent || '').trim();
    const picked = () => tableNow() && tableNow() !== 'none picked';
    const connected = () => q('#navConnect')?.classList.contains('is-on');
    const steps = [
      { el: () => q('#boardPick'), title: 'Your board',
        text: `The board picked here is <b>${boardNow().label}</b>. If the board on your bench is a different one, click it here first.` },
      { el: card, title: 'This is your activity',
        text: `<b>${a.name}</b> is selected and loaded into the flasher. Later you can click any card on the shelf to pick it the same way.` },
      { el: () => card()?.querySelector('.card__top .card__wire') || card()?.querySelector('.card__wire'), title: 'Check the wiring',
        text: 'Click <b>Wiring</b> to see which part goes on which Coggy pin. Connect the parts first, then close the sheet and press <b>Next</b>.' },
    ];
    if (uni) {
      steps.push({ el: () => { const h = q('#uniHint'); return h && !h.hidden ? h : q('#targetName'); }, title: 'No table needed',
        text: 'This activity uses <b>Universal code</b>, so every table gets the same program. There\'s nothing to pick here.' });
    } else {
      steps.push({ el: () => q('#tableRow'), title: 'Select your table',
        text: picked()
          ? `Your table is set to <b>${tableNow()}</b>. If this Coggy belongs to a different table, click that table's name.`
          : 'Click your <b>table name</b> here (Pi, Newton, Kalam…). Each table has its own program.',
        wait: picked() ? null : picked, waitText: 'Waiting for you to click a table…', okText: () => `Table ${tableNow()} picked ✓` });
    }
    steps.push({ el: () => q('#navConnect'), title: 'Connect the Coggy',
      text: connected()
        ? `Your ${boardNow().short} is already connected ✓`
        : `Plug the ${boardNow().short} in with a USB <b>data</b> cable, then click <b>Connect ${boardNow().short}</b> and choose its port in the pop-up.`,
      wait: connected() ? null : connected, waitText: `Waiting for the ${boardNow().short} to connect…`, okText: () => `${boardNow().short} connected ✓` });
    steps.push({ el: () => q('#flashBtn'), title: 'Flash it!',
      text: `Click <b>Flash the ${boardNow().short}</b>. Keep the cable plugged in until the success pop-up appears. 🎉`,
      clickEnds: true });
    return steps;
  }

  let tourOn = null;
  function runTour(a) {
    tourOn?.end(false);
    const steps = tourSteps(a);
    const wrap = document.createElement('div');
    wrap.className = 'sptour';
    wrap.innerHTML = '<div class="sptour__shade"></div><div class="sptour__shade"></div><div class="sptour__shade"></div><div class="sptour__shade"></div>'
      + '<div class="sptour__ring"></div>'
      + '<div class="sptour__arrow"><svg viewBox="0 0 24 24"><path d="M9 2h6v10h5l-8 10-8-10h5z"/></svg></div>'
      + '<div class="sptour__tip" role="dialog" aria-label="Sparky guide"><div class="sptour__step"></div><div class="sptour__text"></div>'
      + '<div class="sptour__wait" hidden></div><div class="sptour__btns"><button type="button" class="sptour__skip">Skip tour</button>'
      + '<button type="button" class="sptour__back">Back</button><button type="button" class="sptour__next">Next</button></div></div>';
    document.body.append(wrap);
    const [sT, sB, sL, sR] = wrap.querySelectorAll('.sptour__shade');
    const ring = wrap.querySelector('.sptour__ring'), arrow = wrap.querySelector('.sptour__arrow'), tip = wrap.querySelector('.sptour__tip');
    const waitEl = wrap.querySelector('.sptour__wait'), nextB = wrap.querySelector('.sptour__next'), backB = wrap.querySelector('.sptour__back');
    let i = -1, target = null, raf = 0, okTimer = 0, unClick = null, done = false;

    const box = (el, x, y, w, h) => Object.assign(el.style, { left: x + 'px', top: y + 'px', width: Math.max(0, w) + 'px', height: Math.max(0, h) + 'px' });

    function place() {
      raf = requestAnimationFrame(place);
      const modal = document.querySelector('.modal:not([hidden])');
      wrap.style.visibility = modal ? 'hidden' : '';
      if (modal || !target) return;
      const s = steps[i];
      if (!target.isConnected) target = s.el() || target;
      const vw = innerWidth, vh = innerHeight, p = 8;
      const r = target.getBoundingClientRect();
      const x = r.left - p, y = r.top - p, w = r.width + p * 2, h = r.height + p * 2;
      box(sT, 0, 0, vw, y); box(sB, 0, y + h, vw, vh - y - h); box(sL, 0, y, x, h); box(sR, x + w, y, vw - x - w, h);
      box(ring, x, y, w, h);
      const tw = tip.offsetWidth, th = tip.offsetHeight, gap = 62;
      const fitsBelow = y + h + gap + th < vh - 8, fitsAbove = y - gap - th > 8;
      // a tall target (like the table list) gets the tip beside it, arrow pointing sideways
      const side = !fitsBelow && !fitsAbove ? (x - gap - tw > 8 ? 'left' : x + w + gap + tw < vw - 8 ? 'right' : null) : null;
      arrow.classList.toggle('is-left', side === 'left'); arrow.classList.toggle('is-right', side === 'right');
      if (side) {
        const cy = Math.min(Math.max(r.top + r.height / 2, 40), vh - 40);
        tip.style.left = (side === 'left' ? x - gap - tw : x + w + gap) + 'px';
        tip.style.top = Math.min(Math.max(cy - th / 2, 8), vh - th - 8) + 'px';
        arrow.classList.remove('is-up', 'is-down');
        arrow.style.left = (side === 'left' ? x - 29 : x + w + 29) + 'px';
        arrow.style.top = (cy - 23) + 'px';
      } else {
      const below = fitsBelow || !fitsAbove && vh - (y + h) > y;
      const cx = Math.min(Math.max(r.left + r.width / 2, 20), vw - 20);
      const tx = Math.min(Math.max(cx - tw / 2, 12), vw - tw - 12);
      const ty = below ? Math.min(y + h + gap, vh - th - 8) : Math.max(y - gap - th, 8);
      tip.style.left = tx + 'px'; tip.style.top = ty + 'px';
      arrow.classList.toggle('is-up', below); arrow.classList.toggle('is-down', !below);
      arrow.style.left = cx + 'px';
      arrow.style.top = (below ? y + h + 6 : y - 52) + 'px';
      }
      if (s.wait && !okTimer && s.wait()) {
        waitEl.textContent = s.okText(); waitEl.classList.add('is-ok');
        okTimer = setTimeout(() => go(i + 1), 900);
      }
    }

    function go(n) {
      clearTimeout(okTimer); okTimer = 0;
      unClick?.(); unClick = null;
      if (n >= steps.length) return end(true);
      if (n < 0) n = 0;
      // skip a step whose element isn't on the page
      while (n < steps.length && !steps[n].el()) n++;
      if (n >= steps.length) return end(true);
      i = n;
      const s = steps[i];
      target = s.el();
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      wrap.querySelector('.sptour__step').innerHTML = `<i>${i + 1}</i>${s.title}<span class="sptour__dots">${steps.map((_, k) => `<b class="${k === i ? 'on' : ''}"></b>`).join('')}</span>`;
      wrap.querySelector('.sptour__text').innerHTML = s.text;
      waitEl.hidden = !s.wait; waitEl.classList.remove('is-ok'); waitEl.textContent = s.waitText || '';
      backB.hidden = i === 0;
      nextB.textContent = s.clickEnds ? 'Finish' : s.wait ? 'Skip this step' : 'Next';
      if (s.clickEnds) {
        const t = target, h = () => setTimeout(() => end(true), 150);
        t.addEventListener('click', h, { once: true });
        unClick = () => t.removeEventListener('click', h);
      }
      tip.style.animation = 'none'; void tip.offsetWidth; tip.style.animation = '';
      nextB.focus({ preventScroll: true });
    }

    function end(finished) {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf); clearTimeout(okTimer); unClick?.();
      document.removeEventListener('keydown', onKey, true);
      wrap.remove();
      tourOn = null;
      if (!finished) return;
      say(`That's the whole journey for <b>${a.name}</b>! 🎉 When the green tick pops up, the Coggy is running its new program.`, {}).then(askHelped);
      if (!matchMedia('(max-width:560px)').matches) open();
    }

    function onKey(e) {
      if (e.key === 'Escape' && !document.querySelector('.modal:not([hidden])')) { e.stopPropagation(); end(false); }
      else if (e.key === 'ArrowRight' && e.target === nextB) go(i + 1);
    }

    nextB.addEventListener('click', () => go(i + 1));
    backB.addEventListener('click', () => go(i - 1));
    wrap.querySelector('.sptour__skip').addEventListener('click', () => end(false));
    wrap.querySelectorAll('.sptour__shade').forEach((s) => s.addEventListener('click', () => {
      tip.style.animation = 'none'; void tip.offsetWidth; tip.style.animation = 'spIn .35s cubic-bezier(.3,1.3,.5,1) both';
    }));
    document.addEventListener('keydown', onKey, true);
    tourOn = { end };
    go(0);
    place();
  }

  function openAct(a) {
    if (window.CoggyApp?.openActivity) window.CoggyApp.openActivity(a.code);
    else location.hash = '#/flash';
    const uni = String(a.codeType).toLowerCase() === 'universal';
    const next = uni
      ? 'It uses <b>Universal code</b>, so there\'s no table to pick. Connect your Coggy and press <b>Flash</b>.'
      : 'It uses <b>Table wise code</b>. Pick your table, connect your Coggy, then press <b>Flash</b>.';
    if (matchMedia('(max-width:560px)').matches) setTimeout(close, 1400);
    return say(`Done! I've opened <b>${a.name}</b> (${a.code}) in the flasher. ${next}`).then(askHelped);
  }

  /* ---------- "which activities are ready to flash?" ---------- */
  function readyStart() {
    return showClasses('I can check that for you! 🔎 Pick your <b>class</b> and then the <b>module</b>, and I\'ll show which activities have code ready.<br><br>Or just <b>type an activity name</b> (like <i>Traffic Signals</i>) and I\'ll tell you if its code is available.');
  }

  /* ---------- knowledge ---------- */
  const STEPS = '<ol><li>Pick your board (ESP32 Coggy or Arduino Nano) under <b>Choose your board</b>.</li><li>Plug it into the computer with a USB data cable.</li><li>Press <b>Connect</b> and choose the port in the pop-up.</li><li>Pick the activity from the shelf (or ask me to find it).</li><li>For <b>Table wise</b> activities, pick your table.</li><li>Press <b>Flash</b> and wait for the success pop-up. 🎉</li></ol>';

  const INTENTS = [
    { id: 'thanks', keys: ['thank', 'thanks', 'thx', 'bye', 'solved', 'that helped', 'got it', 'done', 'great', 'awesome', 'ok thanks'],
      run: () => closing() },
    { id: 'greet', keys: ['hi', 'hello', 'hey', 'hii', 'namaste', 'good morning', 'good afternoon', 'good evening', 'yo'], whole: true,
      run: () => say(`Hello! 👋 I'm <b>${NAME}</b>, your Coggy Flasher guide. Ask me about flashing, drivers, activities or anything on this site.`, { chips: MENU }) },
    { id: 'developer', keys: ['who developed', 'who made', 'who built', 'who created', 'who designed', 'developer', 'developed by', 'creator', 'made by', 'designed by'],
      run: () => answer(`${C.developer || ''} 🛠️<br><br>${C.aboutCognoSpace || ''}`, [{ label: 'Visit cognospace.in', href: C.website, icon: 'web' }]) },
    { id: 'bot', keys: ['who are you', 'your name', 'what are you', 'are you a bot', 'are you human', 'sparky'],
      run: () => answer(`I'm <b>${NAME}</b> ⚡, a little helper built into Coggy Flasher. I can find activities, get you drivers, explain flashing and answer questions about CognoSpace and the Coggy.`) },
    { id: 'drivers', keys: ['driver', 'drivers', 'ch340', 'cp2102', 'cp210', 'usb driver', 'install driver', 'exe', 'zip'],
      run: () => answer('Here are the USB drivers for Windows. 💾 Download the zip, extract it, run the installer inside, then unplug the Coggy and plug it back in. The install guide walks through every step with pictures.<br><br>You only need this if the Coggy doesn\'t show up when you press <b>Connect Coggy</b>.', [driversBtn(), driverGuideBtn()]) },
    { id: 'wiring', keys: ['wiring', 'wire', 'pin', 'pins', 'connections', 'connect sensor', 'circuit'],
      run: () => say('Every activity card has a <b>Wiring</b> button 🔧 that shows which part goes on which Coggy pin. It\'s great for showing students the connections. Want me to find an activity?', { chips: [{ label: 'Browse activities', run: showClasses }, ...MENU] }) },
    { id: 'sensor', keys: ['sensor test', 'sensor testing', 'test sensor', 'test my sensor', 'testing sensor', 'check sensor', 'sensor'],
      run: () => answer('Sensor Testing opens in a new tab, where you can check that each sensor on the kit is working. 🔬', [sensorBtn()]) },
    { id: 'connect', keys: ['not connect', 'cannot connect', 'can\'t connect', 'cant connect', 'connection', 'no port', 'port', 'not detected', 'not showing', 'not found', 'com port', 'not recognised', 'not recognized', 'connect'],
      run: () => answer('Let\'s get your Coggy connected. 🔌<ol><li>Use a USB <b>data</b> cable. Some cables only charge.</li><li>Use <b>Chrome</b> or <b>Edge</b> on a computer.</li><li>If no port appears, install the USB drivers below, then replug the Coggy.</li><li>Hold <b>Shift</b> while pressing Connect to see every port.</li><li>Close any other app using the port, such as the Arduino IDE.</li></ol>', [driversBtn()]) },
    { id: 'failed', keys: ['failed', 'fail', 'error', 'stuck', 'timeout', 'timed out', 'broke', 'not working', 'problem', 'issue'],
      run: () => answer('If a flash fails partway: 🛠️<ol><li>Lower the <b>Transfer speed</b> in the Board panel to 115200.</li><li>Try another USB port or cable.</li><li>Hold the <b>BOOT</b> button on the Coggy while pressing Flash.</li><li>Tick <b>Erase the whole flash first</b> and try again.</li></ol>If the Coggy isn\'t detected at all, ask me "Coggy not connecting".') },
    { id: 'nocode', keys: ['no code', 'oh no', 'not uploaded', 'missing', 'no program', 'program not found', 'build missing'],
      run: () => answer('"No code uploaded" means the program for that activity isn\'t on the server yet for your table. Nothing is written to the Coggy, so it keeps its old program. 😊<br><br>Check you picked the right table. If it\'s still missing, ask your CognoSpace trainer to upload it.', [mailBtn()]) },
    { id: 'table', keys: ['table wise', 'universal', 'which table', 'table', 'bench', 'code type'],
      run: () => answer('Every activity card shows one of two tags:<ul><li><b>Table wise code</b>: each lab table has its own program, so pick your table (Pi, Newton, Kalam…) before flashing.</li><li><b>Universal code</b>: one program for every table, so there\'s nothing to pick. Just press Flash.</li></ul>') },
    { id: 'wifi', keys: ['wifi', 'wi-fi', 'password', 'ssid', 'credentials', 'hotspot', 'ip address'],
      run: () => answer('IoT activities that use Wi-Fi have a <b>Wi-Fi credentials</b> button on their card. It shows the network name, password and web address for that table. 📶') },
    { id: 'browser', keys: ['browser', 'chrome', 'edge', 'firefox', 'safari', 'mobile', 'phone', 'tablet', 'ipad', 'web serial', 'opera'],
      run: () => answer('Coggy Flasher works in <b>Chrome</b>, <b>Edge</b> or <b>Opera</b> on a Windows, Mac, Linux or Chromebook computer. 💻 Phones, tablets, Firefox and Safari can\'t talk to USB boards from a web page.') },
    { id: 'serial', keys: ['serial monitor', 'serial', 'monitor', 'baud', 'output'],
      run: () => answer('After flashing, press <b>Open serial monitor</b> in the success pop-up, or use the console on the flasher page, to see what the Coggy prints. 📟') },
    { id: 'disconnect', keys: ['disconnect', 'unplug', 'remove', 'eject'],
      run: () => answer('Press <b>Disconnect Coggy</b> in the success pop-up after flashing, then unplug the cable. The Coggy keeps running its new program. ✅') },
    { id: 'ready', keys: ['ready to flash', 'ready', 'available', 'availability', 'avaiable', 'which activities', 'what activities', 'what all activities', 'code available', 'is code'],
      run: () => readyStart() },
    { id: 'flash', keys: ['how to flash', 'flash', 'upload code', 'upload program', 'how to use', 'steps', 'burn', 'program the', 'install code', 'start'],
      run: () => answer('Flashing a Coggy takes less than 2 minutes: ⚡' + STEPS, [flasherBtn()]) },
    { id: 'browse', keys: ['browse', 'activity', 'activities', 'list', 'class', 'grade', 'module', 'project', 'projects', 'experiment'],
      run: () => showClasses() },
    { id: 'coggy', keys: ['coggy', 'board', 'esp32', 'what is coggy'],
      run: () => answer(`${C.aboutCoggy || ''} 🤖`, [flasherBtn()]) },
    { id: 'cognospace', keys: ['cognospace', 'cogno', 'company', 'organisation', 'organization', 'about you', 'about us'],
      run: () => answer(`${C.aboutCognoSpace || ''} 🚀<br><br>${C.developer || ''}`, [{ label: 'Visit cognospace.in', href: C.website, icon: 'web' }]) },
    { id: 'contact', keys: ['contact', 'email', 'mail', 'support', 'help desk', 'phone number', 'call', 'trainer', 'human'],
      run: () => answer(`You can reach our team at <a href="mailto:${EMAIL}">${EMAIL}</a>. ✉️`, [mailBtn()]) },
  ];

  const norm = (s) => ' ' + String(s).toLowerCase().replace(/[^a-z0-9&'\- ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const has = (t, k) => t.includes(' ' + k + ' ') || (k.includes(' ') && t.includes(k));

  const WORDNUM = { three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  function gradeIn(t) {
    let m = t.match(/\b(?:grade|class|std|standard|g)\s*-?\s*(\d{1,2})\b/) || t.match(/\b(\d{1,2})(?:st|nd|rd|th)\s*(?:grade|class|std)/);
    if (m) return Number(m[1]);
    m = t.match(/(?:grade|class|std)\s+(three|four|five|six|seven|eight|nine|ten)\b/);
    if (m) return WORDNUM[m[1]];
    if (/educator|resource/.test(t)) return 'resources';
    return null;
  }
  function catIn(t) {
    if (/\bai\b|artificial|machine learning/.test(t)) return 'AI';
    if (/iot|automation|internet of things/.test(t)) return 'IoT/Automation';
    if (/mechatronic|robot/.test(t)) return 'Mechatronics';
    return null;
  }

  const STOP = new Set(['the', 'and', 'for', 'how', 'what', 'with', 'activity', 'open', 'flash', 'code', 'want', 'need', 'please', 'show', 'find', 'can', 'you', 'this', 'that', 'class', 'grade']);
  function activityMatches(t) {
    const words = t.trim().split(' ').filter((w) => w.length > 2 && !STOP.has(w));
    if (!words.length) return [];
    return activities().map((a) => {
      const hay = norm(a.name + ' ' + (a.components || []).join(' ')).trim();
      const nameHits = words.filter((w) => norm(a.name).includes(w)).length;
      const hits = words.filter((w) => hay.includes(w)).length;
      return { a, score: nameHits * 2 + hits };
    }).filter((x) => x.score >= 2).sort((x, y) => y.score - x.score).slice(0, 6).map((x) => x.a);
  }

  function handle(raw) {
    const text = String(raw).trim();
    if (!text || busy) return;
    userSays(text);
    const t = norm(text);

    // 1. an activity code, e.g. CS-G03-A01 or g3 a1
    const codeM = text.toUpperCase().replace(/\s+/g, '').match(/CS-?(G\d{2}|ER)-?(AI|A)(\d{2})/);
    if (codeM) {
      const code = `CS-${codeM[1]}-${codeM[2]}${codeM[3]}`;
      const a = activities().find((x) => x.code === code);
      if (a) return a.soon ? say(`<b>${code}</b> is coming soon. Its program hasn't been written yet. ⏳`).then(askHelped) : offerGuide(a);
    }

    // 2. an activity name, maybe with its class: "g3 digital dice", "traffic signals"
    const g = gradeIn(t);
    const isStrong = (a) => norm(a.name).trim().split(' ').every((w) => w.length < 3 || t.includes(w));
    const named = activityMatches(t);
    const inGrade = g === null ? named : named.filter((a) => String(a.grade) === String(g));
    const best = inGrade.find(isStrong) || (g === null ? null : named.find(isStrong));
    if (best && !best.soon) return offerGuide(best);
    if (best && best.soon) return say(`<b>${best.name}</b> (${best.code}) is coming soon. Its program hasn't been written yet. ⏳`, { chips: MENU });

    // 3. a class, maybe with a module: "grade 3", "class 5 ai"
    if (g !== null && !INTENTS.some((i) => ['drivers', 'sensor', 'developer', 'thanks'].includes(i.id) && i.keys.some((k) => has(t, k)))) {
      const cat = catIn(t);
      if (cat && activities().some((a) => String(a.grade) === String(g) && catOf(a) === cat)) return showActivities(g, cat);
      return showModules(g);
    }

    // 3. owner-added questions
    for (const f of C.faq || []) {
      if ((f.keys || []).some((k) => has(t, String(k).toLowerCase()))) {
        return answer(f.answer, (f.buttons || []).map((b) => ({ ...b, icon: /^mailto:/.test(b.href) ? 'mail' : 'out' })));
      }
    }

    // 5. built-in topics
    for (const it of INTENTS) {
      if (it.keys.some((k) => it.whole ? t.startsWith(' ' + k + ' ') && t.trim().split(' ').length <= 3 : has(t, k))) return it.run();
    }

    if (named.length) {
      return say('Is it one of these? 🔎', { list: named.map(activityBtn), chips: MENU });
    }

    // 6. nothing matched
    return say(`Hmm, I'm not sure about that one. 🤔 Try one of these topics, or mail our team at <a href="mailto:${EMAIL}">${EMAIL}</a>.`,
      { actions: [mailBtn()], chips: MENU });
  }

  /* ---------- open / close ---------- */
  let started = false;
  function open() {
    root.classList.add('is-open');
    document.documentElement.classList.add('sp-lock');
    win.setAttribute('aria-hidden', 'false');
    fab.setAttribute('aria-expanded', 'true');
    hello.hidden = true;
    root.querySelector('.sp__dot')?.remove();
    if (!started) { started = true; greet(); }
    setTimeout(() => input.focus({ preventScroll: true }), 300);
  }
  function close() {
    root.classList.remove('is-open');
    document.documentElement.classList.remove('sp-lock');
    win.setAttribute('aria-hidden', 'true');
    fab.setAttribute('aria-expanded', 'false');
    fab.focus({ preventScroll: true });
  }
  function greet() {
    const hour = new Date().getHours();
    const hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    say(`${hi}! 👋 I'm <b>${NAME}</b>, your Coggy Flasher guide.`)
      .then(() => say('I can help you flash a Coggy, find an activity for your class, download drivers, open Sensor Testing, or tell you about CognoSpace. What do you need?', { chips: MENU }));
  }

  /* keep scrolling inside the chat: at the top or bottom of the log the page stays put */
  const canScroll = (el, dy) => el && el.scrollHeight > el.clientHeight + 1 &&
    (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  win.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;                                  // pinch-zoom
    const inChips = chipsEl.contains(e.target);
    if (inChips && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (inChips && e.deltaY) { chipsEl.scrollLeft += e.deltaY; e.preventDefault(); return; }
    if (!(log.contains(e.target) && canScroll(log, e.deltaY))) e.preventDefault();
  }, { passive: false });
  let touchY = 0;
  win.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  win.addEventListener('touchmove', (e) => {
    if (chipsEl.contains(e.target)) return;
    const dy = touchY - e.touches[0].clientY;
    if (!(log.contains(e.target) && canScroll(log, dy))) e.preventDefault();
  }, { passive: false });

  fab.addEventListener('click', open);
  $('spClose').addEventListener('click', close);
  $('spRestart').addEventListener('click', () => { if (busy) return; log.innerHTML = ''; greet(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; handle(v); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('is-open')) close(); });

  /* a small hello bubble once per visit */
  let seen = false;
  try { seen = sessionStorage.getItem('sparky-hello') === '1'; } catch {}
  if (!seen) {
    setTimeout(() => {
      if (root.classList.contains('is-open')) return;
      hello.innerHTML = `Hi! I'm <b>${NAME}</b> ⚡ Need help flashing? <button class="sp__hello-x" type="button" aria-label="Dismiss">×</button>`;
      hello.hidden = false;
      try { sessionStorage.setItem('sparky-hello', '1'); } catch {}
      setTimeout(() => { hello.hidden = true; }, 9000);
    }, 2500);
  }
  hello.addEventListener('click', (e) => {
    if (e.target.closest('.sp__hello-x')) { hello.hidden = true; return; }
    open();
  });
})();

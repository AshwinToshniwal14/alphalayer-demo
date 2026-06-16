/* AlphaLayer prototype - interactive shell.
   Data-attribute driven: no framework. Works over file://. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const stage = $('#stage');
  const tabbar = $('#tabbar');
  let history = [];
  let current = null;

  function screens() { return $$('.screen', stage); }

  // ---- demo state + binding ----
  const CHECK = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
  const state = {
    strategyName: 'Balanced Core', strategyTier: 'Balanced', strategyTierClass: 'tier-b', strategyDD: '3.5%',
    strategyDesc: 'A non-directional options strategy on Nifty and Sensex that earns from time decay and low volatility.',
    strategyNet: '+6.8', strategyMin: '₹10,00,000'
  };
  function bind() {
    $$('[data-bind]').forEach(el => { const k = el.getAttribute('data-bind'); if (state[k] != null) el.textContent = state[k]; });
    $$('[data-tier-badge]').forEach(el => { el.className = 'tier ' + (state.strategyTierClass || 'tier-b'); el.textContent = state.strategyTier || ''; });
  }

  function indianGroupInt(n) { return indianGroup(Math.round(n).toString()); }

  // ---- live sums (holdings selection) ----
  function updateSums(scr) {
    if (!scr) scr = current;
    $$('[data-sumgroup]', scr).forEach(group => {
      const need = parseFloat(group.getAttribute('data-need')) || 0;
      let total = 0;
      $$('[data-amt]', group).forEach(row => {
        const chk = row.querySelector('.check');
        if (chk && chk.classList.contains('on')) total += parseFloat(row.getAttribute('data-amt')) || 0;
      });
      const outId = group.getAttribute('data-sumgroup');
      const out = $('[data-sum-out="' + outId + '"]', scr);
      if (out) out.textContent = '₹' + indianGroupInt(total) + ' ' + (out.getAttribute('data-sum-label') || 'selected');
      const bar = $('[data-sum-bar="' + outId + '"]', scr);
      if (bar) bar.style.width = Math.min(100, need ? (total / need * 100) : 0) + '%';
    });
  }

  // ---- transfer status simulation ----
  function transferSim(scr) {
    if (scr._sim) return;
    scr._sim = true;
    const prog = $('.js-tprog', scr), pill = $('.js-tpill', scr), cont = $('.js-tcontinue', scr);
    const steps = $$('.tl-step', scr);
    setTimeout(() => { if (prog) prog.style.width = '84%'; }, 1300);
    setTimeout(() => {
      if (steps[2]) { steps[2].classList.remove('active'); steps[2].classList.add('done'); const n = steps[2].querySelector('.node'); if (n) n.innerHTML = CHECK; }
      if (steps[3]) steps[3].classList.add('active');
    }, 2400);
    setTimeout(() => {
      if (prog) prog.style.width = '100%';
      if (steps[3]) { steps[3].classList.remove('active'); steps[3].classList.add('done'); const n = steps[3].querySelector('.node'); if (n) n.innerHTML = CHECK; }
      if (pill) { pill.className = 'pill pill-green js-tpill'; pill.innerHTML = '<span class="dot dot-green"></span>Settled'; }
      if (cont) { cont.classList.remove('is-off'); cont.disabled = false; cont.textContent = 'Continue'; }
    }, 4200);
  }

  function resetDemo() {
    // full, pristine reset to the splash for the next session (clears all transient UI state)
    window.location.replace(window.location.pathname + window.location.search);
  }

  function setTabbar(id) {
    const scr = document.getElementById(id);
    const tab = scr && scr.getAttribute('data-tab');
    if (tab && tabbar) {
      tabbar.style.display = 'flex';
      $$('.tab', tabbar).forEach(t => t.classList.toggle('active', t.getAttribute('data-tab') === tab));
    } else if (tabbar) {
      tabbar.style.display = 'none';
    }
  }

  function runEnter(scr) {
    // count-ups
    $$('.countup', scr).forEach(el => countUp(el));
    // portfolio flip card: reveal "with strategy" once, on first view
    const flip = scr.querySelector('.js-autoflip');
    if (flip && !flip._auto) {
      flip._auto = true;
      flip.classList.remove('on');
      setTimeout(() => flip.classList.add('on'), 800);
    }
    if (scr.id === 'transfer-status') transferSim(scr);
    updateSums(scr);
  }

  function show(id, opts = {}) {
    const target = document.getElementById(id);
    if (!target || target === current) return;
    const back = opts.back;
    if (current) {
      current.classList.remove('active');
      if (!back) current.classList.add('exit-left');
      else current.classList.remove('exit-left');
      const leaving = current;
      setTimeout(() => { leaving.classList.remove('exit-left'); }, 360);
    }
    // ensure target starts from correct side
    if (back) { target.style.transition = 'none'; target.classList.add('exit-left'); void target.offsetWidth; target.style.transition = ''; target.classList.remove('exit-left'); }
    target.classList.remove('exit-left');
    target.classList.add('active');
    current = target;
    setTabbar(id);
    runEnter(target);
    if (!back) history.push(id);
    try { window.location.hash = id; } catch (e) {}
    // scroll body to top
    const b = $('.body', target); if (b) b.scrollTop = 0;
  }

  function goBack() {
    if (history.length > 1) {
      history.pop();
      const prev = history[history.length - 1];
      show(prev, { back: true });
    }
  }

  // ---- count-up ----
  function indianGroup(intStr) {
    // group last 3 then pairs
    let s = intStr;
    if (s.length <= 3) return s;
    const last3 = s.slice(-3);
    let rest = s.slice(0, -3);
    rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return rest + ',' + last3;
  }
  function fmt(val, dec, prefix, suffix, sign) {
    let n = Number(val);
    let s = '';
    if (sign && n > 0) s += '+';
    if (n < 0) s += '-';
    n = Math.abs(n);
    let fixed = dec > 0 ? n.toFixed(dec) : Math.round(n).toString();
    let [ip, dp] = fixed.split('.');
    ip = indianGroup(ip);
    s += (prefix || '') + ip + (dp ? '.' + dp : '') + (suffix || '');
    return s;
  }
  function countUp(el) {
    if (el._done && el.getAttribute('data-once') === '1') return;
    const to = parseFloat(el.getAttribute('data-count'));
    if (isNaN(to)) return;
    const dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const sign = el.getAttribute('data-sign') === '1';
    const dur = 850;
    const start = performance.now();
    function tick(now) {
      let p = Math.min(1, (now - start) / dur);
      p = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = fmt(to * p, dec, prefix, suffix, sign);
      if (p < 1) requestAnimationFrame(tick); else { el.textContent = fmt(to, dec, prefix, suffix, sign); el._done = true; }
    }
    requestAnimationFrame(tick);
  }

  // ---- bottom sheet ----
  let scrim;
  function openSheet(id) {
    const sheet = document.getElementById(id);
    if (!sheet) return;
    if (!scrim) { scrim = $('#scrim'); }
    scrim.classList.add('open');
    sheet.classList.add('open');
    scrim._active = sheet;
  }
  function closeSheet() {
    if (scrim && scrim._active) { scrim._active.classList.remove('open'); }
    if (scrim) scrim.classList.remove('open');
  }

  // ---- multi-step ----
  function gotoStep(scr, idx) {
    const steps = $$('[data-step]', scr);
    steps.forEach((s, i) => s.style.display = (i === idx ? '' : 'none'));
    scr._step = idx;
    const prog = $('.js-stepprog', scr);
    if (prog) prog.style.width = ((idx + 1) / steps.length * 100) + '%';
    const counter = $('.js-stepcount', scr);
    if (counter) counter.textContent = (idx + 1) + ' of ' + steps.length;
    const b = $('.body', scr); if (b) b.scrollTop = 0;
  }

  // ---- carousel ----
  function carouselGo(car, idx) {
    const slidesEl = $('.slides', car);
    const slides = $$('.slide', slidesEl);
    idx = Math.max(0, Math.min(slides.length - 1, idx));
    slides.forEach(s => s.style.transform = `translateX(${-idx * 100}%)`);
    $$('.dots i', car).forEach((d, i) => d.classList.toggle('on', i === idx));
    car._idx = idx;
    const last = car.getAttribute('data-last-go');
    const nextBtn = $('.js-carousel-next', car);
    if (nextBtn && last) nextBtn.setAttribute('data-go-pending', idx === slides.length - 1 ? last : '');
  }

  // ---- global click delegation ----
  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-go],[data-back],[data-tab],[data-sheet],[data-close-sheet],[data-toggle],[data-pick-strategy],[data-pick],[data-reset],[data-next-step],[data-prev-step],[data-carousel-next],[data-carousel-prev],.tab');
    if (!t) return;

    if (t.hasAttribute('data-back')) { e.preventDefault(); goBack(); return; }
    if (t.hasAttribute('data-close-sheet')) { e.preventDefault(); closeSheet(); return; }
    if (t.hasAttribute('data-sheet')) { e.preventDefault(); openSheet(t.getAttribute('data-sheet')); return; }
    if (t.hasAttribute('data-reset')) { e.preventDefault(); resetDemo(); return; }
    if (t.hasAttribute('data-pick-strategy')) {
      e.preventDefault();
      state.strategyName = t.getAttribute('data-name') || state.strategyName;
      state.strategyTier = t.getAttribute('data-tier') || state.strategyTier;
      state.strategyTierClass = t.getAttribute('data-tierclass') || state.strategyTierClass;
      state.strategyDD = t.getAttribute('data-ddlimit') || state.strategyDD;
      state.strategyDesc = t.getAttribute('data-desc') || state.strategyDesc;
      state.strategyNet = t.getAttribute('data-net') || state.strategyNet;
      state.strategyMin = t.getAttribute('data-min') || state.strategyMin;
      bind();
      show(t.getAttribute('data-go') || 'strategy-detail');
      return;
    }
    if (t.hasAttribute('data-pick')) {
      e.preventDefault();
      const grp = t.getAttribute('data-pick');
      $$('[data-pick="' + grp + '"]').forEach(o => o.classList.remove('picked'));
      t.classList.add('picked');
      return;
    }
    if (t.hasAttribute('data-toggle')) {
      e.preventDefault();
      t.classList.toggle('on');
      updateSums(t.closest('.screen'));
      const cb = t.getAttribute('data-cb-update');
      if (cb) { const fn = window[cb]; if (typeof fn === 'function') fn(); }
      return;
    }
    if (t.classList.contains('tab') && t.hasAttribute('data-go')) { /* fall through to data-go */ }

    if (t.hasAttribute('data-next-step')) {
      e.preventDefault();
      const scr = t.closest('.screen'); const steps = $$('[data-step]', scr);
      const ni = (scr._step || 0) + 1;
      if (ni < steps.length) gotoStep(scr, ni);
      else { const go = t.getAttribute('data-go'); if (go) show(go); }
      return;
    }
    if (t.hasAttribute('data-prev-step')) {
      e.preventDefault();
      const scr = t.closest('.screen');
      const pi = (scr._step || 0) - 1;
      if (pi >= 0) gotoStep(scr, pi); else goBack();
      return;
    }
    if (t.hasAttribute('data-carousel-next')) {
      e.preventDefault();
      const car = t.closest('.carousel'); const slides = $$('.slide', car);
      if ((car._idx || 0) >= slides.length - 1) { const go = car.getAttribute('data-last-go'); if (go) show(go); }
      else carouselGo(car, (car._idx || 0) + 1);
      return;
    }
    if (t.hasAttribute('data-carousel-prev')) { e.preventDefault(); const car = t.closest('.carousel'); carouselGo(car, (car._idx || 0) - 1); return; }

    if (t.hasAttribute('data-go')) {
      e.preventDefault();
      show(t.getAttribute('data-go'));
      return;
    }
  });

  // scrim click closes
  document.addEventListener('click', function (e) {
    if (e.target.id === 'scrim') closeSheet();
  });

  // browser / OS back + forward gesture: sync the router to the URL hash.
  // show() sets the hash on each navigation, so each forward step is a browser
  // history entry; a back gesture reverts the hash and we navigate to it.
  window.addEventListener('hashchange', function () {
    const id = location.hash.slice(1);
    if (!id || !document.getElementById(id)) return;
    if (current && id === current.id) return; // ignore our own hash writes
    closeSheet();
    show(id, { back: true });
  });

  // ---- init ----
  function init() {
    // init any multi-step screens to step 0
    $$('.screen').forEach(scr => { if ($('[data-step]', scr)) gotoStep(scr, 0); });
    $$('.carousel').forEach(car => carouselGo(car, 0));
    const start = (location.hash && document.getElementById(location.hash.slice(1))) ? location.hash.slice(1) : (stage.getAttribute('data-start') || screens()[0].id);
    history = [start];
    const s = document.getElementById(start);
    s.style.transition = 'none'; s.classList.add('active'); void s.offsetWidth; s.style.transition = '';
    current = s; setTabbar(start); runEnter(s); bind();
  }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);

  window.AL = { show, goBack, openSheet, closeSheet };
})();

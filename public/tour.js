/* Subsidy360 Guided Spotlight Tour — plain JS, mobile-first */
(() => {
  const DONE_KEY = 'subsidy360_tour_done', STEP_KEY = 'subsidy360_tour_step';
  // Edit selector, text, and page to match your HTML (ONLY these 7 allowed options).
  const TOUR_STEPS = [
    { selector: '#tour-central-schemes', text: 'Browse Central Government Schemes available across India.', page: 'index.html' },
    { selector: '#tour-state-schemes', text: 'Explore State Government Schemes tailored to your state.', page: 'index.html' },
    { selector: '#tour-pm-surya-ghar', text: 'Check PM Surya Ghar for rooftop solar subsidies.', page: 'index.html' },
    { selector: '#tour-pm-kisan', text: 'View PM-KISAN income support details for farmers.', page: 'index.html' },
    { selector: '#tour-ayushman-bharat', text: 'See Ayushman Bharat health insurance up to ₹5 Lakh.', page: 'index.html' },
    { selector: '#tour-pmegp', text: 'Discover PMEGP support for entrepreneurship & self-employment.', page: 'index.html' },
    { selector: '#tour-pmay-g', text: 'Review PMAY-G housing support for rural families.', page: 'index.html' }
  ];
  // Safe localStorage wrapper; skip quietly if storage is unavailable.
  const store = {
    ok() { try { localStorage.setItem('__s360', '1'); localStorage.removeItem('__s360'); return true; } catch { return false; } },
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const matchesPage = (p) => !p || (location.pathname.split('/').pop() || 'index.html').toLowerCase() === p.toLowerCase() || location.pathname.endsWith('/');
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const savedStep = () => { const n = parseInt(store.get(STEP_KEY), 10); return Number.isInteger(n) && n >= 0 && n < TOUR_STEPS.length ? n : 0; };
  let idx = 0, active = false, targetEl = null, rafId = 0, overlay, spotlight, arrow, tooltip, counterEl, textEl, nextBtn;

  // Build spotlight cutout, green SVG arrow, and accessible tooltip dialog.
  function buildUI() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 's360-overlay';
    overlay.innerHTML =
      '<div class="s360-spotlight" aria-hidden="true"></div>' +
      '<div class="s360-arrow" data-dir="up" aria-hidden="true"><svg viewBox="0 0 28 28" width="28" height="28"><path d="M14 3L25 14h-7v11h-8V14H3z"/></svg></div>' +
      '<div class="s360-tooltip" role="dialog" aria-modal="true" aria-live="polite" aria-label="Guided tour">' +
      '<div class="s360-counter"></div><p class="s360-text"></p><div class="s360-actions">' +
      '<button type="button" class="s360-btn s360-skip">Skip tour</button><button type="button" class="s360-btn s360-next">Next</button></div></div>';
    document.body.appendChild(overlay);
    [spotlight, arrow, tooltip, counterEl, textEl, nextBtn] =
      ['.s360-spotlight', '.s360-arrow', '.s360-tooltip', '.s360-counter', '.s360-text', '.s360-next'].map((s) => overlay.querySelector(s));
    overlay.querySelector('.s360-skip').addEventListener('click', () => finish(true));
    nextBtn.addEventListener('click', advance);
  }

  // Keep spotlight, tooltip, and arrow aligned within safe-area viewport bounds.
  function position() {
    if (!active || !targetEl || !document.contains(targetEl)) return;
    const cs = getComputedStyle(overlay), vw = innerWidth, vh = visualViewport ? visualViewport.height : innerHeight;
    const sT = parseFloat(cs.paddingTop) || 0, sR = parseFloat(cs.paddingRight) || 0, sB = parseFloat(cs.paddingBottom) || 0, sL = parseFloat(cs.paddingLeft) || 0;
    const r = targetEl.getBoundingClientRect(), pad = 6;
    const sX = r.left - pad, sY = r.top - pad, sW = r.width + pad * 2, sH = r.height + pad * 2;
    Object.assign(spotlight.style, { left: `${sX}px`, top: `${sY}px`, width: `${sW}px`, height: `${sH}px` });
    const tw = tooltip.offsetWidth, th = tooltip.offsetHeight, aSz = 28, gap = aSz + 10, m = 8;
    const below = vh - sB - m - (sY + sH), above = sY - (sT + m), right = vw - sR - m - (sX + sW), left = sX - (sL + m);
    let dir = 'up', tx = clamp(sX + sW / 2 - tw / 2, sL + m, vw - sR - tw - m), ty = sY + sH + gap;
    if (below >= th + gap) { dir = 'up'; ty = sY + sH + gap; }
    else if (above >= th + gap) { dir = 'down'; ty = sY - gap - th; }
    else if (right >= tw + gap) { dir = 'left'; tx = sX + sW + gap; ty = clamp(sY + sH / 2 - th / 2, sT + m, vh - sB - th - m); }
    else if (left >= tw + gap) { dir = 'right'; tx = sX - gap - tw; ty = clamp(sY + sH / 2 - th / 2, sT + m, vh - sB - th - m); }
    else { dir = below >= above ? 'up' : 'down'; ty = clamp(dir === 'up' ? sY + sH + gap : sY - gap - th, sT + m, vh - sB - th - m); }
    Object.assign(tooltip.style, { left: `${tx}px`, top: `${ty}px` });
    const ax = dir === 'left' ? tx - aSz - 4 : dir === 'right' ? tx + tw + 4 : clamp(sX + sW / 2 - aSz / 2, tx + 12, tx + tw - aSz - 12);
    const ay = dir === 'up' ? ty - aSz - 4 : dir === 'down' ? ty + th + 4 : clamp(sY + sH / 2 - aSz / 2, ty + 12, ty + th - aSz - 12);
    arrow.dataset.dir = dir;
    Object.assign(arrow.style, { left: `${ax}px`, top: `${ay}px` });
  }

  const schedulePos = () => { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(position); };
  const saveProgress = (nextIdx) => nextIdx >= TOUR_STEPS.length ? (store.set(DONE_KEY, '1'), store.del(STEP_KEY)) : store.set(STEP_KEY, String(nextIdx));

  // Scroll target into view and render step UI, or pause if target navigated away.
  function showStep(i) {
    const step = TOUR_STEPS[i];
    if (!step || !matchesPage(step.page) || !(targetEl = document.querySelector(step.selector))) return finish(false);
    idx = i; buildUI();
    counterEl.textContent = `Step ${i + 1} of ${TOUR_STEPS.length}`;
    textEl.textContent = step.text;
    nextBtn.textContent = i === TOUR_STEPS.length - 1 ? 'Done' : 'Next';
    overlay.classList.add('is-active');
    targetEl.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center', inline: 'nearest' });
    position(); setTimeout(position, 350);
  }

  function advance() { if (active) idx + 1 >= TOUR_STEPS.length ? finish(true) : (saveProgress(idx + 1), showStep(idx + 1)); }

  function bindEvents(on) {
    const fn = on ? 'addEventListener' : 'removeEventListener';
    document[fn]('click', onDocClick, true);
    document[fn]('keydown', onKeyDown, true);
    window[fn]('resize', schedulePos);
    window[fn]('scroll', schedulePos, true);
    window[fn]('orientationchange', schedulePos);
    visualViewport?.[fn]('resize', schedulePos);
  }

  function finish(saveDone) {
    active = false; cancelAnimationFrame(rafId);
    if (saveDone) saveProgress(TOUR_STEPS.length);
    overlay?.remove(); overlay = targetEl = null;
    bindEvents(false);
  }

  // Capture-phase blocker: only the highlighted element and tour buttons stay clickable.
  function onDocClick(e) {
    if (!active || tooltip?.contains(e.target)) return;
    if (targetEl?.contains(e.target)) { saveProgress(idx + 1); setTimeout(advance, 0); return; }
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  }

  const onKeyDown = (e) => { if (active && e.key === 'Escape') { e.preventDefault(); finish(true); } };

  function start(startIndex = 0) {
    const step = TOUR_STEPS[startIndex];
    if (active || !store.ok() || !step || !matchesPage(step.page) || !document.querySelector(step.selector)) return;
    active = true; bindEvents(true); showStep(startIndex);
  }

  function restart() { if (!store.ok()) return; finish(false); store.del(DONE_KEY); store.del(STEP_KEY); start(0); }

  function init() {
    if (!store.ok()) return;
    const bindRestart = () => document.querySelectorAll('[data-tour-restart]:not([data-tour-bound])').forEach((el) => {
      el.dataset.tourBound = '1';
      el.addEventListener('click', (e) => { e.preventDefault(); restart(); });
    });
    if (!document.querySelector('#root') && !document.querySelector('[data-tour-restart]')) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 's360-restart-link'; btn.textContent = 'Show guide again';
      btn.setAttribute('data-tour-restart', '');
      (document.querySelector('footer') || document.body).appendChild(btn);
    }
    bindRestart();
    // Watch DOM for async React/SPA rendering or returning to tour view.
    new MutationObserver(() => {
      bindRestart();
      if (active && targetEl && !document.contains(targetEl)) finish(false);
      else if (!active && !store.get(DONE_KEY)) start(savedStep());
    }).observe(document.body, { childList: true, subtree: true });
    if (!store.get(DONE_KEY)) start(savedStep());
  }

  window.Subsidy360Tour = { restart, skip: () => finish(true) };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();

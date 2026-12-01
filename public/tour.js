/* Subsidy360 Interactive Game-Style Spotlight Tour — Plain JS, Mobile-First */
(() => {
  const DONE_KEY = 'subsidy360_tour_done';
  const STEP_KEY = 'subsidy360_tour_step';
  const NAV_KEY = 'subsidy360_tour_nav';

  const bridge = () => window.__SUBSIDY360_TOUR_BRIDGE__;
  const isMobileNav = () => {
    const burger = document.querySelector('.burger');
    return burger ? getComputedStyle(burger).display !== 'none' : innerWidth <= 1140;
  };
  const openMenu = () => bridge()?.setMenuOpen(true);
  const closeMenu = () => bridge()?.setMenuOpen(false);
  const ensureTab = (t, sel) => { if (!document.querySelector(sel)) bridge()?.goTab(t); };

  // Full interactive step definitions: Discover -> Qualify -> Compare -> Understand
  const TOUR_STEPS = [
    { id: 'overview-stats', selector: '#tour-overview-stats', type: 'info', title: 'Live Scheme Catalogue', text: 'See indexed Central Government Schemes, State Government Schemes, and reported allocations.', page: 'index.html', before: () => ensureTab('overview', '#tour-overview-stats') },
    { id: 'hero-search', selector: '#tour-hero-search', type: 'input', title: 'Search Schemes', text: 'Type a scheme such as PM Surya Ghar or tap "Fill example for me".', page: 'index.html', example: 'PM Surya Ghar', validate: (el) => el.value.trim().length > 0, before: () => ensureTab('overview', '#tour-hero-search') },
    { id: 'hero-search-btn', selector: '#tour-hero-search-btn', type: 'click', title: 'Run Search', text: 'Click Search to open Discover Schemes and view matching records.', page: 'index.html', before: () => ensureTab('overview', '#tour-hero-search-btn') },
    { id: 'discover-level', selector: '#tour-filter-level', type: 'input', title: 'Filter Central vs State', text: 'Select Central or State Government Schemes (or fill the Central example).', page: 'index.html', example: 'Central', validate: (el) => el.value !== '', before: () => ensureTab('discover', '#tour-filter-level') },
    { id: 'discover-sort', selector: '#tour-discover-sort', type: 'input', title: 'Sort Results', text: 'Choose Popular (or Highest benefit) to reorder the matching schemes.', page: 'index.html', example: 'popular', validate: (el) => el.value !== '', before: () => ensureTab('discover', '#tour-discover-sort') },
    { id: 'discover-compare', selector: '#tour-discover-grid [data-tour="compare-btn"]', type: 'click', title: 'Add to Comparison', text: 'Click + Compare on PM Surya Ghar to save it for side-by-side comparison.', page: 'index.html', before: () => ensureTab('discover', '#tour-discover-grid') },
    { id: 'nav-elig-mobile', selector: '.nav-m button[data-nav="eligibility"]', type: 'click', title: 'Open My Eligibility', text: 'Tap My Eligibility in the menu to check which schemes fit your profile.', page: 'index.html', mobileOnly: true, before: openMenu, after: closeMenu },
    { id: 'nav-elig-desktop', selector: '.nav-d button[data-nav="eligibility"]', type: 'click', title: 'Open My Eligibility', text: 'Click My Eligibility in the header to start the 10-step profile wizard.', page: 'index.html', desktopOnly: true },
    { id: 'elig-state', selector: '#tour-elig-state-sample', type: 'click', title: 'Step 1: Choose State / UT', text: 'Tap Gujarat to include both Central schemes and Gujarat state schemes.', page: 'index.html', before: () => { if (!document.querySelector('#tour-elig-state-sample')) bridge()?.openEligibilityWizard(); } },
    { id: 'elig-continue', selector: '#tour-elig-continue', type: 'click', title: 'Advance Profile Wizard', text: 'Click Continue → to move to district, category, income, and project questions.', page: 'index.html', before: () => { if (!document.querySelector('#tour-elig-continue')) bridge()?.openEligibilityWizard(); } },
    { id: 'elig-results-tab', selector: '#tour-elig-tab-likely', type: 'click', title: 'Explore Matched Schemes', text: 'We loaded a sample profile—click Likely Match to inspect top fits.', page: 'index.html', before: () => { if (!document.querySelector('#tour-elig-tab-likely')) bridge()?.loadSampleEligibility(); } },
    { id: 'elig-calc', selector: '#tour-calc-cost-input', type: 'input', title: 'Real Cost Calculator', text: 'Enter a project cost (e.g. ₹1,00,000) to calculate out-of-pocket cost vs ceiling.', page: 'index.html', example: '100000', validate: (el) => Number(el.value) > 0, before: () => { if (!document.querySelector('#tour-calc-cost-input')) bridge()?.loadSampleEligibility(); } },
    { id: 'elig-checklist', selector: '[data-tour="checklist-first"]', type: 'click', title: 'Self-Verification Checklist', text: 'Toggle a condition to see how unmet criteria reveal blockers and alternatives.', page: 'index.html', before: () => { if (!document.querySelector('[data-tour="checklist-first"]')) bridge()?.loadSampleEligibility(); } },
    { id: 'nav-compare-mobile', selector: '.nav-m button[data-nav="compare"]', type: 'click', title: 'Open Compare', text: 'Tap Compare in the menu to compare schemes side-by-side.', page: 'index.html', mobileOnly: true, before: openMenu, after: closeMenu },
    { id: 'nav-compare-desktop', selector: '.nav-d button[data-nav="compare"]', type: 'click', title: 'Open Compare', text: 'Click Compare in the header to evaluate schemes side-by-side.', page: 'index.html', desktopOnly: true },
    { id: 'compare-preset', selector: '[data-tour="compare-preset-housing"]', type: 'click', title: '1-Click Benchmark Preset', text: 'Tap PMAY (Urban) vs PMAY (Gramin) to load a side-by-side comparison.', page: 'index.html', before: () => ensureTab('compare', '[data-tour="compare-preset-housing"]') },
    { id: 'compare-diff', selector: '#tour-compare-diff', type: 'click', title: 'Highlight Differences', text: 'Toggle Highlight Differences to spot where compared schemes diverge.', page: 'index.html', before: () => { ensureTab('compare', '[data-tour="compare-preset-housing"]'); setTimeout(() => { if (!document.querySelector('#tour-compare-diff')) document.querySelector('[data-tour="compare-preset-housing"]')?.click(); }, 50); } },
    { id: 'nav-combine-mobile', selector: '.nav-m button[data-nav="combine"]', type: 'click', title: 'Open Combination Engine', text: 'Tap Combination Engine in the menu to test stacking two schemes.', page: 'index.html', mobileOnly: true, before: openMenu, after: closeMenu },
    { id: 'nav-combine-desktop', selector: '.nav-d button[data-nav="combine"]', type: 'click', title: 'Open Combination Engine', text: 'Click Combination Engine to check if two schemes can be combined.', page: 'index.html', desktopOnly: true },
    { id: 'combine-a', selector: '#tour-combine-a', type: 'input', title: 'Select Scheme A', text: 'Pick PMEGP as Scheme A (or tap Fill example for me).', page: 'index.html', example: 'pmegp', validate: (el) => el.value !== '', before: () => ensureTab('combine', '#tour-combine-a') },
    { id: 'combine-b', selector: '#tour-combine-b', type: 'input', title: 'Select Scheme B', text: 'Pick PM-KISAN as Scheme B to evaluate the policy rule.', page: 'index.html', example: 'pm-kisan', validate: (el) => el.value !== '', before: () => ensureTab('combine', '#tour-combine-b') },
    { id: 'combine-result', selector: '#tour-combine-result', type: 'info', title: 'Combination Verdict', text: 'Review the verified rule or explicit "not established" status—no guesswork.', page: 'index.html', before: () => { ensureTab('combine', '#tour-combine-a'); setTimeout(() => { const a = document.querySelector('#tour-combine-a'), b = document.querySelector('#tour-combine-b'); if (a && !a.value) setNativeValue(a, 'pmegp'); if (b && !b.value) setNativeValue(b, 'pm-kisan'); }, 60); } },
    { id: 'nav-intel-mobile', selector: '.nav-m button[data-nav="intel"]', type: 'click', title: 'Open Scheme Intelligence', text: 'Tap Scheme Intelligence in the menu to inspect full scheme dossiers.', page: 'index.html', mobileOnly: true, before: openMenu, after: closeMenu },
    { id: 'nav-intel-desktop', selector: '.nav-d button[data-nav="intel"]', type: 'click', title: 'Open Scheme Intelligence', text: 'Click Scheme Intelligence to inspect documents, process, and official links.', page: 'index.html', desktopOnly: true },
    { id: 'intel-select', selector: '#tour-intel-select', type: 'input', title: 'Inspect a Scheme Dossier', text: 'Switch to Ayushman Bharat (up to ₹5 Lakh) to inspect benefits and documents.', page: 'index.html', example: 'ab-pmjay', validate: (el) => el.value === 'ab-pmjay' || el.value !== '', before: () => ensureTab('intel', '#tour-intel-select') },
    { id: 'nav-money-mobile', selector: '.nav-m button[data-nav="money"]', type: 'click', title: 'Open Public Money', text: 'Tap Public Money in the menu to explore Union Budget allocations.', page: 'index.html', mobileOnly: true, before: openMenu, after: closeMenu },
    { id: 'nav-money-desktop', selector: '.nav-d button[data-nav="money"]', type: 'click', title: 'Open Public Money', text: 'Click Public Money to inspect budget estimates (BE), RE, and Actuals.', page: 'index.html', desktopOnly: true },
    { id: 'public-money-charts', selector: '#tour-public-money', type: 'info', title: 'Budget & Sector Charts', text: 'Compare FY 2025-26 allocations by scheme and sector split.', page: 'index.html', before: () => ensureTab('money', '#tour-public-money') },
    { id: 'nav-about-mobile', selector: '.nav-m button[data-nav="about"]', type: 'click', title: 'Open About', text: 'Tap About in the menu to read Subsidy360\'s transparency principles.', page: 'index.html', mobileOnly: true, before: openMenu, after: closeMenu },
    { id: 'nav-about-desktop', selector: '.nav-d button[data-nav="about"]', type: 'click', title: 'Open About', text: 'Click About to read Subsidy360\'s evidence-first methodology.', page: 'index.html', desktopOnly: true },
    { id: 'open-methodology', selector: '#tour-open-methodology', type: 'click', title: 'Data Methodology Drawer', text: 'Click to open the provenance glossary (Official source, Last verified, Not reported).', page: 'index.html', before: () => ensureTab('about', '#tour-open-methodology') },
    { id: 'close-methodology', selector: '#tour-drawer-close', type: 'click', title: 'Close Drawer', text: 'Click Close ✕ to dismiss the methodology drawer.', page: 'index.html', before: () => { ensureTab('about', '#tour-open-methodology'); setTimeout(() => { if (!document.querySelector('#tour-drawer-close')) document.querySelector('#tour-open-methodology')?.click(); }, 60); } },
    { id: 'tour-done', selector: '#tour-guide-btn', type: 'info', title: "You're ready!", text: 'You completed the Subsidy360 tour. Reopen it anytime from the Guide button.', page: 'index.html', finishLabel: 'Finish' }
  ];

  // Safe localStorage wrapper; auto-start skips quietly if blocked, Guide button still works.
  const store = {
    ok() { try { localStorage.setItem('__s360', '1'); localStorage.removeItem('__s360'); return true; } catch { return false; } },
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const matchesPage = (p) => !p || (location.pathname.split('/').pop() || 'index.html').toLowerCase() === p.toLowerCase() || location.pathname.endsWith('/');

  function isVisible(el) {
    if (!el || !document.contains(el)) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  // Trigger React-compatible input & change events on controlled inputs/selects.
  function setNativeValue(el, val) {
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.set) desc.set.call(el, val);
    else el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // Wait for element to mount/become visible (MutationObserver + short polling fallback).
  function waitForEl(selector, timeout = 2200) {
    return new Promise((resolve) => {
      const check = () => { const el = document.querySelector(selector); return isVisible(el) ? el : null; };
      const immediate = check();
      if (immediate) return resolve(immediate);
      let done = false;
      const finishWait = (res) => {
        if (done) return;
        done = true; obs.disconnect(); clearInterval(poll); clearTimeout(timer); resolve(res);
      };
      const obs = new MutationObserver(() => { const el = check(); if (el) finishWait(el); });
      obs.observe(document.body, { childList: true, subtree: true, attributes: true });
      const poll = setInterval(() => { const el = check(); if (el) finishWait(el); }, 60);
      const timer = setTimeout(() => finishWait(null), timeout);
    });
  }

  let active = false, rawIdx = 0, targetEl = null, preSnapshot = null, rafId = 0, runToken = 0;
  let overlay, spotlight, arrow, tooltip, confirmMode = false;

  const activeSteps = () => {
    const mob = isMobileNav();
    return TOUR_STEPS.filter((s) => !(s.mobileOnly && !mob) && !(s.desktopOnly && mob));
  };

  function buildUI() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 's360-overlay';
    overlay.innerHTML =
      '<div class="s360-spotlight" aria-hidden="true"></div>' +
      '<div class="s360-arrow" data-dir="up" aria-hidden="true"><svg viewBox="0 0 28 28" width="28" height="28"><path d="M14 3L25 14h-7v11h-8V14H3z"/></svg></div>' +
      '<div class="s360-tooltip" role="dialog" aria-modal="true" aria-live="polite" aria-labelledby="s360-title"></div>';
    document.body.appendChild(overlay);
    spotlight = overlay.querySelector('.s360-spotlight');
    arrow = overlay.querySelector('.s360-arrow');
    tooltip = overlay.querySelector('.s360-tooltip');
  }

  function renderTooltip(step) {
    const list = activeSteps();
    const pos = Math.max(0, list.findIndex((s) => s.id === step.id));
    const total = list.length || 1;
    const pct = Math.round(((pos + 1) / total) * 100);

    if (confirmMode) {
      tooltip.innerHTML =
        `<div id="s360-title" class="s360-title">Skip the guide?</div>` +
        `<p class="s360-text">Skip the guide? You can reopen it anytime from the Guide button.</p>` +
        `<div class="s360-actions">` +
        `<button type="button" class="s360-btn s360-back" data-act="cancel-skip">Continue guide</button>` +
        `<button type="button" class="s360-btn s360-next" data-act="confirm-skip">Yes, skip</button></div>`;
      tooltip.querySelector('[data-act="cancel-skip"]').addEventListener('click', () => { confirmMode = false; renderTooltip(step); position(); });
      tooltip.querySelector('[data-act="confirm-skip"]').addEventListener('click', () => endTour(true));
      tooltip.querySelector('[data-act="cancel-skip"]').focus({ preventScroll: true });
      return;
    }

    const isInput = step.type === 'input';
    const isInfo = step.type === 'info';
    const valid = !isInput || !step.validate || step.validate(targetEl);

    tooltip.innerHTML =
      `<div class="s360-head"><span class="s360-counter">Step ${pos + 1} of ${total}</span></div>` +
      `<div class="s360-progress" aria-hidden="true"><div class="s360-progress-bar" style="width:${pct}%"></div></div>` +
      `<h3 id="s360-title" class="s360-title">${step.title}</h3>` +
      `<p class="s360-text">${step.text}</p>` +
      (isInput && step.example ? `<div class="s360-example-row"><button type="button" class="s360-btn s360-fill" data-act="fill">Fill example for me</button></div>` : '') +
      `<div class="s360-actions">` +
      `<button type="button" class="s360-btn s360-skip" data-act="skip">Skip</button>` +
      `<div class="s360-actions-right">` +
      (pos > 0 ? `<button type="button" class="s360-btn s360-back" data-act="back">Back</button>` : '') +
      (isInfo || isInput ? `<button type="button" class="s360-btn s360-next" data-act="next" ${valid ? '' : 'disabled'}>${step.finishLabel || 'Next'}</button>` : '') +
      `</div></div>`;

    tooltip.querySelector('[data-act="skip"]').addEventListener('click', askSkip);
    tooltip.querySelector('[data-act="back"]')?.addEventListener('click', () => moveStep(-1));
    const nextBtn = tooltip.querySelector('[data-act="next"]');
    nextBtn?.addEventListener('click', () => moveStep(1));
    const fillBtn = tooltip.querySelector('[data-act="fill"]');
    fillBtn?.addEventListener('click', () => {
      if (!targetEl) return;
      setNativeValue(targetEl, step.example);
      if (nextBtn) { nextBtn.disabled = step.validate ? !step.validate(targetEl) : false; nextBtn.focus({ preventScroll: true }); }
    });

    const primary = nextBtn && !nextBtn.disabled ? nextBtn : (fillBtn || tooltip.querySelector('[data-act="back"]') || tooltip.querySelector('[data-act="skip"]'));
    primary?.focus({ preventScroll: true });
  }

  function position() {
    if (!active || !targetEl || !isVisible(targetEl)) return;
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

  function askSkip() {
    const step = TOUR_STEPS[rawIdx];
    if (!active || !step) return;
    confirmMode = true;
    renderTooltip(step);
    position();
  }

  function onInputChange() {
    const step = TOUR_STEPS[rawIdx];
    const nextBtn = tooltip?.querySelector('[data-act="next"]');
    if (step?.type === 'input' && nextBtn && targetEl) {
      nextBtn.disabled = step.validate ? !step.validate(targetEl) : false;
    }
  }

  function attachTargetListeners(el, on) {
    if (!el) return;
    const fn = on ? 'addEventListener' : 'removeEventListener';
    el[fn]('input', onInputChange);
    el[fn]('change', onInputChange);
  }

  async function goStep(index, dir = 1) {
    const tok = ++runToken;
    attachTargetListeners(targetEl, false);
    const prevStep = TOUR_STEPS[rawIdx];
    if (dir < 0 && prevStep?.mobileOnly) closeMenu();

    let i = index;
    const mob = isMobileNav();
    while (i >= 0 && i < TOUR_STEPS.length) {
      const s = TOUR_STEPS[i];
      if ((s.mobileOnly && !mob) || (s.desktopOnly && mob) || !matchesPage(s.page)) { i += dir; continue; }
      if (s.before) await s.before();
      if (!active || tok !== runToken) return;
      const el = await waitForEl(s.selector, 2200);
      if (!active || tok !== runToken) return;
      if (!el) { if (s.mobileOnly) closeMenu(); i += dir; continue; }

      rawIdx = i;
      targetEl = el;
      confirmMode = false;
      store.set(STEP_KEY, String(i));
      buildUI();
      overlay.classList.add('is-active');
      el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center', inline: 'nearest' });
      attachTargetListeners(el, true);
      renderTooltip(s);
      position();
      setTimeout(() => { if (active && tok === runToken) position(); }, 350);
      return;
    }
    if (i >= TOUR_STEPS.length) endTour(true);
  }

  async function moveStep(dir) {
    const cur = TOUR_STEPS[rawIdx];
    if (dir > 0 && cur?.after) await cur.after();
    if (dir > 0 && rawIdx + 1 >= TOUR_STEPS.length) return endTour(true);
    goStep(rawIdx + dir, dir);
  }

  // Capture-phase blocker: only highlighted target, tour controls, and header Guide button work.
  function onDocClick(e) {
    if (!active) return;
    const guideBtn = document.querySelector('#tour-guide-btn');
    if (guideBtn?.contains(e.target)) return;
    if (tooltip?.contains(e.target)) return;
    const step = TOUR_STEPS[rawIdx];
    if (targetEl?.contains(e.target)) {
      if (step?.type === 'click') {
        store.set(STEP_KEY, String(rawIdx + 1));
        store.set(NAV_KEY, '1');
        setTimeout(() => { if (active) { store.del(NAV_KEY); moveStep(1); } }, 60);
      }
      return;
    }
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  }

  const onKeyDown = (e) => { if (active && e.key === 'Escape') { e.preventDefault(); askSkip(); } };

  function bindGlobal(on) {
    const fn = on ? 'addEventListener' : 'removeEventListener';
    document[fn]('click', onDocClick, true);
    document[fn]('keydown', onKeyDown, true);
    window[fn]('resize', schedulePos);
    window[fn]('scroll', schedulePos, true);
    window[fn]('orientationchange', schedulePos);
    visualViewport?.[fn]('resize', schedulePos);
  }

  function endTour(markDone) {
    runToken++;
    active = false;
    cancelAnimationFrame(rafId);
    attachTargetListeners(targetEl, false);
    if (markDone) { store.set(DONE_KEY, '1'); store.del(STEP_KEY); store.del(NAV_KEY); }
    overlay?.remove();
    overlay = targetEl = null;
    bindGlobal(false);
    closeMenu();
    if (preSnapshot) { bridge()?.restoreAfterTour(preSnapshot); preSnapshot = null; }
  }

  async function start(startIndex = 0) {
    document.querySelector('.s360-resume-banner')?.remove();
    if (active) endTour(false);
    preSnapshot = bridge()?.snapshot() || null;
    bridge()?.resetForTour();
    active = true;
    confirmMode = false;
    bindGlobal(true);
    await waitForEl('#tour-overview-stats', 4000);
    if (active) goStep(startIndex, 1);
  }

  function showResumePrompt(savedRaw) {
    const list = activeSteps();
    const targetStep = TOUR_STEPS[savedRaw];
    const displayNum = Math.max(1, list.findIndex((s) => s.id === targetStep?.id) + 1);
    const banner = document.createElement('div');
    banner.className = 's360-resume-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Resume guided tour');
    banner.innerHTML =
      `<div><strong>Resume guide from step ${displayNum}?</strong></div>` +
      `<div class="s360-actions"><button type="button" class="s360-btn s360-skip" data-act="dismiss">Skip</button>` +
      `<button type="button" class="s360-btn s360-next" data-act="resume">Resume</button></div>`;
    document.body.appendChild(banner);
    banner.querySelector('[data-act="resume"]').addEventListener('click', () => { banner.remove(); start(savedRaw); });
    banner.querySelector('[data-act="dismiss"]').addEventListener('click', () => {
      store.set(DONE_KEY, '1'); store.del(STEP_KEY); store.del(NAV_KEY); banner.remove();
    });
  }

  async function init() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('#tour-guide-btn')) { e.preventDefault(); start(0); }
    }, true);

    if (!store.ok() || store.get(DONE_KEY)) return;
    const ready = await waitForEl('#tour-overview-stats', 6000);
    if (!ready) return;

    const saved = parseInt(store.get(STEP_KEY), 10);
    const validSaved = Number.isInteger(saved) && saved > 0 && saved < TOUR_STEPS.length;
    if (validSaved && store.get(NAV_KEY) === '1') {
      store.del(NAV_KEY);
      start(saved);
    } else if (validSaved) {
      showResumePrompt(saved);
    } else {
      start(0);
    }
  }

  window.Subsidy360Tour = { start: () => start(0), restart: () => start(0), skip: () => endTour(true) };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();

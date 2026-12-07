/* Subsidy360 Interactive Game-Style Spotlight Tour — Plain JS, Mobile-First */
(() => {
  const DONE_KEY = 'subsidy360_tour_done';
  const STEP_KEY = 'subsidy360_tour_step';
  const NAV_KEY = 'subsidy360_tour_nav';
  const REDIRECT_DELAY_MS = 550; // Deliberate pause so users can follow transitions clearly.

  const bridge = () => window.__SUBSIDY360_TOUR_BRIDGE__;
  const isMobileNav = () => {
    const burger = document.querySelector('.burger');
    return burger ? getComputedStyle(burger).display !== 'none' : innerWidth <= 1140;
  };
  const nextPaint = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const openMenu = () => bridge()?.setMenuOpen(true);
  const closeMenu = () => bridge()?.setMenuOpen(false);
  const ensureCleanModalClosed = () => {
    bridge()?.setMethodOpen?.(false);
    closeMenu();
  };
  const ensureTab = (t, sel, fallbackFn) => {
    ensureCleanModalClosed();
    if (!sel || !document.querySelector(sel)) {
      if (fallbackFn) fallbackFn();
      else bridge()?.goTab(t);
    }
  };
  const ensureMenuTab = async (t, sel, fallbackFn) => {
    ensureTab(t, sel, fallbackFn);
    await nextPaint();
    window.scrollTo({ top: 0, behavior: 'auto' });
    openMenu();
  };
  const ensureEligStage = (stepNum, draftPatch) => {
    ensureCleanModalClosed();
    if (bridge()?.setEligibilityStage) bridge().setEligibilityStage(stepNum, draftPatch);
    else if (stepNum >= 99) bridge()?.loadSampleEligibility();
    else bridge()?.openEligibilityWizard();
  };

  // Trigger React-compatible input & change events on native inputs/selects.
  function setNativeValue(el, val) {
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.set) desc.set.call(el, val);
    else el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // Fill the custom SearchableDropdown with a sample option via its real UI.
  function fillSearchDropdown(container, sampleText) {
    const wrap = container.querySelector('.sdrop-input-wrap');
    const inp = container.querySelector('input');
    if (wrap) wrap.click();
    if (inp) setNativeValue(inp, sampleText);
    return new Promise((res) => {
      setTimeout(() => {
        const items = [...container.querySelectorAll('.sdrop-item')];
        const match = items.find((it) => it.textContent.toLowerCase().includes(sampleText.toLowerCase())) || items[0];
        if (match) match.click();
        setTimeout(res, 50);
      }, 60);
    });
  }

  // Step definitions: Compact mobile-ready Overview -> State dropdown -> Detailed Eligibility -> Single crisp step per remaining tool
  const TOUR_STEPS = [
    // 1. Mobile-optimized compact single card on Overview
    { id: 'overview-central', selector: '#tour-central-schemes', type: 'info', title: 'Welcome to Subsidy360', text: 'Browse Central & State Government Schemes in one verified catalogue.', page: 'index.html', before: () => ensureTab('overview', '#tour-central-schemes') },
    // 2. Select State from dropdown menu
    { id: 'discover-state', selector: '#tour-filter-state', type: 'input', title: 'Select State from Dropdown', text: 'Open the State dropdown to filter schemes (e.g. Gujarat) or tap Fill example.', page: 'index.html', example: 'Gujarat', validate: (el) => el.value !== '', before: () => ensureTab('discover', '#tour-filter-state') },
    // Discover: single crisp action (prefer PM Surya Ghar when present, always match highlighted card name)
    { id: 'discover-compare', selector: '#tour-discover-grid [data-tour="compare-btn"][data-scheme-id="pmsgmb"], #tour-discover-grid [data-tour="compare-btn"]', type: 'click', title: 'Add to Compare', text: (el) => el?.dataset?.schemeName ? `Tap + Compare on ${el.dataset.schemeName} to queue it for side-by-side comparison.` : 'Tap + Compare on this scheme to queue it for side-by-side comparison.', page: 'index.html', before: () => ensureTab('discover', '#tour-discover-grid') },

    // My Eligibility (explained in detail)
    { id: 'nav-elig-mobile', selector: '.nav-m button[data-nav="eligibility"]', type: 'click', title: 'Open My Eligibility', text: 'Tap My Eligibility in the menu to qualify step-by-step.', page: 'index.html', mobileOnly: true, before: () => ensureMenuTab('discover', '#tour-discover-grid'), after: closeMenu },
    { id: 'nav-elig-desktop', selector: '.nav-d button[data-nav="eligibility"]', type: 'click', title: 'Open My Eligibility', text: 'Click My Eligibility to launch the step-by-step qualification wizard.', page: 'index.html', desktopOnly: true, before: () => ensureTab('discover', '#tour-discover-grid') },
    { id: 'elig-state-drop', selector: '#tour-elig-state-dropdown', type: 'input', title: 'Eligibility 1/6 · State / UT', text: 'Select your State from the dropdown to include Central + State portal schemes.', page: 'index.html', example: 'Gujarat', fill: (el) => fillSearchDropdown(el, 'Gujarat'), validate: (el) => Boolean(el.dataset.selected), before: () => { if (!document.querySelector('#tour-elig-state-dropdown')) ensureEligStage(0); else ensureCleanModalClosed(); } },
    { id: 'elig-next-1', selector: '#tour-elig-continue', type: 'click', title: 'Eligibility 2/6 · Next Step', text: 'Click Continue → to set your District and Rural/Urban area classification.', page: 'index.html', before: (dir) => { ensureCleanModalClosed(); if (dir < 0 || bridge()?.getEligStep?.() !== 0 || !document.querySelector('#tour-elig-state-dropdown')) ensureEligStage(0, { state: 'Gujarat' }); } },
    { id: 'elig-area-rural', selector: '#tour-elig-area-rural', type: 'click', title: 'Eligibility 3/6 · Area Type', text: 'Tap Rural (or Urban) so location-targeted schemes like PMAY-G are scored accurately.', page: 'index.html', before: () => { ensureCleanModalClosed(); if (bridge()?.getEligStep?.() !== 1 || !document.querySelector('#tour-elig-area-rural')) ensureEligStage(1, { state: 'Gujarat' }); } },
    { id: 'elig-next-2', selector: '#tour-elig-continue', type: 'click', title: 'Eligibility 4/6 · Beneficiary Roles', text: 'Click Continue → to choose who is applying (Farmer, MSME, Student, Household).', page: 'index.html', before: () => { ensureCleanModalClosed(); if (bridge()?.getEligStep?.() !== 1 || !document.querySelector('#tour-elig-area-rural')) ensureEligStage(1, { state: 'Gujarat', areaType: 'rural' }); } },
    { id: 'elig-role-farmer', selector: '#tour-elig-profile-farmer', type: 'click', title: 'Eligibility 5/6 · Pick Profile Role', text: 'Select Farmer (you can pick multiple roles) to tailor categories and questions.', page: 'index.html', before: () => { ensureCleanModalClosed(); if (bridge()?.getEligStep?.() !== 2 || !document.querySelector('#tour-elig-profile-farmer')) ensureEligStage(2, { state: 'Gujarat', areaType: 'rural' }); } },
    { id: 'elig-results-tab', selector: '#tour-elig-tab-likely', type: 'click', title: 'Eligibility 6/6 · Match Tiers', text: 'Income, budget, and loan answers group schemes into Likely, Possible & Unlikely fits.', page: 'index.html', before: () => { ensureCleanModalClosed(); if (!document.querySelector('#tour-elig-tab-likely')) bridge()?.loadSampleEligibility(); } },
    { id: 'elig-calc', selector: '#tour-calc-cost-input', type: 'input', title: 'Real Cost Calculator', text: 'Enter a cost (e.g. ₹1,00,000) to see government subsidy caps vs your out-of-pocket cost.', page: 'index.html', example: '100000', validate: (el) => Number(el.value) > 0, before: () => { ensureCleanModalClosed(); if (!document.querySelector('#tour-calc-cost-input')) bridge()?.loadSampleEligibility(); } },
    { id: 'elig-checklist', selector: '[data-tour="checklist-first"]', type: 'click', title: 'Self-Verification Checklist', text: 'Toggle a condition to spot eligibility blockers and view easier alternatives.', page: 'index.html', before: () => { ensureCleanModalClosed(); if (!document.querySelector('[data-tour="checklist-first"]')) bridge()?.loadSampleEligibility(); } },

    // Other tools: single crisp step each
    { id: 'nav-compare-mobile', selector: '.nav-m button[data-nav="compare"]', type: 'click', title: 'Open Compare', text: 'Tap Compare in the menu to evaluate schemes side-by-side.', page: 'index.html', mobileOnly: true, before: () => ensureMenuTab('eligibility', '[data-tour="checklist-first"]', () => bridge()?.loadSampleEligibility()), after: closeMenu },
    { id: 'nav-compare-desktop', selector: '.nav-d button[data-nav="compare"]', type: 'click', title: 'Open Compare', text: 'Click Compare in the header to evaluate schemes side-by-side.', page: 'index.html', desktopOnly: true, before: () => ensureTab('eligibility', '[data-tour="checklist-first"]', () => bridge()?.loadSampleEligibility()) },
    { id: 'compare-preset', selector: '[data-tour="compare-preset-housing"]', type: 'click', title: 'Compare Side-by-Side', text: 'Tap PMAY (Urban) vs PMAY (Gramin) to compare benefits, rules, and caps.', page: 'index.html', before: () => ensureTab('compare', '[data-tour="compare-preset-housing"]') },

    { id: 'nav-combine-mobile', selector: '.nav-m button[data-nav="combine"]', type: 'click', title: 'Open Combination Engine', text: 'Tap Combination Engine in the menu to test stacking two schemes.', page: 'index.html', mobileOnly: true, before: () => ensureMenuTab('compare', '[data-tour="compare-preset-housing"]'), after: closeMenu },
    { id: 'nav-combine-desktop', selector: '.nav-d button[data-nav="combine"]', type: 'click', title: 'Open Combination Engine', text: 'Click Combination Engine to check if two schemes can be combined.', page: 'index.html', desktopOnly: true, before: () => ensureTab('compare', '[data-tour="compare-preset-housing"]') },
    { id: 'combine-a', selector: '#tour-combine-a', type: 'input', title: 'Test Scheme Combination', text: 'Pick PMEGP to check verified policy combination rules against another scheme.', page: 'index.html', example: 'pmegp', validate: (el) => el.value !== '', before: () => ensureTab('combine', '#tour-combine-a') },

    { id: 'nav-intel-mobile', selector: '.nav-m button[data-nav="intel"]', type: 'click', title: 'Open Scheme Intelligence', text: 'Tap Scheme Intelligence in the menu for documents and portal links.', page: 'index.html', mobileOnly: true, before: () => ensureMenuTab('combine', '#tour-combine-a'), after: closeMenu },
    { id: 'nav-intel-desktop', selector: '.nav-d button[data-nav="intel"]', type: 'click', title: 'Open Scheme Intelligence', text: 'Click Scheme Intelligence to read benefits, documents, and portal links.', page: 'index.html', desktopOnly: true, before: () => ensureTab('combine', '#tour-combine-a') },
    { id: 'intel-select', selector: '#tour-intel-select', type: 'input', title: 'Inspect Scheme Dossier', text: 'Select Ayushman Bharat (up to ₹5 Lakh) to review full eligibility and documents.', page: 'index.html', example: 'ab-pmjay', validate: (el) => el.value !== '', before: () => ensureTab('intel', '#tour-intel-select') },

    { id: 'nav-money-mobile', selector: '.nav-m button[data-nav="money"]', type: 'click', title: 'Open Public Money', text: 'Tap Public Money in the menu to view Union Budget allocations.', page: 'index.html', mobileOnly: true, before: () => ensureMenuTab('intel', '#tour-intel-select'), after: closeMenu },
    { id: 'nav-money-desktop', selector: '.nav-d button[data-nav="money"]', type: 'click', title: 'Open Public Money', text: 'Click Public Money to inspect budget estimates (BE), RE, and Actuals.', page: 'index.html', desktopOnly: true, before: () => ensureTab('intel', '#tour-intel-select') },
    { id: 'public-money-chart', selector: '#tour-public-money-top', type: 'info', title: 'Union Budget Allocations', text: 'Inspect FY 2025-26 Budget Estimates by scheme, sector split, and yearly trends.', page: 'index.html', before: () => ensureTab('money', '#tour-public-money-top') },

    { id: 'nav-about-mobile', selector: '.nav-m button[data-nav="about"]', type: 'click', title: 'Open About', text: 'Tap About in the menu to read Subsidy360\'s transparency principles.', page: 'index.html', mobileOnly: true, before: () => ensureMenuTab('money', '#tour-public-money-top'), after: closeMenu },
    { id: 'nav-about-desktop', selector: '.nav-d button[data-nav="about"]', type: 'click', title: 'Open About', text: 'Click About to view data provenance and methodology.', page: 'index.html', desktopOnly: true, before: () => ensureTab('money', '#tour-public-money-top') },
    { id: 'open-methodology', selector: '#tour-open-methodology', type: 'click', title: 'Data Methodology', text: 'Click to open the provenance glossary (Official source, Last verified, Not reported).', page: 'index.html', before: () => ensureTab('about', '#tour-open-methodology') },

    { id: 'tour-done', selector: '#tour-guide-btn', type: 'info', title: "You're ready!", text: 'You completed the Subsidy360 guide. Reopen it anytime from the Guide button.', page: 'index.html', finishLabel: 'Finish', before: () => { ensureCleanModalClosed(); ensureTab('about', '#tour-open-methodology'); window.scrollTo({ top: 0, behavior: 'auto' }); } }
  ];

  // Safe localStorage wrapper; auto-start skips quietly if blocked, Guide button still works.
  const store = {
    ok() { try { localStorage.setItem('__s360', '1'); localStorage.removeItem('__s360'); return true; } catch { return false; } },
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const escHtml = (str) => String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const matchesPage = (p) => !p || (location.pathname.split('/').pop() || 'index.html').toLowerCase() === p.toLowerCase() || location.pathname.endsWith('/');

  function isVisible(el) {
    if (!el || !document.contains(el)) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function waitForEl(selector, timeout = 2400) {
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
  let overlay, spotlight, arrow, tooltip, confirmMode = false, stepTimer = 0, advanceTimer = 0;
  let stepSnapshots = Object.create(null);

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
        `<div id="s360-title" class="s360-title">End the guide here?</div>` +
        `<p class="s360-text">Stay on this page and close the guide. You can reopen it anytime from the Guide button.</p>` +
        `<div class="s360-actions">` +
        `<button type="button" class="s360-btn s360-back" data-act="cancel-skip">Continue guide</button>` +
        `<button type="button" class="s360-btn s360-next" data-act="confirm-skip">End here</button></div>`;
      tooltip.querySelector('[data-act="cancel-skip"]').addEventListener('click', () => { confirmMode = false; renderTooltip(step); position(); });
      tooltip.querySelector('[data-act="confirm-skip"]').addEventListener('click', () => endTour(true));
      tooltip.querySelector('[data-act="cancel-skip"]').focus({ preventScroll: true });
      return;
    }

    const isInput = step.type === 'input';
    const isInfo = step.type === 'info';
    const valid = !isInput || !step.validate || step.validate(targetEl);
    const bodyText = typeof step.text === 'function' ? step.text(targetEl) : step.text;

    tooltip.innerHTML =
      `<div class="s360-head"><span class="s360-counter">Step ${pos + 1} of ${total}</span>` +
      `<button type="button" class="s360-btn s360-close-x" data-act="quick-exit" aria-label="End guide here">✕</button></div>` +
      `<div class="s360-progress" aria-hidden="true"><div class="s360-progress-bar" style="width:${pct}%"></div></div>` +
      `<h3 id="s360-title" class="s360-title">${escHtml(step.title)}</h3>` +
      `<p class="s360-text">${escHtml(bodyText)}</p>` +
      (isInput && step.example ? `<div class="s360-example-row"><button type="button" class="s360-btn s360-fill" data-act="fill">Fill example for me</button></div>` : '') +
      `<div class="s360-actions">` +
      `<button type="button" class="s360-btn s360-skip" data-act="skip">End here</button>` +
      `<div class="s360-actions-right">` +
      (pos > 0 ? `<button type="button" class="s360-btn s360-back" data-act="back">Back</button>` : '') +
      (isInfo || isInput ? `<button type="button" class="s360-btn s360-next" data-act="next" ${valid ? '' : 'disabled'}>${step.finishLabel || 'Next'}</button>` : '') +
      `</div></div>`;

    tooltip.querySelector('[data-act="quick-exit"]').addEventListener('click', () => endTour(true));
    tooltip.querySelector('[data-act="skip"]').addEventListener('click', () => endTour(true));
    tooltip.querySelector('[data-act="back"]')?.addEventListener('click', () => moveStep(-1));
    const nextBtn = tooltip.querySelector('[data-act="next"]');
    nextBtn?.addEventListener('click', () => moveStep(1));
    const fillBtn = tooltip.querySelector('[data-act="fill"]');
    fillBtn?.addEventListener('click', async () => {
      if (!targetEl) return;
      if (step.fill) await step.fill(targetEl);
      else setNativeValue(targetEl, step.example);
      if (nextBtn) { nextBtn.disabled = step.validate ? !step.validate(targetEl) : false; nextBtn.focus({ preventScroll: true }); }
    });

    const primary = nextBtn && !nextBtn.disabled ? nextBtn : (fillBtn || tooltip.querySelector('[data-act="back"]') || tooltip.querySelector('[data-act="skip"]'));
    primary?.focus({ preventScroll: true });
  }

  function position() {
    if (!active || !targetEl || !isVisible(targetEl)) return;
    const cs = getComputedStyle(overlay);
    const vw = Math.min(innerWidth, document.documentElement.clientWidth || innerWidth);
    const vh = visualViewport ? visualViewport.height : innerHeight;
    const sT = parseFloat(cs.paddingTop) || 0, sR = parseFloat(cs.paddingRight) || 0, sB = parseFloat(cs.paddingBottom) || 0, sL = parseFloat(cs.paddingLeft) || 0;
    const r = targetEl.getBoundingClientRect(), pad = 3;
    const sX = r.left - pad, sY = r.top - pad, sW = r.width + pad * 2, sH = r.height + pad * 2;
    Object.assign(spotlight.style, { left: `${sX}px`, top: `${sY}px`, width: `${sW}px`, height: `${sH}px` });

    const tw = tooltip.offsetWidth, th = tooltip.offsetHeight, aSz = 26, gap = aSz + 8, m = 8;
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
    el[fn]('input', onInputChange, true);
    el[fn]('change', onInputChange, true);
  }

  async function goStep(index, dir = 1) {
    const tok = ++runToken;
    clearTimeout(advanceTimer);
    attachTargetListeners(targetEl, false);
    const prevStep = TOUR_STEPS[rawIdx];
    if (dir < 0 && prevStep?.mobileOnly) closeMenu();

    let i = index;
    const mob = isMobileNav();
    while (i >= 0 && i < TOUR_STEPS.length) {
      const s = TOUR_STEPS[i];
      if ((s.mobileOnly && !mob) || (s.desktopOnly && mob) || !matchesPage(s.page)) { i += dir; continue; }
      if (dir < 0 && stepSnapshots[i]) {
        bridge()?.restoreStepSnapshot?.(stepSnapshots[i]);
        await nextPaint();
        if (!active || tok !== runToken) return;
      }
      if (s.before) {
        await s.before(dir);
        await nextPaint();
      }
      if (!active || tok !== runToken) return;
      const el = await waitForEl(s.selector, 2400);
      if (!active || tok !== runToken) return;
      if (!el) { if (s.mobileOnly) closeMenu(); i += dir; continue; }

      if (dir > 0) stepSnapshots[i] = bridge()?.snapshot?.() || null;
      rawIdx = i;
      targetEl = el;
      confirmMode = false;
      store.set(STEP_KEY, String(i));
      buildUI();
      clearTimeout(stepTimer);
      overlay.classList.add('is-active', 'is-stepping');
      if (el.closest('.strip, .nav-m')) {
        window.scrollTo({ top: 0, behavior: 'auto' });
        if (el.closest('.nav-m')) el.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
      } else {
        el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center', inline: 'nearest' });
      }
      attachTargetListeners(el, true);
      renderTooltip(s);
      position();
      stepTimer = setTimeout(() => {
        if (active && tok === runToken) { position(); overlay?.classList.remove('is-stepping'); }
      }, 500);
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
  // Never trap phone users if target disappears.
  function onDocClick(e) {
    if (!active) return;
    const guideBtn = document.querySelector('#tour-guide-btn');
    if (guideBtn?.contains(e.target)) return;
    if (tooltip?.contains(e.target)) return;
    const step = TOUR_STEPS[rawIdx];
    if ((!targetEl || !isVisible(targetEl)) && step?.selector) {
      const refreshed = document.querySelector(step.selector);
      if (isVisible(refreshed)) {
        attachTargetListeners(targetEl, false);
        targetEl = refreshed;
        attachTargetListeners(targetEl, true);
      }
    }
    if (!targetEl || !isVisible(targetEl)) { endTour(false); return; }
    if (targetEl.contains(e.target)) {
      if (step?.type === 'click') {
        store.set(STEP_KEY, String(rawIdx + 1));
        store.set(NAV_KEY, '1');
        clearTimeout(advanceTimer);
        advanceTimer = setTimeout(() => { if (active) { store.del(NAV_KEY); moveStep(1); } }, REDIRECT_DELAY_MS);
      } else if (step?.type === 'input') {
        setTimeout(onInputChange, 50);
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
    clearTimeout(stepTimer);
    clearTimeout(advanceTimer);
    cancelAnimationFrame(rafId);
    attachTargetListeners(targetEl, false);
    stepSnapshots = Object.create(null);
    if (markDone) { store.set(DONE_KEY, '1'); store.del(STEP_KEY); store.del(NAV_KEY); }
    overlay?.remove();
    overlay = targetEl = null;
    bindGlobal(false);
    closeMenu();
    bridge()?.setMethodOpen?.(false);
    preSnapshot = null;
    bridge()?.finishAtCurrentStage?.();
  }

  async function start(startIndex = 0) {
    document.querySelector('.s360-resume-banner')?.remove();
    if (active) endTour(false);
    stepSnapshots = Object.create(null);
    preSnapshot = bridge()?.snapshot() || null;
    bridge()?.resetForTour();
    active = true;
    confirmMode = false;
    bindGlobal(true);
    await waitForEl('#tour-central-schemes', 4000);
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
      `<div class="s360-actions"><button type="button" class="s360-btn s360-skip" data-act="dismiss">Dismiss</button>` +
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
    const ready = await waitForEl('#tour-central-schemes', 6000);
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

  window.Subsidy360Tour = { start: () => start(0), restart: () => start(0), end: () => endTour(true), skip: () => endTour(true) };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();

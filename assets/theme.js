/* Idle Hours & Co. — building services */
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const theme = window.theme || { cartType: 'page', routes: {}, building: {}, strings: {} };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) { /* private mode */ } }
  };

  /* ---------- Toast memos ---------- */
  const toastEl = $('[data-toast]');
  let toastTimer;
  const toast = (msg) => {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3600);
  };

  /* ---------- Mobile directory ---------- */
  $('[data-mobile-nav]')?.addEventListener('toggle', (e) => {
    document.body.style.overflow = e.target.open ? 'hidden' : '';
  });

  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-autosubmit]')) e.target.form?.submit();
  });
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-confirm]');
    if (c && !window.confirm(c.dataset.confirm)) e.preventDefault();
  });

  /* ---------- Elevator chime (two-tone, synthesised) ---------- */
  let audio;
  const chime = () => {
    if (!theme.building.chime) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const now = audio.currentTime;
      [[1318.5, 0], [1046.5, 0.32]].forEach(([freq, t]) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now + t);
        gain.gain.exponentialRampToValueAtTime(0.12, now + t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + t + 1.1);
        osc.connect(gain).connect(audio.destination);
        osc.start(now + t);
        osc.stop(now + t + 1.2);
      });
    } catch (_) { /* no audio, no problem */ }
  };

  /* ---------- Elevator panel & doors ---------- */
  const elevator = $('[data-elevator]');
  const floorDisplay = $('[data-elevator-floor]');
  const currentFloor = (() => {
    const el = $('[data-elevator-current]');
    try { return el ? JSON.parse(el.textContent) : '—'; } catch (_) { return '—'; }
  })();
  if (floorDisplay) floorDisplay.textContent = currentFloor;

  const floorRank = (f) => (f === 'L' ? 0 : f === 'B' ? -1 : parseInt(f, 10) || 0);
  const doors = $('[data-doors]');

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      doors?.classList.remove('is-closing');
      elevator?.classList.remove('is-moving');
    }
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-elevator-link]');
    if (!link || e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;

    const target = (link.dataset.floor || '').trim() || '—';
    chime();
    if (theme.designMode) return;

    const btn = $(`.elevator__btn[data-floor="${CSS.escape(target)}"]`);
    $$('.elevator__btn').forEach((b) => b.classList.remove('is-lit'));
    btn?.classList.add('is-lit');

    if (url.pathname === window.location.pathname && !url.search) return;
    if (!theme.building.doors || reduceMotion || !doors) return;

    e.preventDefault();
    elevator?.classList.add('is-moving');
    elevator?.classList.toggle('is-down', floorRank(target) < floorRank(currentFloor));
    if (floorDisplay) floorDisplay.textContent = target;
    const doorsFloor = $('[data-doors-floor]', doors);
    if (doorsFloor) doorsFloor.textContent = target;
    doors.classList.add('is-closing');
    try { sessionStorage.setItem('ih-doors', '1'); } catch (_) { /* fine */ }
    setTimeout(() => { window.location.href = url.href; }, 760);
  });

  /* ---------- Time card ---------- */
  const timecard = $('[data-timecard]');
  if (timecard) {
    const out = $('[data-timecard-value]', timecard);
    let seconds = parseInt(store.get('ih-hours') || '0', 10) || 0;
    const fmt = (s) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':');
    out.textContent = fmt(seconds);
    setInterval(() => {
      if (document.hidden) return;
      seconds += 1;
      out.textContent = fmt(seconds);
      if (seconds % 5 === 0) store.set('ih-hours', String(seconds));
    }, 1000);
    window.addEventListener('pagehide', () => store.set('ih-hours', String(seconds)));
    timecard.addEventListener('click', () => toast(theme.strings.overtime));
  }

  /* ---------- Lobby clock ---------- */
  $$('[data-lobby-clock]').forEach((el) => {
    const tick = () => { el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
    tick();
    setInterval(tick, 15000);
  });

  /* ---------- Split-flap departures board ---------- */
  const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-.,'&/!?:";
  const flipCell = (cell, target, delay) => {
    const glyph = cell.firstElementChild;
    target = DRUM.includes(target) ? target : ' ';
    let idx = DRUM.indexOf(cell.dataset.cur ?? ' ');
    if (idx < 0) idx = 0;
    const goal = DRUM.indexOf(target);
    if (idx === goal) { glyph.textContent = target; return; }
    clearTimeout(cell._t);
    const step = () => {
      idx = (idx + 1) % DRUM.length;
      const ch = DRUM[idx];
      glyph.textContent = ch;
      cell.dataset.cur = ch;
      glyph.animate?.([{ transform: 'scaleY(.15) translateY(-35%)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 60 });
      if (idx !== goal) cell._t = setTimeout(step, 32 + Math.random() * 14);
    };
    cell._t = setTimeout(step, delay);
  };

  $$('[data-board]').forEach((board) => {
    const cols = parseInt(getComputedStyle(board).getPropertyValue('--cols'), 10) || 26;
    const cells = $$('.flap', board);
    const headlineRows = $$('[data-headline-row]', board);
    const phrases = (board.dataset.phrases || '').split(/\n/).map((p) => p.split('|').map((s) => s.trim().toUpperCase())).filter((p) => p[0]);
    const interval = (parseInt(board.dataset.interval, 10) || 7) * 1000;
    const centre = (text) => {
      const t = text.slice(0, cols);
      const left = Math.floor((cols - t.length) / 2);
      return (' '.repeat(left) + t).padEnd(cols, ' ');
    };

    const start = () => {
      board.classList.add('is-ready');
      if (reduceMotion) return;
      cells.forEach((cell) => {
        cell.dataset.cur = ' ';
        cell.firstElementChild.textContent = ' ';
        flipCell(cell, cell.dataset.ch, 150 + Math.random() * 500);
      });
      if (phrases.length < 2) return;
      let i = 0;
      setInterval(() => {
        if (document.hidden) return;
        i = (i + 1) % phrases.length;
        headlineRows.forEach((row, r) => {
          const line = centre(phrases[i][r] || '');
          $$('.flap', row).forEach((cell, c) => flipCell(cell, line[c], Math.random() * 300));
        });
      }, interval);
    };

    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { io.disconnect(); start(); }
    }, { threshold: 0.2 });
    io.observe(board);
  });

  /* ---------- Business card: tilt & turn ---------- */
  $$('[data-bcard]').forEach((stage) => {
    const card = $('.bcard', stage);
    let flipped = false;
    stage.addEventListener('pointermove', (e) => {
      if (reduceMotion || e.pointerType === 'touch') return;
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      stage.classList.add('is-tilting');
      stage.style.setProperty('--ry', `${(x * 22).toFixed(2)}deg`);
      stage.style.setProperty('--rx', `${(-y * 16).toFixed(2)}deg`);
      stage.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
      stage.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
    });
    stage.addEventListener('pointerleave', () => {
      stage.classList.remove('is-tilting');
      stage.style.setProperty('--ry', '0deg');
      stage.style.setProperty('--rx', '0deg');
    });
    card.addEventListener('click', () => {
      flipped = !flipped;
      stage.classList.remove('is-tilting');
      stage.style.setProperty('--flip', flipped ? '180deg' : '0deg');
      card.setAttribute('aria-pressed', String(flipped));
    });
  });

  /* ---------- Typewriter memos ---------- */
  $$('[data-typewriter]').forEach((el) => {
    if (reduceMotion) return;
    const originalHTML = el.innerHTML;
    const chars = [];
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...child.textContent].forEach((ch) => {
            const s = document.createElement('span');
            s.textContent = ch;
            s.className = 'tw-hidden';
            frag.appendChild(s);
            chars.push(s);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(el);
    const caret = document.createElement('span');
    caret.className = 'tw-caret';
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      let i = 0;
      const timer = setInterval(() => {
        for (let k = 0; k < 3 && i < chars.length; k += 1, i += 1) {
          chars[i].classList.remove('tw-hidden');
          chars[i].after(caret);
        }
        // Restore the original markup once typed so kerning and spacing are clean.
        if (i >= chars.length) { clearInterval(timer); setTimeout(() => { el.innerHTML = originalHTML; }, 2400); }
      }, 22);
    }, { threshold: 0.35 });
    io.observe(el);
  });

  /* ---------- Staff directory: files / ledger ---------- */
  $$('[data-directory]').forEach((dir) => {
    const btns = $$('[data-view]', dir);
    const panels = $$('[data-view-panel]', dir);
    const setView = (v) => {
      btns.forEach((b) => { const on = b.dataset.view === v; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
      panels.forEach((p) => { p.hidden = p.dataset.viewPanel !== v; });
      store.set('ih-view', v);
    };
    if (store.get('ih-view') === 'ledger') setView('ledger');
    btns.forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));

    const peek = $('[data-ledger-peek]', dir);
    if (!peek) return;
    $$('[data-ledger-row]', dir).forEach((row) => {
      row.addEventListener('mouseenter', () => {
        if (!row.dataset.thumb) return;
        peek.src = row.dataset.thumb;
        peek.classList.add('is-visible');
      });
      row.addEventListener('mouseleave', () => peek.classList.remove('is-visible'));
      row.addEventListener('mousemove', (e) => {
        peek.style.setProperty('--px', `${e.clientX + 28}px`);
        peek.style.setProperty('--py', `${e.clientY - 110}px`);
      });
      row.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        $('a', row)?.click();
      });
    });
  });

  /* ---------- Requisition drawer ---------- */
  const drawerRoot = () => $('[data-cart-drawer]');
  const openDrawer = () => {
    const d = drawerRoot();
    if (!d) return false;
    d.classList.add('is-open');
    d.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('.cart-drawer__panel', d)?.focus();
    return true;
  };
  const closeDrawer = () => {
    const d = drawerRoot();
    if (!d || !d.classList.contains('is-open')) return;
    d.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  const renderDrawer = (html) => {
    if (!html) return;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fresh = $('.cart-drawer__panel', doc);
    const current = $('.cart-drawer__panel');
    if (fresh && current) current.innerHTML = fresh.innerHTML;
  };
  const setCount = (count) => $$('[data-cart-count]').forEach((el) => { el.textContent = count; });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-cart-toggle]') && theme.cartType === 'drawer' && drawerRoot()) {
      e.preventDefault();
      chime();
      openDrawer();
    }
    if (e.target.closest('[data-cart-close]')) closeDrawer();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-cart-qty]');
    if (!btn) return;
    const item = btn.closest('[data-line]');
    if (!item) return;
    e.preventDefault();
    item.classList.add('is-loading');
    const inDrawer = !!btn.closest('[data-cart-drawer]');
    try {
      const res = await fetch(`${theme.routes.cartChange}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line: Number(item.dataset.line), quantity: Number(btn.dataset.cartQty), sections: inDrawer ? ['cart-drawer'] : [] })
      });
      const cart = await res.json();
      if (!res.ok) throw new Error(cart.description || cart.message);
      if (inDrawer) {
        renderDrawer(cart.sections?.['cart-drawer']);
        setCount(cart.item_count);
      } else {
        window.location.reload();
      }
    } catch (err) {
      item.classList.remove('is-loading');
      toast(err.message);
    }
  });

  /* ---------- Personnel record: quantity, variants, requisition ---------- */
  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-qty-step]');
    if (!step) return;
    const input = $('.qty__input', step.closest('.qty'));
    input.value = Math.max(1, (parseInt(input.value, 10) || 1) + Number(step.dataset.qtyStep));
  });

  $$('[data-product-section]').forEach((section) => {
    const json = $('[data-product-json]', section);
    const picker = $('[data-variant-picker]', section);
    if (!json || !picker) return;
    const variants = JSON.parse(json.textContent);
    const sectionId = section.dataset.sectionId;
    const selected = () => $$('fieldset', picker).map((fs) => $('input:checked', fs)?.value);

    const markAvailability = () => {
      const sel = selected();
      $$('input[data-option-index]', picker).forEach((input) => {
        const idx = Number(input.dataset.optionIndex);
        const candidate = sel.slice();
        candidate[idx] = input.value;
        const match = variants.find((v) => v.options.every((o, i) => o === candidate[i]));
        input.nextElementSibling.classList.toggle('is-unavailable', !match || !match.available);
      });
    };
    markAvailability();

    picker.addEventListener('change', async (e) => {
      if (!e.target.matches('input[data-option-index]')) return;
      const sel = selected();
      const label = $(`[data-selected-option="${e.target.dataset.optionIndex}"]`, picker);
      if (label) label.textContent = e.target.value;
      markAvailability();

      const variant = variants.find((v) => v.options.every((o, i) => o === sel[i]));
      const addBtn = $('[data-add-button]', section);
      const idInput = $('[data-variant-id]', section);
      if (!variant) {
        if (addBtn) { addBtn.disabled = true; addBtn.textContent = theme.strings.unavailable; }
        return;
      }
      if (idInput) idInput.value = variant.id;
      if (addBtn) {
        addBtn.disabled = !variant.available;
        addBtn.textContent = variant.available ? theme.strings.addToCart : theme.strings.soldOut;
      }
      const url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);

      if (variant.featured_media) {
        $(`[data-media-id="${variant.featured_media.id}"]`, section)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
      try {
        const res = await fetch(`${window.location.pathname}?variant=${variant.id}&section_id=${sectionId}`);
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        ['[data-product-price]', '[data-record-status]'].forEach((sel) => {
          const fresh = $(sel, doc);
          const current = $(sel, section);
          if (fresh && current) current.innerHTML = fresh.innerHTML;
        });
      } catch (_) { /* keep current values */ }
    });
  });

  const stampSeal = (form) => {
    const seal = $('.record__seal', form.closest('.record__buy') || form.parentElement);
    if (!seal || reduceMotion) return Promise.resolve();
    seal.classList.remove('is-stamped');
    void seal.offsetWidth;
    seal.classList.add('is-stamped');
    return new Promise((r) => setTimeout(r, 900));
  };

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-product-form]');
    if (!form || theme.cartType !== 'drawer' || !drawerRoot()) return;
    e.preventDefault();
    const btn = $('[data-add-button]', form);
    const error = $('[data-form-error]', form);
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = theme.strings.adding;
    if (error) error.hidden = true;

    const body = new FormData(form);
    body.append('sections', 'cart-drawer');
    try {
      const res = await fetch(`${theme.routes.cartAdd}.js`, { method: 'POST', headers: { Accept: 'application/json' }, body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.description || data.message);
      await stampSeal(form);
      renderDrawer(data.sections?.['cart-drawer']);
      const cart = await (await fetch(`${theme.routes.cart}.js`)).json();
      setCount(cart.item_count);
      openDrawer();
    } catch (err) {
      if (error) { error.textContent = err.message; error.hidden = false; }
    } finally {
      btn.disabled = false;
      btn.textContent = original;
    }
  });

  /* ---------- Colleagues (recommendations) ---------- */
  $$('[data-recommendations]').forEach(async (el) => {
    if (el.children.length) return;
    try {
      const res = await fetch(el.dataset.url);
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const fresh = $('[data-recommendations]', doc);
      if (fresh && fresh.innerHTML.trim()) el.innerHTML = fresh.innerHTML;
    } catch (_) { /* optional */ }
  });

  /* ---------- Screensaver ---------- */
  const saver = $('[data-screensaver]');
  if (saver && theme.building.screensaver && !theme.designMode && !reduceMotion) {
    const logo = $('[data-screensaver-logo]', saver);
    const clock = $('[data-screensaver-clock]', saver);
    const delay = (theme.building.screensaverDelay || 45) * 1000;
    let idleTimer;
    let raf;
    let x = 80;
    let y = 80;
    let vx = 1.7;
    let vy = 1.3;

    const bounce = () => {
      const w = window.innerWidth - logo.offsetWidth;
      const h = window.innerHeight - logo.offsetHeight;
      x += vx;
      y += vy;
      let hitX = false;
      let hitY = false;
      if (x <= 0 || x >= w) { vx *= -1; x = Math.max(0, Math.min(x, w)); hitX = true; }
      if (y <= 0 || y >= h) { vy *= -1; y = Math.max(0, Math.min(y, h)); hitY = true; }
      if (hitX || hitY) logo.classList.toggle('is-hue');
      if (hitX && hitY) toast(theme.strings.corner);
      logo.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (clock) clock.textContent = new Date().toLocaleTimeString();
      raf = requestAnimationFrame(bounce);
    };
    const show = () => {
      if (drawerRoot()?.classList.contains('is-open')) return reset();
      saver.hidden = false;
      x = Math.random() * (window.innerWidth / 2);
      y = Math.random() * (window.innerHeight / 2);
      raf = requestAnimationFrame(bounce);
    };
    const reset = () => {
      if (!saver.hidden) {
        saver.hidden = true;
        cancelAnimationFrame(raf);
      }
      clearTimeout(idleTimer);
      idleTimer = setTimeout(show, delay);
    };
    ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'].forEach((ev) => window.addEventListener(ev, reset, { passive: true }));
    reset();
  }
})();

/* Nothing Urgent — small, slow, and only what the pages need. */
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const theme = window.theme || { cartType: 'page', routes: {}, strings: {} };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal ---------- */
  // Only hide content once we know the observer will run, so nothing stays invisible without JS.
  if (theme.reveal && !reduceMotion && !theme.designMode && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('reveal-on');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-revealed');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('[data-reveal]').forEach((el) => io.observe(el));
  }

  /* ---------- Header: wordmark appears once the hero has gone ---------- */
  const header = $('[data-header]');
  const hero = $('.hero');
  if (header && header.classList.contains('header--quiet')) {
    const heroMark = hero && $('.hero__wordmark', hero);
    if (!heroMark) {
      header.classList.add('is-past-hero');
    } else {
      new IntersectionObserver(([en]) => header.classList.toggle('is-past-hero', !en.isIntersecting), { rootMargin: '-64px 0px 0px 0px' }).observe(heroMark);
    }
  }

  /* ---------- Mobile menu ---------- */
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

  /* ---------- Drawers (cart, filters) ---------- */
  let lastFocus = null;
  const drawer = (name) => $(`[data-drawer="${name}"]`);
  const openDrawer = (name) => {
    const d = drawer(name);
    if (!d) return false;
    lastFocus = document.activeElement;
    d.classList.add('is-open');
    d.setAttribute('aria-hidden', 'false');
    $$(`[data-drawer-open="${name}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
    document.body.style.overflow = 'hidden';
    $('.drawer__panel', d)?.focus();
    return true;
  };
  const closeDrawers = () => {
    $$('[data-drawer].is-open').forEach((d) => {
      d.classList.remove('is-open');
      d.setAttribute('aria-hidden', 'true');
      $$(`[data-drawer-open="${d.dataset.drawer}"]`).forEach((b) => b.setAttribute('aria-expanded', 'false'));
    });
    document.body.style.overflow = '';
    lastFocus?.focus?.();
  };

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-drawer-open]');
    if (opener) { e.preventDefault(); openDrawer(opener.dataset.drawerOpen); return; }
    if (e.target.closest('[data-cart-toggle]') && theme.cartType === 'drawer' && drawer('cart')) {
      e.preventDefault();
      openDrawer('cart');
      return;
    }
    if (e.target.closest('[data-drawer-close]')) closeDrawers();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawers();
    if (e.key !== 'Tab') return;
    const open = $('[data-drawer].is-open .drawer__panel');
    if (!open) return;
    const items = $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])', open).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Filters: keep the URL clean ---------- */
  document.addEventListener('submit', (e) => {
    if (!e.target.matches('.filters')) return;
    $$('input', e.target).forEach((input) => { if (input.value === '' && input.type !== 'checkbox') input.disabled = true; });
  });

  /* ---------- Cart ---------- */
  const renderCart = (html) => {
    if (!html) return;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fresh = $('[data-cart-drawer] .drawer__panel', doc);
    const current = $('[data-cart-drawer] .drawer__panel');
    if (fresh && current) current.innerHTML = fresh.innerHTML;
  };
  const setCount = (count) => $$('[data-cart-count]').forEach((el) => { el.textContent = count; });

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-cart-qty]');
    if (!btn) return;
    const line = btn.closest('[data-line]');
    if (!line) return;
    e.preventDefault();
    line.classList.add('is-loading');
    const inDrawer = !!btn.closest('[data-cart-drawer]');
    try {
      const res = await fetch(`${theme.routes.cartChange}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line: Number(line.dataset.line), quantity: Number(btn.dataset.cartQty), sections: inDrawer ? ['cart-drawer'] : [] })
      });
      const cart = await res.json();
      if (!res.ok) throw new Error(cart.description || cart.message);
      if (!inDrawer) { window.location.reload(); return; }
      renderCart(cart.sections?.['cart-drawer']);
      setCount(cart.item_count);
      $('[data-cart-drawer] .drawer__panel')?.focus();
    } catch (_) {
      line.classList.remove('is-loading');
    }
  });

  /* ---------- Product: size chips and add to bag ---------- */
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
        const candidate = sel.slice();
        candidate[Number(input.dataset.optionIndex)] = input.value;
        const match = variants.find((v) => v.options.every((o, i) => o === candidate[i]));
        input.nextElementSibling.classList.toggle('is-unavailable', !match || !match.available);
      });
    };
    markAvailability();

    picker.addEventListener('change', async (e) => {
      if (!e.target.matches('input[data-option-index]')) return;
      markAvailability();
      const sel = selected();
      const variant = variants.find((v) => v.options.every((o, i) => o === sel[i]));
      const addBtn = $('[data-add-button]', section);
      if (!variant) {
        if (addBtn) { addBtn.disabled = true; addBtn.textContent = theme.strings.unavailable; }
        return;
      }
      const idInput = $('[data-variant-id]', section);
      if (idInput) idInput.value = variant.id;
      if (addBtn) {
        addBtn.disabled = !variant.available;
        addBtn.textContent = variant.available ? theme.strings.addToCart : theme.strings.soldOut;
      }
      const url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);

      try {
        const res = await fetch(`${window.location.pathname}?variant=${variant.id}&section_id=${sectionId}`);
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        const fresh = $('[data-product-price]', doc);
        const current = $('[data-product-price]', section);
        if (fresh && current) current.innerHTML = fresh.innerHTML;
      } catch (_) { /* keep the current price */ }
    });
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-product-form]');
    if (!form || theme.cartType !== 'drawer' || !drawer('cart')) return;
    e.preventDefault();
    const btn = $('[data-add-button]', form);
    const error = $('[data-form-error]', form);
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = theme.strings.adding;
    if (error) error.hidden = true;

    const body = new FormData(form);
    body.append('sections', 'cart-drawer');
    try {
      const res = await fetch(`${theme.routes.cartAdd}.js`, { method: 'POST', headers: { Accept: 'application/json' }, body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.description || data.message);
      renderCart(data.sections?.['cart-drawer']);
      const cart = await (await fetch(`${theme.routes.cart}.js`)).json();
      setCount(cart.item_count);
      openDrawer('cart');
    } catch (err) {
      if (error) { error.textContent = err.message; error.hidden = false; }
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });

  /* ---------- Seasoning ---------- */
  const seasoning = theme.seasoning || {};

  // Ink marks draw themselves once, the first time they are seen.
  if (seasoning.doodles && !reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('doodles-on');
    const ink = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-drawn');
        ink.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    $$('[data-doodle]').forEach((el) => ink.observe(el));
  } else {
    $$('[data-doodle]').forEach((el) => el.classList.add('is-drawn'));
  }

  // Italic lines that turn to another line when clicked. Never on their own.
  const lines = (seasoning.turnLines || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length > 1) {
    $$('[data-turn]').forEach((span) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'turn';
      btn.textContent = span.textContent;
      btn.setAttribute('aria-live', 'polite');
      btn.title = theme.strings.turnHint || '';
      span.replaceWith(btn);
      let i = lines.indexOf(btn.textContent.trim());
      btn.addEventListener('click', () => {
        if (btn.classList.contains('is-turning')) return;
        i = (i + 1) % lines.length;
        const swap = () => { btn.textContent = lines[i]; btn.classList.remove('is-turning'); };
        if (reduceMotion) { swap(); return; }
        btn.classList.add('is-turning');
        setTimeout(swap, 600);
      });
    });
  }

  // The tab title says something kind while the visitor is elsewhere.
  if (seasoning.tabWhisper) {
    const title = document.title;
    let back;
    document.addEventListener('visibilitychange', () => {
      clearTimeout(back);
      if (document.hidden) { document.title = seasoning.tabWhisper; return; }
      document.title = theme.strings.welcomeBack || title;
      back = setTimeout(() => { document.title = title; }, 2600);
    });
  }

  // Buttons that let you off the hook if you hover long enough. Delegated, since the cart drawer re-renders.
  let patientBtn = null;
  let patientWait;
  let patientLabel = '';
  const unwait = () => {
    clearTimeout(patientWait);
    if (patientBtn?.classList.contains('is-patient')) {
      patientBtn.classList.remove('is-patient');
      patientBtn.textContent = patientLabel;
    }
    patientBtn = null;
  };
  document.addEventListener('pointerover', (e) => {
    const btn = e.target.closest?.('[data-patient]');
    if (btn === patientBtn) return;
    unwait();
    if (!btn || e.pointerType !== 'mouse' || btn.disabled) return;
    patientBtn = btn;
    patientWait = setTimeout(() => {
      patientLabel = btn.textContent;
      btn.classList.add('is-patient');
      btn.textContent = btn.dataset.patient;
    }, 2600);
  });
  document.addEventListener('pointerdown', unwait, true);

  // A note about the visitor's own hour, in the footer.
  const hourNote = $('[data-hour-note]');
  if (hourNote && seasoning.hourNote) {
    const now = new Date();
    const h = now.getHours();
    const band = h < 6 || h >= 22 ? 0 : h < 11 ? 1 : h < 14 ? 2 : h < 18 ? 3 : 4;
    $('[data-hour-time]', hourNote).textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    $('[data-hour-text]', hourNote).textContent = (seasoning.hourNotes || [])[band] || '';
    hourNote.hidden = false;
  }
})();

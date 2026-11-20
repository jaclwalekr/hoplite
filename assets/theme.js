/* Idle Hours — theme scripts */
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const theme = window.theme || { cartType: 'page', routes: {} };

  /* ---------- Header: solid on scroll when overlaid ---------- */
  const header = $('[data-header]');
  if (header && header.classList.contains('header--overlay')) {
    const update = () => header.classList.toggle('is-solid', window.scrollY > 40 || $('[data-mobile-nav]')?.open);
    update();
    window.addEventListener('scroll', update, { passive: true });
    $('[data-mobile-nav]')?.addEventListener('toggle', update);
  }
  $('[data-mobile-nav]')?.addEventListener('toggle', (e) => {
    document.body.style.overflow = e.target.open ? 'hidden' : '';
  });

  /* ---------- Auto-submitting selects / filters ---------- */
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-autosubmit]')) e.target.form?.submit();
  });

  document.addEventListener('click', (e) => {
    const confirmEl = e.target.closest('[data-confirm]');
    if (confirmEl && !window.confirm(confirmEl.dataset.confirm)) e.preventDefault();
  });

  /* ---------- Cart drawer ---------- */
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
    if (!d) return;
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
      openDrawer();
    }
    if (e.target.closest('[data-cart-close]')) closeDrawer();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

  // Line quantity changes (drawer and cart page)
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
      window.alert(err.message);
    }
  });

  /* ---------- Product: quantity stepper ---------- */
  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-qty-step]');
    if (!step) return;
    const input = $('.qty__input', step.closest('.qty'));
    input.value = Math.max(1, (parseInt(input.value, 10) || 1) + Number(step.dataset.qtyStep));
  });

  /* ---------- Product: variant picker ---------- */
  $$('[data-product-section]').forEach((section) => {
    const json = $('[data-product-json]', section);
    const picker = $('[data-variant-picker]', section);
    if (!json || !picker) return;
    const variants = JSON.parse(json.textContent);
    const sectionId = section.dataset.sectionId;

    const selectedOptions = () =>
      $$('fieldset', picker).map((fs) => $('input:checked', fs)?.value);

    const markAvailability = () => {
      const selected = selectedOptions();
      $$('input[data-option-index]', picker).forEach((input) => {
        const idx = Number(input.dataset.optionIndex);
        const candidate = selected.slice();
        candidate[idx] = input.value;
        const match = variants.find((v) => v.options.every((o, i) => o === candidate[i]));
        input.nextElementSibling.classList.toggle('is-unavailable', !match || !match.available);
      });
    };
    markAvailability();

    picker.addEventListener('change', async (e) => {
      if (!e.target.matches('input[data-option-index]')) return;
      const selected = selectedOptions();
      const idx = e.target.dataset.optionIndex;
      const label = $(`[data-selected-option="${idx}"]`, picker);
      if (label) label.textContent = e.target.value;
      markAvailability();

      const variant = variants.find((v) => v.options.every((o, i) => o === selected[i]));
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
        const media = $(`[data-media-id="${variant.featured_media.id}"]`, section);
        media?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      }

      // Re-render price server-side so money formatting stays correct.
      try {
        const res = await fetch(`${window.location.pathname}?variant=${variant.id}&section_id=${sectionId}`);
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        const fresh = $('[data-product-price]', doc);
        const current = $('[data-product-price]', section);
        if (fresh && current) current.innerHTML = fresh.innerHTML;
      } catch (_) { /* price stays as-is */ }
    });
  });

  /* ---------- Product: add to cart ---------- */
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

  /* ---------- Product recommendations ---------- */
  $$('[data-recommendations]').forEach(async (el) => {
    if (el.children.length) return;
    try {
      const res = await fetch(el.dataset.url);
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const fresh = $('[data-recommendations]', doc);
      if (fresh && fresh.innerHTML.trim()) el.innerHTML = fresh.innerHTML;
    } catch (_) { /* optional section */ }
  });
})();

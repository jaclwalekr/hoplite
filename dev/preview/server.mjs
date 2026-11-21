// Local storefront mock for previewing the theme without a Shopify store.
// Renders the real Liquid sections/templates with sample products and an in-memory cart.
// Not part of the theme: excluded from uploads via .shopifyignore.
import { Liquid, Tag } from 'liquidjs';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = Number(process.env.PORT) || 3000;
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

/* ---------- Theme settings (schema defaults) ---------- */
function loadSettings() {
  const schema = JSON.parse(read('config/settings_schema.json'));
  const s = {};
  for (const g of schema) for (const x of g.settings || []) if ('default' in x) s[x.id] = x.default;
  const families = { cormorant_n5: ['Cormorant', 500, 'serif'], instrument_sans_n4: ['Instrument Sans', 400, 'sans-serif'], ibm_plex_mono_n4: ['IBM Plex Mono', 400, 'monospace'] };
  for (const id of ['font_heading', 'font_body', 'font_accent']) {
    const [family, weight, fallback] = families[s[id]] || ['serif', 400, 'serif'];
    s[id] = { family: `"${family}"`, fallback_families: fallback, weight };
  }
  return s;
}

/* ---------- Sample catalogue ---------- */
const img = (id) => ({ src: `https://images.unsplash.com/${id}`, alt: '', width: 1600, height: 2000 });
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const product = (id, handle, title, type, price, photos, { tags = [], compare = 0, soldOut = false, description } = {}) => {
  const media = photos.map((p, j) => ({ ...img(p), id: id * 10 + j, media_type: 'image' }));
  const variants = SIZES.map((size, k) => ({
    id: id * 100 + k, title: size, options: [size], option1: size,
    available: !soldOut && k !== 0, price, compare_at_price: compare, featured_media: null,
  }));
  return {
    id, handle, title, type, vendor: 'Idle Hours & Co.', url: `/products/${handle}`,
    price, price_min: price, price_varies: false, compare_at_price: compare, available: !soldOut,
    tags, media, featured_media: media[0], variants, has_only_default_variant: false,
    description: description || '<p>A heavyweight tee printed with our most honest job title. Boxy, dropped shoulder, ribbed collar that holds its shape through years of not going anywhere.</p>',
  };
};
const PRODUCTS = [
  product(1201, 'full-time-unemployed-tee', 'Full-Time Unemployed Graphic Tee', 'Graphic tees', 4900, ['photo-1521572163474-6864f9cf17ab', 'photo-1529139574466-a303027c1d8b'], { tags: ['Bestseller'] }),
  product(1202, 'unemployed-tee', 'Unemployed Graphic Tee', 'Graphic tees', 4900, ['photo-1489987707025-afc232f7ea0f', 'photo-1552374196-1ab2a1c593e8'], { soldOut: true }),
  product(1203, 'neet-desktop-tee', 'NEET Desktop Graphic Tee', 'Graphic tees', 4900, ['photo-1503342217505-b0a15ec3261c', 'photo-1521572163474-6864f9cf17ab'], { tags: ['New'] }),
  product(1204, 'out-of-office-crewneck', 'Out of Office Crewneck', 'Knitwear', 12500, ['photo-1529139574466-a303027c1d8b', 'photo-1515886657613-9f3515b0c78f'], { compare: 14500, description: '<p>Loopback cotton fleece, brushed inside. For meetings you will not be attending.</p>' }),
  product(1205, 'early-retirement-knit', 'Early Retirement Merino Knit', 'Knitwear', 18500, ['photo-1516826957135-700dedea698c', 'photo-1490481651871-ab68de25d43d'], { tags: ['New'], description: '<p>Extra-fine merino, fully fashioned. Retire early; retire warm.</p>' }),
  product(1206, 'lunch-break-tee', 'Two-Hour Lunch Break Tee', 'Graphic tees', 5200, ['photo-1552374196-1ab2a1c593e8', 'photo-1489987707025-afc232f7ea0f']),
];
const SORTS = [{ value: 'manual', name: 'Featured' }, { value: 'price-ascending', name: 'Price, low to high' }, { value: 'price-descending', name: 'Price, high to low' }, { value: 'title-ascending', name: 'Alphabetically, A-Z' }];
const collectionFor = (handle, sortBy) => {
  const knit = handle === 'knitwear';
  let items = PRODUCTS.filter((p) => !knit || p.type === 'Knitwear');
  if (sortBy === 'price-ascending') items = [...items].sort((a, b) => a.price - b.price);
  if (sortBy === 'price-descending') items = [...items].sort((a, b) => b.price - a.price);
  if (sortBy === 'title-ascending') items = [...items].sort((a, b) => a.title.localeCompare(b.title));
  return {
    handle: handle || 'all', title: knit ? 'Knitwear' : 'Clothing', url: `/collections/${handle || 'all'}`,
    products: items, products_count: items.length, description: knit ? '<p>Executive lounge attire. Business casual, minus the business.</p>' : '',
    filters: [], sort_options: SORTS, sort_by: sortBy || '', default_sort_by: 'manual',
  };
};
const withVariant = (p, variantId) => {
  const chosen = p.variants.find((v) => String(v.id) === String(variantId)) || p.variants.find((v) => v.available) || p.variants[0];
  return { ...p, selected_or_first_available_variant: chosen, options_with_values: [{ name: 'Size', values: SIZES, selected_value: chosen.option1 }] };
};

/* ---------- Menus ---------- */
const MAIN_LINKS = [['Lobby', '/'], ['Staff directory', '/collections/all'], ['Knitwear', '/collections/knitwear'], ['Contact', '/pages/contact']];
const mainMenu = (pathname) => ({ links: MAIN_LINKS.map(([title, url]) => ({ title, url, links: [], active: url === pathname, child_active: false })) });
const FOOTER_MENU = { links: ['Shipping', 'Returns', 'Terms & conditions', 'Privacy policy', 'Contact'].map((t) => ({ title: t, url: '/pages/' + t.toLowerCase().replace(/\W+/g, '-') })) };
const menuFor = (handle, pathname) => (handle === 'footer' ? FOOTER_MENU : mainMenu(pathname));

/* ---------- Carts (one per browser, cookie keyed) ---------- */
const carts = new Map();
const cartFor = (id) => {
  if (!carts.has(id)) carts.set(id, []);
  const lines = carts.get(id);
  const items = lines.map((l, i) => {
    const p = PRODUCTS.find((x) => x.id === l.productId);
    const v = p.variants.find((x) => x.id === l.variantId);
    return {
      key: `${v.id}:${i}`, id: v.id, url: `${p.url}?variant=${v.id}`, image: p.featured_media, title: `${p.title} - ${v.title}`,
      product: p, variant: v, quantity: l.quantity, properties: [], price: v.price,
      original_line_price: (v.compare_at_price || v.price) * l.quantity, final_line_price: v.price * l.quantity,
    };
  });
  return {
    items, item_count: items.reduce((n, i) => n + i.quantity, 0), total_price: items.reduce((n, i) => n + i.final_line_price, 0),
    currency: { iso_code: 'USD' }, note: '', taxes_included: false,
  };
};
const cartJson = (c) => ({ item_count: c.item_count, total_price: c.total_price, items: c.items.map((i) => ({ key: i.key, id: i.id, quantity: i.quantity, title: i.title })) });

/* ---------- Liquid engine ---------- */
const money = (c) => '$' + (Number(c || 0) / 100).toFixed(2);
const engine = new Liquid({ root: [path.join(ROOT, 'snippets')], extname: '.liquid', strictVariables: false, jsTruthy: false, cache: false });
let locales = {};
const lookup = (key) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), locales);
const kwargs = (args) => Object.fromEntries(args.filter(Array.isArray));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

engine.registerFilter('t', (key, ...args) => {
  let v = lookup(key);
  const vars = kwargs(args);
  if (v && typeof v === 'object') v = vars.count === 1 ? v.one : v.other;
  if (v == null) return key;
  return String(v).replace(/{{\s*(\w+)\s*}}/g, (_, k) => vars[k] ?? '');
});
engine.registerFilter('asset_url', (f) => `/assets/${f}`);
engine.registerFilter('stylesheet_tag', (u) => `<link rel="stylesheet" href="${u}">`);
engine.registerFilter('image_url', (i, ...args) => (i && i.src ? `${i.src}?w=${kwargs(args).width || 1200}&q=80&auto=format&fit=crop` : ''));
engine.registerFilter('image_tag', (url, ...args) => {
  const a = kwargs(args);
  return `<img src="${url}" alt="${esc(a.alt)}" class="${esc(a.class)}" loading="${a.loading || 'lazy'}"${a.fetchpriority ? ` fetchpriority="${a.fetchpriority}"` : ''}>`;
});
engine.registerFilter('placeholder_svg_tag', (_n, cls) => `<svg class="${cls}" viewBox="0 0 100 125" preserveAspectRatio="none"><rect width="100" height="125"/></svg>`);
engine.registerFilter('money', money);
engine.registerFilter('money_with_currency', (c) => `${money(c)} USD`);
engine.registerFilter('money_without_currency', (c) => (Number(c || 0) / 100).toFixed(2));
engine.registerFilter('font_face', () => '');
engine.registerFilter('font_modify', (f) => f);
engine.registerFilter('handle', (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-'));
engine.registerFilter('structured_data', () => '{}');
engine.registerFilter('payment_button', () => '');
engine.registerFilter('video_tag', () => '');
engine.registerFilter('external_video_tag', () => '');
engine.registerFilter('media_tag', () => '');
engine.registerFilter('format_address', () => '');
engine.registerFilter('default_errors', () => '');
engine.registerFilter('format_code', (s) => s);

class FormTag extends Tag {
  constructor(token, remain, liquid) {
    super(token, remain, liquid);
    this.type = (token.args.match(/^\s*'([^']+)'/) || [])[1] || '';
    this.cls = (token.args.match(/class:\s*'([^']*)'/) || [])[1] || '';
    this.attrs = [...token.args.matchAll(/(data-[\w-]+|id|novalidate):\s*'([^']*)'/g)].map((m) => `${m[1]}="${m[2]}"`).join(' ');
    this.tpls = [];
    const stream = liquid.parser.parseStream(remain).on('tag:endform', () => stream.stop()).on('template', (t) => this.tpls.push(t)).on('end', () => { throw new Error('endform missing'); });
    stream.start();
  }
  *render(ctx, emitter) {
    const posted = ctx.getSync(['posted_form']) === this.type;
    const action = this.type === 'product' ? ' action="/cart/add"' : '';
    emitter.write(`<form method="post"${action} class="${this.cls}" ${this.attrs}><input type="hidden" name="form_type" value="${this.type}">`);
    ctx.push({ form: { 'posted_successfully?': posted, errors: null } });
    yield this.liquid.renderer.renderTemplates(this.tpls, ctx, emitter);
    ctx.pop();
    emitter.write('</form>');
  }
}
engine.registerTag('form', FormTag);

class BlockTag extends Tag {
  constructor(token, remain, liquid, endTag) {
    super(token, remain, liquid);
    this.tpls = [];
    const stream = liquid.parser.parseStream(remain).on(`tag:${endTag}`, () => stream.stop()).on('template', (t) => this.tpls.push(t)).on('end', () => { throw new Error(`${endTag} missing`); });
    stream.start();
  }
}
engine.registerTag('paginate', class extends BlockTag {
  constructor(t, r, l) { super(t, r, l, 'endpaginate'); }
  *render(ctx, emitter) {
    ctx.push({ paginate: { pages: 1, current_page: 1 } });
    yield this.liquid.renderer.renderTemplates(this.tpls, ctx, emitter);
    ctx.pop();
  }
});
engine.registerTag('schema', class extends BlockTag {
  constructor(t, r, l) { super(t, r, l, 'endschema'); }
  render() { return ''; }
});

/* ---------- Rendering ---------- */
// Stock photography stands in for merchant-uploaded images.
const SECTION_IMAGES = {
  'lobby-board': { image: img('photo-1516826957135-700dedea698c') },
  'editorial-memo': { image: img('photo-1490481651871-ab68de25d43d') },
};
const BLOCK_IMAGES = { door: [img('photo-1503342217505-b0a15ec3261c'), img('photo-1515886657613-9f3515b0c78f'), img('photo-1552374196-1ab2a1c593e8')] };

const parseSchema = (src) => JSON.parse(src.match(/{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}/)[1]);
async function renderSection(type, id, data, g) {
  const src = read(`sections/${type}.liquid`);
  const schema = parseSchema(src);
  const resolve = (defs, values, imageFor) => {
    const out = {};
    for (const s of defs || []) if ('default' in s) out[s.id] = s.default;
    Object.assign(out, values || {});
    for (const s of defs || []) {
      if (s.type === 'link_list') out[s.id] = menuFor(out[s.id], g.request.path);
      if (s.type === 'image_picker') out[s.id] = imageFor(s.id);
      if (s.type === 'collection') out[s.id] = collectionFor('all');
      if (s.type === 'url' && !out[s.id]) out[s.id] = '';
    }
    return out;
  };
  const settings = resolve(schema.settings, data?.settings, (sid) => SECTION_IMAGES[type]?.[sid] || null);
  const counters = {};
  const blocks = (data?.block_order || []).map((bid) => {
    const b = data.blocks[bid];
    const def = (schema.blocks || []).find((x) => x.type === b.type) || {};
    counters[b.type] = (counters[b.type] || 0) + 1;
    const n = counters[b.type] - 1;
    return { id: bid, type: b.type, shopify_attributes: '', settings: resolve(def.settings, b.settings, () => BLOCK_IMAGES[b.type]?.[n] || null) };
  });
  const html = await engine.parseAndRender(src, { ...g, section: { id, settings, blocks } });
  return `<div id="shopify-section-${id}" class="shopify-section ${schema.class || ''}">${html}</div>`;
}

function globalsFor({ template, pathname, cart, extra = {} }) {
  const settings = loadSettings();
  settings.elevator_menu = mainMenu(pathname);
  return {
    settings,
    shop: { name: 'Idle Hours & Co.', customer_accounts_enabled: true, url: '/' },
    routes: { root_url: '/', cart_url: '/cart', cart_add_url: '/cart/add', cart_change_url: '/cart/change', search_url: '/search', account_url: '/account', account_login_url: '/account/login', account_register_url: '/account/register', all_products_collection_url: '/collections/all', product_recommendations_url: '/recommendations' },
    cart, template: { name: template }, request: { locale: { iso_code: 'en' }, page_type: template, path: pathname, design_mode: false },
    localization: { available_countries: [], available_languages: [] },
    current_page: 1, page_title: extra.page_title || 'Idle Hours & Co.', canonical_url: pathname, collections: [collectionFor('all'), collectionFor('knitwear')],
    ...extra,
  };
}

async function renderPage(template, g) {
  engine.options.globals = g;
  const tpl = JSON.parse(read(`templates/${template}.json`));
  let content = '';
  for (const id of tpl.order) content += await renderSection(tpl.sections[id].type, id, tpl.sections[id], g);
  let layoutSrc = read(`layout/${tpl.layout || 'theme'}.liquid`);
  for (const group of ['header-group', 'footer-group']) {
    if (!layoutSrc.includes(`{% sections '${group}' %}`)) continue;
    const def = JSON.parse(read(`sections/${group}.json`));
    let html = '';
    for (const id of def.order) html += await renderSection(def.sections[id].type, id, def.sections[id], g);
    layoutSrc = layoutSrc.replace(`{% sections '${group}' %}`, html);
  }
  layoutSrc = layoutSrc.replace("{% section 'cart-drawer' %}", await renderSection('cart-drawer', 'cart-drawer', {}, g));
  const head = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,500;0,600;1,500&family=IBM+Plex+Mono:wght@400;700&family=Instrument+Sans:wght@400;500;700&display=swap">'
    + '<style>.preview-badge{position:fixed;left:12px;top:44px;z-index:500;padding:4px 8px;background:#1a1915;color:#efe9dd;font:10px/1.4 "IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;opacity:.75;pointer-events:none}</style>';
  const html = await engine.parseAndRender(layoutSrc, { ...g, content_for_layout: content, content_for_header: head });
  return html.replace('<body', '<body data-preview').replace(/(<body[^>]*>)/, '$1<div class="preview-badge">Theme preview · sample data</div>');
}

/* ---------- HTTP ---------- */
const readBody = (req) => new Promise((resolve, reject) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => resolve(Buffer.concat(chunks)));
  req.on('error', reject);
});
const parseForm = async (req, body) => {
  const type = req.headers['content-type'] || '';
  if (type.includes('application/json')) return JSON.parse(body.toString() || '{}');
  const fd = await new Request('http://x', { method: 'POST', headers: { 'content-type': type }, body }).formData();
  return Object.fromEntries(fd.entries());
};
const MIME = { '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const cookie = /ihcart=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
  const cartId = cookie || crypto.randomUUID();
  const headers = cookie ? {} : { 'Set-Cookie': `ihcart=${cartId}; Path=/; SameSite=Lax` };
  const send = (status, type, body, extraHeaders = {}) => { res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', ...headers, ...extraHeaders }); res.end(body); };
  const sendJson = (obj, status = 200) => send(status, 'application/json', JSON.stringify(obj));

  try {
    locales = JSON.parse(read('locales/en.default.json'));

    if (pathname.startsWith('/assets/')) {
      const file = path.join(ROOT, 'assets', path.basename(pathname));
      if (!fs.existsSync(file)) return send(404, 'text/plain', 'Not found');
      return send(200, MIME[path.extname(file)] || 'application/octet-stream', fs.readFileSync(file));
    }
    if (pathname === '/healthz') return send(200, 'text/plain', 'ok');

    const lines = carts.get(cartId) || (carts.set(cartId, []), carts.get(cartId));
    const page = async (template, extra = {}, status = 200) => {
      const g = globalsFor({ template, pathname, cart: cartFor(cartId), extra });
      return send(status, 'text/html; charset=utf-8', await renderPage(template, g));
    };
    const sectionsFor = async (ids, template = 'index') => {
      const out = {};
      const g = globalsFor({ template, pathname: '/', cart: cartFor(cartId) });
      engine.options.globals = g;
      for (const id of [].concat(ids || []).flatMap((s) => String(s).split(','))) {
        if (id === 'cart-drawer') out[id] = await renderSection('cart-drawer', 'cart-drawer', {}, g);
      }
      return out;
    };

    /* Cart API */
    if (pathname === '/cart.js') return sendJson(cartJson(cartFor(cartId)));
    if ((pathname === '/cart/add.js' || pathname === '/cart/add') && req.method === 'POST') {
      const form = await parseForm(req, await readBody(req));
      const variantId = Number(form.id);
      const p = PRODUCTS.find((x) => x.variants.some((v) => v.id === variantId));
      const v = p?.variants.find((x) => x.id === variantId);
      if (!v || !v.available) return pathname.endsWith('.js') ? sendJson({ status: 422, description: 'This position has already been filled.' }, 422) : send(303, 'text/plain', '', { Location: '/cart' });
      const qty = Math.max(1, Number(form.quantity) || 1);
      const line = lines.find((l) => l.variantId === variantId);
      if (line) line.quantity += qty; else lines.push({ productId: p.id, variantId, quantity: qty });
      if (!pathname.endsWith('.js')) return send(303, 'text/plain', '', { Location: '/cart' });
      return sendJson({ id: variantId, quantity: qty, sections: await sectionsFor(form.sections) });
    }
    if ((pathname === '/cart/change.js' || pathname === '/cart/change') && req.method === 'POST') {
      const form = await parseForm(req, await readBody(req));
      const idx = Number(form.line) - 1;
      if (lines[idx]) {
        const q = Number(form.quantity);
        if (q <= 0) lines.splice(idx, 1); else lines[idx].quantity = q;
      }
      return sendJson({ ...cartJson(cartFor(cartId)), sections: await sectionsFor(form.sections) });
    }
    if (pathname === '/cart' && req.method === 'POST') {
      return send(200, 'text/html; charset=utf-8', `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px/1.6 Georgia,serif;background:#14251D;color:#efe6cf;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px"><div><p style="font:12px monospace;letter-spacing:.1em;text-transform:uppercase;color:#B8995C">Requisition received</p><h1 style="font-weight:500;font-size:44px;margin:.2em 0">Checkout is handled by Shopify.</h1><p>In this preview the requisition stops here. On your store this button opens Shopify Checkout.</p><p><a href="/" style="color:#ead7a3">Return to the lobby</a></p></div>`);
    }

    /* Newsletter / customer forms post back to the same page */
    let postedForm = null;
    if (req.method === 'POST') {
      const form = await parseForm(req, await readBody(req));
      postedForm = form.form_type || null;
    }
    const extra = { posted_form: postedForm };

    /* Section rendering used by theme.js (variant price swaps, recommendations) */
    if (pathname === '/recommendations') {
      const current = PRODUCTS.find((p) => String(p.id) === url.searchParams.get('product_id'));
      const recs = PRODUCTS.filter((p) => p !== current).slice(0, Number(url.searchParams.get('limit')) || 4);
      const g = globalsFor({ template: 'product', pathname, cart: cartFor(cartId), extra: { recommendations: { performed: true, products: recs, products_count: recs.length } } });
      engine.options.globals = g;
      const tpl = JSON.parse(read('templates/product.json'));
      const id = url.searchParams.get('section_id') || 'recommendations';
      return send(200, 'text/html; charset=utf-8', await renderSection(tpl.sections[id]?.type || 'product-recommendations', id, tpl.sections[id], g));
    }

    /* Storefront routes */
    if (pathname === '/') return page('index', extra);
    let m;
    if ((m = pathname.match(/^\/collections\/?([\w-]*)$/))) {
      const handle = m[1] || 'all';
      if (!['all', 'knitwear', ''].includes(handle)) return page('404', extra, 404);
      const collection = collectionFor(handle, url.searchParams.get('sort_by'));
      return page('collection', { ...extra, collection, page_title: collection.title });
    }
    if ((m = pathname.match(/^\/products\/([\w-]+)$/))) {
      const base = PRODUCTS.find((p) => p.handle === m[1] || String(p.id) === m[1]);
      if (!base) return page('404', extra, 404);
      const p = withVariant(base, url.searchParams.get('variant'));
      const sectionId = url.searchParams.get('section_id');
      if (sectionId) {
        const g = globalsFor({ template: 'product', pathname, cart: cartFor(cartId), extra: { product: p } });
        engine.options.globals = g;
        const tpl = JSON.parse(read('templates/product.json'));
        return send(200, 'text/html; charset=utf-8', await renderSection(tpl.sections[sectionId].type, sectionId, tpl.sections[sectionId], g));
      }
      return page('product', { ...extra, product: p, collection: collectionFor('all'), page_title: p.title });
    }
    if (pathname === '/cart') return page('cart', { ...extra, page_title: 'In-tray' });
    if (pathname === '/search') {
      const q = (url.searchParams.get('q') || '').trim();
      const results = q ? PRODUCTS.filter((p) => `${p.title} ${p.type}`.toLowerCase().includes(q.toLowerCase())).map((p) => ({ ...p, object_type: 'product' })) : [];
      return page('search', { ...extra, search: { performed: !!q, terms: q, results, results_count: results.length }, page_title: 'Lost & found' });
    }
    if ((m = pathname.match(/^\/pages\/([\w-]+)$/))) {
      const title = m[1].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      return page('page', { ...extra, page: { title, content: '<p>This page is written by the merchant in Shopify admin. In the preview it is placeholder text, filed in triplicate and never read.</p>' }, page_title: title });
    }
    if (pathname === '/password') return page('password', extra);
    return page('404', extra, 404);
  } catch (e) {
    console.error(e);
    send(500, 'text/plain; charset=utf-8', `Preview render error:\n${e.stack}`);
  }
}).listen(PORT, '0.0.0.0', () => console.log(`Theme preview listening on http://localhost:${PORT}`));

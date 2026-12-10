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
  const families = { instrument_serif_n4: ['Instrument Serif', 400, 'serif'], lora_n4: ['Lora', 400, 'serif'] };
  for (const id of ['font_display', 'font_body']) {
    const [family, weight, fallback] = families[s[id]] || ['serif', 400, 'serif'];
    s[id] = { family: `"${family}"`, fallback_families: fallback, weight };
  }
  return s;
}

/* ---------- Sample catalogue ---------- */
const img = (id, w = 1600, h = 2000) => ({ src: `https://images.unsplash.com/${id}`, alt: '', width: w, height: h, aspect_ratio: w / h });
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const product = (id, handle, title, price, photos, { soldOut = false, compare = 0, missing = [0], description, line, motif, set, film = 'Portra 400, pushed one stop' } = {}) => {
  // Last photo is landscape: the full-bleed shot from the same set.
  const media = photos.map((p, j) => {
    const im = j === photos.length - 1 && photos.length > 2 ? img(p, 2400, 1600) : img(p);
    return { ...im, id: id * 10 + j, media_type: 'image', preview_image: im };
  });
  const variants = SIZES.map((size, k) => ({
    id: id * 100 + k, title: size, options: [size], option1: size,
    available: !soldOut && !missing.includes(k), price, compare_at_price: compare, featured_media: null,
  }));
  const mf = (value) => (value ? { value } : null);
  return {
    id, handle, title, type: 'Tee', vendor: 'Nothing Urgent', url: `/products/${handle}`,
    price, price_min: price, price_varies: false, compare_at_price: compare, available: !soldOut,
    tags: [], media, featured_media: media[0], variants, has_only_default_variant: false,
    metafields: { custom: { serif_line: mf(line), print_motif: mf(motif), set_name: mf(set), film_stock: mf(film) } },
    description: description || '<p>A heavyweight cotton tee, cut square and printed once at the chest. It starts stiff and softens over a summer of wear.</p>',
  };
};
const PRODUCTS = [
  product(1201, 'candle-tee', 'Candle Tee', 6800, ['photo-1627225924765-552d49cf47ad', 'photo-1581655353564-df123a1eb820', 'photo-1507652313519-d4e9174996dd'], { line: 'A small light, kept low.', motif: 'Candle, line drawing', set: 'The plaster room' }),
  product(1202, 'pear-tee', 'Pear Tee', 6800, ['photo-1586790170083-2f9ceadc732d', 'photo-1562157873-818bc0726f68', 'photo-1485462537746-965f33f7f6a7'], { line: 'Ripe in its own time.', motif: 'Pear, ink wash', set: 'The arches' }),
  product(1203, 'keyhole-tee', 'Keyhole Tee', 7200, ['photo-1503341504253-dff4815485f1', 'photo-1618354691373-d851c5c3a990', 'photo-1519710164239-da123dc03ef4'], { line: 'Something to look through.', motif: 'Keyhole, woodcut', set: 'The white room', missing: [0, 4] }),
  product(1204, 'doorway-tee', 'Doorway Tee', 7200, ['photo-1618354691373-d851c5c3a990', 'photo-1583743814966-8936f5b7be1a', 'photo-1485462537746-965f33f7f6a7'], { line: 'Stand in it a while.', motif: 'Doorway, line drawing', set: 'The arches' }),
  product(1205, 'arch-tee', 'Arch Tee', 6800, ['photo-1521572163474-6864f9cf17ab', 'photo-1622445275463-afa2ab738c34'], { line: 'Holds the weight, quietly.', motif: 'Arch, pencil', set: 'The plaster room', soldOut: true }),
  product(1206, 'plinth-tee', 'Plinth Tee', 7600, ['photo-1576566588028-4147f3842f27', 'photo-1552374196-1ab2a1c593e8'], { line: 'Something to rest on.', motif: 'Plinth, screen print', set: 'The stone floor' }),
];
const SORTS = [{ value: 'manual', name: 'Featured' }, { value: 'price-ascending', name: 'Price, low to high' }];
const collectionFor = (handle, sortBy, params = new URLSearchParams()) => {
  const sizes = params.getAll('filter.v.option.size');
  let items = PRODUCTS.filter((p) => !sizes.length || p.variants.some((v) => v.available && sizes.includes(v.title)));
  if (sortBy === 'price-ascending') items = [...items].sort((a, b) => a.price - b.price);
  const sizeFilter = {
    type: 'list', label: 'Size', param_name: 'filter.v.option.size',
    values: SIZES.map((s) => ({ label: s, value: s, param_name: 'filter.v.option.size', active: sizes.includes(s), count: PRODUCTS.filter((p) => p.variants.some((v) => v.available && v.title === s)).length })),
  };
  sizeFilter.active_values = sizeFilter.values.filter((v) => v.active);
  const priceFilter = { type: 'price_range', label: 'Price', active_values: [], range_max: 7600, min_value: { param_name: 'filter.v.price.gte', value: null }, max_value: { param_name: 'filter.v.price.lte', value: null } };
  return {
    handle: handle || 'all', title: 'The collection', url: `/collections/${handle || 'all'}`,
    products: items, products_count: items.length, description: '<p>Heavyweight tees, cut square, each printed once at the chest. Made in small runs.</p>',
    filters: [sizeFilter, priceFilter], sort_options: SORTS, sort_by: sortBy || '', default_sort_by: 'manual',
  };
};
const ARTICLES = [
  { id: 1, title: 'On plaster', handle: 'on-plaster', image: img('photo-1507652313519-d4e9174996dd', 2400, 1600), author: 'The studio', published_at: '2026-10-02', excerpt: 'Building a set that holds still long enough to be photographed.' },
  { id: 2, title: 'Arches, in October', handle: 'arches-in-october', image: img('photo-1485462537746-965f33f7f6a7', 2400, 1600), author: 'The studio', published_at: '2026-09-11', excerpt: 'Notes from a week of light moving slowly along one wall.' },
].map((a) => ({ ...a, url: `/blogs/journal/${a.handle}`, content: '<p>The set took three weeks to build and one afternoon to photograph. We wanted something that would sit still: a step, a curved wall, a plinth with nothing on it.</p><blockquote><p>A room with nothing in it but light.</p></blockquote><p>Plaster takes a long time to dry. In the meantime there is little to do but wait, which suited us. The shirts were printed in the same weeks, and by the time the walls had set the cotton had softened.</p><p>Every photograph was made on the same film stock, so the pictures would read as one roll rather than a catalogue.</p>' }));
const BLOG = { title: 'Journal', url: '/blogs/journal', articles: ARTICLES, articles_count: ARTICLES.length };
const withVariant = (p, variantId) => {
  const chosen = p.variants.find((v) => String(v.id) === String(variantId)) || p.variants.find((v) => v.available) || p.variants[0];
  return { ...p, selected_or_first_available_variant: chosen, options_with_values: [{ name: 'Size', values: SIZES, selected_value: chosen.option1 }] };
};

/* ---------- Menus ---------- */
const MAIN_LINKS = [['Collection', '/collections/all'], ['Journal', '/blogs/journal'], ['About', '/pages/about']];
const mainMenu = (pathname) => ({ links: MAIN_LINKS.map(([title, url]) => ({ title, url, links: [], active: url === pathname, child_active: false })) });
const FOOTER_MENU = { links: ['Delivery', 'Returns', 'Care', 'Contact'].map((t) => ({ title: t, url: '/pages/' + t.toLowerCase().replace(/\W+/g, '-') })) };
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
engine.registerFilter('payment_type_svg_tag', () => '');
// Shopify's named date formats (format: 'date') are not in liquidjs.
const strftimeDate = engine.filters.date;
engine.registerFilter('date', function (v, ...args) {
  if (args.some((a) => Array.isArray(a) && a[0] === 'format')) return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return strftimeDate.call(this, v, ...args);
});
engine.registerFilter('truncatewords', (s, n = 15) => { const w = String(s ?? '').split(/\s+/); return w.length > n ? `${w.slice(0, n).join(' ')}…` : w.join(' '); });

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
  'hero-layered': {
    image_ground: img('photo-1485462537746-965f33f7f6a7', 2400, 1600),
    image_figure: img('photo-1552374196-1ab2a1c593e8', 2400, 1600),
    image_veil: img('photo-1507525428034-b723cf961d3e', 2400, 1600),
  },
  'editorial-fullbleed': { image: img('photo-1507652313519-d4e9174996dd', 2400, 1600) },
};
const BLOCK_IMAGES = { set: [img('photo-1552374196-1ab2a1c593e8'), img('photo-1485462537746-965f33f7f6a7'), img('photo-1519710164239-da123dc03ef4')] };

const parseSchema = (src) => JSON.parse(src.match(/{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}/)[1]);
async function renderSection(type, id, data, g, index = 0) {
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
  const html = await engine.parseAndRender(src, { ...g, section: { id, index, settings, blocks } });
  return `<div id="shopify-section-${id}" class="shopify-section ${schema.class || ''}">${html}</div>`;
}

function globalsFor({ template, pathname, cart, extra = {} }) {
  const settings = loadSettings();
  const collections = [collectionFor('all')];
  collections.all = collections[0];
  return {
    settings,
    shop: { name: 'Nothing Urgent', customer_accounts_enabled: true, url: '/', enabled_payment_types: [] },
    routes: { root_url: '/', cart_url: '/cart', cart_add_url: '/cart/add', cart_change_url: '/cart/change', search_url: '/search', account_url: '/account', account_login_url: '/account/login', account_register_url: '/account/register', all_products_collection_url: '/collections/all' },
    cart, template: { name: template }, request: { locale: { iso_code: 'en' }, page_type: template, path: pathname, design_mode: false },
    localization: { available_countries: [], available_languages: [] },
    current_page: 1, page_title: extra.page_title || 'Nothing Urgent', canonical_url: pathname, collections,
    ...extra,
  };
}

async function renderPage(template, g) {
  engine.options.globals = g;
  const tpl = JSON.parse(read(`templates/${template}.json`));
  let content = '';
  tpl.order.forEach((id, i) => { tpl.sections[id].index = i + 1; });
  for (const id of tpl.order) content += await renderSection(tpl.sections[id].type, id, tpl.sections[id], g, tpl.sections[id].index);
  let layoutSrc = read(`layout/${tpl.layout || 'theme'}.liquid`);
  for (const group of ['header-group', 'footer-group']) {
    if (!layoutSrc.includes(`{% sections '${group}' %}`)) continue;
    const def = JSON.parse(read(`sections/${group}.json`));
    let html = '';
    for (const id of def.order) html += await renderSection(def.sections[id].type, id, def.sections[id], g);
    layoutSrc = layoutSrc.replace(`{% sections '${group}' %}`, html);
  }
  layoutSrc = layoutSrc.replace("{% section 'cart-drawer' %}", await renderSection('cart-drawer', 'cart-drawer', {}, g));
  const head = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Lora:ital,wght@0,400;0,500;1,400&display=swap">'
    + '<style>.preview-badge{position:fixed;left:12px;bottom:12px;z-index:500;padding:4px 8px;background:#1a1714;color:#efe8dc;font:10px/1.4 Lora,serif;letter-spacing:.12em;text-transform:uppercase;opacity:.6;pointer-events:none}</style>';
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
  const cookie = /nucart=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
  const cartId = cookie || crypto.randomUUID();
  const headers = cookie ? {} : { 'Set-Cookie': `nucart=${cartId}; Path=/; SameSite=Lax` };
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
      if (!v || !v.available) return pathname.endsWith('.js') ? sendJson({ status: 422, description: 'That size has sold out.' }, 422) : send(303, 'text/plain', '', { Location: '/cart' });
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
      return send(200, 'text/html; charset=utf-8', `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px/1.65 Lora,Georgia,serif;background:#EFE8DC;color:#1A1714;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px"><div><p style="font-size:11px;letter-spacing:.14em;text-transform:uppercase">Preview</p><h1 style="font-weight:400;font-size:44px;margin:.2em 0">Checkout is handled by Shopify.</h1><p style="font-style:italic">On your store this button opens Shopify Checkout.</p><p><a href="/" style="color:inherit;text-underline-offset:4px">Return home</a></p></div>`);
    }

    /* Newsletter / customer forms post back to the same page */
    let postedForm = null;
    if (req.method === 'POST') {
      const form = await parseForm(req, await readBody(req));
      postedForm = form.form_type || null;
    }
    const extra = { posted_form: postedForm };

    /* Storefront routes */
    if (pathname === '/') return page('index', extra);
    let m;
    if ((m = pathname.match(/^\/collections\/?([\w-]*)$/))) {
      const handle = m[1] || 'all';
      if (!['all', ''].includes(handle)) return page('404', extra, 404);
      const collection = collectionFor(handle, url.searchParams.get('sort_by'), url.searchParams);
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
      return page('product', { ...extra, product: p, page_title: p.title });
    }
    if (pathname === '/cart') return page('cart', { ...extra, page_title: 'Bag' });
    if (pathname === '/search') {
      const q = (url.searchParams.get('q') || '').trim();
      const results = q ? PRODUCTS.filter((p) => `${p.title} ${p.type}`.toLowerCase().includes(q.toLowerCase())).map((p) => ({ ...p, object_type: 'product' })) : [];
      return page('search', { ...extra, search: { performed: !!q, terms: q, results, results_count: results.length }, page_title: 'Search' });
    }
    if (pathname === '/blogs/journal') return page('blog', { ...extra, blog: BLOG, page_title: 'Journal' });
    if ((m = pathname.match(/^\/blogs\/journal\/([\w-]+)$/))) {
      const article = ARTICLES.find((a) => a.handle === m[1]);
      if (!article) return page('404', extra, 404);
      return page('article', { ...extra, blog: BLOG, article, page_title: article.title });
    }
    if ((m = pathname.match(/^\/pages\/([\w-]+)$/))) {
      const title = m[1].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      return page('page', { ...extra, page: { title, content: '<p>This page is written in Shopify admin. In the preview it holds placeholder text, set in the same narrow column as the journal.</p><blockquote><p>Nothing urgent.</p></blockquote><p>A second paragraph, so the measure and the leading can be judged at length. Body copy stays near sixty characters a line.</p>' }, page_title: title });
    }
    if (pathname === '/password') return page('password', extra);
    return page('404', extra, 404);
  } catch (e) {
    console.error(e);
    send(500, 'text/plain; charset=utf-8', `Preview render error:\n${e.stack}`);
  }
}).listen(PORT, '0.0.0.0', () => console.log(`Theme preview listening on http://localhost:${PORT}`));

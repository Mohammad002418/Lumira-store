// End-to-end tests: node tests/e2e.mjs   (needs a built dist/; starts its own servers)
import { chromium } from 'playwright';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { serve } from '../scripts/serve.mjs';
import { existsSync } from 'node:fs';
import { PRODUCTS } from '../src/data/products.js';
import { matchesQuery } from '../src/lib/search.js';

const CHROME = existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined;
let pass = 0, fail = 0; const failures = [];
const ok = (cond, name, extra = '') => { if (cond) { pass++; console.log('  ✓', name); } else { fail++; failures.push(name); console.log('  ✗', name, extra); } };
const section = (t) => console.log('\n' + t);

const IGNORE = /fonts\.(googleapis|gstatic)|ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION|Failed to load resource.*(font|ERR_)/i;
async function newPage(browser, url, viewport = { width: 1280, height: 900 }, errors = []) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !IGNORE.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('requestfailed', (r) => { if (!IGNORE.test(r.url() + r.failure()?.errorText)) errors.push('requestfailed: ' + r.url()); });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="product-card"]');
  return { page, ctx };
}
const count = async (page) => (await page.locator('[data-testid="catalog-count"]').textContent()).trim();
const num = async (page) => parseInt(await count(page), 10);

const server = await serve('dist', 4180);
const browser = await chromium.launch({ executablePath: CHROME });

try {
  // ---------- 1. Rendering at all widths ----------
  section('1. Layout at every viewport');
  for (const w of [360, 390, 768, 1280, 1440]) {
    const errors = [];
    const { page, ctx } = await newPage(browser, 'http://localhost:4180/', { width: w, height: 800 }, errors);
    // scroll through so lazy images load
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(60); }
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(overflow <= 0, `${w}px: no horizontal overflow`, `(+${overflow}px)`);
    ok((await page.locator('[data-testid="product-card"]').count()) === 22, `${w}px: 22 product cards`);
    ok(await page.locator('footer').isVisible(), `${w}px: footer visible`);
    ok(errors.length === 0, `${w}px: no console/page errors`, errors.join(' | '));
    await ctx.close();
  }

  // ---------- 2. Images ----------
  section('2. Images');
  {
    const { page, ctx } = await newPage(browser, 'http://localhost:4180/');
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(80); }
    await page.waitForTimeout(500);
    const imgs = await page.evaluate(() => [...document.images].map((i) => ({ src: i.src, ok: i.complete && i.naturalWidth > 0 })));
    const bad = imgs.filter((i) => !i.ok);
    ok(imgs.length >= 20, `images present (${imgs.length})`);
    ok(bad.length === 0, 'every image loads', bad.map((b) => b.src).join(', '));
    // corners of each product photo must be (near) pure white -> no dark / grey backgrounds
    const corners = await page.evaluate(async () => {
      const out = [];
      for (const el of document.querySelectorAll('[data-testid="product-card"] img')) {
        const c = document.createElement('canvas'); c.width = el.naturalWidth; c.height = el.naturalHeight;
        const g = c.getContext('2d'); g.drawImage(el, 0, 0);
        const pts = [[2, 2], [c.width - 3, 2], [2, c.height - 3], [c.width - 3, c.height - 3]];
        const min = Math.min(...pts.map(([x, y]) => { const d = g.getImageData(x, y, 1, 1).data; return Math.min(d[0], d[1], d[2]); }));
        out.push({ src: el.src.split('/').pop(), min });
      }
      return out;
    });
    const dark = corners.filter((c) => c.min < 240);
    ok(corners.length > 0 && dark.length === 0, `no dark/grey photo backgrounds (${corners.length} checked)`, JSON.stringify(dark));
    await ctx.close();
  }

  // ---------- 3. Catalog interactions ----------
  section('3. Filters, search, sort');
  {
    const errors = [];
    const { page, ctx } = await newPage(browser, 'http://localhost:4180/', { width: 1280, height: 900 }, errors);
    ok((await num(page)) === 22, 'starts with 22 items');
    await page.getByRole('button', { name: /^Phones/ }).first().click();
    const phones = await num(page);
    ok(phones > 0 && phones < 22, `category Phones filters (${phones})`);
    const cats = await page.locator('[data-testid="product-card"] span.bg-blue-50').allTextContents();
    ok(cats.every((c) => c.trim() === 'Phones'), 'only Phones shown');
    await page.getByRole('button', { name: 'Available Now' }).click();
    ok((await page.locator('text=Coming Soon').count()) === 0, 'Available Now hides coming-soon');
    await page.getByRole('button', { name: 'Available Now' }).click();
    // reset to All via category All button if present
    const allBtn = page.getByRole('group', { name: 'Filter by category' }).getByRole('button', { name: /^All/ });
    await allBtn.click();
    ok((await num(page)) === 22, 'All restores 22');
    await page.locator('input[aria-label="Search products"]').fill('macbook');
    await page.waitForTimeout(200);
    const mb = await num(page);
    ok(mb >= 1 && mb < 22, `search "macbook" (${mb})`);
    await page.locator('input[aria-label="Search products"]').fill('zzzzqq');
    await page.waitForTimeout(200);
    ok(await page.locator('[data-testid="empty-state"]').isVisible(), 'empty state for no results');
    await page.locator('input[aria-label="Search products"]').fill('');
    await page.waitForTimeout(200);
    await page.selectOption('#sort-select', 'price-asc');
    const prices = await page.$$eval('[data-testid="product-card"] .font-display.text-lg', (els) => els.map((e) => parseInt(e.textContent.replace(/[^0-9]/g, ''), 10)));
    ok(prices.length > 5 && prices.every((p, i) => i === 0 || p >= prices[i - 1]), 'sort price low→high');
    await page.selectOption('#sort-select', 'price-desc');
    const p2 = await page.$$eval('[data-testid="product-card"] .font-display.text-lg', (els) => els.map((e) => parseInt(e.textContent.replace(/[^0-9]/g, ''), 10)));
    ok(p2.every((p, i) => i === 0 || p <= p2[i - 1]), 'sort price high→low');
    ok(errors.length === 0, 'no errors', errors.join(' | '));
    await ctx.close();
  }


  // ---------- 3b. Search quality ----------
  section('3b. Search finds every product');
  {
    const find = (q) => PRODUCTS.filter((p) => matchesQuery(p, q));
    ok(find('').length === PRODUCTS.length, `empty search shows all ${PRODUCTS.length} products`);
    const missing = PRODUCTS.filter((p) => !find(p.name).some((x) => x.id === p.id)).map((p) => p.name);
    ok(missing.length === 0, 'every product is found by its full name', missing.join(', '));
    const lower = PRODUCTS.filter((p) => !find(p.name.toUpperCase().replace(/ /g, '  ')).some((x) => x.id === p.id)).map((p) => p.name);
    ok(lower.length === 0, 'search ignores case and extra spaces', lower.join(', '));
    const noCat = PRODUCTS.filter((p) => !find(p.category).some((x) => x.id === p.id)).map((p) => p.name);
    ok(noCat.length === 0, 'every product is found by its category name', noCat.join(', '));
    const tests = { 'macbook 15': 2, 'iphone': 1, 'iPhon': 1, 'ipone': 1, 'laptops': 4, 'laptop': 4, 'headphone': 5, 'galaxy s25': 1, 'watch': 3, 'sony': 3, '15 macbook': 2, 'pixel': 1, 'controller': 1 };
    for (const [q, min] of Object.entries(tests)) ok(find(q).length >= min, `"${q}" finds at least ${min} (${find(q).length})`);
    ok(find('zzzzqq').length === 0, 'nonsense finds nothing');
    ok(!PRODUCTS.some((p) => /bundle/i.test(p.name)), 'Technology Starter Bundle is not in the shop grid');
    const { page, ctx } = await newPage(browser, 'http://localhost:4180/', { width: 1280, height: 900 }, []);
    await page.getByRole('group', { name: 'Filter by category' }).getByRole('button', { name: /^Phones/ }).click();
    await page.getByRole('button', { name: 'Available Now' }).click();
    await page.locator('input[aria-label="Search products"]').fill('macbook');
    await page.waitForTimeout(300);
    ok((await num(page)) >= 2, 'searching while a category + availability filter is active still finds results');
    await page.locator('input[aria-label="Search products"]').fill('');
    await page.waitForTimeout(300);
    ok((await num(page)) === PRODUCTS.length, `clearing the search shows all ${PRODUCTS.length} products again`);
    await ctx.close();
    const { page: mp, ctx: mc } = await newPage(browser, 'http://localhost:4180/', { width: 390, height: 844 }, []);
    const hdr = await mp.evaluate(() => document.querySelector('header > div').getBoundingClientRect().height);
    ok(hdr < 90, `phone header is a single compact row (${Math.round(hdr)}px)`);
    ok(!(await mp.locator('input[aria-label="Search products (mobile)"]').count()), 'no permanent search bar on phones');
    await mp.getByRole('button', { name: 'Open search' }).click();
    const inp = mp.locator('input[aria-label="Search products (mobile)"]');
    await inp.waitFor(); await mp.waitForTimeout(250);
    ok(await inp.evaluate((el) => document.activeElement === el), 'search field is focused when the panel opens');
    ok((await mp.locator('[data-testid="search-panel-body"] button').count()) >= 6, 'popular searches shown before typing');
    await mp.getByRole('button', { name: 'Laptop', exact: true }).click();
    ok((await mp.locator('[data-testid="search-result"]').count()) >= 3, 'tapping a popular search lists instant results');
    await inp.fill('ipone');
    await mp.waitForTimeout(200);
    ok((await mp.locator('[data-testid="search-result"]').first().innerText()).includes('iPhone 16 Pro'), 'typo "ipone" suggests iPhone 16 Pro');
    await inp.fill('zzzzqq');
    ok(await mp.locator('[data-testid="search-empty"]').isVisible(), 'friendly empty state for unknown terms');
    await inp.fill('iphone');
    await mp.locator('[data-testid="search-view-all"]').click();
    await mp.waitForTimeout(1200);
    ok(!(await mp.locator('input[aria-label="Search products (mobile)"]').count()), 'panel closes after "View all"');
    const top = await mp.evaluate(() => document.getElementById('all-products').getBoundingClientRect().top);
    ok(top > 60 && top < 260, `results grid is scrolled into view (top=${Math.round(top)}px)`);
    ok((await mp.locator('[data-testid="product-card"]').first().getAttribute('data-product-id')) === 'iphone-16-pro', 'grid shows iPhone 16 Pro first');
    ok(await mp.locator('[data-testid="search-active-dot"]').isVisible(), 'search icon shows an active-search dot');
    await mp.getByRole('button', { name: 'Open search' }).click();
    await mp.locator('[data-testid="search-result"]').first().click();
    await mp.waitForTimeout(400);
    ok(await mp.getByRole('dialog').first().isVisible(), 'tapping a suggestion opens the product quick view');
    await mp.keyboard.press('Escape');
    await mp.getByRole('button', { name: 'Open search' }).click();
    await mp.keyboard.press('Escape');
    await mp.waitForTimeout(200);
    ok(!(await mp.locator('input[aria-label="Search products (mobile)"]').count()), 'Escape closes the search panel');
    ok(!(await mp.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'no horizontal scroll with search used');
    await mc.close();
  }

  // ---------- 4. Quick view, basket, checkout, orders ----------
  section('4. Quick view / basket / checkout / orders');
  {
    const errors = [];
    const { page, ctx } = await newPage(browser, 'http://localhost:4180/', { width: 1280, height: 900 }, errors);
    const card = page.locator('[data-testid="product-card"]').nth(0);
    await card.getByRole('button', { name: /^Quick specs for/ }).click();
    ok(await page.getByRole('dialog').isVisible(), 'quick view opens');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    ok((await page.getByRole('dialog').count()) === 0, 'Escape closes quick view');

    ok((await page.locator('[data-testid="basket-count"]').count()) === 0 || (await page.locator('[data-testid="basket-count"]').textContent()).trim() === '0', 'basket starts empty');
    await page.locator('[data-testid="product-card"]').nth(0).getByRole('button', { name: 'Add to Basket' }).click();
    await page.locator('[data-testid="product-card"]').nth(1).getByRole('button', { name: 'Add to Basket' }).click();
    ok((await page.locator('[data-testid="basket-count"]').textContent()).trim() === '2', 'basket count 2');
    await page.getByRole('button', { name: /^Basket,/ }).click();
    ok((await page.locator('[data-testid="basket-line"]').count()) === 2, 'two basket lines');
    const sub1 = await page.locator('[data-testid="basket-subtotal"]').textContent();
    await page.getByRole('button', { name: /^Increase quantity/ }).first().click();
    ok((await page.locator('[data-testid="line-qty"]').first().textContent()).trim() === '2', 'quantity +1');
    const sub2 = await page.locator('[data-testid="basket-subtotal"]').textContent();
    ok(sub1 !== sub2, 'subtotal updates', `${sub1} → ${sub2}`);
    await page.getByRole('button', { name: /^Decrease quantity/ }).first().click();
    ok((await page.locator('[data-testid="line-qty"]').first().textContent()).trim() === '1', 'quantity −1');
    await page.getByRole('button', { name: /^Remove/ }).nth(1).click();
    ok((await page.locator('[data-testid="basket-line"]').count()) === 1, 'remove a line');
    await page.getByRole('button', { name: /^Remove/ }).first().click();
    ok(await page.locator('[data-testid="basket-empty"]').isVisible(), 'empty basket message');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);

    // checkout
    await page.locator('[data-testid="product-card"]').nth(2).getByRole('button', { name: 'Add to Basket' }).click();
    await page.getByRole('button', { name: /^Basket,/ }).click();
    const total = (await page.locator('[data-testid="basket-total"]').textContent()).trim();
    await page.getByRole('button', { name: 'Proceed to Checkout' }).click();
    ok((await page.locator('[data-testid="checkout-total"]').textContent()).trim() === total, 'checkout total matches basket');
    await page.getByRole('button', { name: 'Confirm Order' }).click();
    ok((await page.locator('[role="alert"]').count()) >= 1, 'validation errors shown on empty form');
    ok(!(await page.locator('[data-testid="checkout-success"]').count()), 'no order with invalid form');
    await page.fill('#co-name', 'John Carter');
    await page.fill('#co-address', '123 Sunset Blvd, Los Angeles, CA');
    await page.getByRole('button', { name: 'Confirm Order' }).click();
    await page.waitForSelector('[data-testid="checkout-success"]');
    const oid = (await page.locator('[data-testid="confirmed-order-id"]').textContent()).trim();
    ok(oid.length > 3, `order confirmed (${oid})`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    ok((await page.locator('[data-testid="basket-count"]').count()) === 0 || (await page.locator('[data-testid="basket-count"]').textContent()).trim() === '0', 'basket cleared after order');

    await page.locator('footer').getByRole('button', { name: /My Orders/ }).click();
    ok((await page.locator('[data-testid="order-card"]').count()) === 1, 'order appears in My Orders');
    ok((await page.locator('[data-testid="order-card"]').textContent()).includes(oid), 'order id shown');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);

    // persistence
    await page.reload();
    await page.waitForSelector('[data-testid="product-card"]');
    await page.locator('footer').getByRole('button', { name: /My Orders/ }).click();
    ok((await page.locator('[data-testid="order-card"]').count()) === 1, 'order survives reload');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    await page.locator('[data-testid="product-card"]').nth(0).getByRole('button', { name: 'Add to Basket' }).click();
    await page.reload();
    await page.waitForSelector('[data-testid="product-card"]');
    ok((await page.locator('[data-testid="basket-count"]').textContent()).trim() === '1', 'basket survives reload');

    ok(errors.length === 0, 'no errors', errors.join(' | '));
    await ctx.close();
  }


  // ---------- 4b. USD, tax, contact details, hero, no phone ----------
  section('4b. USD / tax / contact details / hero / no phone');
  {
    const errors = [];
    const { page, ctx } = await newPage(browser, 'http://localhost:4180/', { width: 1280, height: 900 }, errors);
    const text = await page.evaluate(() => document.body.innerText);
    ok(!/\bSAR\b|Saudi|KSA|Riyadh/i.test(text), 'no SAR / Saudi / KSA / Riyadh text anywhere');
    ok(/Smart tech,\s*made simple\./.test(text), 'hero headline present');
    ok(!/Official KSA Warranty|Electronics store/i.test(text), 'removed badge not present');
    const firstEl = await page.evaluate(() => document.querySelector('#top h1').parentElement.firstElementChild.tagName);
    ok(firstEl === 'H1', 'nothing above the hero headline (no eyebrow badge)');
    ok((await page.locator('[data-testid="hero-price"]').textContent()).trim() === '$1,899', 'hero price in USD ($1,899)');
    const prices = await page.$$eval('[data-testid="product-card"] .font-display.text-lg', (els) => els.map((e) => e.textContent.trim()));
    ok(prices.length > 10 && prices.every((p) => /^\$[\d,]+$/.test(p)), 'every card price formatted $X,XXX');
    ok((await page.locator('[data-testid="store-location"]').textContent()).trim() === 'USA, Los Angeles', 'footer location is USA, Los Angeles');
    ok((await page.locator('[data-testid="store-email"]').getAttribute('href')) === 'mailto:mohamedtarigosman@gmail.com', 'footer email link');
    ok(!/\+?\d[\d\s().-]{8,}\d/.test(await page.locator('footer').innerText()), 'no phone number in footer');
    ok((await page.locator('input[type="tel"]').count()) === 0, 'no phone inputs');
    // price values untouched
    const ip = await page.locator('[data-product-id="iphone-16-pro"] .font-display.text-lg').textContent();
    ok(ip.trim() === '$4,699', 'iPhone 16 Pro price unchanged (4,699)');
    // tax math in basket
    await page.locator('[data-product-id="iphone-16-pro"]').getByRole('button', { name: 'Add to Basket' }).click();
    await page.getByRole('button', { name: /^Basket,/ }).click();
    ok((await page.locator('[data-testid="basket-subtotal"]').textContent()).trim() === '$4,699', 'subtotal $4,699');
    ok((await page.locator('[data-testid="basket-tax"]').textContent()).trim() === '$446', 'est. tax 9.5% = $446');
    ok((await page.locator('[data-testid="basket-total"]').textContent()).trim() === '$5,145', 'total $5,145');
    await page.keyboard.press('Escape'); await page.waitForTimeout(250);
    // Contact nav scrolls to footer
    await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Contact' }).click();
    await page.waitForTimeout(900);
    ok(await page.locator('[data-testid="store-email"]').evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'Contact tab scrolls to footer contact details');
    // hero card + product card tilt
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
    const hc = page.locator('[data-testid="hero-card"]'); const bb = await hc.boundingBox();
    await page.mouse.move(bb.x + bb.width * 0.9, bb.y + bb.height * 0.15); await page.waitForTimeout(250);
    ok(/rotate/.test(await hc.evaluate((e) => e.style.transform)) && !/rotateX\(0deg\) rotateY\(0deg\)/.test(await hc.evaluate((e) => e.style.transform)), 'hero card tilts with cursor');
    await page.evaluate(() => document.getElementById('all-products').scrollIntoView()); await page.waitForTimeout(500);
    const pc = page.locator('[data-testid="product-card"]').nth(1); const pb = await pc.boundingBox();
    await page.mouse.move(pb.x + pb.width * 0.9, pb.y + pb.height * 0.1); await page.waitForTimeout(250);
    const tr = await pc.evaluate((e) => e.style.transform); const m = tr.match(/rotateX\(([-\d.]+)deg\) rotateY\(([-\d.]+)deg\)/);
    ok(m && Math.abs(+m[1]) <= 6.01 && Math.abs(+m[2]) <= 6.01 && (Math.abs(+m[1]) > 0.5 || Math.abs(+m[2]) > 0.5), 'product card tilts, capped at ±6°', tr);
    await page.mouse.move(5, 5); await page.waitForTimeout(700);
    ok(/rotateX\(0deg\) rotateY\(0deg\)/.test(await pc.evaluate((e) => e.style.transform)), 'tilt resets on mouse leave');
    ok(errors.length === 0, 'no errors', errors.join(' | '));
    await ctx.close();
  }


  // ---------- 4c. No black text / labels, animations ----------
  section('4c. No black text, animations');
  {
    const errors = [];
    const { page, ctx } = await newPage(browser, 'http://localhost:4180/', { width: 1280, height: 900 }, errors);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 500) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(80); }
    await page.waitForTimeout(900);
    const dark = await page.evaluate(() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
      const isBlack = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#ffffff'; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const [r, gg, b, a] = g.getImageData(0, 0, 1, 1).data; return a > 80 && Math.max(r, gg, b) < 45; };
      const bad = [];
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el);
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (own && cs.visibility !== 'hidden' && isBlack(cs.color)) bad.push('text:' + el.tagName + ':' + el.textContent.trim().slice(0, 30));
        if (el.getBoundingClientRect().width > 0 && isBlack(cs.backgroundColor)) bad.push('bg:' + el.tagName + '.' + String(el.className).slice(0, 40));
      }
      return bad;
    });
    ok(dark.length === 0, 'no black text or black label backgrounds anywhere', dark.slice(0, 6).join(' | '));
    const bodyText = await page.evaluate(() => document.body.innerText);
    ok(!/Pro Wireless Audio|61MP Alpha Sensor|Liquid Display/.test(bodyText), 'black hero label pills removed');
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
    const anim = await page.evaluate(() => ({
      float: getComputedStyle(document.querySelector('.float')).animationName,
      orb: getComputedStyle(document.querySelector('.orb-a')).animationName,
      shine: getComputedStyle(document.querySelector('.text-shine')).animationName,
      revealed: document.querySelectorAll('.reveal.is-in').length,
    }));
    ok(anim.float !== 'none' && anim.orb !== 'none' && anim.shine !== 'none', 'hero animations running (float, orbs, headline shine)', JSON.stringify(anim));
    ok(anim.revealed >= 22, `scroll-reveal triggered (${anim.revealed} elements)`);
    ok(errors.length === 0, 'no errors', errors.join(' | '));
    await ctx.close();
    // reduced motion: everything visible, nothing animating
    const rctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const rp = await rctx.newPage(); await rp.goto('http://localhost:4180/'); await rp.waitForSelector('[data-testid="product-card"]');
    const rm = await rp.evaluate(() => ({ op: getComputedStyle(document.querySelector('.reveal')).opacity, float: getComputedStyle(document.querySelector('.float')).animationName }));
    ok(rm.op === '1' && rm.float === 'none', 'prefers-reduced-motion disables animations', JSON.stringify(rm));
    await rctx.close();
  }

  // ---------- 5. Contact + notify ----------
  section('5. Contact form & notify-me');
  {
    const errors = [];
    const { page, ctx } = await newPage(browser, 'http://localhost:4180/', { width: 1280, height: 900 }, errors);
    await page.locator('footer').getByRole('button', { name: 'Contact us' }).click();
    await page.getByRole('button', { name: 'Send Message' }).click();
    ok((await page.locator('[role="alert"]').count()) >= 1, 'contact validation');
    await page.fill('#ct-email', 'bad');
    await page.fill('#ct-message', 'Hello, do you ship to Jeddah?');
    await page.getByRole('button', { name: 'Send Message' }).click();
    ok((await page.locator('#ct-email-error').count()) === 1, 'invalid email rejected');
    await page.fill('#ct-email', 'a@b.sa');
    await page.getByRole('button', { name: 'Send Message' }).click();
    await page.waitForSelector('[data-testid="toast"]');
    ok((await page.locator('[data-testid="toast"]').first().textContent()).includes('Message sent'), 'message sent toast');
    ok((await page.getByRole('dialog').count()) === 0, 'contact modal closed');

    const notify = page.getByRole('button', { name: 'Notify Me' }).first();
    await notify.click();
    ok((await page.locator('[data-testid="notify-badge"]').textContent()).trim() === '1', 'notify badge = 1');
    await page.reload(); await page.waitForSelector('[data-testid="product-card"]');
    ok((await page.locator('[data-testid="notify-badge"]').textContent()).trim() === '1', 'notify persists');
    await page.getByRole('button', { name: /Alert Set/ }).first().click();
    ok((await page.locator('[data-testid="notify-badge"]').count()) === 0, 'notify toggles off');
    ok(errors.length === 0, 'no errors', errors.join(' | '));
    await ctx.close();
  }

  // ---------- 6. Mobile menu ----------
  section('6. Mobile');
  {
    const errors = [];
    const { page, ctx } = await newPage(browser, 'http://localhost:4180/', { width: 390, height: 800 }, errors);
    ok(await page.getByRole('button', { name: 'Open search' }).isVisible(), 'search button visible in the phone header');
    for (const w of [360, 390]) {
      await page.setViewportSize({ width: w, height: 800 }); await page.waitForTimeout(200);
      const edge = await page.evaluate(() => Math.max(...[...document.querySelectorAll('header button')].map((b) => b.getBoundingClientRect().right)));
      ok(edge <= w - 8, `header buttons fit inside a ${w}px screen (right edge ${Math.round(edge)}px)`);
    }
    await page.setViewportSize({ width: 390, height: 800 });
    await page.getByRole('button', { name: 'Menu' }).click();
    ok((await page.getByRole('button', { name: 'Menu' }).getAttribute('aria-expanded')) === 'true', 'menu opens');
    ok(await page.locator('#mobile-menu').isVisible(), 'mobile menu visible');
    await page.getByRole('button', { name: 'Open search' }).click();
    ok(!(await page.locator('#mobile-menu').count()), 'opening search closes the menu');
    await page.locator('input[aria-label="Search products (mobile)"]').fill('iphone');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    ok((await num(page)) >= 1 && (await num(page)) < 22, 'mobile search filters');
    ok(errors.length === 0, 'no errors', errors.join(' | '));
    await ctx.close();
  }

  // ---------- 7. Supabase (mock PostgREST) ----------
  section('7. Supabase integration (mock server)');
  {
    const calls = [];
    const orders = [];
    const mock = http.createServer((req, res) => {
      let body = ''; req.on('data', (c) => (body += c));
      req.on('end', () => {
        const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
        if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
        const j = body ? JSON.parse(body) : null;
        calls.push({ m: req.method, u: req.url, key: req.headers.apikey, j });
        res.writeHead(req.url.includes('rpc/') ? 200 : 201, { ...cors, 'Content-Type': 'application/json' });
        if (req.url.startsWith('/rest/v1/orders')) orders.push(j);
        if (req.url.includes('rpc/get_my_orders')) return res.end(JSON.stringify([]));
        res.end('');
      });
    });
    await new Promise((r) => mock.listen(4190, r));
    execFileSync('node', ['scripts/build.mjs'], { env: { ...process.env, OUT_DIR: 'dist-test', SUPABASE_URL: 'http://localhost:4190', SUPABASE_ANON_KEY: 'test-anon-key' }, stdio: 'pipe' });
    const s2 = await serve('dist-test', 4181);
    const errors = [];
    const { page, ctx } = await newPage(browser, 'http://localhost:4181/', { width: 1280, height: 900 }, errors);
    await page.locator('[data-testid="product-card"]').nth(0).getByRole('button', { name: 'Add to Basket' }).click();
    await page.getByRole('button', { name: /^Basket,/ }).click();
    await page.getByRole('button', { name: 'Proceed to Checkout' }).click();
    await page.fill('#co-name', 'John Carter'); await page.fill('#co-address', '123 Sunset Blvd, Los Angeles, CA');
    await page.getByRole('button', { name: 'Confirm Order' }).click();
    await page.waitForSelector('[data-testid="checkout-success"]', { timeout: 8000 }).catch(async (e) => { await page.screenshot({ path: '/home/claude/out2/fail.png' }); console.log('CALLS', JSON.stringify(calls.map((c) => c.m + ' ' + c.u)), 'ERR', errors.join('|')); throw e; });
    await page.waitForTimeout(300);
    ok(calls.some((c) => c.m === 'POST' && c.u.startsWith('/rest/v1/orders')), 'order POSTed to /rest/v1/orders');
    ok(calls.every((c) => c.key === 'test-anon-key'), 'anon key sent on every request');
    ok(orders.length === 1 && Object.keys(orders[0] || {}).length > 3, 'order payload received', JSON.stringify(orders[0]).slice(0, 200));
    await page.keyboard.press('Escape'); await page.waitForTimeout(250);
    await page.locator('footer').getByRole('button', { name: /My Orders/ }).click();
    await page.waitForTimeout(400);
    ok(calls.some((c) => c.u.includes('rpc/get_my_orders')), 'My Orders calls rpc/get_my_orders');
    ok((await page.locator('[data-testid="order-card"]').count()) === 1, 'local order still listed when RPC returns nothing');
    await page.keyboard.press('Escape'); await page.waitForTimeout(250);
    await page.locator('footer').getByRole('button', { name: 'Contact us' }).click();
    await page.fill('#ct-email', 'a@b.sa'); await page.fill('#ct-message', 'Testing the contact flow now');
    await page.getByRole('button', { name: 'Send Message' }).click();
    await page.waitForSelector('[data-testid="toast"]'); await page.waitForTimeout(300);
    ok(calls.some((c) => c.u.startsWith('/rest/v1/contact_messages')), 'message POSTed to contact_messages');
    await page.getByRole('button', { name: 'Notify Me' }).first().click(); await page.waitForTimeout(300);
    ok(calls.some((c) => c.u.startsWith('/rest/v1/notify_requests')), 'notify POSTed to notify_requests');
    ok(errors.length === 0, 'no errors', errors.join(' | '));
    await ctx.close(); mock.close();

    // Supabase down: the site must still work
    const errs2 = [];
    const { page: p3, ctx: c3 } = await newPage(browser, 'http://localhost:4181/', { width: 1280, height: 900 }, errs2);
    await p3.locator('[data-testid="product-card"]').nth(0).getByRole('button', { name: 'Add to Basket' }).click();
    await p3.getByRole('button', { name: /^Basket,/ }).click();
    await p3.getByRole('button', { name: 'Proceed to Checkout' }).click();
    await p3.fill('#co-name', 'John Carter'); await p3.fill('#co-address', '123 Sunset Blvd, Los Angeles, CA');
    await p3.getByRole('button', { name: 'Confirm Order' }).click();
    await p3.waitForSelector('[data-testid="checkout-success"]', { timeout: 15000 });
    ok(true, 'order still confirmed when Supabase is unreachable');
    await c3.close(); s2.close();
  }
} catch (e) {
  fail++; failures.push('CRASH: ' + e.message); console.error(e);
} finally {
  await browser.close(); server.close?.();
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) console.log('Failures:\n - ' + failures.join('\n - '));
  process.exit(fail ? 1 : 0);
}

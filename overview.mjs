import { chromium } from 'playwright';
import { serve } from '../scripts/serve.mjs';
const O = '/home/claude/out2/';
const server = await serve('dist', 4184);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 }); const p = await ctx.newPage();
await p.goto('http://localhost:4184/'); await p.waitForSelector('[data-testid="product-card"]');
const h = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < h; y += 400) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(90); }
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
await p.screenshot({ path: O + '1-hero-no-badge.png' });
await p.addStyleTag({ content: 'header{display:none!important}' });
await p.locator('section:has(h2:text("Shop by category"))').first().screenshot({ path: O + '2-categories.png' }).catch(async () => {
  await p.evaluate(() => { const h2 = [...document.querySelectorAll('h2')].find((e) => /categor/i.test(e.textContent)); scrollTo(0, h2.getBoundingClientRect().top + scrollY - 60); }); await p.screenshot({ path: O + '2-categories.png' }); });
await p.locator('#all-products').screenshot({ path: O + '3-all-products.png' });
await ctx.close();
const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const q = await m.newPage();
await q.goto('http://localhost:4184/'); await q.waitForSelector('[data-testid="product-card"]'); await q.waitForTimeout(500);
await q.screenshot({ path: O + '4-mobile-hero.png' });
await q.evaluate(() => { const h2 = [...document.querySelectorAll('h2')].find((e) => /categor/i.test(e.textContent)); scrollTo(0, h2.getBoundingClientRect().top + scrollY - 80); }); await q.waitForTimeout(600);
await q.screenshot({ path: O + '5-mobile-categories.png' });
await b.close(); server.close();

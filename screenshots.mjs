import { chromium } from 'playwright';
import { serve } from '../scripts/serve.mjs';
const OUT = 'docs/screenshots';
const server = await serve('dist', 4182);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const sh = async (p, name) => { await p.waitForTimeout(1300); await p.screenshot({ path: `${OUT}/${name}.png` }); console.log(name); };
const settle = async (p) => { const h = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(70); } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); };
const at = async (p, sel, off = -90) => { await p.evaluate(([s, o]) => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY + o); }, [sel, off]); };

// Desktop
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.goto('http://localhost:4182/'); await p.waitForSelector('[data-testid="product-card"]'); await settle(p);
  await sh(p, '01-desktop-header-hero');
  await at(p, 'section[aria-label], #categories', -80).catch(() => {}); 
  await p.evaluate(() => { const h = [...document.querySelectorAll('h2')].find((e) => /categor/i.test(e.textContent)); if (h) scrollTo(0, h.getBoundingClientRect().top + scrollY - 100); }); await sh(p, '02-desktop-categories');
  await at(p, '#all-products', -90); await sh(p, '03-desktop-products');
  await p.evaluate(() => scrollBy(0, 700)); await sh(p, '04-desktop-products-more');
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await sh(p, '05-desktop-footer');
  await at(p, '#all-products', -90);
  await p.getByRole('group', { name: 'Filter by category' }).getByRole('button', { name: /^Phones/ }).click(); await sh(p, '06-desktop-filter-phones');
  await p.getByRole('button', { name: 'Available Now' }).click(); await p.selectOption('#sort-select', 'price-desc'); await sh(p, '07-desktop-available-sorted');
  await p.getByRole('button', { name: 'Available Now' }).click();
  await p.locator('[data-testid="product-card"]').first().getByRole('button', { name: /^Quick specs/ }).click(); await sh(p, '08-desktop-quick-view'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  for (const i of [0, 1, 2]) await p.locator('[data-testid="product-card"]').nth(i).getByRole('button', { name: 'Add to Basket' }).click();
  await p.getByRole('button', { name: /^Basket,/ }).click(); await sh(p, '09-desktop-basket');
  await p.getByRole('button', { name: 'Proceed to Checkout' }).click(); await p.getByRole('button', { name: 'Confirm Order' }).click(); await sh(p, '10-desktop-checkout-validation');
  await p.fill('#co-name', 'John Carter'); await p.fill('#co-address', '123 Sunset Blvd, Los Angeles, CA');
  await p.getByRole('button', { name: 'Confirm Order' }).click(); await p.waitForSelector('[data-testid="checkout-success"]'); await sh(p, '11-desktop-order-confirmed');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.locator('footer').getByRole('button', { name: /My Orders/ }).click(); await sh(p, '12-desktop-my-orders'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.locator('footer').getByRole('button', { name: 'Contact us' }).click(); await sh(p, '13-desktop-contact'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await at(p, '#all-products', -90); await p.getByRole('group', { name: 'Filter by category' }).getByRole('button', { name: /^All/ }).click(); await p.getByRole('button', { name: 'Notify Me' }).first().scrollIntoViewIfNeeded(); await p.getByRole('button', { name: 'Notify Me' }).first().click(); await sh(p, '14-desktop-notify-me');
  await ctx.close();
}
// Mobile
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.goto('http://localhost:4182/'); await p.waitForSelector('[data-testid="product-card"]'); await settle(p);
  await sh(p, '20-mobile-hero');
  await p.getByRole('button', { name: 'Menu' }).click(); await sh(p, '21-mobile-menu'); await p.getByRole('button', { name: 'Menu' }).click();
  await p.evaluate(() => { const h = [...document.querySelectorAll('h2')].find((e) => /categor/i.test(e.textContent)); if (h) scrollTo(0, h.getBoundingClientRect().top + scrollY - 80); }); await sh(p, '22-mobile-categories');
  await at(p, '#all-products', -70); await sh(p, '23-mobile-products');
  await p.locator('[data-testid="product-card"]').first().getByRole('button', { name: 'Add to Basket' }).click();
  await p.getByRole('button', { name: /^Basket,/ }).click(); await sh(p, '24-mobile-basket');
  await p.getByRole('button', { name: 'Proceed to Checkout' }).click(); await sh(p, '25-mobile-checkout');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape');
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await sh(p, '26-mobile-footer');
  await ctx.close();
}
await b.close(); server.close();

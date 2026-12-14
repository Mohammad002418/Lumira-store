import { chromium } from 'playwright';
import { serve } from '../scripts/serve.mjs';
const [,, w='1440', h='900', out='/home/claude/out2/q.png', scroll='0'] = process.argv;
const s = await serve('dist', 4185); const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: +w < 700 })).newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error'&&!/font|ERR_/.test(m.text())) errs.push(m.text()); });
await p.goto('http://localhost:4185/'); await p.waitForSelector('[data-testid="product-card"]'); await p.waitForTimeout(700);
if (scroll !== '0') { await p.evaluate((v)=>scrollTo(0,+v), scroll); await p.waitForTimeout(600); }
await p.screenshot({ path: out }); console.log('errors', errs); await b.close(); s.close();

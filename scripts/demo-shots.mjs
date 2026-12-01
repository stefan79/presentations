// Capture screenshots of every live-demo state in a deck (see templates/plugins/live-demo.js).
//   node scripts/demo-shots.mjs <deck> [demoId...]
//   -> talks/<deck>/assets/demo/<id>-<state>.png
//   env: PORT (8000), SCALE (2), DEMO_BASE (scanner base URL, e.g. http://localhost:8081), WAIT (ms settle after load, 1500),
//        COOKIE ("name=value; name2=value2") and BASIC ("user:pass") for protected apps
// Run this before `make pdf-chrome` whenever the app's UI changed.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { chromePath } from './_chrome.mjs';
import { ensureServer } from './_serve.mjs';

const [, , deck, ...only] = process.argv;
if (!deck) { console.error('Usage: node scripts/demo-shots.mjs <deck> [demoId...]'); process.exit(1); }
const port = Number(process.env.PORT || 8000);
const scale = Number(process.env.SCALE || 2);
const wait = Number(process.env.WAIT || 1500);
const outDir = `talks/${deck}/assets/demo`;
mkdirSync(outDir, { recursive: true });

const srv = await ensureServer(port);
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--no-sandbox'] });

// 1. read the demo states from the deck itself (single source of truth)
const deckPage = await browser.newPage();
await deckPage.setViewport({ width: 1280, height: 720 });
await deckPage.goto(`http://127.0.0.1:${port}/talks/${deck}/?static${process.env.DEMO_BASE ? `&base=${encodeURIComponent(process.env.DEMO_BASE)}` : ''}&t=${Date.now()}`, { waitUntil: 'domcontentloaded' });
await deckPage.waitForFunction('typeof window.__demoStates === "function"', { timeout: 15000 });
const demos = await deckPage.evaluate(() => window.__demoStates());
await deckPage.close();

if (!demos.length) { console.log('No [data-demo] sections found.'); }

// 2. screenshot each state at the exact size of the in-slide frame
for (const d of demos) {
  if (only.length && !only.includes(d.id)) continue;
  const page = await browser.newPage();
  await page.setViewport({ width: d.size.w, height: d.size.h, deviceScaleFactor: scale });
  if (process.env.BASIC) {
    const [u, p] = process.env.BASIC.split(':');
    await page.authenticate({ username: u, password: p });
  }
  for (let k = 0; k < d.urls.length; k++) {
    const url = d.urls[k];
    if (process.env.COOKIE) {
      const host = new URL(url).hostname;
      const cookies = process.env.COOKIE.split(';').map((c) => c.trim().split('=')).filter((c) => c[0])
        .map(([name, ...v]) => ({ name, value: v.join('='), domain: host, path: '/' }));
      await page.setCookie(...cookies);
    }
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }).catch((e) => console.warn(`  ! ${url}: ${e.message}`));
    await new Promise((r) => setTimeout(r, wait));
    const file = `${outDir}/${d.id}-${k}.png`;
    await page.screenshot({ path: file });
    console.log(file, '←', url);
  }
  await page.close();
}

await browser.close();
srv.close();

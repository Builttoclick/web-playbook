// qa/google-gate.mjs <url> [url ...]: opens a page the way Google's renderer does and says whether a 3D scene is too
// heavy for it. Google renders with no graphics card (3D drawn by the processor), loads at 412x732, then stretches
// the window to about 12,140 px tall to see the whole page. One of our pages had its canvas grow to 824 x 24,144 px
// there, and Search Console answered a generic error to the live test and the indexing request until the scene
// stopped starting without a GPU. Run this on every page with a canvas before asking Google to index it.
// FAIL (exit 1) when a canvas outgrows two screens, the page grows with the window, or it draws under 20 fps.
// Uses Playwright's own headless Chromium unless CHROME points at another one.
import { chromium } from 'playwright-core';

const within = (promise, ms, fallback) => Promise.race([
  promise.catch((e) => 'ERROR ' + e.message.slice(0, 80)),
  new Promise((ok) => setTimeout(() => ok(fallback), ms)),
]);
const urls = process.argv.slice(2);
if (!urls.length) { console.error('usage: node qa/google-gate.mjs <url> [url ...]'); process.exit(2); }
let failed = 0;
for (const url of urls) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-compositing'],
  });
  const ctx = await browser.newContext({ viewport: { width: 412, height: 732 }, deviceScaleFactor: 2.625, isMobile: true });
  const page = await ctx.newPage();
  let crashed = false;
  page.on('crash', () => { crashed = true; });
  await page.route(/google-analytics|googletagmanager|clarity\.ms|facebook|doubleclick/, (r) => r.abort());
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await within(page.goto(url, { waitUntil: 'load', timeout: 30000 }), 31000, 0);
  await page.waitForTimeout(4000);
  const read = () => within(page.evaluate(() => {
    const sizes = [...document.querySelectorAll('canvas')].map((c) => [c.width, c.height]).sort((a, b) => b[0] * b[1] - a[0] * a[1]);
    return { height: document.documentElement.scrollHeight, pixels: sizes[0] ? sizes[0][0] * sizes[0][1] : 0,
      biggest: sizes[0] ? `${sizes[0][0]}x${sizes[0][1]}` : 'no canvas' };
  }), 15000, null);
  const a = await read();
  await within(page.setViewportSize({ width: 412, height: 12140 }), 15000, 0);
  await page.waitForTimeout(3000);
  const z = await read();
  const fps = await within(page.evaluate(() => new Promise((ok) => {
    let n = 0; const t = performance.now();
    const f = () => { n++; performance.now() - t > 2500 ? ok(+(n / 2.5).toFixed(1)) : requestAnimationFrame(f); };
    f();
  })), 20000, 0);
  const why = [];
  if (crashed) why.push('it crashed');
  if (!a || !z || typeof a === 'string' || typeof z === 'string') why.push('it stopped answering');
  else {
    if (z.pixels > 2 * 412 * 732 * 6.9) why.push(`canvas ${z.biggest} (${(z.pixels / 1e6).toFixed(1)} million pixels)`);
    if (z.height > a.height * 1.25 && z.height > 12500) why.push(`the page grows from ${a.height} to ${z.height} px with the window (cap the vh heights)`);
  }
  if (typeof fps !== 'number' || fps < 20) why.push(`${fps} frames per second`);
  if (why.length) failed++;
  console.log(`${why.length ? 'FAIL' : 'PASS'}  ${url}\n      canvas ${a?.biggest} -> ${z?.biggest}, page ${a?.height} -> ${z?.height} px, ${fps} fps${why.length ? '\n      ' + why.join('; ') : ''}`);
  await within(browser.close(), 5000, 0);
}
process.exit(failed ? 1 : 0);

// qa/frames.mjs: QA frames for a scene at fixed scroll progress, at 1440x900 and at 390x844 (2x, touch).
//   node qa/frames.mjs <scene> [more scenes] [--p 0,0.25,0.5,0.75,1] [--out qa-out] [--walk] [--clean] [--force3d]
//                      [--dsf 3] [--base https://your-deploy.example]
// For each scene and view it opens <scene>/?p=<p>, waits for `.ready`, saves a frame, and builds one contact sheet
// per view with ffmpeg (when it is installed). It reports console errors, page errors and sideways overflow at
// every frame. --walk adds the frame rate of a real scroll through the scene (frames and slow frames over 50 ms).
// --clean hides the HTML text: the frame at --p 1 --clean is the still version (final.webp, through qa/webp.mjs).
// `index` means the front page.
//
// A GPU matters: headless Chromium without one draws WebGL in software, the kit's real-GPU check sends the page
// to its still version, and fps numbers mean nothing. On a machine without a GPU pass --force3d for frames only.
// Point CHROME at a browser with a GPU (a desktop Chrome or Brave) for fps: CHROME=/path/to/chrome node qa/frames.mjs
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { start } from './serve.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const PS = opt('--p', '0,0.1,0.3,0.5,0.7,0.9,1').split(',').map(Number);
const OUT = path.resolve(opt('--out', 'qa-out'));
const WALK = args.includes('--walk');
const CLEAN = args.includes('--clean');
const FORCE = args.includes('--force3d');
const DSF = +opt('--dsf', 2);
const valued = ['--p', '--out', '--base', '--dsf'];
const scenes = args.filter((a, i) => !a.startsWith('--') && !valued.includes(args[i - 1]));
if (!scenes.length) { console.error('usage: node qa/frames.mjs <scene|index> [...] [--p 0,0.5,1] [--walk] [--clean] [--force3d]'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });

const local = opt('--base', null) ? null : await start();
const BASE = opt('--base', null) || local.url;
const VIEWS = [
  { n: 'desktop', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { n: 'phone', viewport: { width: 390, height: 844 }, deviceScaleFactor: DSF, isMobile: true, hasTouch: true },
];
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--hide-scrollbars', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});
let bad = 0;
try {
  for (const scene of scenes) {
    const report = { scene, errors: [], overflow: {}, fps: {} };
    const files = { desktop: [], phone: [] };
    const route = scene === 'index' ? '' : `${scene}/`;
    const q = (p) => [`p=${p}`, CLEAN && 'clean', FORCE && 'force3d'].filter(Boolean).join('&');
    for (const v of VIEWS) {
      const ctx = await browser.newContext({ ...v, reducedMotion: 'no-preference' });
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) report.errors.push(`${v.n}: ${m.text()}`); });
      page.on('response', (r) => { if (r.status() >= 400 && !/favicon\.ico$/.test(r.url())) report.errors.push(`${v.n}: ${r.status()} ${r.url()}`); });
      page.on('pageerror', (e) => report.errors.push(`${v.n}: ${e.message}`));
      for (const p of PS) {
        await page.goto(`${BASE}/${route}?${q(p)}`, { waitUntil: 'load' });
        if (scene === 'index') await page.evaluate((p) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * p), p);
        else await page.evaluate((p) => {   // scroll to the same progress, so sticky stages sit where a visitor sees them
          const s = document.querySelector('.scene');
          if (s) window.scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * p);
        }, p);
        await page.waitForFunction(() => !document.querySelector('.scene__canvas') || document.documentElement.classList.contains('still')
          || document.querySelector('.ready'), null, { timeout: 15000 }).catch(() => report.errors.push(`${v.n} p${p}: never got .ready`));
        await page.waitForTimeout(900);
        const f = path.join(OUT, `${scene}-${v.n}-p${String(p).replace('.', '_')}${CLEAN ? '-clean' : ''}.png`);
        await page.screenshot({ path: f });
        files[v.n].push(f);
        const d = await page.evaluate(() => ({ body: document.body.scrollWidth, doc: document.documentElement.scrollWidth, view: innerWidth,
          mode: document.documentElement.className }));
        report.mode = d.mode;
        if (d.body > d.view + 1 || d.doc > d.view + 1) report.overflow[`${v.n} p${p}`] = d;
      }
      if (WALK) {
        await page.goto(`${BASE}/${route}${FORCE ? '?force3d' : ''}`, { waitUntil: 'load' });
        await page.waitForTimeout(1500);
        report.fps[v.n] = await page.evaluate(async () => {
          const s = document.querySelector('.scene') || document.body;
          const end = s.offsetTop + s.offsetHeight - innerHeight;
          let frames = 0; let slow = 0; let before = performance.now(); let alive = true;
          const tick = (t) => { frames++; if (t - before > 50) slow++; before = t; if (alive) requestAnimationFrame(tick); };
          requestAnimationFrame(tick);
          const t0 = performance.now();
          for (let i = 0; i <= 120; i++) { window.scrollTo(0, (end * i) / 120); await new Promise((r) => setTimeout(r, 33)); }
          alive = false;
          const sec = (performance.now() - t0) / 1000;
          return { fps: +(frames / sec).toFixed(1), slowFrames: slow, seconds: +sec.toFixed(1) };
        });
      }
      await ctx.close();
    }
    try {
      for (const [view, list] of Object.entries(files)) {
        const sheet = path.join(OUT, `sheet-${scene}-${view}${CLEAN ? '-clean' : ''}.png`);
        const w = view === 'desktop' ? 480 : 195;
        const inputs = list.flatMap((f) => ['-i', f]);
        const filter = list.length === 1 ? `[0:v]scale=${w}:-2`   // hstack needs two inputs or more
          : list.map((_, i) => `[${i}:v]scale=${w}:-2[v${i}]`).join(';') + ';' + list.map((_, i) => `[v${i}]`).join('') + `hstack=inputs=${list.length}`;
        execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filter, sheet]);
        report[`sheet_${view}`] = sheet;
      }
    } catch { report.sheets = 'skipped (ffmpeg not found)'; }
    if (report.errors.length || Object.keys(report.overflow).length) bad++;
    console.log(JSON.stringify(report, null, 1));
  }
} finally {
  await browser.close();
  local?.server.close();
}
process.exit(bad ? 1 : 0);

// kit/scene.js: the six rules every scene obeys, in one place.
//
// 1. The page paints first. Nothing heavy loads before `load`, and a scene boots only when it is near the screen.
// 2. A scene never runs off-screen or in a hidden tab (battery, and Safari kills busy tabs).
// 3. Reduced motion, a failed WebGL context or an old browser get the still version, never a broken one.
// 4. Pixel ratio is capped: 2 on desktop, 1.5 on phones (a 3x iPhone at full ratio renders 9x the pixels).
//    Fine patterns (thin lines, small windows) may go up to 2.5, only with a frame governor that steps down
//    (docs/18-3d-websites.md, Sharpness on 3x phones).
// 5. Text lives in HTML (SEO, a CMS, screen readers). The canvas is decoration over a poster.
// 6. A WebGL scene starts only on a real graphics card. Google's renderer has none: with software 3D a canvas grew
//    to 824 x 24,144 px in its 12,000 px tall window and Search Console answered a generic error to the live test.
//    Everyone without a card gets the still version, with the same text (docs/18-3d-websites.md).

import Lenis from 'lenis';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(pointer: coarse)').matches;

// ?p=0.5 freezes a scene at that progress (QA frames and the still poster: qa/frames.mjs).
export const pFixed = (() => {
  const v = new URL(location.href).searchParams.get('p');
  return v === null ? null : +v;
})();

export const dpr = (max = touch ? 1.5 : 2) => Math.min(window.devicePixelRatio || 1, max);

const params = new URLSearchParams(location.search);

// True only with a hardware GPU. The flag alone lets SwiftShader through, so the renderer's name is checked too.
// ?force3d skips the name check (QA on a machine without a GPU, never in production links).
export function webglOk() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
      || document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!gl) return params.has('force3d') && !!document.createElement('canvas').getContext('webgl');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return params.has('force3d') || !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

// Screen height with a cap: a crawler's window is thousands of pixels tall, and every height tied to it
// (canvas, sticky stage, camera framing) must stop growing. Pair it with the CSS cap in base.css.
export const screenH = () => (innerHeight >= 2600 ? 900 : innerHeight);

export function onLoad(cb) {
  if (document.readyState === 'complete') queueMicrotask(cb);
  else addEventListener('load', cb, { once: true });
}

// Boot `cb` once, after load, when `el` is within `margin` of the viewport.
export function whenNear(el, cb, margin = '60% 0px') {
  onLoad(() => {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); cb(); }
    }, { rootMargin: margin });
    io.observe(el);
  });
}

// cb(true) while `el` is on screen and the tab is visible, cb(false) otherwise.
export function visibility(el, cb) {
  let inView = false;
  const io = new IntersectionObserver((es) => { inView = es[0].isIntersecting; cb(inView && !document.hidden); });
  io.observe(el);
  document.addEventListener('visibilitychange', () => cb(inView && !document.hidden));
}

// A requestAnimationFrame loop that only runs while `el` is visible.
export function loop(el, frame) {
  let id = 0;
  let running = false;
  const tick = (t) => { frame(t); if (running) id = requestAnimationFrame(tick); };
  visibility(el, (v) => {
    if (v && !running) { running = true; id = requestAnimationFrame(tick); }
    else if (!v && running) { running = false; cancelAnimationFrame(id); }
  });
}

// 0..1 progress of a tall section whose stage is sticky: 0 when its top reaches the top of the screen,
// 1 when its bottom reaches the bottom.
export function progress(section) {
  const r = section.getBoundingClientRect();
  const total = r.height - screenH();
  return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
}

// Text beats: children with data-from / data-to get .on while p is inside their range.
export function beats(root, p) {
  for (const b of root.querySelectorAll('[data-from]')) {
    const on = p >= +b.dataset.from && p < +(b.dataset.to ?? 1.01);
    if (b.classList.contains('on') !== on) b.classList.toggle('on', on);
  }
}

// Damped follower: each frame moves `current` a fraction toward `target` (frame-rate independent).
export function damp(current, target, dt, speed = 6) {
  return current + (target - current) * (1 - Math.exp(-speed * dt));
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// map p from [a,b] to [0,1], clamped
export const span = (p, a, b) => clamp((p - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);

// Marks <html> so the CSS can show the still version: .still (reduced motion or no WebGL) or .live.
export function mode(needsWebGL = false) {
  const still = reduced || (needsWebGL && !webglOk());
  document.documentElement.classList.add(still ? 'still' : 'live');
  if (params.has('clean')) document.documentElement.classList.add('clean');
  return !still;
}

// Lenis smooth scroll (5.4 KB gzip), only when motion is allowed and never on touch screens.
// Tree-shaken away from pages that never call it.
export function smoothScroll() {
  if (reduced || touch) return null;
  return new Lenis({ autoRaf: true, lerp: 0.09 });
}

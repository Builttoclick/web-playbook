// corridor: Place model. A corridor of real photos placed in depth; scrolling moves the camera forward through it.
// CSS 3D only (perspective + translateZ), no WebGL, no library: one transform per frame on the world, one opacity
// per photo. Works on any phone. Tune: STEP (depth between photos), the fog window in `fog`, --side and --w in CSS.
// Verdict in the lab: solid, but parked until a client's material gives it a use (many dated photos of one job).
import { mode, progress, beats, loop, damp, clamp, span, smoothScroll, pFixed, touch } from '../../kit/scene.js';

const section = document.querySelector('.scene');
const stage = section.querySelector('.scene__stage');
const world = stage.querySelector('.world');
const frames = [...world.querySelectorAll('.frame')];
const texts = stage.querySelector('.scene__texts');

if (mode(false)) {
  smoothScroll();
  const STEP = 720;
  const TOTAL = STEP * (frames.length + 0.4);
  frames.forEach((f, i) => {
    f.style.setProperty('--x', i % 2 ? 1 : -1);
    f.style.setProperty('--y', `${((i * 37) % 5 - 2) * 14}px`);
    f.style.setProperty('--zi', `${-(i + 1) * STEP}px`);
    f.dataset.z = (i + 1) * STEP;
  });
  // fog: a photo comes out of the distance 3800 px away and passes beside the camera at full size
  const fog = (d) => clamp((3800 - d) / 1400) * clamp((d + 80) / 340);

  let z = (pFixed ?? progress(section)) * TOTAL;
  let before = performance.now();
  let mx = 0, my = 0, tx = 0, ty = 0;
  if (!touch) addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  loop(stage, (t) => {
    const dt = Math.min(0.1, (t - before) / 1000);
    before = t;
    const p = pFixed ?? progress(section);
    z = pFixed != null ? p * TOTAL : damp(z, p * TOTAL, dt, 6);
    world.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px)`;
    world.style.opacity = (1 - span(p, 0.9, 0.96)).toFixed(3);   // the corridor clears for the closing line
    mx = damp(mx, tx, dt, 3);
    my = damp(my, ty, dt, 3);
    stage.style.perspectiveOrigin = `${(50 + mx * 8).toFixed(2)}% ${(46 + my * 6).toFixed(2)}%`;
    for (const f of frames) {
      const o = fog(+f.dataset.z - z);
      f.style.opacity = o.toFixed(3);
      f.style.visibility = o < 0.005 ? 'hidden' : 'visible';
    }
    beats(texts, p);
  });
}

// floor-plan: Plan model. The floor plan draws itself line by line, tilts into 3D and its walls extrude, then the
// rooms fill. SVG + CSS 3D only: the walls are one <symbol> stacked 14 times at rising translateZ. The JS only
// writes a handful of CSS variables per frame (--d1..--d4 drawing, --l labels, --t tilt, --e extrusion, --f fills).
// For a client: swap the <symbol id="walls"> paths for their real plan (trace the PDF), keep the classes.
// Known flaw: stacked copies show a sawtooth edge on diagonal walls. The real fix is true side faces (CSS faces per
// wall, or three.js ExtrudeGeometry), never more copies.
import { mode, progress, beats, loop, damp, span, easeOut, smooth, smoothScroll, pFixed } from '../../kit/scene.js';

const section = document.querySelector('.scene');
const stage = section.querySelector('.scene__stage');
const texts = stage.querySelector('.scene__texts');
// each variable runs from 0 to 1 inside its own window of the section's progress
const WINDOWS = { d1: [0.06, 0.2], d2: [0.14, 0.28], d3: [0.22, 0.34], d4: [0.28, 0.4], l: [0.34, 0.44], t: [0.45, 0.62], e: [0.55, 0.76], f: [0.74, 0.86] };

if (mode(false)) {
  smoothScroll();
  let p = pFixed ?? progress(section);
  let before = performance.now();
  loop(stage, (t) => {
    const dt = Math.min(0.1, (t - before) / 1000);
    before = t;
    p = pFixed ?? damp(p, progress(section), dt, 7);
    for (const [k, [a, b]] of Object.entries(WINDOWS)) {
      const v = k === 't' ? smooth(span(p, a, b)) : easeOut(span(p, a, b));
      stage.style.setProperty(`--${k}`, v.toFixed(4));
    }
    beats(texts, p);
  });
}

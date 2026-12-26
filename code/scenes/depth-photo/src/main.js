// depth-photo: Material model. ONE real photo gets depth from its depth map (depth.mjs, Depth Anything V2 Small,
// local and free) and the camera drifts through it with scroll and pointer. Two canvases share the same shader:
// the back one draws the whole photo, the front one draws only what is near (alpha from depth), so the HTML title
// between them sits BEHIND the foreground. Raw WebGL, no library (the whole recipe is a few KB).
// Tune: SHIFT (how far the camera moves), ZOOM, THRESHOLD (what counts as foreground), the crop centre per screen shape.
// Verdict on our own review: rejected as built (a trick on a photo, it says nothing about the business). Keep the
// two-canvas idea for a title that must sit behind something real.
import { mode, whenNear, loop, progress, beats, damp, span, smooth, dpr, touch, smoothScroll, pFixed } from '../../kit/scene.js';

const section = document.querySelector('.scene');
const stage = section.querySelector('.scene__stage');
const poster = stage.querySelector('.photo');
const [back, front] = stage.querySelectorAll('.scene__canvas');
const texts = stage.querySelector('.scene__texts');

const SHIFT = 0.05;       // max UV shift for the nearest pixels
const ZOOM = 0.07;        // dolly-in over the whole section
const THRESHOLD = 0.62;   // depth above this is foreground (0 far, 1 near)

const VERT = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; uv.y = 1. - uv.y; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `precision highp float;
varying vec2 uv;
uniform sampler2D photo, depth;
uniform vec2 scale, centre, shift;
uniform float zoom, threshold, frontOnly;
void main(){
  vec2 c = (uv - .5) * scale / zoom + centre;
  vec2 o = vec2(0.);
  float d = texture2D(depth, c).r;
  for (int i = 0; i < 4; i++) { o = shift * (d - .42); d = texture2D(depth, c + o).r; }   // settle the lookup: fewer smears at edges
  vec4 col = texture2D(photo, clamp(c + o, .001, .999));
  if (frontOnly > .5) { float a = smoothstep(threshold, threshold + .05, d); gl_FragColor = vec4(col.rgb * a, a); }
  else gl_FragColor = col;
}`;

function layer(canvas, imgPhoto, imgDepth, frontOnly) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // one triangle covers the screen
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = (img, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  tex(imgPhoto, 0);
  tex(imgDepth, 1);
  const u = (n) => gl.getUniformLocation(prog, n);
  gl.uniform1i(u('photo'), 0);
  gl.uniform1i(u('depth'), 1);
  gl.uniform1f(u('threshold'), THRESHOLD);
  gl.uniform1f(u('frontOnly'), frontOnly ? 1 : 0);
  const U = { scale: u('scale'), centre: u('centre'), shift: u('shift'), zoom: u('zoom') };
  return {
    draw(scale, centre, shift, zoom) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.scale, scale[0], scale[1]);
      gl.uniform2f(U.centre, centre[0], centre[1]);
      gl.uniform2f(U.shift, shift[0], shift[1]);
      gl.uniform1f(U.zoom, zoom);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

const load = (src) => new Promise((ok, fail) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = fail; i.src = src; });

if (mode(true)) {
  smoothScroll();
  const mark = () => beats(texts, pFixed ?? progress(section));
  addEventListener('scroll', mark, { passive: true });
  mark();
  whenNear(section, async () => {
    const imgs = await Promise.all([load(poster.currentSrc || poster.src), load(stage.dataset.depth)]).catch(() => null);
    if (!imgs) {   // photo or depth map missing (not committed: photos/README.md) = the still version
      document.documentElement.classList.replace('live', 'still');
      console.warn('depth-photo: photo or depth map missing. Run node photos/fetch.mjs, then depth.mjs');
      return;
    }
    const [imgPhoto, imgDepth] = imgs;
    const behind = layer(back, imgPhoto, imgDepth, false);
    const ahead = layer(front, imgPhoto, imgDepth, true);
    if (!behind || !ahead) return;
    const photoAspect = imgPhoto.naturalWidth / imgPhoto.naturalHeight;

    // object-fit: cover with the same crop centre as the poster's object-position, so frame one = the poster
    let scale = [1, 1];
    let centre = [0.5, 0.5];
    function measure() {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      for (const c of [back, front]) { c.width = Math.round(w * dpr()); c.height = Math.round(h * dpr()); }
      const aspect = w / h;
      scale = aspect > photoAspect ? [1, photoAspect / aspect] : [aspect / photoAspect, 1];
      const cx = parseFloat(getComputedStyle(poster).objectPosition) / 100 || 0.5;
      centre = [0.5 + (cx - 0.5) * (1 - scale[0]), 0.5];
    }
    new ResizeObserver(measure).observe(stage);
    measure();

    let p = pFixed ?? progress(section);
    let mx = 0, my = 0, tx = 0, ty = 0;
    if (!touch) addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    let before = performance.now();
    let first = true;
    loop(stage, (t) => {
      const dt = Math.min(0.1, (t - before) / 1000);
      before = t;
      p = pFixed ?? damp(p, progress(section), dt, 6);
      mx = damp(mx, tx, dt, 2.5);
      my = damp(my, ty, dt, 2.5);
      const s = smooth(p);
      // the camera sinks and drifts right while it moves in, so the near tower rises into the name;
      // the pointer adds a small look-around on desktop
      const shift = [SHIFT * (0.35 * s + mx * 0.5), SHIFT * (1.15 * s + my * 0.35)];
      const zoom = 1 + ZOOM * s;
      behind.draw(scale, centre, shift, zoom);
      ahead.draw(scale, centre, shift, zoom);
      if (first) {
        first = false;
        back.classList.add('ready');
        setTimeout(() => front.classList.add('ready'), 350);   // the towers step in front of the title once
      }
      stage.style.setProperty('--title', (1 - span(p, 0.62, 0.85)).toFixed(3));
    });
  });
}

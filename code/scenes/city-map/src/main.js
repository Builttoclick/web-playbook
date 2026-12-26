// city-map: Map model. The real neighbourhood in 3D from OpenStreetMap (osm.py), one merged mesh for every
// building, the client's lot rising as their tower, and the camera flying from the whole neighbourhood down to the
// lot. Street names come from the data and ride on the map as HTML labels. three.js; data about 60 KB gzip for 1.3 km.
// For a client: run osm.py on their address with --lot, change the copy, the tower height and the colour.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, PlaneGeometry, Mesh, MeshStandardMaterial, BufferGeometry,
  Float32BufferAttribute, LineSegments, LineBasicMaterial, HemisphereLight, DirectionalLight, Vector2, Vector3,
  ShapeUtils, DoubleSide, SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap, MathUtils,
} from 'three';
import { mode, whenNear, loop, progress, beats, damp, span, smooth, easeOut, dpr, touch, smoothScroll, pFixed, screenH } from '../../kit/scene.js';

const section = document.querySelector('.scene');
const stage = section.querySelector('.scene__stage');
const canvas = section.querySelector('.scene__canvas');
const texts = section.querySelector('.scene__texts');
const labelLayer = stage.querySelector('.labels');
const TOWER = 66;   // metres: the client's tower

// Walls and roof of every footprint into ONE position/normal buffer (one draw call for the whole neighbourhood).
function extrude(list, pos, nor) {
  for (const [h, ...c] of list) {
    const pts = [];
    for (let i = 0; i < c.length; i += 2) pts.push(new Vector2(c[i], c[i + 1]));
    if (pts.length < 3) continue;
    // Normals follow each triangle's own winding; with DoubleSide three flips them for back faces, so every
    // wall lights correctly whatever the footprint's winding in the data.
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const dx = b.x - a.x, dz = b.y - a.y;
      const l = Math.hypot(dx, dz) || 1;
      pos.push(a.x, 0, a.y, b.x, 0, b.y, b.x, h, b.y, a.x, 0, a.y, b.x, h, b.y, a.x, h, a.y);
      for (let k = 0; k < 6; k++) nor.push(-dz / l, 0, dx / l);
    }
    for (let [i, j, k] of ShapeUtils.triangulateShape(pts, [])) {
      const a = pts[i], b = pts[j], c = pts[k];
      if ((b.y - a.y) * (c.x - a.x) - (b.x - a.x) * (c.y - a.y) < 0) [j, k] = [k, j];   // roof faces up
      for (const v of [pts[i], pts[j], pts[k]]) { pos.push(v.x, h, v.y); nor.push(0, 1, 0); }
    }
  }
}

function geometry(list) {
  const pos = [], nor = [];
  extrude(list, pos, nor);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  return g;
}

const centre = (b) => {
  const xs = b.slice(1).filter((_, i) => i % 2 === 0);
  const zs = b.slice(1).filter((_, i) => i % 2 === 1);
  return new Vector3(xs.reduce((a, v) => a + v) / xs.length, 0, zs.reduce((a, v) => a + v) / zs.length);
};

if (mode(true)) {
  smoothScroll();
  const mark = () => beats(texts, pFixed ?? progress(section));
  addEventListener('scroll', mark, { passive: true });
  mark();
  whenNear(section, async () => {
    // No data (the OpenStreetMap extract is not committed: run osm.py) = the still version, never a blank stage.
    const d = await fetch(stage.dataset.map).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (!d) {
      document.documentElement.classList.replace('live', 'still');
      console.warn(`city-map: no ${stage.dataset.map}. Run: python3 osm.py <lat> <lon> <radius_m> ${stage.dataset.map}`);
      return;
    }
    const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(dpr());
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    const shadows = !touch;
    if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; }

    const scene = new Scene();
    scene.background = new Color('#e9ecec');
    scene.fog = new Fog(scene.background, d.r * 1.1, d.r * 2.6);
    const cam = new PerspectiveCamera(34, 1, 2, 6000);
    scene.add(new HemisphereLight('#ffffff', '#b9c0c4', 1.6));
    const sun = new DirectionalLight('#fff6ea', 2.2);
    sun.position.set(-420, 700, -260);
    if (shadows) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -d.r, right: d.r, top: d.r, bottom: -d.r, near: 10, far: 2200 });
      sun.shadow.bias = -0.0004;
    }
    scene.add(sun);

    const ground = new Mesh(new PlaneGeometry(d.r * 6, d.r * 6), new MeshStandardMaterial({ color: '#e3e6e5', roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = shadows;
    scene.add(ground);

    // no --lot given: the footprint nearest the centre stands in for it
    let lotIndex = d.lot;
    if (lotIndex == null) {
      let best = Infinity;
      d.b.forEach((b, i) => { const c = centre(b); const dd = c.x * c.x + c.z * c.z; if (dd < best) { best = dd; lotIndex = i; } });
    }
    const others = d.b.filter((_, i) => i !== lotIndex);
    const neighbourhood = new Mesh(geometry(others), new MeshStandardMaterial({ color: '#f7f8f7', roughness: 0.9, side: DoubleSide }));
    neighbourhood.castShadow = neighbourhood.receiveShadow = shadows;
    scene.add(neighbourhood);

    // the lot: its footprint as a 1 m prism scaled up to the tower
    const lot = d.b[lotIndex];
    const tower = new Mesh(geometry([[1, ...lot.slice(1)]]), new MeshStandardMaterial({ color: '#2346ff', roughness: 0.45, metalness: 0.1, side: DoubleSide }));
    tower.castShadow = shadows;
    scene.add(tower);
    const L = centre(lot);

    const lines = [];
    for (const c of d.s) for (let i = 0; i + 3 < c.length; i += 2) lines.push(c[i], 0.3, c[i + 1], c[i + 2], 0.3, c[i + 3]);
    const lineGeo = new BufferGeometry();
    lineGeo.setAttribute('position', new Float32BufferAttribute(lines, 3));
    scene.add(new LineSegments(lineGeo, new LineBasicMaterial({ color: '#b4bcc1' })));

    // labels: real street names + the lot pin, as HTML projected every frame (sharp text, translatable, no font atlas)
    const labels = d.n.slice(0, 4).map(([name, x, z]) => {
      const e = document.createElement('span');
      e.className = 'street';
      e.textContent = name.replace(/^Avenida /, 'Av. ').replace(/^Doctor /, 'Dr. ');
      labelLayer.append(e);
      return { e, v: new Vector3(x, 2, z) };
    });
    const pin = stage.querySelector('.pin');
    const vPin = new Vector3();
    const tmp = new Vector3();

    function measure() {
      const w = stage.clientWidth;
      const h = Math.min(stage.clientHeight, screenH());
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      // push the subject out from under the text card: right on wide screens, up on tall ones
      if (cam.aspect > 1.15) cam.setViewOffset(w, h, -w * 0.14, 0, w, h);
      else if (cam.aspect < 0.8) cam.setViewOffset(w, h, 0, h * 0.12, w, h);
      else cam.clearViewOffset();
      cam.updateProjectionMatrix();
    }
    new ResizeObserver(measure).observe(stage);
    measure();

    const target = new Vector3();
    function paint(p) {
      const s = smooth(p);
      const far = cam.aspect < 0.8 ? 1.35 : 1;
      const ang = MathUtils.degToRad(MathUtils.lerp(140, 228, s));
      const r = MathUtils.lerp(1300, 270, s) * far;
      const height = MathUtils.lerp(1050, 125, Math.pow(s, 0.85)) * far;
      target.set(0, 0, 0).lerp(tmp.set(L.x, 26, L.z), smooth(span(p, 0.05, 0.9)));
      cam.position.set(target.x + Math.cos(ang) * r, height, target.z + Math.sin(ang) * r);
      cam.lookAt(target);
      const dist = cam.position.distanceTo(target);   // fog follows the camera: clear near the subject,
      scene.fog.near = dist * 0.9;                     // soft only at the edge of the neighbourhood
      scene.fog.far = dist * 2.4;
      tower.scale.y = MathUtils.lerp(lot[0], TOWER, easeOut(span(p, 0.45, 0.8)));
      renderer.render(scene, cam);
      const w = stage.clientWidth, h = stage.clientHeight;
      const place = (el, v, opacity) => {
        tmp.copy(v).project(cam);
        const inside = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
        el.style.transform = `translate(${((tmp.x + 1) / 2 * w).toFixed(1)}px, ${((1 - tmp.y) / 2 * h).toFixed(1)}px)`;
        el.style.opacity = inside ? opacity.toFixed(3) : '0';
      };
      labels.forEach(({ e, v }) => place(e, v, 1 - span(p, 0.72, 0.85)));
      vPin.set(L.x, tower.scale.y + 8, L.z);
      place(pin, vPin, span(p, 0.32, 0.42));
    }

    let p = pFixed ?? progress(section);
    let before = performance.now();
    let first = true;
    loop(stage, (t) => {
      const dt = Math.min(0.1, (t - before) / 1000);
      before = t;
      p = pFixed ?? damp(p, progress(section), dt, 5);
      paint(p);
      if (first) { first = false; canvas.classList.add('ready'); labelLayer.classList.add('ready'); }
    });
  });
}

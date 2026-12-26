// building-rises: the Object model. A building assembles floor by floor with scroll, then the crane leaves and the
// windows light up at dusk. Procedural three.js: no model file, the whole building is about 200 lines of code.
// Tune: FLOORS, H (floor height), the T windows (which part of the scroll each stage owns), the colours.
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, PlaneGeometry, BoxGeometry, MeshStandardMaterial,
  MeshBasicMaterial, InstancedMesh, Object3D, DirectionalLight, HemisphereLight, LineSegments, LineBasicMaterial,
  BufferGeometry, Float32BufferAttribute, Group, Mesh, SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap,
  MathUtils,
} from 'three';
import {
  mode, whenNear, loop, progress, beats, damp, span, smooth, easeOut, dpr, touch, smoothScroll, pFixed,
} from '../../kit/scene.js';

const section = document.querySelector('.scene');
const stage = section.querySelector('.scene__stage');
const canvas = section.querySelector('.scene__canvas');
const texts = section.querySelector('.scene__texts');

if (mode(true)) {
  smoothScroll();
  const mark = () => beats(texts, pFixed ?? progress(section));
  addEventListener('scroll', mark, { passive: true });
  mark();
  whenNear(section, start, '100% 0px');
}

function start() {
  const FLOORS = 8;
  const H = 3.4;                       // floor height, metres
  const XS = [-12, -4, 4, 12];         // column axes (footprint 24 x 16 m)
  const ZS = [-8, 0, 8];
  const T = { lines: [0.02, 0.15], structure: [0.13, 0.52], facade: [0.5, 0.74], crane: [0.74, 0.86], night: [0.8, 1] };

  const renderer = new WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr());
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  const shadows = !touch;
  if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; }

  const tmp = new Object3D();
  const scene = new Scene();
  const DAY = new Color('#aebccb');
  const NIGHT = new Color('#141c28');
  scene.background = DAY.clone();
  scene.fog = new Fog(DAY.clone(), 90, 260);
  const cam = new PerspectiveCamera(38, 1, 0.5, 700);

  const hemi = new HemisphereLight('#e2eaf3', '#3a4250', 1.5);
  const sun = new DirectionalLight('#fff3df', 2.6);
  const SUN_DAY = new Color('#fff3df');
  const SUN_DUSK = new Color('#ffb98a');
  if (shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 });
    sun.shadow.bias = -0.0005;
  }
  scene.add(hemi, sun);

  const ground = new Mesh(new PlaneGeometry(800, 800), new MeshStandardMaterial({ color: '#8f99a1', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = shadows;
  scene.add(ground);

  // Neighbours: low blocks around the lot, for scale; they go dark at dusk with the fog.
  const neighbours = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new MeshStandardMaterial({ color: '#9ba5ad', roughness: 0.95 }), 46);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // A low ring inside the camera's orbit (never taller than 14 m, so it never hides the building) and a taller
  // one far out in the fog. The camera orbits between them, at 64 m or more.
  for (let i = 0; i < 46; i++) {
    const near = i < 18;
    const ang = rnd() * Math.PI * 2;
    const r = near ? 36 + rnd() * 22 : 160 + rnd() * 120;
    tmp.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
    tmp.rotation.set(0, Math.round(rnd() * 4) * Math.PI / 2, 0);
    tmp.scale.set(7 + rnd() * 12, near ? 3 + rnd() * 6 : 10 + Math.pow(rnd(), 1.6) * 40, 7 + rnd() * 12);
    tmp.updateMatrix();
    neighbours.setMatrixAt(i, tmp.matrix);
  }
  tmp.scale.set(1, 1, 1);
  neighbours.receiveShadow = shadows;
  scene.add(neighbours);

  // The setting-out: lot, axes and footprint, drawn segment by segment.
  const pts = [];
  const L = (x1, z1, x2, z2) => pts.push(x1, 0.04, z1, x2, 0.04, z2);
  const LX = 20, LZ = 14;
  L(-LX, -LZ, LX, -LZ); L(LX, -LZ, LX, LZ); L(LX, LZ, -LX, LZ); L(-LX, LZ, -LX, -LZ);
  for (const x of XS) L(x, -LZ - 4, x, LZ + 4);
  for (const z of ZS) L(-LX - 4, z, LX + 4, z);
  L(-12, -8, 12, -8); L(12, -8, 12, 8); L(12, 8, -12, 8); L(-12, 8, -12, -8);
  const gLines = new BufferGeometry();
  gLines.setAttribute('position', new Float32BufferAttribute(pts, 3));
  const matLines = new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 });
  const lines = new LineSegments(gLines, matLines);
  const nVert = pts.length / 3;
  scene.add(lines);

  // The building.
  const building = new Group();
  scene.add(building);
  const concrete = new MeshStandardMaterial({ color: '#c3c7ca', roughness: 0.85 });
  const colGeo = new BoxGeometry(0.62, H, 0.62);
  colGeo.translate(0, H / 2, 0);
  const cols = new InstancedMesh(colGeo, concrete, FLOORS * XS.length * ZS.length);
  cols.castShadow = cols.receiveShadow = shadows;
  building.add(cols);
  const colPos = [];
  for (let f = 0; f < FLOORS; f++) for (const x of XS) for (const z of ZS) colPos.push([x, f * H, z, f]);

  const base = new Mesh(new BoxGeometry(25.4, 0.34, 17.4), concrete);
  base.position.y = 0.17;
  base.receiveShadow = shadows;
  building.add(base);

  const slabGeo = new BoxGeometry(25.4, 0.32, 17.4);
  const slabs = [];
  const glass = [];
  const windows = [];
  const winGeo = new PlaneGeometry(2.3, 2.0);
  const WIN_OFF = new Color('#243140');
  const WIN_ON = new Color('#ffcf86');
  for (let f = 0; f < FLOORS; f++) {
    const slab = new Mesh(slabGeo, concrete);
    slab.castShadow = slab.receiveShadow = shadows;
    slab.visible = false;
    building.add(slab);
    slabs.push(slab);

    const mv = new MeshStandardMaterial({ color: '#5a7183', metalness: 0.65, roughness: 0.14, transparent: true, opacity: 0 });
    const g = new BoxGeometry(23.7, H - 0.36, 15.7);
    g.translate(0, (H - 0.36) / 2, 0);
    const v = new Mesh(g, mv);
    v.position.y = f * H + 0.34;
    v.visible = false;
    building.add(v);
    glass.push(v);

    // Windows: 6 per long side, 4 per short side, each with its own moment to light up.
    const faces = [];
    for (const x of [-10, -6, -2, 2, 6, 10]) { faces.push([x, 7.88, 0]); faces.push([x, -7.88, Math.PI]); }
    for (const z of [-6, -2, 2, 6]) { faces.push([11.88, z, Math.PI / 2]); faces.push([-11.88, z, -Math.PI / 2]); }
    const im = new InstancedMesh(winGeo, new MeshBasicMaterial({ color: '#ffffff' }), faces.length);
    faces.forEach(([x, z, rot], i) => {
      tmp.position.set(x, f * H + 0.34 + (H - 0.36) / 2, z);
      tmp.rotation.set(0, rot, 0);
      tmp.scale.set(1, 1, 1);
      tmp.updateMatrix();
      im.setMatrixAt(i, tmp.matrix);
      im.setColorAt(i, WIN_OFF);
    });
    im.userData.threshold = faces.map(() => Math.random());
    im.visible = false;
    building.add(im);
    windows.push(im);
  }

  // The crane: mast, a head that slews, jib, counterweight, cable.
  const crane = new Group();
  crane.position.set(19, 0, -13);
  const yellow = new MeshStandardMaterial({ color: '#e0a32e', roughness: 0.55 });
  const mast = new Mesh(new BoxGeometry(1.1, 37, 1.1).translate(0, 18.5, 0), yellow);
  const head = new Group();
  head.position.y = 37;
  const jib = new Mesh(new BoxGeometry(34, 0.9, 0.9).translate(-11, 0, 0), yellow);
  const counter = new Mesh(new BoxGeometry(2, 1.8, 2), new MeshStandardMaterial({ color: '#565c63' }));
  counter.position.set(5, -0.5, 0);
  const cable = new Mesh(new BoxGeometry(0.08, 15, 0.08).translate(0, -7.5, 0), new MeshStandardMaterial({ color: '#2b2f35' }));
  cable.position.x = -20;
  head.add(jib, counter, cable);
  crane.add(mast, head);
  for (const m of [mast, jib, counter]) m.castShadow = shadows;
  scene.add(crane);

  // Size and camera.
  function measure() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    // Frame the building away from the text: right of centre on wide screens (the beats sit bottom-left),
    // upper half on phones (the beats sit at the bottom).
    if (cam.aspect > 1.15) cam.setViewOffset(w, h, -w * 0.13, 0, w, h);
    else if (cam.aspect < 0.8) cam.setViewOffset(w, h, 0, h * 0.13, w, h);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(measure).observe(stage);
  measure();

  function camera(p) {
    const ang = MathUtils.degToRad(MathUtils.lerp(-30, 58, smooth(p)));
    const rPath = MathUtils.lerp(80, 64, smooth(p));
    const rMin = 18 / (Math.tan(MathUtils.degToRad(cam.fov / 2)) * cam.aspect);   // portrait phones pull back
    const r = Math.max(rPath, rMin);
    const height = MathUtils.lerp(58, 20, smooth(p)) * (r / rPath);
    cam.position.set(Math.sin(ang) * r, height, Math.cos(ang) * r);
    cam.lookAt(0, MathUtils.lerp(3, 13, smooth(span(p, 0.1, 0.8))), 0);
  }

  function paint(p, t) {
    // setting-out
    const pl = smooth(span(p, ...T.lines));
    gLines.setDrawRange(0, Math.floor((nVert / 2) * pl) * 2);
    matLines.opacity = MathUtils.lerp(0.9, 0.22, span(p, 0.3, 0.6));
    const pb = easeOut(span(p, 0.09, 0.16));
    base.visible = pb > 0;
    base.scale.set(Math.max(0.0001, pb), 1, Math.max(0.0001, pb));

    // structure: each floor raises its columns, then its slab drops in
    const [e0, e1] = T.structure;
    const step = (e1 - e0) / FLOORS;
    colPos.forEach(([x, y, z, f], i) => {
      const a = e0 + step * f;
      const s = easeOut(span(p, a, a + step * 1.1));
      tmp.position.set(x, y, z);
      tmp.rotation.set(0, 0, 0);
      if (s < 0.002) tmp.scale.set(0, 0, 0); else tmp.scale.set(1, s, 1);
      tmp.updateMatrix();
      cols.setMatrixAt(i, tmp.matrix);
    });
    cols.instanceMatrix.needsUpdate = true;
    slabs.forEach((slab, f) => {
      const a = e0 + step * f + step * 0.7;
      const s = easeOut(span(p, a, a + step * 0.9));
      slab.visible = s > 0;
      slab.position.y = (f + 1) * H - 0.16 + (1 - s) * 9;
    });

    // facade
    const [g0, g1] = T.facade;
    const stepG = (g1 - g0) / FLOORS;
    glass.forEach((v, f) => {
      const s = smooth(span(p, g0 + stepG * f, g0 + stepG * (f + 1.8)));
      v.visible = s > 0;
      v.scale.y = Math.max(0.0001, s);
      v.material.opacity = 0.9 * s;
      windows[f].visible = s > 0.97;
    });

    // the crane slews while the works are on, then leaves
    const sg = smooth(span(p, ...T.crane));
    crane.visible = sg < 0.999;
    crane.scale.y = Math.max(0.0001, 1 - sg);
    head.rotation.y = 0.9 + Math.sin(t * 0.00018) * 0.5 + p * 1.4;

    // dusk: sky, sun and the windows coming on one by one
    const n = smooth(span(p, ...T.night));
    stage.classList.toggle('night', n > 0.45);
    scene.background.copy(DAY).lerp(NIGHT, n);
    scene.fog.color.copy(scene.background);
    hemi.intensity = MathUtils.lerp(1.5, 0.28, n);
    sun.intensity = MathUtils.lerp(2.6, 0.5, smooth(span(p, 0.8, 0.9))) * (1 - 0.6 * span(p, 0.92, 1));
    sun.color.copy(SUN_DAY).lerp(SUN_DUSK, n);
    sun.position.set(MathUtils.lerp(40, 70, n), MathUtils.lerp(62, 12, n), MathUtils.lerp(30, -10, n));
    windows.forEach((im) => {
      im.userData.threshold.forEach((u, i) => im.setColorAt(i, n > 0.06 + u * 1.04 ? WIN_ON : WIN_OFF));
      im.instanceColor.needsUpdate = true;
    });

    camera(p);
    renderer.render(scene, cam);
  }

  let p = pFixed ?? progress(section);
  let before = performance.now();
  let first = true;
  loop(stage, (t) => {
    const dt = Math.min(0.1, (t - before) / 1000);
    before = t;
    p = pFixed ?? damp(p, progress(section), dt, 5);
    paint(p, t);
    if (first) { first = false; canvas.classList.add('ready'); }
  });
}

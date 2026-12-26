// glass-mark: Material model. The firm's mark in refractive glass, with dispersion (rainbow edges), turning with
// scroll and leaning toward the pointer. What it refracts is a backdrop of the firm's own words drawn on a canvas,
// so the glass always has something to bend. three.js MeshPhysicalMaterial (transmission + dispersion) with a room
// environment for the reflections. For a client: replace MARK (the outline of their logo, from its SVG) and the words.
// Verdict on our own review: rejected (an effect with no meaning for a building firm). It stays as the reference for
// transmission + dispersion settings that read as real glass, for the day a brand IS about glass or light.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Shape, ExtrudeGeometry, MeshPhysicalMaterial, Mesh, PlaneGeometry,
  MeshBasicMaterial, CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping, PMREMGenerator, DirectionalLight, Color,
  MathUtils, Group,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mode, whenNear, loop, progress, beats, damp, smooth, dpr, touch, smoothScroll, pFixed, screenH } from '../../kit/scene.js';

const section = document.querySelector('.scene');
const stage = section.querySelector('.scene__stage');
const canvas = section.querySelector('.scene__canvas');
const texts = section.querySelector('.scene__texts');

// The mark: three towers on one base, as ONE outline (overlapping solids would show inner faces through the glass).
const MARK = [[0, 0], [2.9, 0], [2.9, 1.6], [2.1, 1.6], [2.1, 0.5], [1.85, 0.5], [1.85, 3.2], [1.05, 3.2], [1.05, 0.5], [0.8, 0.5], [0.8, 2.2], [0, 2.2]];

// The backdrop is a studio set, not decoration: faint stripes everywhere, two bright light bars where the mark
// sits (glass needs something bright to bend), and the firm's name once, in low contrast, behind the glass.
// The left third stays dark because the copy sits there.
function backdrop(name) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1152;
  const x = c.getContext('2d');
  x.fillStyle = '#07090d';
  x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i <= c.width; i += 48) {
    const centre = i > c.width * 0.36;
    x.fillStyle = centre ? 'rgba(150, 180, 225, .22)' : 'rgba(150, 180, 225, .07)';
    x.fillRect(i, 0, 3, c.height);
  }
  for (const [cx, w] of [[0.5, 46], [0.71, 28]]) {
    const g = x.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(c.width * cx - w / 2, 0, w, c.height);
  }
  const font = getComputedStyle(document.body).getPropertyValue('--text') || 'sans-serif';
  x.font = `800 300px ${font}`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = 'rgba(220, 230, 245, .14)';
  x.fillText(name, c.width * 0.62, c.height * 0.52);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

if (mode(true)) {
  smoothScroll();
  const mark = () => beats(texts, pFixed ?? progress(section));
  addEventListener('scroll', mark, { passive: true });
  mark();
  whenNear(section, async () => {
    await document.fonts.ready;   // the backdrop words use the page font
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(dpr());
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new Scene();
    scene.background = new Color('#07090d');
    const pmrem = new PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 1.35;

    const cam = new PerspectiveCamera(30, 1, 0.1, 100);
    const back = new Mesh(new PlaneGeometry(19.2, 10.8), new MeshBasicMaterial({ map: backdrop('PRISMA') }));
    back.position.z = -4.2;
    scene.add(back);

    const shape = new Shape();
    MARK.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
    const geo = new ExtrudeGeometry(shape, { depth: 0.62, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.09, bevelSegments: 8, curveSegments: 4 });
    geo.center();
    const glass = new MeshPhysicalMaterial({
      color: '#ffffff', metalness: 0, roughness: 0.035, transmission: 1, thickness: 1.1, ior: 1.5,
      dispersion: 5, attenuationColor: new Color('#d6e6ff'), attenuationDistance: 3.2, specularIntensity: 1,
      envMapIntensity: 1.25,
    });
    const pivot = new Group();
    pivot.add(new Mesh(geo, glass));
    scene.add(pivot);
    const key = new DirectionalLight('#ffffff', 2.4);
    key.position.set(3, 5, 6);
    const rim = new DirectionalLight('#9fc2ff', 1.6);   // rim light from behind, for the edges
    rim.position.set(-4, 2, -5);
    scene.add(key, rim);

    function measure() {
      const w = stage.clientWidth;
      const h = Math.min(stage.clientHeight, screenH());
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      if (cam.aspect > 1.15) cam.setViewOffset(w, h, -w * 0.16, 0, w, h);      // mark to the right of the text
      else if (cam.aspect < 0.8) cam.setViewOffset(w, h, 0, h * 0.14, w, h);  // phones: upper half
      else cam.clearViewOffset();
      cam.updateProjectionMatrix();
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
      p = pFixed ?? damp(p, progress(section), dt, 5);
      mx = damp(mx, tx, dt, 3);
      my = damp(my, ty, dt, 3);
      const s = smooth(p);
      pivot.rotation.y = MathUtils.lerp(-0.75, 2.35, s) + mx * 0.5 + (pFixed == null ? Math.sin(t * 0.0004) * 0.05 : 0);
      pivot.rotation.x = MathUtils.lerp(0.18, -0.12, s) + my * 0.3;
      const far = cam.aspect < 0.8 ? 1.5 : 1;
      cam.position.set(0, 0.15, MathUtils.lerp(10.5, 8.6, s) * far);
      cam.lookAt(0, 0, 0);
      back.position.x = MathUtils.lerp(0.6, -0.6, s);   // the words slide behind the glass so the refraction moves
      renderer.render(scene, cam);
      if (first) { first = false; canvas.classList.add('ready'); }
    });
  });
}

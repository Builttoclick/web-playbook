# 18. 3D websites: the stack, the kit, and everything that broke

Everything we know about putting real 3D on a fast business website: which tools, what each one weighs, how to keep
Google and phones happy, and the fixes from every 3D page we shipped between October and December 2026. The idea
comes first ([17](17-concept-and-creative-direction.md)); this file is how to build it. Scroll trips and video are in
[19](19-scroll-and-video-websites.md), the tested recipes in [20](20-scene-recipes.md), the working code in
[`code/scenes/`](../code/scenes/).

**See it live:**

- **https://btc-recetas.pages.dev/**, our lab: six made-up companies, six spatial models, measured.
- **https://builttoclick.com/servicios/diseno-de-logos/**, a live page with a scale journey in three.js: one scene
  that goes from a 6 m street sign to a 4 mm favicon, with no swap.

---

## 1. When 3D earns its weight

The rule our own reviews produced: **3D has to tell what the business does.** A process (a building going up), a
place (the neighbourhood, the lot), an object of theirs (their product, their plan). Every time we built 3D that was
only a material or camera trick (a glass logo, a photo with depth for its own sake), it was rejected on review, even
when it ran at 60 fps.

Then pick the cheapest technique that tells it. Three cost models, cheapest first:

| Model | Runtime | What it covers | Examples here |
|---|---|---|---|
| **CSS 3D and SVG** | 0 KB | depth layers, card wheels, corridors, a plan that lifts into walls, an isometric drawing that turns | corridor, floor-plan, section 11 |
| **Raw WebGL or a tiny library** | 7 to 25 KB | one full-screen shader: a photo with depth, an image effect | depth-photo |
| **three.js** | 130 to 150 KB tree-shaken | objects, maps, glass, anything with geometry and light | building-rises, city-map, glass-mark |

One heavy moment per page. If a page needs two 3D moments, they share one canvas (section 7).

---

## 2. The stack, measured

Weights are minified plus gzip level 9 of what the page actually loads, tree-shaken with esbuild where it applies.
Measured November 2026.

| Tool | Version and licence | Weight | Use it for | Notes |
|---|---|---|---|---|
| CSS 3D transforms | native | 0 | corridors, plans, card flips, depth layers | the cheapest real 3D there is; runs everywhere |
| CSS scroll-driven animations (`animation-timeline`) | Chrome and Edge 115, Safari 26, Firefox 159 | 0 | simple scroll-linked moves | wrap in `@supports`; see [06](06-premium-effects.md) section 8 |
| Cross-document view transitions | Chrome 126, Safari 18.2; Firefox partial | 0 | page-to-page morphs (a card grows into its scene) | `@view-transition { navigation: auto; }` |
| GSAP + ScrollTrigger + SplitText | 3.15.1, free standard licence, every plugin | 28.5 + 18.0 + 3.6 KB | pinned chapters, scrub, split text | free for client work |
| Lenis | 1.3.27, MIT | 5.4 KB | weighted smooth scroll | desktop only (section 4) |
| three.js | r187 (0.187.0), MIT | 195 KB whole; about 130 to 140 KB tree-shaken in our scenes | objects, glass, maps | the WebGPU renderer (`three/webgpu`) is 123 KB more; native gaussian splats since r186 (WebGPU) |
| OGL | 1.0.11, Unlicense | about 10 to 25 KB used | light shader effects | what React Bits uses ([06](06-premium-effects.md)) |
| Raw WebGL | native | 7.7 KB for our depth photo | depth photos, image shaders | no library needed for one full-screen shader |
| Spark (gaussian splats) | 2.4.0, MIT | 979 KB | walking through a scanned real space | load only on a tap ("Walk through it in 3D"), never with the page |
| troika-three-text | 0.53.1, MIT | | crisp text inside WebGL | text that must live in the scene |
| gltf-transform | 4.5.1, MIT | build tool | compressing real 3D models (Draco or Meshopt, KTX2 or WebP textures) | |

**Skip:**

| Tool | Why |
|---|---|
| Spline | a pretty editor with a heavy third-party runtime (about 548 KB gzip), and the free plan watermarks exports |
| Unicorn Studio | the free plan is personal and non-commercial; commercial use is paid |
| Theatre.js | last release May 2024; GSAP timelines cover it |
| React Three Fiber | our sites are static HTML; three.js directly is smaller |

Three facts that change how you plan: three.js no longer ships a UMD build, MapLibre v6 needs WebGL2 and ships ES
modules only, and `maplibregl.supported()` is gone since v5. Plan for ES modules, test
`getContext('webgl2') || getContext('webgl')` yourself, and keep a static image as the fallback.

---

## 3. Where the 3D comes from: the client's real material

The best 3D is made of the client's own world. Every pipeline here is free.

| Pipeline | From | To | Tool | Status |
|---|---|---|---|---|
| **Depth photo** | any single photo of theirs | a photo you move through, foreground in front of the title | [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) in transformers.js on a CPU, about 35 s per 1280 px photo | built: [`code/scenes/depth-photo/depth.mjs`](../code/scenes/depth-photo/depth.mjs) |
| **Procedural object** | their building, product or logo, described in code | an object that assembles, turns, comes apart | three.js geometry in code (a few KB, lives in git) | built: building-rises, glass-mark |
| **Plan to volume** | their floor plan (a PDF from the architect) | the plan drawing itself and lifting into walls | SVG traced from the PDF + CSS 3D | built: floor-plan |
| **Neighbourhood** | their address | the real neighbourhood in 3D, the camera flying to their lot | OpenStreetMap through Overpass (ODbL, credit line on the page) | built: [`code/scenes/city-map/osm.py`](../code/scenes/city-map/osm.py) |
| **Scroll-scrubbed footage** | their drone or phone video of a job | the job advancing with the scroll | ffmpeg frames on a canvas | [19](19-scroll-and-video-websites.md) |
| **Scanned space** | a phone walk through a finished house, clinic or showroom | a walkable 3D copy (gaussian splat) | Scaniverse on iPhone (check its current commercial terms before a paid job) or [Brush](https://github.com/ArthurBrussee/brush) (Apache-2.0); viewer [Spark](https://sparkjs.dev/) (MIT) | next; needs one real scan |
| **Object from photos** | product photos | a GLB model | [TRELLIS.2](https://microsoft.github.io/TRELLIS.2) (MIT) or Hunyuan3D (check its licence per use), then gltf-transform | next |

Licence traps: the Base and Large Depth Anything V2 checkpoints are non-commercial, so never on a client site; the
depth map came out at 4.8 KB as WebP after normalising and a 1.2 px blur (no terraces). OpenStreetMap data needs the
credit on the page; a footer line is enough.

---

## 4. The six rules every scene obeys

They live in one file, [`code/scenes/kit/scene.js`](../code/scenes/kit/scene.js), so no scene can forget one.

1. **The page paints first.** Nothing heavy loads before `load`, and a scene boots only when its section is near the
   screen (an IntersectionObserver with a 60% margin).
2. **A scene never runs off-screen or in a hidden tab.** The render loop stops when the stage leaves the screen or the
   tab is hidden (battery, and Safari kills busy background tabs).
3. **Reduced motion, a failed WebGL context or an old browser get the still version, never a broken one.** The still
   version is a real version: a rendered image of the scene's last frame with every text beat readable over it. The
   live version never downloads that image (`loading="lazy"` plus `display:none` under the live class).
4. **Pixel ratio is capped:** 2 on desktop, 1.5 on phones by default (a 3x iPhone at full ratio renders 9 times the
   pixels). Fine patterns may go up to 2.5, only with a frame governor (section 9).
5. **Text lives in HTML** (SEO, a CMS, screen readers, translation). The canvas is decoration over a poster. Labels
   that ride on the scene are HTML projected every frame, not text in a texture.
6. **WebGL starts only on a real graphics card** (section 5).

Plus three that came from bugs: `overflow-x: clip` on `html` and on each scene (never `hidden`, which kills sticky);
no smooth-scroll library on touch screens; no pinned scroll trip on phones (section 8).

---

## 5. Google's renderer has no graphics card

The most expensive lesson of the year, from the launch of the logo page in December 2026.

**What happened:** Search Console answered a generic "an error occurred" to the live URL test and to the indexing
request for one page, while every other page of the same site passed. It looked like an outage. It was the page.
Google renders with no graphics card, so three.js ran on software 3D (SwiftShader), and Google stretches its window to
about 12,140 px tall to see the whole page. Every height tied to the window exploded: the canvas grew to
824 x 24,144 px, about 20 million pixels, and the renderer gave up.

**The fixes, now in the kit:**

1. **Start 3D only with a real card.** `failIfMajorPerformanceCaveat: true` alone still lets SwiftShader through, so
   also read the renderer name (`WEBGL_debug_renderer_info`) and treat swiftshader, llvmpipe, softpipe, software and
   "basic render" as no GPU. Everyone else, Google included, gets the still version with the same text.
2. **Cap every height tied to the window.** One CSS variable: `--screen: 100svh`, and
   `@media (min-height: 2600px) { --screen: 900px }`. In JS, the same cap instead of raw `innerHeight`. Pin lengths too:
   a GSAP pin of `'+=160%'` grew to 19,000 px in that window; tie it to the capped height instead.
3. **The gate:** [`code/scenes/qa/google-gate.mjs`](../code/scenes/qa/google-gate.mjs) opens a page with no GPU at
   412 x 732, stretches it to 12,140 px, and fails when a canvas outgrows two screens, the page grows with the window,
   or it draws under 20 fps. Run it on every page with a canvas before asking Google to index it.

**Telling an outage from a heavy page:** run the live test on a known good page of the same property first. A quota
problem has its own message ("quota exceeded"); a generic error on one page while others pass means that page.

---

## 6. Loading 3D without hurting the page

- **Split the bundle.** esbuild with `splitting: true`; the page ships the small part (text beats, interface, Lenis)
  and `import()`s the scene after `load`. Our 3D home prototype shipped 7.4 KB of JS up front and 150 KB later, with
  `<link rel="prefetch">` warming the chunk and the data.
- **Warm the first WebGL context in a worker.** The first context of a cold browser blocks the main thread for about
  300 ms; the second costs about 2 ms. Create the first one in a blob Worker
  (`new OffscreenCanvas(1, 1).getContext('webgl2')`), then the real one. Total blocking time went from 770 to 250 ms.
- **Build the scene in slices.** `await new Promise((ok) => setTimeout(ok))` between pieces,
  `renderer.initTexture(t)` one by one, `await renderer.compileAsync(scene, camera)` before the first frame. The
  longest task went from 1,253 ms to about 60 ms at 4x CPU slowdown.
- **Then render one frame while the section is still a screen away.** `compileAsync` alone still left a 45 to 53 ms
  frame mid-scroll, because the first real render uploads textures and shadow maps.
- **`loading="lazy"` saves nothing** for images in a 3D plane on the first screen: Chrome's lazy-load margin is 1,250
  to 2,500 px.

---

## 7. Several moments, one canvas: stations

Two WebGL canvases on one page cost two contexts, two sets of uploads and double the memory. Instead:

- one canvas, `position: fixed`, behind the whole page;
- the sections that own the scene ("stations") are transparent, so the canvas shows through;
- the calm sections between stations are opaque, so the scene can change behind a solid section with no visible cut;
- an IntersectionObserver runs the render loop only while a station is on screen.

Our home prototype ran three 3D moments on one three.js this way. The light techniques (CSS 3D, SVG, a raw WebGL
shader) can still sit next to the heavy one.

A canvas inside an existing section without breaking its stacking: an absolute container at `z-index: 0` as the first
child, the section set to `position: relative` if it was static, then `position: relative; z-index: 1` only on the
children that were static. Touching children that already had a position is what breaks the layout.

---

## 8. Phones: the scene is the page

The owner judges every site on a phone first, and on a phone the scene is what sells. Our first 3D home squeezed the
map into 45% of the screen with boxes, a counter panel and long text. What fixed it:

- **No boxed panels over the scene,** and no panel on top of it. Status (a day, a progress, a count) is one thin row
  right above the text.
- **The text is a short block at the bottom** of its screen on a solid veil that belongs to the block (a gradient
  background, nothing measured in JS). On the first screen the veil is solid only behind the small text, so the scene
  shows through behind the headline:
  `linear-gradient(0deg, var(--ink) 0, var(--ink) calc(100% - 168px), transparent 100%)` on the text's own wrapper.
- **The scene keeps about 70% of a 390 x 844 screen.** Our test asserts at least 58%.
- **A steeper, closer camera on tall screens** (47 degrees instead of 32) so the scene fills the phone. On wide
  screens, push the subject away from the copy with `camera.setViewOffset(w, h, -w * 0.14, 0, w, h)`; on tall ones, a
  vertical offset of `h * 0.12`. Never with lookAt offsets.
- **First screen = headline, lede, one action.** No extra fields or toys (a field that wrote the visitor's business
  name on the map was cut on review), no captions on the scene. Map and data credits go to the footer.
- **Fewer moving things at once** than on desktop: one bubble, the secondary line of each beat hidden.
- Build and look at the phone frame before the desktop one.

### Never pin a scroll trip on a phone

Our home had 780vh of pinned scene with text swapping in place. On phones people found it hard and confusing: nothing
moves under the finger, a flick skips two beats, seven swipes to reach the rest. What replaced it on phones (wide
screens with a mouse keep the pinned trip):

- **Plain screens over the fixed canvas, then a normal page.** The rest of the trip's copy stacked as ordinary text.
  The phone page got 3,955 px shorter.
- **The story is a number, not a scroll position** (0 to 1 in JS). It plays by itself once when its screen is in place
  (ten seconds); from the first touch it is theirs. Back at the top it starts over.
- **One control: a slider.** A 3 px line, a 22 px knob, a 40 px tall rail for the finger, `touch-action: pan-y`
  (sideways drags the story, up and down still scrolls). The value changes on the first sideways move over 4 px or on
  a tap (pointerup), never on touch-down, so a scroll that starts on the rail does not move it; `pointercancel` counts
  as a scroll. A real `<input type="range">` sits behind it for keyboards and screen readers, with
  `pointer-events: none` so the finger never fights the native control.
- **The scroll keeps one small job:** while the scene's screen comes up, it brings the scene from its first state to
  its second, so the map answers the finger during that one swipe.
- Test it with real touch input (section 15).

---

## 9. Sharpness on 3x phones

"The map looks a bit pixelated on the phone." Two causes, two fixes:

**1. The pixel ratio.** A canvas capped at 1.5x on a 3x iPhone stretches every pixel into a 2 x 2 block. For scenes
with fine patterns (thin lines, small windows, map detail), start at up to `min(devicePixelRatio, 2.5)` and let a
governor step down: if two frames in three come slower than about 42 fps, drop to 2, then to 1.5. Never step back up
(it would oscillate). We checked it by burning 30 ms in every frame: 2.5, 2, 1.5 within six seconds. CDP CPU
throttling, even at 20x, does not slow a light render loop, so it cannot test a governor; burn time inside the
requestAnimationFrame callback instead. A battery saver can cap frames too: if a lower ratio does not make it faster,
the phone is capping, so give the resolution back.

**2. Patterns drawn inside the shader.** MSAA only smooths the edges of geometry. A pattern a fragment shader draws
with `step()` (lit windows on a wall) turns into little squares when a cell is 2 to 4 px. Filter it:

```glsl
float w = 0.6 * fwidth(f);            // about one pixel, in pattern units
float edge = smoothstep(e - w, e + w, f);
// and where a cell gets smaller than a pixel, fade toward the pattern's average colour
```

We also made the windows larger on phones (5 x 4.4 m instead of 3.6 x 3.3 m) so each one covers real pixels.

**Check phone frames at device scale factor 3** (`node qa/frames.mjs <scene> --dsf 3`). At 2x half the problem is
hidden.

---

## 10. Techniques from our 3D pages

### A night city from map data

- **Every building in one mesh.** All OpenStreetMap footprints extruded into one position and normal buffer, one draw
  call for the whole neighbourhood ([`code/scenes/city-map/src/main.js`](../code/scenes/city-map/src/main.js)).
- **Outward normals from the ring's signed area,** so walls light correctly whatever the winding in the data (or
  normals from each triangle's own winding plus `DoubleSide`, as in the city-map scene).
- **Procedural windows in the shader:** a hash per 3.6 x 3.3 m cell of wall decides which windows are lit, and a light
  front (a radius uniform) turns them on outward from one point. Street ribbons instead of 1 px lines.
- **Heights:** OpenStreetMap had real heights for about 3% of the buildings in our city. Estimate the rest (seeded, so
  every load looks the same) and delta-encode the polygons: 3,119 buildings came to 50 KB gzip.
- **Fog that follows the camera:** `fog.near = distance * 0.9`, `fog.far = distance * 2.4`, so the subject stays clear
  and only the edge of the neighbourhood goes soft.
- `osm.py` falls back across public Overpass mirrors; the main one answered 502 on a build day.

### Data on the scene

- **Numbered discs:** instanced billboards with a digit atlas drawn on a canvas in the page font, `alphaToCoverage` for
  clean edges, `depthTest: false` so data always reads over the city.
- **Sparks with tails:** `Points` whose path (origin, arc, target) is computed in the vertex shader from time. Each
  spark has two targets and one float that says which (`mix(aRival, uTarget, aMix)`, a dynamic attribute). Ease that
  float over about a second when a spark switches, so the arc bends to its new target and never jumps; snap it when
  time stands still (QA frames).
- **The last beat is unanimous.** In an illustration, by the end everything that moves goes to the client's business.
  Our first build left a third of the sparks flying to competitors on the last day because it was the truer picture;
  on review it read as noise. Simple and harmonious beats accurate.
- **HTML labels:** project each frame, pass half the label width to the projector and clamp x to
  `[half + 10, width - half - 10]`, reading `offsetWidth` once, when the text changes. On phones a label shows only in
  the band above the text, and labels hide while a block of text travels over them.

### Light, colour and edges

- **Brand colours that match the CSS exactly:** pass them as `new Color('#hex')` uniforms, end the fragment shader with
  `#include <colorspace_fragment>`, render with `NoToneMapping`.
- **A canvas that melts into its section:** `setClearColor` to the section background, `toneMapped: false` on the
  floor and shadow materials, and a screen-space quad (renderOrder 999, depthTest off) that fades the edges into the
  background. `NeutralToneMapping` kept label colours true on lit objects.
- **Glass only reads as glass with bright structure behind it** (transmission plus dispersion). Two vertical light bars
  on a canvas texture worked; against a dark backdrop it renders black. The glass-mark scene refracts the firm's own
  words for that reason.
- **A transparent line always draws after an opaque sprite,** whatever its `renderOrder` (three.js renders the opaque
  list, then the transparent one). To draw a faded line under an opaque disc, leave `transparent` off and use
  `blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor`, with a lower `renderOrder`.
- **Text on a canvas texture:** wait for `document.fonts.load('700 40px <font>')` before drawing; turn a logo white
  with `globalCompositeOperation = 'source-in'`; flip u on a lathe or swept contour, where u runs right to left.

### A scale journey

The logo page goes from a 6 m street sign to a 9 cm business card to a 4 mm favicon in one scene. It works because
**everything is in real units** (metres), the camera distance is interpolated in logarithm, and `near` follows the
distance. No scene swap, no fake zoom.

The page's share image is rendered from the scene itself (with explicit line breaks in the headline, or it breaks
badly).

### Look at motion with a long exposure

Keep the brightest pixel of about 26 frames of the real page (a `lighten` blend), so every moving light draws its whole
path in one picture. One look says where the particles really go, which no single frame can.

---

## 11. Real 3D with no WebGL

### An isometric SVG that turns

An isometric drawing made of plain SVG that is real 3D, with no library and no canvas: 0 KB of runtime, 463 pieces at
60 fps on a phone slowed 4x, and the data for a full hero weighed 34 KB brotli.

- **Draw in metres, ship both views.** Every element is written in the classic isometric view (what shows with no JS)
  plus its 3D points in a `data-` attribute. JS re-projects them with the camera a little turned.
- **One projection:**

  ```
  X = K * u * (x cos θ - y sin θ)
  Y = K * u * ((x sin θ + y cos θ) sin φ - z cos φ)
  K = sqrt(1.5), θ = 45°, φ = asin(1/sqrt(3)) ≈ 35.26°
  ```

  At those angles it is exactly the usual isometric `((x - y) cos 30°, (x + y)/2 - z)`.
- **What stays simple in any view:** a horizontal circle is an upright ellipse (`rx = K*r*u`, `ry = rx*sin φ`; at rest
  rx = 1.2247 r, ry = 0.7071 r); a ball is a circle (move its centre only); a hanging cable keeps its shape if the Bézier
  control point (`2m - (a + b)/2`) is computed in 3D; a flat drawing on a face (a logo, a fan) is a `matrix()` built from
  the face's two projected axis vectors.
- **No re-sorting within ±10° of rotation:** the painter's order written for the isometric view holds. Draw first any
  face that may turn its back.
- **Scroll mapping:** `q = (centre of the drawing - anchor) / viewport height`, clamped to ±1; `θ = 45° + 10°q`,
  `φ = 35.26° + 5°q`, eased 16% per frame. Anchor at `min(vh/2, its centre in the document)`, so a hero drawing sits in
  the exact isometric view at scroll 0. Compute a viewBox that holds every view, so nothing overflows.
- **Cast shadows:** push the body's points along the light onto the plane, take the convex hull, clip to the receiving
  rectangle. One group per plane with one opacity, so overlapping shadows do not add up.
- **A part spinning on an isometric wall:** `<g transform="matrix(-cos30*U, .5*U, 0, U, ox, oy)">` drawn in metres,
  `vector-effect: non-scaling-stroke` on its strokes, and an inner group rotated by CSS with
  `transform-box: fill-box; transform-origin: center`.

### CSS 3D

- **Solid extruded walls:** the same `<symbol>` in 14 stacked SVGs at `translateZ(calc(var(--i) * var(--e) * 5px))`
  ([`code/scenes/floor-plan/`](../code/scenes/floor-plan/)). Known flaw: diagonal walls show a sawtooth edge. The real
  fix is true side faces per wall (CSS faces, or three.js `ExtrudeGeometry`), never more copies.
- **Selectors do not reach inside a `<use>` clone,** but custom properties inherit: set strokes through `var()`.
- **`opacity` or `filter` inside a `preserve-3d` chain flattens its children.** Fade the flat wrapper that holds the
  perspective, or each slice.
- **`vector-effect: non-scaling-stroke` breaks the stroke-dasharray self-drawing trick** (the dash is then measured in
  screen pixels).
- **A corridor of photos:** `perspective` plus `translateZ` per photo, one transform per frame on the world and one
  opacity per photo ([`code/scenes/corridor/`](../code/scenes/corridor/), 6.6 KB gzip, any phone).
- **A card wheel with no WebGL:** [06](06-premium-effects.md) section 9.
- **A swinging tag:** `transform-origin` at the top of the string and damped keyframes at -24°, 14°, -7°, 3.5°, -1.2°,
  0. The flip is a `preserve-3d` child with two `backface-visibility: hidden` faces.
- **Rotating a shape inside a small SVG viewBox clips it past ±90°:** rotate the svg element itself with CSS inside a
  square container.

### A real camera in flat SVG

A drawing of a real place gets a real camera. Work in metres, fix the eye height and the lane, and place every point
at f/z from the vanishing point: an object facing the viewer is one `scale(f/z)`, a road dash is four points per frame,
and constant speed looks right by itself. Light on a line drawing: a radial-gradient ellipse with
`mix-blend-mode: multiply`, its opacity driven by a custom property per state; a flicker is `steps(1, end)` keyframes.
Loops that cost no layout: a spinning rotor is a dashed circle with `pathLength` and an animated `stroke-dashoffset`; a
vehicle over moving road dashes gives parallax with no transform at all.

---

## 12. A product that looks photographed and turns live

For a can, a jar, a cream pot or an opaque bottle: about 150 KB, 60 fps, no three.js.

- **Trace the light once, move only the label.** A round product turning in front of fixed lights keeps the same light
  on every frame. So the expensive part (path tracing, about two minutes, done once on a local GPU with free tools) is
  saved in layers (shine, light on the paint, shadow), and the browser only wraps and multiplies the label under it.
  That is why it is realistic and light.
- **Turning is geometry, not shading.** Our first version looked like still cans with images sliding across them. The
  label has to shrink toward the edges, its lines curve with the camera height, and the highlight never moves.
- **Give the turn a witness:** the pull tab, drops, the back of the label all turn with it.
- **Metal needs a white card to reflect,** as in a real product photo. The lid mirrored a coloured wall and read as a
  hole.
- **Never overlap two products lit apart:** a shiny edge mirrors what is behind it. Give them air, or trace them
  together. Keep drops off the small text.
- The same scene exports to video for posts and ads (9:16, 4:5, 1:1, 16:9) in about 20 seconds, because it is a pure
  function of time (section 13).
- Not for clear glass, boxes, food, fabric or people: use a photo, or the re-film method in
  [19](19-scroll-and-video-websites.md).

---

## 13. Your scene as video

- **Write the scene as a pure function of t** and it exports to clean video: expose the paint function, call
  `paint(t)` and `toDataURL()` in the same evaluate (no `preserveDrawingBuffer` needed), pin the pixel ratio, crop to
  even sizes for yuv420p.
- **Photoreal "scroll 3D" sites are usually pre-rendered frames, not live WebGL.** A start and an end frame, a
  generated video between them, 100 to 200 WebP frames painted by scroll. We got that look from our own three.js scene
  exported as video and passed through an AI reference-to-video model, which keeps the source silhouette: change a
  shape in the 3D scene, not in the prompt. Details and the frame-scrub numbers in [19](19-scroll-and-video-websites.md).
- Session-recording tools such as Clarity cannot record canvas: WebGL areas show up blank in the recordings.

---

## 14. Smaller fixes worth knowing

- **three.js r187 dropped `PCFSoftShadowMap`:** the constant still exports, but the renderer warns and falls back. Ask
  for `PCFShadowMap` directly. Shadows only on desktop in our scenes.
- **The r187 minified module imports a separate core file,** so the whole WebGL build is about 105 + 89 KB gzip. Our
  tree-shaken scenes with Lenis came to 140 to 150 KB.
- **`mergeGeometries` fails** when it mixes `RoundedBoxGeometry` (non-indexed) with Shape, Cylinder or Lathe
  geometries (indexed). Convert them all to non-indexed and keep only position, normal and uv.
- **GLSL `smoothstep(e0, e1, x)` with `e0 >= e1` is undefined** (it returned 0 for us). For a falling edge write
  `1.0 - smoothstep(a, b, x)`.
- **A title between the foreground and background of a photo:** two WebGL canvases running one depth shader (back =
  the whole photo, front = alpha from depth) with the HTML title between them. Frame one must match the `<img>` poster
  exactly: the same cover math, the same object-position.
- **Give every 3D page QA switches in the URL:** one that freezes the scene at a progress value (`?p=0..1`), one that
  pins the pixel ratio, one that hides the text (`?clean`), one that turns shadows off. The kit has the first and third.
- **A stray `}` in a stylesheet drops the next rule in silence.** Two of them (left by scripted edits) cancelled the
  padding of every section; the frames still looked fine and every test passed. After a scripted CSS edit, check that
  braces balance and measure section heights before and after.
- **Building in an existing page:** never put a WebGL scene on the critical path of a page that already ranks; ship it
  as a station after `load`.

---

## 15. Testing 3D

- **Headless shells draw WebGL through SwiftShader,** so effects come out wrong or missing. Capture with a full
  Chromium-based browser with `--enable-gpu-rasterization --ignore-gpu-blocklist`, or force software on purpose with
  `--use-angle=swiftshader --enable-unsafe-swiftshader` (that is what the Google gate does).
- **Frames:** [`code/scenes/qa/frames.mjs`](../code/scenes/qa/frames.mjs) shoots any scene at chosen progress values,
  desktop 1440 x 900 and phone 390 x 844, with `--dsf 3` for sharpness and `--walk` for the frame rate of a real scroll
  (frames and slow frames over 50 ms). The bar: 60 fps, zero slow frames, no sideways overflow at 1440 and 390.
- **Real touch:** CDP `Input.dispatchTouchEvent` for drags and `Input.synthesizeScrollGesture` with
  `gestureSourceType: 'touch'` and a negative `yDistance` for the swipe that must still scroll.
- **Full-page captures of a 10,000 to 20,000 px page fail** (a phone at 2x, or GPU headless): capture window by window.
- **The Google gate** before every indexing request (section 5).
- **A real phone,** at the end, always. Our lab measured clean in headless Chromium and still got two verdicts changed
  by the owner's phone.

More on testing motion in [19](19-scroll-and-video-websites.md) and [12](12-qa.md).

---

## Sources

- three.js: https://threejs.org/ and the r186 splat renderer: https://radiancefields.com/three.js-merges-a-native-gaussian-splat-renderer-for-webgpu-in-r186
- Spark: https://sparkjs.dev/
- Depth Anything V2 Small (ONNX): https://huggingface.co/onnx-community/depth-anything-v2-small
- Brush: https://github.com/ArthurBrussee/brush and TRELLIS.2: https://microsoft.github.io/TRELLIS.2
- Scroll-driven animations: https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/ and https://web.dev/blog/web-platform-10-2026
- Cross-document view transitions: https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- 3D sites of the day in 2026, a review: https://www.svilenkovic.com/3d/sotd-2026-3d
- Everything else: our own builds and fix log, October to December 2026.

# code/scenes: seven tested 3D, depth and scroll scenes on one small kit

Seven working scenes, one per spatial model from [docs/17](../../docs/17-concept-and-creative-direction.md), each
dressed as a made-up company so you can see the idea on a real-looking page. They share one small kit
([`kit/scene.js`](kit/scene.js) and [`kit/base.css`](kit/base.css)) that carries every rule we learned the hard way:
paint first, never run off-screen, a real still version, a capped pixel ratio, text in HTML, and no WebGL without a
real graphics card.

They are rewrites of the recipes in our lab (live at **https://btc-recetas.pages.dev/**), with the kit fixes the lab
did not have yet. The techniques behind them are in [docs/18](../../docs/18-3d-websites.md) (3D),
[docs/19](../../docs/19-scroll-and-video-websites.md) (scroll and video) and
[docs/20](../../docs/20-scene-recipes.md) (the recipes and what we learned using them).

---

## What is in here

| Scene | Model | Made-up company | What happens | JS min | JS gzip |
|---|---|---|---|---:|---:|
| [`building-rises/`](building-rises/) | Object, Time, Light | Altura Builders | a building goes up floor by floor with scroll, from the bare lot to the first night with lit windows | 559.9 KB | 141.6 KB |
| [`corridor/`](corridor/) | Place | Ridgeline | the camera walks forward through a corridor of real site photos in CSS 3D | 21.8 KB | 6.6 KB |
| [`floor-plan/`](floor-plan/) | Plan | Datum Architects | the plan draws itself line by line, tilts into 3D, its walls extrude and the rooms fill (SVG and CSS 3D) | 21.3 KB | 6.4 KB |
| [`glass-mark/`](glass-mark/) | Material | Prisma Facades | the firm's mark in refractive glass with rainbow edges, turning with scroll and bending the firm's own words behind it | 589.8 KB | 150.5 KB |
| [`city-map/`](city-map/) | Map | Beacon Developments | the real neighbourhood in 3D from OpenStreetMap; the camera flies down to the lot while the client's tower rises | 561.6 KB | 143.1 KB |
| [`depth-photo/`](depth-photo/) | Material | Monolith Structures | one real photo with a depth map: the camera drifts through it and the title sits behind the foreground (raw WebGL, no library) | 24.7 KB | 8.0 KB |
| [`stage/`](stage/) | Stage | (the front page, [`index.html`](index.html)) | the headline rises word by word from behind a mask; one chapter holds while its lines come in | 139.5 KB | 52.7 KB |

The weights are the committed `main.min.js` files, measured by `build.mjs` (gzip level 9). The heavy three are
three.js scenes; the light four have no three.js at all. Every page paints its HTML and poster before any of this
JavaScript loads.

**What we kept and what we dropped after looking at the lab on a phone:**

| Scene | Verdict |
|---|---|
| building-rises | approved, the model to copy: a process of the business, told by scroll |
| floor-plan | approved; owed fix: diagonal walls show a sawtooth edge from 14 stacked layers (real fix: true side faces per wall) |
| city-map | approved |
| corridor | parked until a client's own material gives it a reason |
| depth-photo | rejected as built; the two-canvas idea stays for a title that must sit behind something real |
| glass-mark | rejected: an effect with no meaning for the business |

The rule behind those verdicts: **3D has to tell what the business does** (a process, a place, an object of theirs).
A material or camera trick on its own was rejected every time. The rejected scenes stay in the repo because the
techniques inside them are still good.

---

## Run it

```bash
cd code/scenes
npm install                 # three 0.187, gsap 3.15.1, lenis 1.3.27, plus esbuild, sharp and playwright-core
node build.mjs              # rebuilds every <scene>/main.min.js and prints min + gzip weights
node qa/serve.mjs 8000      # then open http://localhost:8000/
```

The built `main.min.js` files are committed, so the pages also work straight from any static server without a build.

Two scenes need material that is not committed:

```bash
node photos/fetch.mjs       # CC BY-SA sample photos from Wikimedia Commons (corridor, depth-photo); credits in photos/README.md
node depth-photo/depth.mjs photos/city-towers-1280.webp photos/city-towers-depth.webp   # depth map, local and free

# city-map: a neighbourhood from OpenStreetMap (ODbL), any place on earth
python3 city-map/osm.py <lat> <lon> <radius_m> city-map/data/neighbourhood.json [--lot lat,lon]
```

Without the photos or the map data, those scenes fall back to their still version instead of a blank stage.
`osm.py` falls back across public Overpass mirrors when the main one is down. On a client site you use the client's
own photos and their own address, never these samples.

---

## Check it

The QA scripts drive a real Chromium through `playwright-core`. Point `CHROME` at a full Chromium-based browser (the
headless shell draws WebGL through SwiftShader, so frames come out wrong) and run them from `code/scenes/`:

```bash
export CHROME=/path/to/chromium

# frames at chosen scroll progress, desktop 1440x900 and phone 390x844 at 2x
node qa/frames.mjs building-rises city-map --p 0,0.25,0.5,0.75,1 --out qa-out
node qa/frames.mjs building-rises --walk          # + frame rate of a real scroll (frames, and slow frames over 50 ms)
node qa/frames.mjs floor-plan --dsf 3             # a 3x phone, for sharpness of fine lines
node qa/frames.mjs city-map --force3d             # frames on a machine with no GPU (fps numbers mean nothing then)
node qa/frames.mjs building-rises --base https://your-deploy.example   # against a deploy instead of the local server

# the still version: the last frame without text, as WebP
node qa/frames.mjs building-rises --p 1 --clean
node qa/webp.mjs qa-out/<that frame>.png building-rises/final.webp --width 1600 --quality 78

# Google's renderer: no GPU, a 412x732 window stretched to about 12,140 px tall
node qa/google-gate.mjs http://localhost:8000/building-rises/ http://localhost:8000/city-map/
```

`google-gate.mjs` fails (exit 1) when a canvas outgrows two screens, the page grows with the window, or it draws under
20 fps. Run it on every page with a canvas before asking Google to index it. All seven pages pass it as committed.

URL switches every scene understands:

| Switch | What it does |
|---|---|
| `?p=0.5` | freezes the scene at that progress (frames, posters, bug reports) |
| `?clean` | hides the HTML text, only the canvas (the still poster) |
| `?force3d` | skips the real-GPU check (QA only, never in a production link) |

---

## What the kit does for you

Everything in [`kit/scene.js`](kit/scene.js) exists because a page broke without it:

- **The page paints first.** `whenNear()` boots a scene after `load`, only when its section is within 60% of a screen.
- **Nothing runs off-screen or in a hidden tab.** `loop()` is a requestAnimationFrame loop that stops when the stage
  leaves the screen or the tab is hidden.
- **A real still version.** `mode()` sets `html.still` on reduced motion or without a usable GPU and `html.live`
  otherwise. The CSS in `base.css` turns the tall scroll section into a normal block with every text beat visible over
  the poster image. Nobody gets a blank box.
- **Real-GPU start.** `webglOk()` asks for WebGL with `failIfMajorPerformanceCaveat` and then reads the renderer name,
  because the flag alone lets SwiftShader through. Software renderers (SwiftShader, llvmpipe, "basic render") get the
  still version. Google's renderer has no GPU, so it sees the still version with the same text.
- **Capped screen height.** `screenH()` and the `--screen` CSS variable stop at 900 px when the window is 2,600 px or
  taller (a crawler's window), so sticky stages, canvases and pin lengths stop growing with it.
- **No sideways scroll.** `overflow-x: clip` on `html` and on each scene, never `hidden` (which breaks sticky).
- **No smooth-scroll library on touch screens** and none with reduced motion. Lenis runs only on desktop.
- **Capped pixel ratio.** `dpr()` gives 2 on desktop and 1.5 on touch screens by default.
- **No pinned trips on phones.** The stage scene pins only at `(min-width: 760px) and (pointer: fine)`.
- **Text in HTML.** Every beat is a real element with `data-from` and `data-to`; `beats()` turns them on by progress.
  Street names on the map are HTML projected over the canvas, not text in a texture.

**One WebGL canvas per page.** If a page needs two 3D moments, they become stations on one fixed canvas
([docs/18](../../docs/18-3d-websites.md)). The light scenes (corridor, floor-plan, depth-photo, stage) can sit next
to a heavy one.

---

## Use a scene for a real client

1. **Pick by the concept, not by the effect.** The model comes from the client's world ([docs/17](../../docs/17-concept-and-creative-direction.md)).
2. **Copy the scene folder and the kit** into the site. Keep `kit/` as is.
3. **Swap the material:** their photos, their plan, their address for `osm.py --lot`, their colours, their tower
   height, their copy. Real dates and real numbers only.
4. **Rewrite the beats** in the client's language and re-time `data-from` / `data-to` to the new story.
5. **Bundle and self-host** with esbuild (the same settings as `build.mjs`). Never load three.js from a CDN, and
   self-host the fonts (the sample pages link Google Fonts only to stay small).
6. **Render the still** with `--p 1 --clean`, convert it with `qa/webp.mjs`, and point the `html.still` CSS at it.
7. **QA:** frames at 1440 and 390, `--walk` (60 fps, zero slow frames), `--dsf 3` for fine lines, `google-gate.mjs`,
   reduced motion on, and a look on a real phone. Then the normal gates of [docs/12](../../docs/12-qa.md).

---

## Licences

- The code, the kit and the three.js and SVG renders (`building-rises`, `floor-plan`, `glass-mark` and their covers
  and `final.webp` files) are CC0, like the rest of this repo.
- `city-map` renders OpenStreetMap data: map data © OpenStreetMap contributors, ODbL
  ([openstreetmap.org/copyright](https://www.openstreetmap.org/copyright)). The extract itself is not committed.
- The sample photos are CC BY-SA from Wikimedia Commons and are not committed; [`photos/README.md`](photos/README.md)
  credits each one. The covers for `corridor` and `depth-photo` are frames that contain those photos, so they are the
  one exception to CC0 here ([`covers/README.md`](covers/README.md)).
- three.js and Lenis are MIT. GSAP, every plugin included, is free under its own standard licence (read it before
  shipping). Depth Anything V2 **Small** is Apache-2.0; the Base and Large checkpoints are non-commercial.

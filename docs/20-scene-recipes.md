# 20. Scene recipes: the lab, the verdicts, and how to use one

Seven tested scenes, one spatial model each, what we kept after looking at them on a phone, and the recipes we took
from paid work. The concept behind the models is in [17](17-concept-and-creative-direction.md); the techniques in
[18](18-3d-websites.md) (3D) and [19](19-scroll-and-video-websites.md) (scroll and video). The code is in
[`code/scenes/`](../code/scenes/).

---

## 1. The lab

**https://btc-recetas.pages.dev/** (in Spanish, kept out of search on purpose): one trade, six websites that look
nothing alike. Six made-up construction companies, each with a concept from its own world and one moment you remember
after closing the tab. Free tools only, every scene measured.

We built it to answer one question: can one trade get six sites that share nothing but the facts? It can, as long as
each concept starts from a different spatial model.

| Lab page | In this repo | Model | Technique | JS gzip | Verdict |
|---|---|---|---|---:|---|
| `obra-en-capas/` | [`building-rises/`](../code/scenes/building-rises/) | Object, Time, Light | procedural three.js | 140 KB | **approved, the model to copy** |
| `tunel/` | [`corridor/`](../code/scenes/corridor/) | Place | CSS 3D | 6 KB | parked |
| `foto-3d/` | [`depth-photo/`](../code/scenes/depth-photo/) | Material | raw WebGL, two canvases | 8 KB | rejected as built |
| `vidrio/` | [`glass-mark/`](../code/scenes/glass-mark/) | Material | three.js physical glass | 149 KB | rejected |
| `plano/` | [`floor-plan/`](../code/scenes/floor-plan/) | Plan | SVG + CSS 3D | 6 KB | approved, one fix owed |
| `mapa-3d/` | [`city-map/`](../code/scenes/city-map/) | Map | three.js + OpenStreetMap | 142 KB + data | approved |
| the index page | [`stage/`](../code/scenes/stage/) | Stage | GSAP SplitText + pin | 52 KB | the front page of both |
| between pages | `@view-transition` in [`kit/base.css`](../code/scenes/kit/base.css) | | cross-document view transitions | 0 | used everywhere |

Measured in headless Chromium with a GPU: 60 fps on a real scroll, no sideways overflow at 1440 and 390 px, the design
gate clean. The verdicts came from the owner looking at it on a phone, which no number replaces. The repo's versions
are rewrites with the fixes the lab did not have yet (the Google gate, no pinned trips on phones, the real still
versions).

---

## 2. The verdicts, and the rule they produced

**3D has to tell what the business does.** The two approved scenes that sell are a process of the business told by
scroll (the building going up) and its place (the real neighbourhood, the lot). The plan drawing itself is the third.
The rejected two were tricks on a material: a glass logo and a photo with depth. Both ran at 60 fps; neither said
anything about a building company. The corridor is good but parked until a client has the material for it (many
dated photos of one job).

A test you can run on any idea before building it: **cover the logo. Could this scene belong to a different
business?** If yes, it is decoration, and it will be rejected.

---

## 3. The recipes

### Building rises (Object, Time, Light)

![building-rises](../code/scenes/covers/building-rises.webp)

The lot is marked, the structure goes up floor by floor, the facade closes, the crane slews and leaves, and the last
stretch is dusk with the windows coming on one by one. No model file: the whole building is about 200 lines of three.js.

- **The scroll is split into stages,** each owning a window of the progress:
  `T = { lines: [0.02, 0.15], structure: [0.13, 0.52], facade: [0.5, 0.74], crane: [0.74, 0.86], night: [0.8, 1] }`.
  Overlapping the windows a little makes the hand-overs feel continuous.
- **Tune:** `FLOORS`, `H` (floor height in metres), the stage windows, the colours.
- **For a client:** their real number of floors, their facade rhythm, their colours, their real dates in the beats.
- Neighbours are low blocks around the lot for scale; they go dark at dusk with the fog.

### Corridor (Place)

![corridor](../code/scenes/covers/corridor.webp)

A corridor of real photos placed in depth; the scroll walks the camera forward through it. CSS 3D only
(`perspective` plus `translateZ`), one transform per frame on the world and one opacity per photo. 6 KB, any phone.

- **Tune:** `STEP` (depth between photos, 720 px), the fog window, `--side` and `--w` in the CSS.
- **When it earns its place:** a job documented over months, a hotel walked room by room, a gallery's rooms.

### Depth photo (Material)

![depth-photo](../code/scenes/covers/depth-photo.webp)

One real photo gets a depth map, made locally and free with Depth Anything V2 Small
([`depth.mjs`](../code/scenes/depth-photo/depth.mjs), about 35 s on a CPU). The camera drifts through the photo with
scroll and pointer. Two canvases run the same shader: the back one draws the whole photo, the front one only what is
near, so the HTML title between them sits behind the foreground. Raw WebGL, 8 KB.

- **Tune:** `SHIFT` (0.05, how far the nearest pixels move), `ZOOM` (0.07), `THRESHOLD` (0.62, what counts as
  foreground), the crop centre per screen shape.
- **Why it was rejected:** a trick on a photo. Keep the two-canvas idea for a title that must sit behind something real
  (a tower over the firm's name, a mountain over a resort's).

### Glass mark (Material)

![glass-mark](../code/scenes/covers/glass-mark.webp)

The firm's mark in refractive glass with rainbow edges, turning with scroll and leaning toward the pointer, bending a
backdrop of the firm's own words. three.js `MeshPhysicalMaterial` with a room environment.

- **Settings that read as real glass:** `transmission: 1, thickness: 1.1, ior: 1.5, dispersion: 5, roughness: 0.035,
  attenuationColor: '#d6e6ff', attenuationDistance: 3.2`.
- **Glass needs bright structure behind it** to read as glass; against a dark backdrop it renders black.
- **Why it was rejected:** no meaning for a building firm. Keep it for the day a brand is about glass or light (a
  facade or glazing company, an optician, a lighting studio).

### Floor plan (Plan)

![floor-plan](../code/scenes/covers/floor-plan.webp)

The plan draws itself line by line, tilts into 3D, its walls extrude and the rooms fill. SVG plus CSS 3D, 6 KB: the
walls are one `<symbol>` stacked 14 times at rising `translateZ`, and the JS only writes a handful of CSS variables per
frame (`--d1` to `--d4` drawing, `--l` labels, `--t` tilt, `--e` extrusion, `--f` fills).

- **For a client:** trace their real plan from the architect's PDF into the `<symbol id="walls">` paths, keep the
  classes.
- **The fix owed:** diagonal walls show a sawtooth edge from the stacked copies. The real fix is true side faces per
  wall (CSS faces or three.js `ExtrudeGeometry`), never more copies.

### City map (Map)

![city-map](../code/scenes/covers/city-map.webp)

The real neighbourhood in 3D from OpenStreetMap; the camera flies from the whole area down to the lot while the
client's tower rises from its footprint. One merged mesh for every building, street names as HTML labels projected
over the canvas.

- **For a client:** `python3 city-map/osm.py <lat> <lon> <radius_m> city-map/data/neighbourhood.json --lot <lat>,<lon>`
  on their address, then the tower height (`TOWER`, 66 m), the colour and the copy.
- **About 60 KB of data gzip for 1.3 km** of a city. Credit "© OpenStreetMap contributors" on the page.
- **The subject stays clear of the text:** `setViewOffset` pushes it right on wide screens and up on tall ones; the fog
  follows the camera distance.

### Stage (type as theatre)

The headline's words rise once from behind a line mask (GSAP SplitText), and one chapter pins while its lines come in
with the scroll, on wide screens with a mouse only. It drives the front page of [`code/scenes/`](../code/scenes/)
([`index.html`](../code/scenes/index.html)). Copy it to any page whose material is words: a law firm, a consultancy, a
manifesto. Details in [19](19-scroll-and-video-websites.md) section 3.

---

## 4. Recipes from paid work

These shipped (or were built for a pitch) on real sites. The client material stays private; the techniques are written
up in full.

| Recipe | Model | What it is | Weight | Written up in |
|---|---|---|---|---|
| Night city with stations | Map, Time | our agency home prototype: a real city at night from map data, sparks flying to the business, three 3D moments on one canvas | 7.4 KB up front, 150 KB after `load` | [18](18-3d-websites.md) sections 6 to 10 |
| Isometric drawing that turns | Object | a product line drawn in plain SVG that turns a few degrees with the scroll | 0 KB runtime, 34 KB of data | [18](18-3d-websites.md) section 11 |
| Scale journey | Object | one three.js scene from a 6 m sign to a 4 mm favicon; live on [our logo page](https://builttoclick.com/servicios/diseno-de-logos/) | three.js | [18](18-3d-websites.md) sections 5, 6, 10 |
| Product that looks photographed | Object, Light | cans that turn live with path-traced light, no three.js; also exports 9:16 video | about 150 KB | [18](18-3d-websites.md) section 12 |
| Flight scrubbed by scroll | Time | footage picked by optical flow, crossfaded, settled | frames only | [19](19-scroll-and-video-websites.md) section 5 |
| Process in steps | Time | one video with keyframes on the cuts and a step list that follows it, no pin | video only | [19](19-scroll-and-video-websites.md) section 6 |
| Re-filmed 3D | Object | our own 3D scene exported and re-filmed photoreal by an AI video model | frames only | [19](19-scroll-and-video-websites.md) section 8 |

---

## 5. Using a recipe for a real client

1. **The concept first** ([17](17-concept-and-creative-direction.md)): the client's world, three concepts from three
   different spatial models, their pick. The recipe follows the concept, never the other way round.
2. **Prototype the one strong moment before anything else is built.** Copy the scene folder and the kit, swap in the
   client's material (their photos, plan, address, product, colours, real dates and numbers).
3. **Run the cover test:** hide the logo; the scene must still say which business this is.
4. **Rewrite the beats** in the client's language and re-time them to the new story.
5. **Build the still version** from the scene's last frame (`--p 1 --clean`), with every beat readable over it.
6. **QA:** frames at 1440 and 390, a real scroll at 60 fps with zero slow frames, a 3x check for fine lines, the
   Google gate, reduced motion, a real phone. Then the normal gates of [12](12-qa.md).
7. **The rest of the page stays calm** and reads fast. One strong moment per page.

The exact commands are in [`code/scenes/README.md`](../code/scenes/README.md).

---

## 6. The next recipes

Ideas we have scoped but not built yet, each tied to a model:

| Recipe | Model | How | Notes |
|---|---|---|---|
| Image-sequence scrub | Time | the client's drone or phone footage as frames on a canvas | the method is in [19](19-scroll-and-video-websites.md) section 5 |
| Splat tour | Place | a phone scan of a finished space (gaussian splat), walked in the browser | Spark viewer, 979 KB: load only on a tap ("walk through it in 3D") |
| Paper crumple | Material | a vertex shader on a subdivided plane: a document that crumples and flattens | for firms whose material is paper (a print shop, a notary, a publisher) |
| Archive sphere | Archive | a sphere or wall of the client's past work that you turn and pick from | for anyone with a large archive (a photographer, an architect's portfolio) |
| Configurator | Instrument | the visitor changes real options and sees real numbers | only with the client's real options and real figures |
| Relit photo | Light | a photo of the client's space relit from morning to night by scroll | normal map from the photo, light in a shader |

---

## 7. Where to start, by trade

High-end examples on purpose: these techniques sell where the client's world has material worth showing.

| Trade | Start from | The client's material |
|---|---|---|
| Construction company, developer | building-rises, city-map | their real floors and facade, their lot's address |
| Architecture studio | floor-plan, isometric drawing | their real plans, a signature project |
| Real estate (a tower, a gated community) | city-map, splat tour | the address, a scan of the show flat |
| Private clinic, dental studio | corridor, splat tour | a walk through the real rooms |
| Boutique hotel, resort | corridor, depth photo (title behind the landscape) | the rooms, one strong landscape photo |
| Winery, coffee roaster, craft brewery | product that looks photographed, re-filmed 3D | the bottle or can artwork, the process |
| Furniture maker, kitchen studio | isometric drawing, configurator | real pieces, real finishes and measures |
| Facade, glazing or lighting company | glass mark, relit photo | their mark, their real glass or light |
| Law firm, consultancy | stage | the words: their principles, their cases |
| Logistics, fleet | city-map, process in steps | real routes, real depots |

---

## Sources

- The lab: https://btc-recetas.pages.dev/
- Our logo page with the scale journey: https://builttoclick.com/servicios/diseno-de-logos/
- Map data: © OpenStreetMap contributors, https://www.openstreetmap.org/copyright
- Everything else: our own builds and reviews, November and December 2026.

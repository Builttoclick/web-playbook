# 17. Concept and creative direction: how a site stops being flat

In November 2026 we looked at our own launches side by side and saw the problem: good conversion pages, zero AI
tells, fresh page structures, and nothing anyone remembers after closing the tab. This file is the step we added to
fix it. It runs before the design sheets ([04](04-design.md)) and before any section is built, on every paid site.
Lead demos skip it: a demo stays a motionless sketch.

The 3D, scroll and video techniques that make the concept real are in [18](18-3d-websites.md),
[19](19-scroll-and-video-websites.md) and [20](20-scene-recipes.md). The working code is in
[`code/scenes/`](../code/scenes/), and the lab is live at **https://btc-recetas.pages.dev/** (six made-up companies,
six concepts, six sites that share nothing).

---

## 1. The diagnosis: nothing in the pipeline invents

Every step we added since the first version subtracts. Page spines fight templates ([03](03-structure.md)), the
anti-slop gates fight AI tells ([21](21-references-and-anti-slop.md)), the motion budget fights effect soup
([05](05-motion.md)). A page that passes all of them can still be a well-dressed document.

What was missing, concretely:

- **No concept step.** The design phase gets a short open brief and returns a visual language. Sections are then
  assembled from a library. Nobody decides what the site *is* as an experience.
- **The space never changes.** A vertical stack of bands on one plane. Depth, time (scroll as a timeline) and objects
  (things you turn, open, enter) never appear.
- **Motion as decoration.** Reveal on enter plus a few effects. The rules that kept slop out also capped ambition.
- **Flat material.** Photos, text, icons. The client's world (the building, the room, the plan, the neighbourhood,
  the drone footage) never becomes an object or a space.
- **No fresh eyes.** Without references it can see, a model rebuilds its average of the last two years.
- **An open brief with no concept returns the average.** A short open prompt is right for the visual language. It
  was never meant to carry the whole idea of the site, and nothing else did.

---

## 2. What the best sites actually do

We pulled the 20 most popular sites on [recent.design](https://recent.design/websites) (the gallery formerly called
Godly) on 16 November 2026 and read their tags:

| Tag | Sites |
|---|---:|
| minimal | 16 |
| large-type | 15 |
| typographic | 9 |
| transitions | 7 |
| three-js | 7 |
| 3d | 6 |
| dark | 6 |
| gsap | 5 |
| lenis | 5 |
| theatre-js | 2 |

**The best sites of 2026 are calm pages with one world-defining moment**, not effect soups. Three teardowns from their
scroll recordings:

- **A venture firm's site.** The name becomes the world: a white contour-line surface with iridescent edges; the
  camera dives through a hole into a dark, type-only site; the surface comes back at the footer. One moment, a
  bookend, restraint everywhere else.
- **A software company's seasonal feature release, dressed as a museum.** Classical paintings in the public domain as
  backgrounds, the real products in 3D placed inside them, torn-paper transitions, a fixed index on the left. The
  concept is a costume for content that would otherwise be a grid of cards.
- **A movie picker.** The content is the object: thousands of posters form a sphere the camera flies into; picking
  one opens its card.

On Awwwards, the architecture and real-estate categories tag themselves parallax, transitions, webgl and
storytelling. The bar for a builder in that category is already above a page of bands.

**The patterns:**

1. One concept, one or two strong moments, restraint everywhere else.
2. The concept comes from the client: their name, material, process, place.
3. Scroll is the camera or the clock.
4. Bookends: the world opens and closes the page.
5. The same free stack: three.js, GSAP and Lenis. Nobody pays for an engine.
6. Speed is part of the craft. Lighthouse mobile 90+ is table stakes.

---

## 3. How to make an AI creative

An AI defaults to the middle of its training data (Anthropic calls it distributional convergence). What works, and
where each idea comes from:

| Technique | Source | How we apply it |
|---|---|---|
| Plan the system, review it against "generic", build, critique with screenshots | Anthropic's [frontend-design skill](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | steps 4 to 8 below |
| Spend boldness in one place; open with the most characteristic thing in the subject's world | the same skill | the signature moment |
| Name the world the page lives in, instead of "make it unique" | [8 AI design techniques](https://mikareyes.com/ai/8-ai-design-techniques-to-break-safe-mode); [Repaint](https://repaint.com/blog/ai-is-good-at-web-design-now) | the ten spatial models (section 4) |
| Variety from outside the model: a seed, a dealt direction | the same article; taste-skill's dealt directions | deal three different models, skip what active clients already have |
| Reference, do not describe: real screens beat paragraphs of adjectives | our design-sheet work; Repaint | frame sheets of real sites (section 7) |
| Real material: images, 3D, video, not CSS gradients | the same article | the material pipelines in [18](18-3d-websites.md) |
| A critic with fresh eyes and a fixed rubric | the same article | the critic pass (step 8) |
| Cut what adds nothing, remove the tells | the same article; Impeccable, Hallmark | the gates in [21](21-references-and-anti-slop.md) |
| Rewrite the key lines by hand | the same article | [13](13-copy-and-content.md) |

**What does not work:** "make it unique" (every decision stays with the model, so it picks the safe one); adjective
presets ("luxury" pulls cream paper and a serif, see [21](21-references-and-anti-slop.md)); effect soup (award sites
have one or two moments); a new library on every site (the recipes are the library).

---

## 4. The ten spatial models

A concept is one idea about what the site **is**, made of the client's own world. The model is the kind of space that
idea lives in. Pick the model first, then fill it with the client.

Why a deck: a model asked to "be creative" returns the same calm document every time. A deck forces three different
answers before anyone falls in love with the first one.

| Model | The idea | Signature moment | Material it needs | Recipes | Weight |
|---|---|---|---|---|---|
| **Object** | the thing you turn, open or assemble | the object assembles (or comes apart) as you scroll; the text beats are its stages | a 3D model: procedural in code, from photos, or the client's own CAD | building-rises, glass-mark | heavy |
| **Place** | a space you move through | the camera travels forward; each room or stop is a section | photos in depth, a phone scan (gaussian splat), or a 3D scene | corridor, depth-photo; splat tour next | light to very heavy |
| **Material** | the page behaves like what they work with | content arrives the way the material behaves: paper folds, glass refracts, concrete takes the light | a photo turned into relief, a shader, the logo in 3D | depth-photo, glass-mark; paper crumple next | light to medium |
| **Time** | scroll is the clock | one continuous change scrubbed by scroll: empty lot to keys, day to night, before to after | drone or phone video, dated progress photos, or a procedural build | building-rises, floor-plan; frame scrub next | medium |
| **Plan** | the drawing comes alive | the plan draws, lifts into 3D, then the real photo takes its place | a floor plan (PDF or DWG), or one traced in SVG | floor-plan | light |
| **Map** | the territory is the space | the neighbourhood in 3D from real map data; the camera lands on the lot, the office or every branch | OpenStreetMap buildings and streets, the client's addresses | city-map | heavy |
| **Archive** | the work is the interface | fly or drag through the whole body of work; one tap opens a project with a transition from the card | many photos of real work (this model fails with five photos) | corridor, view transitions; sphere next | light or heavy |
| **Instrument** | the hero is a tool | pick the finish and the room changes; pick the unit and see its view; move a slider, see the result | real options and real ranges from the client, never invented numbers | configurator next; floor-plan can host a unit picker | medium |
| **Stage** | type and light as theatre | each chapter takes the screen and plays once; the headline assembles from its words | strong lines from the client, one or two real portraits | stage | light |
| **Light** | light is the subject | one day passes as you scroll; the last section is at night | the same view at several hours, or a 3D scene you can relight | building-rises ends at dusk; relit photo next | medium |

Examples by trade, high-end niches only:

| Model | Builder | Clinic | Real estate | Architect or interior studio | Law, accounting, notary |
|---|---|---|---|---|---|
| Object | the building rises floor by floor, lit windows at dusk | a dental implant in cross-section, each layer named as it slides in | the tower turns, the floor with units for sale lights up | | |
| Place | | from the street door to the treatment room | the lobby, the amenities, the view from the unit | walk through the finished house | |
| Material | | glass and soft light, the logo as a lens | | concrete with real depth that catches a moving light | each case is a sheet that folds into the next |
| Time | the build from lot to keys, with the real dates of a real project | six months of a treatment, week by week | | | forty years of the firm, one year per frame |
| Plan | the structure grid, then the slabs | | | the plan of a delivered house, drawn as you arrive | |
| Map | every delivered project pinned on the city | two locations and how to get there | the new tower in the client's colour, distances to what matters | | |
| Archive | | | the catalogue as a sphere of units | every project as a sheet in a field you fly over | cases as a drawer of files |
| Instrument | | | unit picker with orientation | finishes configurator on a real room | what the firm saves you, on real ranges |
| Stage | | | | | the firm's three promises as three acts |
| Light | | daylight that follows you down the page | where the sun comes in at 8, 13 and 18 | the house at morning, noon and dusk | |

**How to deal:** three concepts, from three **different** models. Skip any model plus signature moment that an
active client already has (keep a ledger, the same rule as page spines). At least one of the three must be light (no
WebGL), so there is always an option that loads like a plain page.

---

## 5. The procedure, step by step

1. **Recall.** Read what you already know about the client: the strategy notes, the dossier, the materials folder.
2. **The client's world.** Write it down before any idea: the name and what it means, the material they work with,
   their objects, their spaces, their process with real time spans, their place, their proof in numbers, the buyer's
   fear, and **the material we actually have** (photos, plans, footage, a logo file). The last line vetoes ideas
   that need material nobody has.
3. **The fresh hunt.** Pull recent award-level sites, the most popular and the 3D-tagged ones, plus the client's
   category on Awwwards. Turn each scroll recording into a frame sheet and **look at the sheets** (section 7). Keep
   three to six references, each written as: the moment, its model, the recipe that could build it, what we take.
4. **Three concepts.** Write the obvious version first, in one line. Then deal three models and fill one card each
   (section 6). Check each card against the house rules below.
5. **The client picks.** One card, in their words.
6. **Prototype the signature moment first,** on real material, before any other section exists. Measure it: 60 fps,
   zero slow frames, no sideways overflow at 1440 and 390.
7. **Hand to design.** The design brief stays short and open; it gets ONE extra line: "The idea of the site: X. The
   moment that defines it: Y."
8. **Build and gate.**
   - **Motion budget:** the signature moment plus up to three supporting mechanics, one of them the reveal.
     (Before this step existed the budget was three mechanics in total; see [05](05-motion.md).)
   - **Every gate** of the normal build ([12](12-qa.md)), plus Lighthouse mobile 90+.
   - **The concept test:** (a) the obvious version from step 4 is not what got built; (b) the five-second test: a
     stranger who sees the first screen for five seconds can say what the business does; (c) the swap test: put a
     competitor's name on the site; if it still works, the concept is not theirs.
   - **The critic pass:** frames at 1440 and 390, scored on five lines: the concept reads in five seconds, the moment
     is crafted, the rest is restrained, the phone version is as good as the desktop one, it is fast.
9. **Record it** in the ledger: client, model, signature moment, date. Two active clients never share one.

---

## 6. The concept card

```
Concept:          2 to 4 words
Model:            one of the ten
The idea:         one line: what the site is
Where it comes from: the client's own material it is made of (name, material, process, place, numbers)
Signature moment: what happens, on what trigger (scroll, drag, tap), and what it does on a phone
Cast:             up to three supporting mechanics, one of them the reveal
Recipes:          which recipes, and what is new work
Weight:           KB before first paint and after load; phone behaviour; the reduced-motion end state
Why it sells:     the buyer fear or job it answers
Risk:             what could fail (material missing, GPU, time)
```

**The obvious-version test, before showing any card:** write one line with the generic version of this site, the
one any agency would make. If a card is that version with an effect on top, it is not a concept. Redo it.

---

## 7. References you can see

A model cannot judge a site from its description. So every reference becomes a picture:

1. Record the site scrolling top to bottom in a real browser with a GPU (galleries such as recent.design already
   host a scroll recording per site).
2. Cut the recording into about twelve frames and tile them into one contact sheet.
3. Look at the sheet. Write down the one moment worth taking and what it would be made of in the client's world.

| Source | What it gives |
|---|---|
| [recent.design](https://recent.design/websites) | newest or most popular award-level sites, with style and stack tags and a scroll recording |
| [Awwwards](https://www.awwwards.com/websites/architecture/) by category | depth per niche (architecture, real estate), tags such as webgl and gsap |
| the [three.js forum](https://discourse.threejs.org/) showcase | what people build this week: configurators, home tours, maps |
| [Codrops](https://tympanus.net/codrops/) | tutorials with demo code for each technique (check each demo's licence) |
| the client's and the agency owner's own picks | what they already said they like, in their words; read first |

A reference is a reference: we rebuild the idea with the client's material and our own code, never a site's code,
photos or text.

---

## 8. The rules that travel with every concept

- **The 3D tells what the business does.** Our own review of the lab approved the 3D that shows a process, a place
  or an object of the client's, and rejected the 3D that was only a material or camera trick. Every signature
  moment answers "what does this show about the business?" before it is built.
- **On phones the scene is the page.** No boxes over it, one thin status row, the scene keeps most of the screen
  ([18](18-3d-websites.md)).
- **Never pin a scroll trip on phones.** The story becomes a number or a slider ([18](18-3d-websites.md)).
- **The last beat is unanimous.** In an illustration the simple picture wins: by the end everything that moves goes
  to the client's business.
- **Several moments are stations on ONE canvas,** never two WebGL contexts.
- **No loading screen, no custom cursor** ([05](05-motion.md)). Every scene paints a poster with the page.
- **Free tools only.** The whole stack in [18](18-3d-websites.md) costs nothing; what it costs is weight and craft.
- **Never brief a look as "luxury", "premium", "high-end" or "elegant"** ([21](21-references-and-anti-slop.md)).
- **"No dark site" becomes "dark only when the concept is built on light"** (night, glass, screens). Light emitted by
  a material (lit windows, a glass edge) is the material, not a decorative glow.

---

## Sources

- Anthropic, frontend-design skill: https://github.com/anthropics/skills/tree/main/skills/frontend-design
- 8 AI design techniques to break safe mode: https://mikareyes.com/ai/8-ai-design-techniques-to-break-safe-mode
- AI is good at web design now (Repaint): https://repaint.com/blog/ai-is-good-at-web-design-now
- recent.design: https://recent.design/websites and Awwwards: https://www.awwwards.com/websites/architecture/
- The tag counts and teardowns: our own pull of recent.design on 16 November 2026.

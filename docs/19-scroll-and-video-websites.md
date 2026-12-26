# 19. Scroll and video websites: stages, scrubs, footage and the traps

How we build pages where the scroll tells a story: a sticky stage with text beats, a pinned chapter, footage scrubbed
by the scroll, video told in steps, and photoreal "3D" that is really video. The basics of motion (budget, easing,
reveals) are in [05](05-motion.md); scroll-linked CSS with a tiny fallback is in [06](06-premium-effects.md) section 8;
live 3D is in [18](18-3d-websites.md). Working code: [`code/scenes/`](../code/scenes/) (every scene there is a sticky
stage; [`stage/`](../code/scenes/stage/) is the GSAP pin).

---

## 1. Pick the mechanism

Cheapest and safest first. Most pages need only the first two rows.

| Mechanism | Runtime | Risk | Use it when |
|---|---|---|---|
| Reveal on enter (IntersectionObserver) | under 1 KB | none | always; it is the free one |
| CSS scroll-driven animation (`animation-timeline`) | 0 | low | one element tied to scroll: a tilt, a drift, a progress bar |
| **Sticky stage + progress** (our kit) | about 1 KB | low | a scene or picture that changes while text beats come and go |
| GSAP ScrollTrigger scrub | 28.5 + 18 KB | medium | a timeline with many parts tied to scroll |
| GSAP pin | same | **high** | a chapter that holds while its lines come in; wide screens with a mouse only |
| Frame sequence on a canvas | frames only | medium | real footage that should advance with the finger (a job, a flight) |
| Video by steps (no scroll) | 0 | low | footage that tells stages; the visitor taps or it plays |
| Autoplay loop in view | 0 | none | ambience; the poster is frame 0 |

Three rules cover most of the damage: **never pin a scroll trip on a phone** ([18](18-3d-websites.md) section 8),
**never tie a height to the raw window height** (a crawler's window is 12,000 px tall,
[18](18-3d-websites.md) section 5), and **nothing scroll-driven runs without a still version** that a reduced-motion
visitor, an old browser and Google can read.

---

## 2. The sticky stage

The pattern under every scene in [`code/scenes/`](../code/scenes/): a tall section, a screen-high stage that stays put
while the section scrolls past, and a progress number from 0 to 1 that drives everything.

```html
<section class="scene" style="--length: 5">
  <div class="scene__stage">
    <canvas class="scene__canvas"></canvas>
    <div class="scene__texts">
      <p class="beat" data-from="0"    data-to="0.25">The lot, the day we started.</p>
      <p class="beat" data-from="0.25" data-to="0.6">Floor by floor.</p>
      <p class="beat" data-from="0.6">The first night with the lights on.</p>
    </div>
  </div>
</section>
```

```css
:root { --screen: 100vh; --screen: 100svh; }
@media (min-height: 2600px) { :root { --screen: 900px; } }   /* a crawler's window */
.scene { position: relative; height: calc(var(--screen) * var(--length, 5)); overflow-x: clip; }
.scene__stage { position: sticky; top: 0; height: var(--screen); overflow: hidden; }
.beat { opacity: 0; transform: translateY(18px); transition: opacity .5s, transform .5s; }
.beat.on { opacity: 1; transform: none; }
/* the still version: a normal block, every beat visible over the poster */
html.still .scene { height: auto; }
html.still .scene__stage { position: relative; height: auto; }
html.still .beat { opacity: 1; transform: none; position: static; }
```

```js
// 0 when the section's top reaches the top of the screen, 1 when its bottom reaches the bottom
const progress = (s) => { const r = s.getBoundingClientRect(); const t = r.height - screenH(); return t > 0 ? clamp(-r.top / t) : 0; };
// a frame-rate independent follower: the scene eases toward the scroll instead of jumping
const damp = (cur, target, dt, speed = 6) => cur + (target - cur) * (1 - Math.exp(-speed * dt));
```

- **Text beats are real HTML** with `data-from` and `data-to`; a toggle per frame turns them on. Crawlers, screen readers
  and translators read every one; the still version shows them all.
- **The scene follows the scroll through `damp()`**, not directly. A trackpad's uneven scroll events become smooth
  motion, and a QA switch (`?p=0.5`) can freeze it at any point.
- **Length is a number of screens** (`--length`), measured in the capped `--screen`, so the trip has the same feel on
  every phone and cannot explode in a crawler's window.
- `overflow-x: clip`, never `hidden`: `hidden` on `html` and `body` makes `body` the scroll container and kills sticky.

---

## 3. Pins and split text with GSAP

GSAP and every plugin (ScrollTrigger, SplitText, DrawSVG, MorphSVG) are free now and plain JavaScript, so they work on
static sites. Our [`stage/`](../code/scenes/stage/) scene shows the safe way to pin:

```js
gsap.matchMedia().add({ wide: '(min-width: 760px) and (pointer: fine)' }, ({ conditions: { wide } }) => {
  gsap.timeline({ scrollTrigger: {
    trigger: chapter, scrub: 0.6, pin: wide, invalidateOnRefresh: true,
    start: wide ? 'top top' : 'top 75%',
    end: wide ? () => `+=${Math.round(screenH() * 1.6)}` : 'bottom 65%',
  } }).from(chapter.querySelectorAll('li'), { autoAlpha: 0.08, y: 46, stagger: 0.55, ease: 'none' });
});
```

- **The pin only exists on wide screens with a mouse.** On phones the lines come in as the chapter passes and nothing
  holds the scroll.
- **Pin length from the capped screen height,** as a function so it is recomputed on refresh. Our first pin used
  `'+=160%'`; in Google's 12,140 px window it became a 19,000 px pin.
- **Split text only after the web font has loaded** (`document.fonts.ready`): lines measured on the fallback font break
  in the wrong places, and an unbreakable split word can push a 390 px page sideways.
- **No flash of the start state:** an inline script in `<head>` adds `html.intro` (headline hidden by CSS, with a
  2.5 s CSS fallback that shows it anyway); the script removes the class once GSAP has set the start state.
- **A GSAP `from()` with a ScrollTrigger applies its start state at load** and holds it until it plays: a big `scale`
  near the edge widens the page for the whole visit. Clip the section.
- With Lenis: `lenis.on('scroll', ScrollTrigger.update)`. Lenis only on desktop, never on touch, never with reduced
  motion.

---

## 4. CSS scroll-driven animations and view transitions

**Scroll-driven animations** (`animation-timeline: view()` or a named timeline) run on the compositor with no
JavaScript: Chrome and Edge 115, Safari 26, Firefox 159. Wrap them in `@supports (animation-timeline: view())` and give
older browsers either nothing (the flat final state) or the small fallback island of [06](06-premium-effects.md)
section 8, which writes `animation.currentTime` from scroll so both paths give identical frames. Keep the numbers as
literals in the keyframes: keyframes with `var()` are not guaranteed to run on the compositor.

**Cross-document view transitions** morph one page into the next with one CSS line on both pages:

```css
@view-transition { navigation: auto; }
```

Chrome 126 and Safari 18.2 run it; others just navigate. Give the shared element the same `view-transition-name` on
both pages (a project card that grows into the project's hero). Two traps:

- **A view transition ends early when the element captured as the new state is removed mid-animation** (a component
  that redraws on a timer), and giving the replacement the same `view-transition-name` does not rescue it. Fit the
  transition inside the redraw delay (300 ms against 320 ms).
- **Adding a transition to an existing lightbox without touching its code:** a capture-phase click listener with
  `stopImmediatePropagation`, preload and `decode()` the big image (capped at 260 ms), then
  `document.startViewTransition(() => { setFlag(); button.click(); })`.

---

## 5. Scrubbing footage with the scroll

**Do not scrub a `<video>` through `currentTime`.** Seeks are asynchronous, keyframes are sparse and iOS Safari is the
worst: it stutters. Paint a WebP frame sequence on a canvas instead (desktop), and on phones use fewer frames or a plain
autoplay clip.

### Why most frame scrubs look like a flipbook

Our first scrub took every second frame of a 300-frame clip (147 frames). On a slow, even scroll it was a slideshow.
We measured what a visitor sees, per screen refresh, as the mean grey change between what is painted and the frame
before:

| On a 60 px/s scroll | Before | After the fix |
|---|---:|---:|
| Biggest jump between refreshes (mean grey levels) | 13.6 | 2.1 |
| Refreshes with a jump above 2 | 68 | 1 |
| Refreshes where nothing moved | 75% | 8% |
| Frame rate | 60 fps | 60 fps |

WebKit gave the same numbers after the fix. Three things fixed it:

**1. Pick frames by motion, not by count.**

- Measure the motion between frames with dense optical flow (OpenCV's DIS), the 90th percentile over textured pixels.
- Keep a frame whenever the step since the last kept one would pass 14 px p90 at 1080 px, or 2.5 grey levels of
  residual change, and keep at least one frame per 1/40 of the pinned scroll. Our clip came out at 289 frames, 143 of
  them in the flight, where the motion is.
- **AI-generated video stutters every 5 frames** (a duplicated or near-duplicated frame). Retime each pair by its motion
  against the mean of the 5 pairs around it before picking.

**2. Make in-betweens where a step is still too big.** Flow in both directions, a blend in the spirit of Super SloMo,
weighted by how well the two flows agree. Paste any overlay (a logo, a label) after interpolating, never before.

**3. On the page, never show a hard cut.**

- Crossfade the two neighbouring frames for any fractional position, in alpha steps of 1/32.
- 140 ms after the last scroll event, settle on the nearest whole frame, so a resting page is always sharp.
- While frames are still loading, never blend two frames more than 3 apart (it ghosts).
- Ship a 720 px set for 1x screens and the full set for the rest.

### If you must scrub a video

Encode for it. A professionally built scrub we inspected used 24 fps with a keyframe every 12 frames (28 keyframes in
337 frames) and one file per breakpoint through `<source media>`. Check yours with
`ffprobe -show_entries frame=key_frame`. And queue the seeks: set `currentTime` only when the change exceeds 1/48 s,
and while `video.seeking` is true store the target and apply it on `seeked`.

---

## 6. Take it off the scroll when the footage tells steps

A process with stages (a site cleared, the frame up, the keys handed over) does not need the scroll at all. One video,
told in steps, with no pin:

- **One MP4, a forced keyframe on every cut,** and the cuts on still moments:
  `-force_key_frames "expr:eq(n,0)+eq(n,61)+eq(n,101)"` (one term per cut), asserted with ffprobe. Every stop and every
  jump back is then an instant seek.
- **It plays at normal speed while at least half of it is on screen** and pauses when it leaves (IntersectionObserver
  thresholds `[0, 0.1, 0.5]`: play at 50% or more, pause under 10%, keep the current state in between, so it never
  flickers).
- **A list of the steps follows the video.** Read `currentTime` in a requestAnimationFrame loop while it plays and on
  `seeked`; `timeupdate` fires only about every 250 ms and lands late at a cut. A tap on step k seeks to
  `(cut + 1.5) / fps` and lights the marker inside the click handler.
- **Stopping exactly on a cut:** a rAF plus `timeupdate` watch pauses at `C/F - 0.5/F`, then seeks to `C/F + 0.5/F` (the
  middle of the cut frame), so no browser shows the neighbouring frame.
- **The end holds a beat, then restarts softly,** which the `loop` attribute cannot do: on `ended`, wait, draw the last
  frame on a canvas over the video, seek to the middle of frame 0 and play, then fade the canvas out after `seeked`
  plus two animation frames.
- **A seamless loop with no visible restart:** two `<video>` elements with the same file; 1.5 s before the end start
  the second at 0.001 s, crossfade by its `currentTime`, then swap.

---

## 7. Video on the page: encoding and delivery

- **The poster is the film's frame 0,** taken while nothing moves, so the hand-over is invisible. The poster paints
  first and is the LCP; the video loads after `load` and starts at 60% in view.
- **Colour shift at the hand-over:** a video with no transfer tag (or a bt709 transfer) paints lighter than the still in
  Chrome and Safari. Encode with
  `-x264-params colorprim=bt709:transfer=iec61966-2-1:colormatrix=bt709:range=tv`, or retag without re-encoding with
  `-c copy -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1`.
- **H.264 over AV1 for the main file.** Many phones reject an AV1 MP4: ffprobe the codec of anything an AI tool or an
  editor exports and ship an H.264 pass (`libx264 -crf 18 -pix_fmt yuv420p`).
- **Transparent video for Safari:** ProRes 4444 with alpha converted to HEVC with alpha
  (`hevc_videotoolbox -pix_fmt bgra -alpha_quality 0.9 -tag:v hvc1`) came out about 50x smaller with the alpha intact.
- **iOS will not play an MP4 when the server answers a Range request with 200 instead of 206.** Fix the server, or
  fetch the file and play it from `URL.createObjectURL(blob)`. Test seeking on a local server that answers 206
  (Python's `http.server` made Chrome jump back to 0).
- **iPhone Low Power Mode refuses `play()` outside a tap,** then allows later calls on a video once one `play()` inside a
  tap succeeded. Always keep the poster as a complete design, and start on the first tap anywhere.
- **Low Power Mode also caps animation at 30 fps** in iOS Safari: slow, flowing motion survives it; fast particles
  stutter.
- **A noisy texture saved as transparent WebP pays for its alpha** (122 KB at 440 px); flattened onto its background
  colour it weighed 19 KB.
- Session-recording tools such as Clarity do not record canvas: a frame scrub or a WebGL area shows up blank in the
  recordings.

---

## 8. Photoreal "3D" is usually video, and you can make it from your own scene

Most of the photoreal scroll sites that look like live 3D are pre-rendered: a start frame, an end frame, a generated
or filmed video between them, and 100 to 200 WebP frames painted by scroll (section 5). The method we approved for
this, after trying the alternatives:

1. **Build the moment as a 3D scene in code** ([18](18-3d-websites.md)): the object, the camera move, the choreography.
   Write it as a pure function of time so it exports to clean video.
2. **Export it as video and have an AI reference-to-video model re-film it photoreal** (we used Wan 3.0
   reference-to-video; these services are paid per second of output). The model keeps the scene's silhouettes and its
   choreography and replaces the look.
3. **Paste the client's real artwork afterwards,** tracked per frame. AI writes small text right only by luck.
4. **Cut it into frames for the scrub, or into steps** (sections 5 and 6).

What the model does with each thing you give it:

| In the source | What comes out | So |
|---|---|---|
| Silhouettes and motion | kept exactly | change a shape in the 3D scene, never in the prompt |
| A photo used as a texture | stays a flat photo ("pasted on top") | build the object as 3D shapes and describe its surface |
| CG spheres as particles | plastic beads | show a gas as soft shader mist, which comes out as real vapour |
| Small CG props at a wide framing | still look CG | take them out of the source |
| A reference photo | the model cuts to it | write "ONE continuous shot ... never cut" |
| Label text | garbled, or right only by luck | always paste the real artwork afterwards |

Prompts are taken literally: "like the fog of liquid nitrogen" produced a fog cloud over the whole set, "like cling
film" a wrap over the sides of a tray. Describe the thing itself ("a thin, low veil inside the tray", "a lidding film
sealed on the rim").

For first-and-last-frame models (a start image, an end image, motion between them): make both frames as edits of one
base image so the camera and the set match, and spell out the order of the motion. Google Flow has a free daily
allowance that is enough to test an idea before paying for a long render.

---

## 9. Layout traps that break scroll pages

- **`overflow-x: hidden` on `html` and `body` kills `position: sticky`.** Use `overflow-x: clip`. To reorder a sticky
  column on phones, use `display: contents` plus `order` instead of duplicate markup.
- **`position: sticky` inside a grid panel with `overflow: hidden` never sticks:** drop the overflow and round the
  children's corners instead.
- **A `backdrop-filter`, `filter` or `transform` on an ancestor makes it the containing block of `position: fixed`
  children:** a phone menu inside a blurred sticky header came out 0 px tall.
- **`clip-path` does not clip scrollable overflow:** a scale reveal inside a clipped box still widened the page until
  the box got `overflow: hidden; overflow: clip`.
- **`inert` on scroll-switched text beats also hides them from screen readers:** set it only on beats that hold links
  or fields.
- **A header shrinking into a pill at 40 px of scroll reports a tiny CLS** (about 0.007): filter it out when you check
  each section's layout shift.
- **Never put `opacity: 0` in a base rule that a keyframe is meant to lift:** under reduced motion the element stays
  invisible. Put it only in the keyframe's `from`, with `animation-fill-mode: both`.
- **Sound on a tap:** building a ConvolverNode reverb inside a tap handler blocked the page for about 0.2 s. Build the
  AudioContext after load, `suspend()` it, and `resume()` it in the tap (that still counts as the user gesture).

---

## 10. Phones, Safari and iOS

- **Safari blanks a photo when its `srcset` or `sizes` changes before the new file has arrived:** load the big one with
  `new Image()` and swap on `onload`.
- **Safari fetches whichever `@font-face` subset's `unicode-range` contains the line-break and control characters,** so
  a light subset meant to be the one used must include U+0000-001F and U+007F-009F.
- **WebKit gives a photo inside a `<dialog>` with a percentage height a height of 0:** set the width from `svh` times
  the photo's proportion, `aspect-ratio` for the height, and the thumbnail as background until the big one loads.
- **Older Safari ignores `canvas.toBlob(cb, 'image/webp')`** and returns another type: check `blob.type` and fall back
  to JPEG.
- **A map library's zoom event can fire before its animation ends:** a 500 ms tap guard tied to it swallowed real taps
  on phones.
- **No smooth-scroll library on touch screens.** Native momentum is what the finger expects.
- **Google never measures iPhones** (the field data behind Core Web Vitals comes from Chrome on Android and desktop), so
  design for the iPhone and keep the Android-emulated speed gate ([06](06-premium-effects.md) section 10).

---

## 11. Testing scroll and video

- **Record an animation without skipped frames:** replace the page clock (requestAnimationFrame, timers, CSS transitions
  and animations) and take one screenshot per frame.
- **CDP `Animation.setPlaybackRate` survives navigations** and also slows the timestamps rAF receives, so a script that
  divides by the slowdown applies it twice (a 0.8 s flick took 29 s). Set it once per session and pass the slowed
  `performance.now()` to callbacks. Endless loops break capture that waits for rest: use a rate of 0.14 and a
  screenshot loop.
- **ffmpeg's concat list with `duration` lines rounds every image to 25 fps,** so a 30 or 60 fps capture repeats and
  drops frames: pipe raw frames at a fixed rate. Several recordings in one Node process stall each other; run one
  process each.
- **Real touch:** CDP `Input.dispatchTouchEvent` for drags, and `Input.synthesizeScrollGesture` with
  `gestureSourceType: 'touch'` and a negative `yDistance` for scrolling.
- **A scrub health check:** per animation frame, scroll one step and count how often `video.seeking` is true, then time
  `currentTime` to `seeked` forward and backward. For a frame scrub, measure the painted change per refresh (section 5).
- **IntersectionObserver reports after the scroll,** so a "scrolled with the scene in view" check that reads its last
  ratio also counts the scroll that took the scene out: measure `getBoundingClientRect` inside the scroll handler. To
  catch a fade that starts during a gesture, start the rAF recording before the gesture and await it after.
- **Reversible reveals need a real scroll to test:** `scrollTo(0, 0)` fires no exit callbacks, so scroll up in steps.
- **`scrollTo` clamps at the page end,** so on a short page an element can stay partly visible (26% in one case) when
  the test thinks it scrolled away. Scroll it off whichever side the page allows and assert 0% visible before judging
  a pause.
- **Full-page screenshot of an `svh` hero:** never resize the viewport to the page height (the hero stretches); use
  `captureBeyondViewport` with a clip. Rows with `content-visibility: auto` come out empty there, so shoot those per
  section.
- **Detect reveals without knowing class names:** `Page.addScriptToEvaluateOnNewDocument` snapshots computed opacity,
  transform, clip-path and filter at DOMContentLoaded, then diff after scrolling. Wrap rAF, `setInterval`,
  `Element.prototype.animate` and IntersectionObserver to count what a page runs.
- **Freeze CSS animations at a moment:** `document.getAnimations().forEach(a => { a.pause(); a.currentTime = ms; })`.
  SVG paths drawn in rAF stay empty until a frame paints, so force a frame, then call `finish()` on each animation.
- **Reveal QA:** count elements missing the "in" class, never `opacity !== '1'`, because the easing tail parks at 0.99.
- **Safari's engine without simulators:** an off-screen WKWebView on a Mac runs JS and rAF, so frame rate can be
  measured. A Playwright WebKit build must match its playwright-core revision or launching it hangs forever.
- **Lighthouse without installing it:** `npx -y lighthouse@13.5.0 <url> --form-factor=mobile` (or `--preset=desktop`)
  with `--chrome-flags="--headless=new"`, one run at a time with nothing heavy in parallel.
- **Frame rate of a real scroll on any scene:** `node qa/frames.mjs <scene> --walk` in [`code/scenes/`](../code/scenes/).
  The bar: 60 fps and zero frames over 50 ms.

---

## Sources

- Scroll-driven animations, Safari 26: https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/
- Cross-document view transitions: https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- GSAP (free, every plugin): https://gsap.com/ and ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- Lenis: https://github.com/darkroomengineering/lenis
- DIS optical flow, the paper behind OpenCV's `DISOpticalFlow`: https://arxiv.org/abs/1603.03590
- Super SloMo (the interpolation idea): https://arxiv.org/abs/1712.00080
- Wan (the open video model family): https://github.com/Wan-Video
- Google Flow: https://labs.google/flow/about
- Everything else: our own builds and fix log, October to December 2026.

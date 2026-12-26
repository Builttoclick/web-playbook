# Web Playbook

Everything we know about building small-business websites that load fast, rank, and turn visits into
WhatsApp conversations. From the first sales demo to the monthly report after launch.

This is the working knowledge of [Built to Click](https://builttoclick.com), a small agency in Paraguay
that builds websites and does local SEO for carpenters, glaziers, truck dealers, builders, clinics,
restaurants, importers and stores. It is not a tutorial and it is not theory. Every rule in here exists
because breaking it cost us a site, a client conversation or an afternoon.

**Take any of it.** No attribution needed. See [LICENSE](LICENSE).

> **Version 3, December 2026.** Everything we learned about 3D websites, scroll and video websites and
> premium effects since October: how a site gets a concept instead of a template, the 3D stack we
> measured, the scroll and video techniques, seven working scenes with their kit and test scripts, and
> the tools that keep a page from reading AI-made. Docs 17 to 21 and [`code/scenes/`](code/scenes/)
> are new; see [What changed in version 3](#what-changed-in-version-3-december-2026).
>
> Version 2 (October 2026) added the build procedure with gates, one toolkit that audits and deploys
> every site, the page structures library and the premium-effects tier. Version 1 (August 2026) was
> one long essay plus a short checklist.

---

## Start here

| You want to... | Open |
|---|---|
| Know what "done" means before a site goes live | [`CHECKLIST.md`](CHECKLIST.md), the definition of done, 113 items plus the premium-effects and 3D blocks |
| See the whole process, from lead to monthly report | [`docs/01-process.md`](docs/01-process.md) |
| Decide what a page is FOR before designing it | [`docs/02-strategy.md`](docs/02-strategy.md) |
| Pick a page structure that is not a template | [`docs/03-structure.md`](docs/03-structure.md) |
| Run the design phase (design sheets, tokens, photos) | [`docs/04-design.md`](docs/04-design.md) |
| Animate without looking generated | [`docs/05-motion.md`](docs/05-motion.md) |
| Ship React Bits / WebGL effects on a fast static site | [`docs/06-premium-effects.md`](docs/06-premium-effects.md) and [`code/islands/`](code/islands/) |
| Make it load fast (speed checklist) | [`docs/07-performance.md`](docs/07-performance.md) |
| Get it indexed (SEO checklist) | [`docs/08-seo.md`](docs/08-seo.md) |
| Win the local map results | [`docs/09-local-seo.md`](docs/09-local-seo.md) |
| Turn visits into messages, and measure it | [`docs/10-conversion-and-tracking.md`](docs/10-conversion-and-tracking.md) |
| Deploy, host, set up the domain and the mailboxes | [`docs/11-deploy-hosting-domains-email.md`](docs/11-deploy-hosting-domains-email.md) and [`templates/`](templates/) |
| Verify without lying to yourself (quality checklist) | [`docs/12-qa.md`](docs/12-qa.md) |
| Write copy that does not read as generated | [`docs/13-copy-and-content.md`](docs/13-copy-and-content.md) |
| Build a store that closes orders on WhatsApp | [`docs/14-stores.md`](docs/14-stores.md) |
| Avoid the mistakes that cost us the most | [`docs/15-mistakes.md`](docs/15-mistakes.md) |
| Know what we use and what it costs | [`docs/16-tools.md`](docs/16-tools.md) |
| Give a site a concept so it stops being flat | [`docs/17-concept-and-creative-direction.md`](docs/17-concept-and-creative-direction.md) |
| Build a 3D website that is fast, sharp on phones and indexable | [`docs/18-3d-websites.md`](docs/18-3d-websites.md) |
| Build a scroll or video website (sticky stages, pins, frame scrubs, photoreal video) | [`docs/19-scroll-and-video-websites.md`](docs/19-scroll-and-video-websites.md) |
| Start from a tested scene instead of a blank file | [`docs/20-scene-recipes.md`](docs/20-scene-recipes.md) and [`code/scenes/`](code/scenes/) |
| Keep a page from reading AI-made (skills, gates, motion layers, fonts) | [`docs/21-references-and-anti-slop.md`](docs/21-references-and-anti-slop.md) |

---

## What is in this repo

```
README.md          this file: the map and the short version
CHECKLIST.md       the definition of done for a client site (stage by stage, with gates)
docs/              the reasoning, one topic per file, 21 files
templates/         the deploy files every new site starts from (Cloudflare Worker, headers, robots, constants)
code/islands/      the build and loader we use to run React Bits components as small Preact islands
code/scenes/       seven 3D, depth and scroll scenes on one small kit, with the test scripts (Google gate, frames, fps)
```

**See it live:**

- [btc-recetas.pages.dev](https://btc-recetas.pages.dev/): our lab, six made-up companies, six spatial models, each
  measured (in Spanish, kept out of search on purpose). `code/scenes/` is the cleaned-up version of it.
- [Our logo design page](https://builttoclick.com/servicios/diseno-de-logos/): a scale journey in three.js on a live
  page, from a six-metre sign down to a four-millimetre favicon.

---

## How we build, in one screen

- **Every site is static HTML written by a generator.** One Python script per site writes the whole
  output folder: pages, schema, sitemap, robots, headers, share cards. Nobody edits the output by hand,
  ever. No CMS, no database, no plugin treadmill. A text change is an edit to the generator's data and
  a five-minute deploy.
- **Hosted on Cloudflare** (a Worker serving static assets, or Pages), the domain's DNS on Cloudflare,
  the HTML cached at the edge and purged on every deploy.
- **One shared toolkit, never copied per site.** One command audits every automatable checklist item
  and exits non-zero when a gate fails. One command deploys: it refuses to ship on a failing gate, then
  purges the cache and proves that what is live equals what was built.
- **A site is noindex until the owner of the agency says "index it".** It lives on the client's real
  domain from the first deploy, safe to share, invisible to Google until launch day.
- **The structure is chosen from what the business needs to achieve**, not from a template and not
  from "what we have not used lately". Fourteen page spines, sixty sections catalogued by the job they
  do.
- **The client chooses a design language, not a page.** Three design sheets (tokens, type, colour,
  shapes, components, forms, running motion), zero copy. They pick one; only then is a page built.
- **WhatsApp is the conversion.** Every button opens a chat with a message already written for the
  page and section it came from. A fixed bottom bar on phones. The event that matters is measured.
- **Premium sites get real effects without losing speed.** Our HTML stays the page; each animated
  effect is an island that paints a static poster first (its exact first frame), then hydrates.
  Measured: CLS 0, 60 fps, poster vs live 0 px.
- **Paid sites start from a concept, never from a template.** The client's world, references we can
  actually see, three concepts from three different spatial models, and one signature moment (3D,
  depth or scroll) prototyped before anything else is built.

---

## The short version for 3D, scroll and video: 12 rules

1. **The 3D tells what the business does:** a process, a place or an object of theirs. Cover the logo;
   if the scene could belong to another business, it is decoration. [Recipes](docs/20-scene-recipes.md)
2. **One concept, one or two strong moments, restraint everywhere else.** [Concept](docs/17-concept-and-creative-direction.md)
3. **The free stack is enough:** three.js, GSAP and Lenis, bundled and self-hosted. Nobody pays for an
   engine; what it costs is weight and craft. [3D](docs/18-3d-websites.md)
4. **Google's renderer has no graphics card** and a window about 12,000 px tall. Cap every screen-sized
   length, start WebGL only on a real GPU, and run the gate before asking Google to index.
5. **Every scene has a real still version:** the finished frame as an image with every line of text
   readable over it. Reduced motion, a weak device and Google all get it. Nobody gets a blank box.
6. **On phones the scene is the page.** No boxes over it, one thin status row, and never a pinned scroll
   trip: the story becomes steps, a number or a slider.
7. **Text stays in HTML,** never in a texture. Street names on a 3D map are HTML laid over the canvas.
8. **One WebGL canvas per page.** Several moments are stations on it.
9. **The page paints first:** poster in the HTML, the scene loads after `load` and only near its section,
   and it stops off-screen.
10. **Never scrub a video through `currentTime`.** Scrub a frame sequence picked by motion, with
    in-betweens where a step is too big. [Scroll and video](docs/19-scroll-and-video-websites.md)
11. **Photoreal "3D" is usually video,** and the best source for it is your own 3D scene, re-filmed.
12. **Never brief a look as "luxury".** That word pulls the current AI default (cream, a serif, one gold
    accent). Brief the client's material, the page's job and a named school. [Anti-slop](docs/21-references-and-anti-slop.md)

---

## The short version: 20 rules

If you read nothing else.

1. **Decide what the page is for before you design it.** "That they contact us" is a mechanism, not
   an objective. Pick one of seven objectives (qualified message, store visit, booking, order,
   verified credential, staying in memory, recruiting) and let it decide the length, the CTA and the
   event you measure. [Strategy](docs/02-strategy.md)
2. **The spine is the decision, not the blocks.** Two active clients never share a page spine.
   Stacked full-width bands are not the first choice for any objective. [Structure](docs/03-structure.md)
3. **What the client actually has vetoes everything aesthetic.** No photos means a typographic page,
   not stock photography.
4. **Six to nine sections. A section that does none of the ten jobs comes out.**
5. **The H1 is "what they sell + what nobody else can say", as a statement.** Never a price, never a
   question. Buyer questions go in H2s. [Copy](docs/13-copy-and-content.md)
6. **Never write what the business does not do, have or offer.** Say the positive half.
7. **Above the fold is painted, not revealed.** An entrance animation on the hero text is how LCP
   goes from 1 second to 6. [Performance](docs/07-performance.md)
8. **Three motion mechanics per site, one easing curve, small travel, nothing replays.** If you notice
   an animation, it is mis-calibrated. [Motion](docs/05-motion.md)
9. **Every effect paints its first frame before any JavaScript.** Nothing moves while it fades in
   over its poster. "No weird resize" is the quality bar. [Premium effects](docs/06-premium-effects.md)
10. **Zero third-party origins before first paint.** Fonts, icons, effects, libraries: your own
    domain. Self-hosted woff2 with metric-matched fallbacks.
11. **No loading screen, no custom cursor, nothing that scrolls sideways on a phone.** Checked by a
    probe at 360, 375, 390 and 430 px, never by eye.
12. **One Lighthouse run proves nothing.** Three runs, the median. Launch bar on mobile: Performance
    90+, Accessibility, Best Practices and SEO at 100.
13. **"Sitemap healthy" and "page indexed" are different facts.** Only URL Inspection tells you the
    second. [SEO](docs/08-seo.md)
14. **A canonical will not hide a staging copy.** A real noindex or a 301 will.
15. **Legal pages are written for each client and kept away from every crawler**, AI bots included.
16. **The first 200 lies.** After a deploy, check status, content type and size against the build,
    then purge, then check again. [Deploy](docs/11-deploy-hosting-domains-email.md)
17. **A check that cannot fail is not a check.** Pair every visual check with an independent signal.
    [QA](docs/12-qa.md)
18. **Nothing the client has to maintain** unless it was sold and someone will feed it. Data that
    changes goes in prose and closes on WhatsApp.
19. **Copy written by a model is a draft** until a human who knows the client writes over it.
20. **Nobody says "done" while a gate is open.** Say which gates are open and who they wait on.

---

## What changed in version 3 (December 2026)

- **Concept and creative direction.** Why AI-built sites come out flat, what the most popular award
  sites of 2026 actually do, the ten spatial models, the step-by-step procedure and the concept card.
  [Concept](docs/17-concept-and-creative-direction.md)
- **3D websites, end to end.** The stack with measured weights, where the 3D comes from (code, depth
  maps, Gaussian splats, image to 3D), Google's GPU-less renderer, loading without hurting the page,
  stations on one canvas, phones, sharpness on 3x screens, night scenes, real 3D with no WebGL, a
  product that looks photographed, and how we test it. [3D](docs/18-3d-websites.md)
- **Scroll and video websites.** The sticky stage, pins and split text, CSS scroll-driven animations
  and view transitions, a frame scrub measured before and after the fix, video in steps, encoding,
  the re-film method for photoreal video, Safari and iOS traps, and the testing tricks.
  [Scroll and video](docs/19-scroll-and-video-websites.md)
- **Seven working scenes** on one small kit that carries every rule above by default, with the
  scripts that check them: frames at any scroll point, a real-scroll frame-rate walk, a 3x phone and
  the Google gate. Made-up companies, CC0. [Recipes](docs/20-scene-recipes.md) and [`code/scenes/`](code/scenes/)
- **References and anti-slop.** The skills, gates and motion layers we found, what each is good for,
  what happened when we ran them on real pages, the font lists and the line to use instead of
  "luxury". [Anti-slop](docs/21-references-and-anti-slop.md)
- **A 3D block in the checklist:** 17 items, from the cover test to the Google gate.
  [Checklist](CHECKLIST.md)

---

## What changed in version 2 (October 2026)

- **A real procedure.** Ten phases with exit gates, from close to delivery, and a definition of done
  of 113 items that every paid site copies on day one and fills with evidence.
  [Process](docs/01-process.md) · [Checklist](CHECKLIST.md)
- **One toolkit for every site.** The per-site copies of the SEO check, overflow probe, deploy, Search
  Console and share-card scripts drifted apart. They were replaced by one audit and one deploy command.
  What each check does is documented in [QA](docs/12-qa.md).
- **The structures library.** Our first four live homes had the same skeleton. We named the axes we
  never varied (spine, navigation, type system, image treatment, density) and built a four-minute
  selection procedure. [Structure](docs/03-structure.md)
- **Design sheets instead of design pages.** [Design](docs/04-design.md)
- **Strategic analysis before any demo.** [Strategy](docs/02-strategy.md)
- **The premium tier.** React Bits components compiled on Preact as islands, posters equal to the first
  frame, scroll-linked effects on the compositor with a JavaScript fallback that produces the same
  matrices, a 3D card wheel with no WebGL. [Premium effects](docs/06-premium-effects.md)
- **Launch discipline.** Noindex on the real domain until the go, then a launch command that flips
  nothing on its own. Edge cache rules, www to apex at the zone, purge lists, IndexNow.
- **Legal pages per client**, with the law table we verified, and the robots rule that keeps them away
  from AI crawlers.
- **A store standard** for catalogs that close orders on WhatsApp. [Stores](docs/14-stores.md)
- **After delivery:** an automated monthly report per client, drafted for the agency owner to send.

---

## What is deliberately not in here

- Client names, phone numbers, prices, account IDs and credentials. Examples are described by trade
  ("a furniture maker", "a used-truck dealer").
- The full source of our internal toolkit. It is tied to our folders and accounts. Every check it
  runs is described in [QA](docs/12-qa.md) precisely enough to rebuild it, and the reusable pieces
  are in [`templates/`](templates/), [`code/islands/`](code/islands/) and [`code/scenes/`](code/scenes/).
- Third-party courses and guides we learned from, and other people's skills, rule files and
  components (React Bits included). We link them and cite public sources where a number comes from
  one; we never copy them in.

---

## Related

- [Sales Video Playbook](https://github.com/Builttoclick/sales-video-playbook): the personalised video pages we send
  to prospects with their demo, also CC0.

---

## Sources

Everything here came out of our own work log, June to December 2026: the field where we write down
every non-obvious fix, the per-site checklists, the audits of the sites we delivered, and the lab
where we built and measured the 3D and scroll scenes. Where a number comes from public research
(Google's documentation, Baymard, Nielsen Norman Group, caniuse, WebKit, the papers and repos cited in
docs 18 to 21), the doc says so and links it.

Corrections and disagreements are welcome in the issues.

*Built to Click · Joaquín Caballero · [builttoclick.com](https://builttoclick.com)*

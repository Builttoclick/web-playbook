# 21. References and anti-slop: the tools that keep a page from reading AI-made

Everything we found between September and December 2026 that helps a site read designed instead of generated:
the skills that shape a build, the gates that catch the tells, the motion layers, the brand files, and what we
learned running them on real pages. [17](17-concept-and-creative-direction.md) is where the idea of a site comes
from; this doc is how you keep the result off the defaults.

**How to read it.** We link every tool and copy none of them: their skills, rule files and themes belong to their
authors, so go read them at the source. Star counts are left out on purpose (they move every week). "Tested" means
we ran it on our own pages; "reported" means a third party says it and we did not reproduce it.

---

## 1. The short version

1. **One engine, one gate, one touch layer.** A skill to shape the build, a deterministic detector as the floor
   before anything goes live, and a motion skill for the feel. More engines do not stack: they argue.
2. **A detector is the floor, never the judge of taste.** Two gates disagreed on the same page in our test
   (section 9). Pick one floor for every page and treat the rest as second opinions.
3. **"Luxury" is where AI slop lives now.** Once models stopped doing purple gradients they converged on a
   "tasteful" default. Never brief a look with an adjective (section 2).
4. **Stripping and adding are different jobs.** A cleanup skill makes a page quieter; what makes it memorable is
   added on top, on a copy, and picked by a person (section 10).
5. **The material decides more than the skill.** In every comparison we could find, the spread between skills was
   small next to the spread between real photos and stock, and between one review pass and none (section 11).
6. **A library costs kilobytes, a skill costs tokens, a generation service costs money on every build.** Check
   which one you are adding before you call it free ([05](05-motion.md), section 12 here).

---

## 2. The luxury trap, and the line to use instead

When models stopped producing the first-generation tells (purple gradients, glassmorphism, emoji labels), they
moved to a second-order default that looks expensive at a glance:

- cream or off-white paper,
- a high-contrast display serif (the usual suspects: Cormorant, Playfair, Fraunces, Instrument Serif),
- one word in italics or in an accent colour,
- a terracotta or gold accent,
- hairline rules, tracked capital labels, and 01 / 02 / 03 counters on everything.

Hallmark bans that look by name and avoid-ai-design calls it a second-order default. We found it on our own newest
demo the same week we wrote this down: cream background, a saturated serif, Inter as the body face. So "make it
luxury" can never mean "pick the luxury template".

**Brief a premium page by three things only:**

1. **The client's own material:** photos of their work, their trade, their place, their process, their numbers.
2. **The job of the page:** what the visitor must do or believe when they leave.
3. **A named school or recipe:** one of web-design-engineer's recipes anchored to a real reference, a dealt direction
   from taste-skill, a Hallmark theme picked by its keywords, or a brand DESIGN.md.

Never "luxury", "premium", "high-end" or "elegant" as the look, in any language. The two lines we tested that read
expensive with none of the defaults: **information architecture** (type as the image, one colour field, no cards)
and **the trade as the picture** (a full-screen contact sheet of the client's own work). Both read expensive through
precision and real material.

---

## 3. Engines: skills that shape the build

| Tool | Licence | What it is | Our verdict |
|---|---|---|---|
| [Hallmark](https://github.com/Nutlope/hallmark) | MIT | Skill plus linter plus themes plus credited photos. Asks for real material first, builds the hero, reviews it, builds the page, then a fresh-context review. Gate rules in three tiers (never ships, needs a written reason, never blocks) | The most rigorous gate set we read. Its house rules match ours: no em dashes, no middle-dot meta lines, no invented numbers or testimonials, no eyebrows |
| [Impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0 | Started from Anthropic's frontend-design. Steering commands (`critique`, `polish`, `bolder`, `quieter`, `distill`, `typeset`, `delight`, `overdrive`), context files, an edit-time hook, and a `detect` CLI | **Our floor** (the detector) and **our best "add" pass** (the skill's `delight` and `overdrive`). Install the skill without the hook; never use its live mode, which runs an agent with permissions off |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | MIT | One skill that reads the brief, deals a direction, finds licensed stand-in photos and checks the result in a browser at several widths | Tested. Strong at a whole new page; it replaces a design instead of adding to one, and gives service and place businesses no effects. Its checker is a useful second opinion |
| [taste-skill-classics](https://github.com/Leonxlnx/taste-skill-classics) | MIT | The older variants (`high-end-visual-design`, `minimalist-ui`, `industrial-brutalist-ui`) | Mood-led portfolio heroes only (reported: best on a portfolio brief, weakest on landing pages) |
| [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | see the skill | Anthropic's official skill; the matching notebook on prompting for frontend aesthetics lives in [claude-cookbooks](https://github.com/anthropics/claude-cookbooks) | The baseline. Its restraint can look generic on a simple brief (reported) |
| [web-design-engineer](https://github.com/ConardLi/garden-skills/tree/main/skills/web-design-engineer) | MIT | A thinking method: a five-dial read of the brief, declare the system before code, an early draft, recipes anchored to real references (Aesop, MUJI, Monocle, Stripe Press, Apple, Rams, Pentagram), a critique rubric | Tested. Fast and it kept the page off every default, but nothing measures the result: pair it with a detector |
| [superdesign](https://github.com/superdesigndev/superdesign) | see the repo | An open-source design agent in the editor that explores several directions | Won a SaaS landing brief in a blind test (reported). Overkill for one page |
| [huashu-design](https://github.com/alchaincyf/huashu-design) | MIT | Chinese. Six candidates, pick three directions, many styles with specimens | Reference. "Six candidates, keep three" is a step worth stealing |
| [open-design](https://github.com/nexu-io/open-design) | Apache-2.0 | A whole local app that drives your coding agent, with a large DESIGN.md catalogue | Skip as a tool; mine the catalogue |
| [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | MIT | Kitchen sink of styles, palettes and pairings | Skip for expressive sites; it is a product-UI tool and scored low on expressive briefs (reported) |
| [MengTo/Skills](https://github.com/MengTo/Skills) | MIT | 120+ recipes (WebGL, GSAP, layouts), including a no-slop and an audit recipe | Mine single recipes. Some linked assets are paid |
| [ai-design-skills](https://github.com/elayadesign/ai-design-skills) | MIT | A landing-page skill with its design values in one editable block | A good teaching example of how to write a skill |
| [awesome-design-skills](https://github.com/bergside/awesome-design-skills) | MIT | Style presets by adjective (premium, refined, editorial) | **Skip.** An adjective preset is exactly what makes a page look templated |

---

## 4. Gates: tools that catch slop

| Tool | How it checks | Notes |
|---|---|---|
| Impeccable `detect` | Deterministic rules on files, folders or a URL; a URL renders in Chrome for contrast and tiny text; exits non-zero on findings | Our launch floor at 1280 and 390 wide. `--json` for scripts. A tell kept on purpose is waived with a written reason (an ignore comment allows a brand font) |
| Hallmark's linter | Static on HTML, CSS and the common frameworks; a render mode checks 8 widths | The most complete rule set: hero fit at 1280x800, at most about 80 words per 900 px window, section gaps, contrast, focus, reduced motion |
| [avoid-ai-design](https://github.com/funboy322/avoid-ai-design) | One zero-dependency script, three priority levels, optional edit hook | **The only one built around second-order defaults:** cream plus terracotta, near-black plus acid accent, tracked caps and mono labels, the accented word, 01/02/03, fake window dots, emerald |
| [slop-detect](https://github.com/ravidsrk/slop-detect) | Playwright CLI, MCP and web; design, copy and AI-search checks | New and ambitious. Worth one trial run |
| [pixelslop](https://github.com/gabelul/pixelslop) | Playwright, measures real pixels | Apache-2.0 |
| [design-slop-cop](https://github.com/AdrianKrebs/design-slop-cop) | Headless browser plus DOM, a labelled set of real sites | The study behind several tools. Good as a dataset |
| [vibecoded-design-tells](https://github.com/JCarterJohnson/vibecoded-design-tells) | A ranking of complaints mined from Reddit, plus a cleanup skill and a scanner, and text and code versions | Top complaints: framework defaults and "AI purple"; "they all look the same" comes up again and again |
| [gstack](https://github.com/garrytan/gstack) | A graded designer's-eye review of a live site that never edits, plus design and motion commands | A useful third opinion |
| [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) | Rules for focus, forms, motion and accessibility | A checklist to read, not a scanner |

**When the gates disagree** (they will): the detector you chose as the floor decides whether a page ships; any other
gate is a second opinion you read and may overrule with a reason. Do not chase two scores at once. In our test one
gate passed a page clean that another failed on its own taste (too few pictures, too little motion), and the first
gate flagged a marquee the second gate's own direction sheet had asked for.

---

## 5. Craft and motion layers

| Tool | Licence | Use |
|---|---|---|
| [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | MIT | **Our main animation engine since November 2026.** Find the animation opportunities, choreograph, review, improve, remove, mobile-native (tap flashes, 100vh, input zoom, safe areas), gestures, performance. Easing and duration tables, hit areas |
| [GSAP skills](https://github.com/greensock/gsap-skills) | MIT | GreenSock's official skills: core, timeline, ScrollTrigger, plugins, performance. Read before a scrub, a pin or a timeline |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | see the repo | Review-first passes over a page that exists: typography, layout, colour, interface review, teardown |
| [ibelick/ui-skills](https://github.com/ibelick/ui-skills) | see the repo | Baseline UI, motion performance, accessibility and metadata fixes, and a DESIGN.md generator |
| [charles-skills](https://github.com/LemonFace0309/charles-skills) | see the repo | Six UI skills (product-UI motion and loading states, polish, colour analysis, hero mockups). For a product UI, not a brochure site |
| [unslop](https://github.com/heydamir/unslop) | CC BY 4.0 (credit Damir Sokolovsky) | Turns an AI-looking screen into a designed one layer by layer: spacing, colour, icons, copy, type, layout, details, visuals, motion. It strips; see section 10 |
| [Lenis](https://github.com/darkroomengineering/lenis) | MIT | The smooth scroll. Desktop only in our kit, never with reduced motion ([18](18-3d-websites.md)) |
| [paper-design/shaders](https://github.com/paper-design/shaders) | Apache-2.0 | Zero-dependency canvas shaders. Grain on a solid surface is fine; aurora or mesh blobs behind text are a tell |

Skip the "awwwards animation" skills we found: React-first, magnetic cursors, unmaintained.

**The motion rules that travel with every page** (Emil's numbers, which match Hallmark's gates and Impeccable's
easing rule):

| What moves | Curve | Duration |
|---|---|---|
| Anything that answers the user (press, hover, open) | ease-out, `cubic-bezier(0.23, 1, 0.32, 1)` | press feedback 100 to 160 ms, small popovers 125 to 200 ms, dropdowns 150 to 250 ms |
| Things that move on their own | ease-in-out, `cubic-bezier(0.77, 0, 0.175, 1)` | drawers and modals 200 to 500 ms |
| Never | ease-in on UI, bounce, `transition: all` | UI motion stays under 300 ms |

Animate `transform` and `opacity` only, name the properties, respect `prefers-reduced-motion`, and the content is
visible without JavaScript. More in [05](05-motion.md).

---

## 6. Brand truth: describe the identity once, in a file every tool reads

| Tool | Use |
|---|---|
| [design.md](https://github.com/google-labs-code/design.md) | The format for describing a visual identity to coding agents. Impeccable, Hallmark and several design agents read a DESIGN.md: keep one per client, next to the site |
| [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | A large public collection of brand DESIGN.md files (cars, devices, software). None is fashion or hospitality. Read them to learn how a system is written, never to dress a client as another brand |
| [dembrandt](https://github.com/dembrandt/dembrandt) | One command pulls a site's tokens: logo, colours, type, borders |
| ibelick's `create-design-md` | Writes or updates a DESIGN.md from a repo or a public site without promoting accidental patterns into rules |

Why it matters for the gates: a detector flags a violet gradient or a serif display as a tell. If violet or that
serif is the client's real brand, the DESIGN.md is the written reason that makes the waiver honest.

---

## 7. Type: what reads defaulted, and what does not

From Hallmark's font list, the cleanest one we found (read the original for the full reasoning):

| Group | Faces |
|---|---|
| Banned as a default | Inter, Roboto, Open Sans, Lato, Poppins, Source Sans, Nunito, Montserrat, Raleway, Work Sans, DM Sans, Plus Jakarta Sans, system-ui, Arial, Helvetica; Merriweather, Lora and Georgia as body serif |
| Saturated, needs an argument | Playfair Display, Cormorant Garamond, DM Serif Display, Fraunces, Instrument Serif, Recoleta, Space Grotesk, Hubot Sans, Bebas Neue, Unbounded; Geist, Instrument Sans and Mona Sans as body |
| Unsaturated display, roman serif | EB Garamond, Cardo, Castoro, Piazzolla, Marcellus (Google Fonts); Gambetta, Recia (Fontshare) |
| Unsaturated display, high contrast | Gloock, Libre Bodoni, Besley (Google Fonts); Erode, Melodrama (Fontshare) |
| Body, sans | Hanken Grotesk, Figtree, Onest, Public Sans, Archivo (Google Fonts); Switzer, General Sans (Fontshare) |
| Body, serif | Newsreader, Source Serif 4, Literata, Spectral (Google Fonts); Sentient (Fontshare) |

"Banned as a default" means "not without a reason". A brand that already uses one of them keeps it, written down in
its DESIGN.md.

**Licences:**

- [Google Fonts](https://fonts.google.com/) are under the SIL Open Font License: self-host them freely.
- [Fontshare](https://www.fontshare.com/) is free for personal and commercial use under its own licence (a few faces
  are OFL). It is not open source: use the faces on a site, never redistribute the files in a repo.
- [Collletttivo](https://www.collletttivo.it/) is OFL with credit expected.
- Most "free luxury fonts" on download sites are personal-use only. Skip them.

---

## 8. What makes a page feel expensive, as rules you can check

From the gates and the craft skills, not from agency blog posts (which were thin and generic):

- **The client's own material first:** real photos of their work, their product, their numbers. No invented
  metrics, no logo walls, no made-up testimonials, no drawn illustration where a photo belongs.
- **Fewer words:** at most about 80 words per 900 px window at 1440 wide. A hero is a headline, one sentence and
  one action.
- **Space that varies:** section gaps of 120 px or more at 1440, never the same gap everywhere.
- **One accent,** under about 5% of any viewport. Neutrals tinted toward the main hue, never pure black or white.
- **Motion with restraint:** exponential ease-out, no bounce, no count-up numbers, not the same fade-up on every
  section, transform and opacity only.
- **Speed is part of premium:** the LCP and CLS budgets of [07](07-performance.md).

---

## 9. What happened when we ran the gates on real pages

**The detector on our own work gallery page** (live, ours, so we can say it): 88 findings at 1280 and 83 at 390,
about nine distinct issues. The AI tells: Inter was 75% of the text, a gradient-text span, three eyebrows over the
section titles, cards nested inside cards. The quality issues: 52 card headers set at 10 px (which also joined three
facts with middle dots), a grey on navy that failed contrast in nine places, a line-height of 1.2 on body questions.

**The detector inside the launch audit, on a client's service site** (12 pages, both widths, about 200 s for the
whole audit): an icon tile over every subheading, a violet gradient band, kickers over headings, a tracked-caps chip
in the hero. Each is defensible only if the brand says so, which is why the gates need a DESIGN.md.

**One brief, two methods.** A made-up builder, briefed without the word luxury:

| | web-design-engineer | taste-skill |
|---|---|---|
| How it was applied | Read the skill and followed it by hand: the five dials, one recipe, the declared system, the checklist | Its own scripts: a dealt direction, licensed photos found and credited, its own linter and inspector |
| Look | A heavy grotesque at about 15vw, one cobalt field, a site photo under the type, no cards, square corners | A full-screen sheet of 24 worksite frames with stage strips, one black text panel, white and blue |
| Its interactive moment | none (the recipe is type-led) | touching a frame lights its stage and names it; the contact form writes the message |
| Impeccable | 0 findings | 0 findings after removing an auto-scrolling marquee (Impeccable calls it a tell; taste's direction asked for it) |
| taste's own inspector | 4 fails on taste's house rules: a large lede counted as a long headline, only 2 pictures (it wants 4+), 3 moving elements (it wants 8+) | 0 fails after two rounds (the first found no dominant element on the first screen, text 12 px from the edge, 15 font sizes) |
| Time | about 25 minutes | about 60 minutes |

What the round taught:

- **The gates disagree, so pick one judge per job.** The detector is the floor for every page; taste's inspector is a
  second opinion when a page is built with taste.
- **taste-skill's scripts are its real value:** a dealt direction, honest credited pictures in minutes, and an
  inspector that measures margins, headline lines, focal point and font-size count at three widths.
- **web-design-engineer is a thinking method, not a pipeline:** quick, off every default, but nothing measures the
  result.

---

## 10. Adding versus stripping

Our finished sites passed every gate and still read generic. The owner's fix was always manual: add a creative detail
here and there. So we tested the tools that add, on copies of three finished client home pages (a vehicle importer, a
food producer, and a site that already moved a lot).

| Pass | What it did | Verdict |
|---|---|---|
| unslop | Removed eyebrows, glows, pills and looping motion | Less AI-looking, but quieter. It strips; it does not add |
| Impeccable `delight` + `overdrive` | A scroll-driven vehicle that drives the four import steps; the exact chat message shown on hover; photos that grow from the thumbnail. On the food site it found its own: the visitor's answer flies into the message | **The winner.** Closest to what the owner did by hand |
| Emil's motion skills | Press feedback, hover only with a mouse, no endless loops, no pop from zero, a menu that opens instead of appearing, one-shot arrows at decision points | Correct and mostly invisible hygiene. On a site that already moves a lot, it is the touch layer for phones. It also caught a live bug: a closing count-up that ended on the wrong number because it ran twice |

Neither Impeccable nor Emil removed a single AI tell (both kept the original's tells and added none). So on a real
site the order is:

```
unslop variant (on a copy)  ->  the owner picks what stays  ->  Impeccable delight / overdrive  ->  Emil touch layer  ->  the detector
```

Work on a copy, never on the live site, and put the variants side by side for the person who decides.

---

## 11. Evidence that exists (reported, none reproduced)

- **Happycapy Skill Arena:** one base model, three briefs (SaaS landing, designer portfolio, analytics dashboard),
  outputs anonymised and scored blind by two AI judges on five axes. frontend-design 8.0, design-taste-frontend 8.0,
  superdesign 8.0, Vercel guidelines 6.8, ui-ux-pro-max 6.7, high-end-visual-design 6.5 (8.5 on the portfolio, 5.0 on
  the landing page). Hallmark and Impeccable were not in it.
- **A CSDN test** (one product page, one shot each, AI-scored out of 100): frontend-design plus Impeccable 86, Taste
  86, frontend-design 84, ui-ux-pro-max 84, no skill plus Impeccable 84, ui-aesthetics 82, no skill 81.

The spread is small. The skill matters less than the material and the review pass. Nobody had published a test of
Hallmark against the others when we looked: your own pages are the right test bed.

---

## 12. Libraries, skills and services: seven "free 3D repos", judged

A popular carousel sold seven repos as "what agencies charge thousands for". We checked each one. Three of them are
not libraries at all, which is the whole lesson: judge each by what it costs to produce and whether the output can
live on a static site, not by its star count.

| Repo | What it really is | Cost model | Verdict |
|---|---|---|---|
| [Lenis](https://github.com/darkroomengineering/lenis) | Smooth scroll, about 5 KB gzip | kilobytes | **Ships.** The cheapest upgrade in perceived quality. Re-test anything sticky; skip it entirely with reduced motion |
| [GSAP](https://github.com/greensock/GSAP) + ScrollTrigger | Animation tied to scroll, about 45 KB together | kilobytes | **Ships when a section needs scrub.** Free with every plugin under its own licence |
| [three.js](https://github.com/mrdoob/three.js) | The engine under most of the rest, about 88 KB gzip before any scene | kilobytes | A trap as a default; right for one justified moment per page ([18](18-3d-websites.md)) |
| [PlayCanvas](https://github.com/playcanvas/engine) | A full WebGL/WebGPU game runtime | kilobytes, and a backlog | A configurator is a product, not a page. Whoever builds it owns it forever |
| [img2threejs](https://github.com/img2threejs/img2threejs) | An agent skill: one reference photo in, a procedural three.js model written as code out (pure standard-library Python, Apache-2.0) | tokens | **Worth trying** for a hard-surface object: the model is a few KB of code that lives in git |
| [threeui](https://github.com/MengTo/threeui) | A catalog of finished effects; the free edition is a subset, the full one is paid | kilobytes, a lot | A reference shelf. Each component is a whole showcase app in an iframe (`srcdoc`), its own menu bar and fonts included. Mountable with no React, but read how an effect works and rebuild it instead |
| [scroll-world](https://github.com/oso95/scroll-world) | A coding-agent plugin that generates AI video of a camera flight and scrubs it on scroll. Its own keywords call it a WebGL alternative | money on every build, paid per render, and heavy video on the page | No for a small-business site. If someone pays for one, quote the render bill plus revisions |

The pricing lesson survives even if you install none of them: the client pays for the judgement of which tool and
for having it running on their page, not for the library. That is also why a proposal describes the result, never
the machinery.

---

## 13. Keeping a reference library without copying anyone

- **Link, pin, never vendor.** Keep a list of the repos you follow with the commit you last read. A skill or rule
  file belongs to its author: read it at the source, quote a line with credit if you must, and never paste it into
  your own public repo. That is why this repo has no copy of any third-party skill.
- **Re-check weekly.** These tools change fast (several of the ones above rebuilt themselves between our first and
  second read). A small script that asks GitHub for each repo's latest commit and release is enough to know when to
  read again.
- **References become pictures.** A model cannot judge a site from a description: record it scrolling, cut it into a
  contact sheet, and look ([17](17-concept-and-creative-direction.md), section 7).
- **Galleries by industry, not by adjective.** [recent.design](https://recent.design/websites) and
  [Awwwards](https://www.awwwards.com/) filtered by industry beat "luxury website" lists, which are mostly agency
  marketing.
- **A reference is rebuilt, never copied:** our code, the client's photos and words.
- **A browser your agents can drive.** [playwright-cli](https://github.com/microsoft/playwright-cli) lets a coding
  agent or a subagent walk a site and take screenshots through short commands instead of an MCP, which costs fewer
  tokens.

**Outside the web, found on the way:** [remove-ai-design-slop](https://github.com/charlie947/remove-ai-design-slop)
(the tells that make a social graphic look AI-made) and [Kami](https://github.com/tw93/Kami) (layout rules so agents
export good PDF and PNG documents).

---

## Sources

- Every repo is linked where it is named. We read Hallmark's gates and font list, avoid-ai-design's rules and
  taste-skill's scripts ourselves; the verdicts and test numbers in sections 9, 10 and 12 are our own runs between
  September and November 2026.
- Happycapy Skill Arena and the CSDN skill comparison: reported, as summarised in section 11.
- Emil Kowalski's easing and duration tables: https://github.com/emilkowalski/skills
- Hallmark's font list: https://github.com/Nutlope/hallmark

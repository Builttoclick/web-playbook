// stage: Stage model, type as theatre. The headline's words rise once from behind a line mask (SplitText), and one
// chapter pins while its lines come in with the scroll (ScrollTrigger scrub). The pin is for wide screens with a
// mouse only (on phones the lines come in as the chapter passes, nothing holds the scroll), and its length is tied to
// the capped screen height, never '+=160%' (a crawler's 12,000 px window made that pin 19,000 px long). GSAP 3.15 (every plugin is free now)
// + Lenis. It drives this folder's front page (../index.html); copy it to any page whose material is words.
// No flash: an inline script in <head> adds html.intro (headline hidden, with a 2.5 s CSS fallback); this script
// removes it once the start state is set. Reduced motion: nothing moves, everything is visible.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced, smoothScroll, screenH } from '../../kit/scene.js';

const root = document.documentElement;
if (reduced) {
  root.classList.remove('intro');
} else {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const lenis = smoothScroll();
  if (lenis) lenis.on('scroll', ScrollTrigger.update);
  // split only after the web font is in: split lines measured on the fallback font break wrong
  document.fonts.ready.then(() => {
    const h1 = document.querySelector('[data-stage="title"]');
    if (h1) {
      const parts = SplitText.create(h1, { type: 'lines,words', mask: 'lines' });
      gsap.from(parts.words, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.07 });
    }
    root.classList.remove('intro');
    const chapter = document.querySelector('[data-stage="chapter"]');
    if (chapter) {
      gsap.matchMedia().add({ wide: '(min-width: 760px) and (pointer: fine)' }, ({ conditions: { wide } }) => {
        gsap.timeline({ scrollTrigger: {
          trigger: chapter, scrub: 0.6, pin: wide, invalidateOnRefresh: true,
          start: wide ? 'top top' : 'top 75%',
          end: wide ? () => `+=${Math.round(screenH() * 1.6)}` : 'bottom 65%',
        } }).from(chapter.querySelectorAll('li'), { autoAlpha: 0.08, y: 46, stagger: 0.55, ease: 'none' });
      });
    }
  });
}

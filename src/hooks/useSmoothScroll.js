import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

let instance = null;

/** The running Lenis instance on public pages (null when smooth scroll is off). */
export const getLenis = () => instance;

/** Jumps to the top of the page, through Lenis when it is running. */
export function scrollToTop() {
  if (instance) instance.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: "instant" });
}

/**
 * Smooth, inertia-based wheel/trackpad scrolling for the public pages (Lenis).
 * - Touch keeps the phone's own native momentum scroll (syncTouch off): it already
 *   feels smooth and faking it on phones adds input lag.
 * - Lenis is driven by GSAP's ticker so ScrollTrigger (scroll reveals) stays in sync.
 * - In-page anchor links (#how-it-works, …) glide there, stopping below the navbar
 *   (via the page's scroll-padding-top; an extra offset would double it).
 * - Nothing runs for people who prefer reduced motion.
 */
export default function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      // Lenis already honours the page's scroll-padding-top (the navbar height)
      anchors: true,
      // Areas that scroll on their own keep native scrolling
      prevent: (node) => Boolean(node.closest?.(".nx-sim-grid, .auth-layout, .nx-mobile-nav")),
    });
    instance = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      if (instance === lenis) instance = null;
    };
  }, []);
}

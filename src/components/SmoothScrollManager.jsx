import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../utils/gsapAnimations";

/**
 * Mengelola smooth scrolling global dengan Lenis yang tersinkronisasi dengan GSAP ticker & ScrollTrigger.
 * Otomatis menonaktifkan intersep scroll di dalam modal, drawer, dan elemen dengan [data-lenis-prevent].
 */
export default function SmoothScrollManager() {
   const location = useLocation();

   useEffect(() => {
      if (prefersReducedMotion()) return;

      const lenis = new Lenis({
         lerp: 0.1,
         smoothWheel: true,
         wheelMultiplier: 0.95,
         touchMultiplier: 1.4,
         prevent: (node) =>
            Boolean(
               node?.closest?.("[data-lenis-prevent], .overflow-y-auto, .overflow-auto")
            ),
      });

      window.__sakuinLenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);

      const updateLenis = (time) => {
         lenis.raf(time * 1000);
      };

      gsap.ticker.add(updateLenis);
      gsap.ticker.lagSmoothing(0);

      return () => {
         gsap.ticker.remove(updateLenis);
         lenis.destroy();
         delete window.__sakuinLenis;
      };
   }, []);

   useEffect(() => {
      if (window.__sakuinLenis) {
         window.__sakuinLenis.scrollTo(0, { immediate: true });
      } else {
         window.scrollTo(0, 0);
      }

      const timer = setTimeout(() => {
         ScrollTrigger.refresh();
      }, 150);

      return () => clearTimeout(timer);
   }, [location.pathname]);

   return null;
}

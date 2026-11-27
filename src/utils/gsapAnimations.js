import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
   if (typeof window === "undefined") return false;
   return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Hook GSAP untuk animasi angka berhitung (count-up) yang halus pada statistik nominal keuangan.
 */
export function useCountUp(targetValue, duration = 0.75) {
   const target = Number(targetValue) || 0;
   const [displayValue, setDisplayValue] = useState(target);
   const proxyRef = useRef({ value: target });
   const hasMountedRef = useRef(false);

   useEffect(() => {
      if (prefersReducedMotion()) {
         proxyRef.current.value = target;
         setDisplayValue(target);
         return;
      }

      // Pada render pertama jika target > 0, mulai dari 0 agar efek roll-up terasa
      if (!hasMountedRef.current) {
         hasMountedRef.current = true;
         proxyRef.current.value = 0;
      }

      const tween = gsap.to(proxyRef.current, {
         value: target,
         duration,
         ease: "power3.out",
         onUpdate: () => {
            setDisplayValue(Math.round(proxyRef.current.value));
         },
      });

      return () => {
         tween.kill();
      };
   }, [target, duration]);

   return displayValue;
}

/**
 * Menjalankan animasi reveal berbasis GSAP + ScrollTrigger dengan pembersihan gsap.context() yang aman.
 */
export function setupScrollReveal(containerEl, selector = "[data-gsap-reveal]", options = {}) {
   if (!containerEl || prefersReducedMotion()) return () => {};

   const {
      y = 22,
      duration = 0.55,
      stagger = 0.08,
      start = "top 90%",
   } = options;

   const ctx = gsap.context(() => {
      const elements = gsap.utils.toArray(selector, containerEl);
      if (!elements.length) return;

      elements.forEach((el, idx) => {
         gsap.fromTo(
            el,
            { autoAlpha: 0, y },
            {
               autoAlpha: 1,
               y: 0,
               duration,
               delay: Math.min(idx * stagger, 0.25),
               ease: "power3.out",
               clearProps: "transform,opacity,visibility",
               scrollTrigger: {
                  trigger: el,
                  start,
                  once: true,
               },
            }
         );
      });
   }, containerEl);

   return () => ctx.revert();
}

export { gsap, ScrollTrigger };

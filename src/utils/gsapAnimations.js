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
 * Langsung menampilkan nilai awal (instant hydration) dan menganimasikan perubahan nominal secara halus.
 */
export function useCountUp(targetValue, duration = 0.65) {
   const target = Number(targetValue) || 0;
   const [displayValue, setDisplayValue] = useState(target);
   const proxyRef = useRef({ value: target });

   useEffect(() => {
      if (prefersReducedMotion()) {
         proxyRef.current.value = target;
         setDisplayValue(target);
         return;
      }

      if (proxyRef.current.value === target) {
         setDisplayValue(target);
         return;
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
 * Elemen yang sudah terlihat di viewport saat render langsung tampil tanpa menunggu event scroll.
 */
export function setupScrollReveal(containerEl, selector = "[data-gsap-reveal]", options = {}) {
   if (!containerEl || prefersReducedMotion()) return () => {};

   const {
      y = 18,
      duration = 0.45,
      stagger = 0.06,
      start = "top 92%",
   } = options;

   const ctx = gsap.context(() => {
      const elements = gsap.utils.toArray(selector, containerEl);
      if (!elements.length) return;

      const viewportThreshold = (typeof window !== "undefined" ? window.innerHeight : 800) * 0.96;

      elements.forEach((el, idx) => {
         const rect = el.getBoundingClientRect();
         const alreadyInView = rect.top <= viewportThreshold;

         if (alreadyInView) {
            gsap.fromTo(
               el,
               { opacity: 0, y: Math.min(y, 12) },
               {
                  opacity: 1,
                  y: 0,
                  duration: Math.min(duration, 0.35),
                  delay: Math.min(idx * 0.04, 0.16),
                  ease: "power2.out",
                  clearProps: "transform,opacity",
               }
            );
         } else {
            gsap.fromTo(
               el,
               { opacity: 0, y },
               {
                  opacity: 1,
                  y: 0,
                  duration,
                  delay: Math.min(idx * stagger, 0.2),
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                  scrollTrigger: {
                     trigger: el,
                     start,
                     once: true,
                  },
               }
            );
         }
      });

      ScrollTrigger.refresh();
   }, containerEl);

   return () => ctx.revert();
}

export { gsap, ScrollTrigger };

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
   if (typeof window === "undefined") return false;
   return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Hook GSAP untuk animasi angka berhitung (count-up) yang presisi pada statistik nominal keuangan.
 * Langsung menampilkan nilai terhidrasi dari cache dan menganimasikan perubahan angka dengan durasi singkat.
 */
export function useCountUp(targetValue, duration = 0.55) {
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

export { gsap, ScrollTrigger };

import { useState, useEffect, useRef, useCallback } from "react";
import { Plus } from "lucide-react";
import { motion, useAnimation } from "framer-motion";

const STORAGE_KEY = "sakuin_fab_position";
const MARGIN = 14;

function getViewportBounds() {
   if (typeof window === "undefined") {
      return { minX: MARGIN, maxX: 300, minY: 68, maxY: 600, btnSize: 56, isMobile: false };
   }
   const w = window.innerWidth;
   const h = window.innerHeight;
   const isMobile = w < 768;
   const btnSize = isMobile ? 52 : 56;
   const maxX = Math.max(MARGIN, w - btnSize - MARGIN);
   const minY = isMobile ? 68 : 74;
   const bottomClearance = isMobile ? 94 : 24;
   const maxY = Math.max(minY, h - btnSize - bottomClearance);
   return { minX: MARGIN, maxX, minY, maxY, btnSize, isMobile, w };
}

function getInitialPosition() {
   const bounds = getViewportBounds();
   const fallback = {
      x: bounds.maxX,
      y: Math.max(bounds.minY, bounds.maxY - (bounds.isMobile ? 16 : 28)),
      side: "right",
   };
   if (typeof window === "undefined") return fallback;

   try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return fallback;
      const parsed = JSON.parse(saved);
      const isLeft = parsed.side === "left";
      const x = isLeft ? bounds.minX : bounds.maxX;
      const yVal = typeof parsed.y === "number" ? parsed.y : fallback.y;
      const y = Math.min(Math.max(yVal, bounds.minY), bounds.maxY);
      return { x, y, side: isLeft ? "left" : "right" };
   } catch {
      return fallback;
   }
}

export default function DraggableFAB({ onOpenQuickAdd }) {
   const [initialPos] = useState(getInitialPosition);
   const [isDragging, setIsDragging] = useState(false);
   const pointerDownPos = useRef({ x: 0, y: 0, time: 0 });
   const pointerHandledRef = useRef(false);
   const currentPos = useRef(initialPos);
   const buttonRef = useRef(null);
   const controls = useAnimation();

   const getBounds = useCallback(() => getViewportBounds(), []);

   const calculateSnap = useCallback(
      (x, y) => {
         const bounds = getBounds();
         const clampedY = Math.min(Math.max(y, bounds.minY), bounds.maxY);
         const isCloserToLeft = x + bounds.btnSize / 2 < bounds.w / 2;
         const targetX = isCloserToLeft ? bounds.minX : bounds.maxX;
         const side = isCloserToLeft ? "left" : "right";
         return { x: targetX, y: clampedY, side };
      },
      [getBounds]
   );

   useEffect(() => {
      currentPos.current = initialPos;
      controls.set({ x: initialPos.x, y: initialPos.y });

      const handleResize = () => {
         const b = getBounds();
         const nextX = currentPos.current.side === "left" ? b.minX : b.maxX;
         const nextY = Math.min(Math.max(currentPos.current.y, b.minY), b.maxY);
         const snap = { x: nextX, y: nextY, side: currentPos.current.side };
         currentPos.current = snap;
         controls.start({
            x: snap.x,
            y: snap.y,
            transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
         });
      };

      window.addEventListener("resize", handleResize);
      window.visualViewport?.addEventListener("resize", handleResize);
      return () => {
         window.removeEventListener("resize", handleResize);
         window.visualViewport?.removeEventListener("resize", handleResize);
      };
   }, [initialPos, getBounds, controls]);

   const handlePointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      try {
         e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
         // ignore unsupported pointer capture
      }

      pointerDownPos.current = {
         x: e.clientX,
         y: e.clientY,
         time: Date.now(),
         initialButtonX: currentPos.current.x,
         initialButtonY: currentPos.current.y,
         pointerId: e.pointerId,
         target: e.currentTarget,
      };
      setIsDragging(false);
   };

   const handlePointerMove = (e) => {
      if (!pointerDownPos.current.time) return;

      const deltaX = e.clientX - pointerDownPos.current.x;
      const deltaY = e.clientY - pointerDownPos.current.y;
      const distance = Math.hypot(deltaX, deltaY);

      if (distance > 8) {
         if (!isDragging) setIsDragging(true);

         const bounds = getBounds();
         const newX = Math.min(
            Math.max(pointerDownPos.current.initialButtonX + deltaX, 0),
            window.innerWidth - bounds.btnSize
         );
         const newY = Math.min(
            Math.max(pointerDownPos.current.initialButtonY + deltaY, bounds.minY),
            bounds.maxY
         );

         currentPos.current.x = newX;
         currentPos.current.y = newY;
         controls.set({ x: newX, y: newY });
      }
   };

   const handlePointerUp = (e) => {
      if (!pointerDownPos.current.time) return;

      const deltaX = e.clientX - pointerDownPos.current.x;
      const deltaY = e.clientY - pointerDownPos.current.y;
      const distance = Math.hypot(deltaX, deltaY);

      try {
         if (
            pointerDownPos.current.target &&
            pointerDownPos.current.pointerId !== undefined
         ) {
            pointerDownPos.current.target.releasePointerCapture(
               pointerDownPos.current.pointerId
            );
         }
      } catch {
         // ignore unsupported pointer capture
      }

      pointerDownPos.current.time = 0;
      pointerHandledRef.current = true;
      setTimeout(() => {
         pointerHandledRef.current = false;
      }, 120);

      if (distance <= 8) {
         setIsDragging(false);
         if (e.cancelable) {
            e.preventDefault();
         }
         e.stopPropagation();
         if (onOpenQuickAdd) {
            onOpenQuickAdd();
         }
         return;
      }

      const snap = calculateSnap(currentPos.current.x, currentPos.current.y);
      currentPos.current = snap;

      try {
         localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
      } catch (err) {
         console.warn("Failed to persist FAB position", err);
      }

      controls.start({
         x: snap.x,
         y: snap.y,
         transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
      });

      setTimeout(() => setIsDragging(false), 50);
   };

   return (
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
         <motion.button
            ref={buttonRef}
            initial={{ x: initialPos.x, y: initialPos.y }}
            animate={controls}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={(e) => {
               e.preventDefault();
               e.stopPropagation();
               if (!pointerHandledRef.current && !isDragging && onOpenQuickAdd) {
                  onOpenQuickAdd();
               }
            }}
            className={`pointer-events-auto absolute top-0 left-0 w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white shadow-lg border-2 border-[var(--color-surface)] flex items-center justify-center cursor-pointer select-none transition-shadow ${
               isDragging ? "shadow-xl scale-105" : ""
            }`}
            style={{
               touchAction: "none",
               userSelect: "none",
               WebkitUserSelect: "none",
               WebkitTouchCallout: "none",
            }}
            title="AssistiveTouch Catat Cepat — Geser ke sisi mana saja"
            aria-label="AssistiveTouch Catat Pengeluaran Cepat"
         >
            <span className="w-9 h-9 rounded-xl border border-white/25 bg-white/10 flex items-center justify-center pointer-events-none">
               <Plus size={22} className="stroke-[2.6]" />
            </span>
         </motion.button>
      </div>
   );
}

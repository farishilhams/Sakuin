/**
 * Sakuin Centralized Framer Motion Variants & Micro-Interactions
 * Mengacu pada kurva taste-skill: --m-ease-enter cubic-bezier(0.22, 1, 0.36, 1),
 * tanpa bounce atau overshoot berlebih.
 */

const EASE_ENTER = [0.22, 1, 0.36, 1];
const EASE_UI = [0.2, 0.8, 0.2, 1];

// Transisi halus antar rute / halaman (GPU-only, tanpa layout shift)
export const pageTransition = {
   initial: {
      opacity: 0,
      y: 6,
   },
   animate: {
      opacity: 1,
      y: 0,
      transition: {
         duration: 0.24,
         ease: EASE_ENTER,
      },
   },
   exit: {
      opacity: 0,
      transition: {
         duration: 0.14,
         ease: EASE_UI,
      },
   },
};

// Animasi kemunculan kartu / elemen individual
export const fadeSlideUp = {
   initial: { opacity: 0, y: 10 },
   animate: {
      opacity: 1,
      y: 0,
      transition: {
         duration: 0.32,
         ease: EASE_ENTER,
      },
   },
   exit: {
      opacity: 0,
      y: 6,
      transition: {
         duration: 0.16,
         ease: EASE_UI,
      },
   },
};

// Container untuk kemunculan bertahap list / baris data
export const staggerContainer = (staggerDelay = 0.03, delayChildren = 0.02) => ({
   initial: {},
   animate: {
      transition: {
         staggerChildren: staggerDelay,
         delayChildren,
      },
   },
});

export const staggerItem = {
   initial: { opacity: 0, y: 8 },
   animate: {
      opacity: 1,
      y: 0,
      transition: {
         duration: 0.26,
         ease: EASE_ENTER,
      },
   },
};

// Micro-Interaction: Tap & Hover sesuai taste-skill (tanpa overshoot)
export const tapScale = {
   scale: 0.985,
   y: 1,
   transition: { duration: 0.09, ease: EASE_UI },
};

export const tapScaleSubtle = {
   scale: 0.96,
   transition: { duration: 0.08, ease: EASE_UI },
};

export const hoverScale = {
   y: -1,
   transition: { duration: 0.15, ease: EASE_UI },
};

// Animasi Dropdown Menu (Navbar / Profil)
export const dropdownMenu = {
   initial: {
      opacity: 0,
      y: -6,
   },
   animate: {
      opacity: 1,
      y: 0,
      transition: {
         duration: 0.18,
         ease: EASE_ENTER,
      },
   },
   exit: {
      opacity: 0,
      y: -4,
      transition: {
         duration: 0.12,
         ease: EASE_UI,
      },
   },
};

// Animasi Bottom Sheet / Drawer Mobile (tanpa bounce)
export const drawerSpring = {
   initial: { y: "100%" },
   animate: {
      y: 0,
      transition: {
         duration: 0.28,
         ease: EASE_ENTER,
      },
   },
   exit: {
      y: "100%",
      transition: {
         duration: 0.2,
         ease: EASE_UI,
      },
   },
};

// Backdrop modal transparan
export const backdropFade = {
   initial: { opacity: 0 },
   animate: { opacity: 1, transition: { duration: 0.18, ease: EASE_UI } },
   exit: { opacity: 0, transition: { duration: 0.14, ease: EASE_UI } },
};

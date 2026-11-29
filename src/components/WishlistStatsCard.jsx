import React from "react";
import { motion } from "framer-motion";
import { Target, Coins } from "lucide-react";
import { useCountUp } from "../utils/gsapAnimations";

const WishlistStatsCard = ({ title, value, isPrice = false }) => {
   const Icon = isPrice ? Coins : Target;
   const animatedValue = useCountUp(value, 0.55);

   return (
      <motion.div
         initial={{ opacity: 0, y: 10 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
         className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 sm:p-6 flex-1 flex flex-col justify-between"
      >
         <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="text-[13px] font-medium text-[var(--color-ink-muted)]">
               {title}
            </h3>
            <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
               <Icon size={18} className="stroke-[2]" />
            </div>
         </div>

         <p className="font-semibold text-2xl sm:text-[26px] text-[var(--color-ink)] tabular-nums tracking-[-0.02em] font-mono">
            {isPrice ? `Rp ${Number(animatedValue || 0).toLocaleString("id-ID")}` : animatedValue}
         </p>
      </motion.div>
   );
};

export default WishlistStatsCard;
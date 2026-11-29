import { motion } from "framer-motion";
import { Target, Calculator } from "lucide-react";
import { useCountUp } from "../utils/gsapAnimations";

const WishlistStatsCard = ({ title, value, isPrice = false }) => {
   const Icon = isPrice ? Calculator : Target;
   const animatedValue = useCountUp(value, 0.55);

   return (
      <motion.div
         initial={{ opacity: 0, y: 8 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
         className={`${
            isPrice ? "panel-lit" : "ledger-card"
         } rounded-2xl p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4`}
      >
         <div className="flex items-center justify-between gap-3">
            <h3 className="text-[13px] font-medium text-[var(--color-ink-muted)]">
               {title}
            </h3>
            <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
               <Icon size={18} className="stroke-[2]" />
            </div>
         </div>

         <p className="font-semibold text-2xl sm:text-3xl text-[var(--color-ink)] tabular-nums tracking-[-0.02em] font-mono">
            {isPrice
               ? `Rp ${Number(animatedValue || 0).toLocaleString("id-ID")}`
               : `${animatedValue} item`}
         </p>
      </motion.div>
   );
};

export default WishlistStatsCard;

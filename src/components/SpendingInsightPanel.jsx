import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { PieChart } from "lucide-react";

const CATEGORY_SWATCH = {
   "Makanan & Minuman": { dot: "bg-[#0A5C64] dark:bg-[#4DB693]" },
   Transportasi: { dot: "bg-[#2B6CB0] dark:bg-[#63B3ED]" },
   Belanja: { dot: "bg-[#A8794A] dark:bg-[#C9A45A]" },
   Tagihan: { dot: "bg-[#C47612] dark:bg-[#E5A94C]" },
   Hiburan: { dot: "bg-[#2C7A7B] dark:bg-[#5FD1B8]" },
   Kesehatan: { dot: "bg-[#C83232] dark:bg-[#F06A6A]" },
   Pendidikan: { dot: "bg-[#4A7C59] dark:bg-[#74B489]" },
   "Kebutuhan Pribadi": { dot: "bg-[#526466] dark:bg-[#94A3A0]" },
   Lainnya: { dot: "bg-[#78716C] dark:bg-[#A8A29E]" },
};

export default function SpendingInsightPanel({ transactions = [], isLoading = false }) {
   const [hoveredCat, setHoveredCat] = useState(null);

   const breakdown = useMemo(() => {
      const now = new Date();
      const m = now.getMonth();
      const y = now.getFullYear();

      const totals = {};
      let grandTotal = 0;

      (transactions || []).forEach((tx) => {
         if ((tx.type || "expense") !== "expense") return;
         const d = new Date(tx.date);
         if (d.getMonth() !== m || d.getFullYear() !== y) return;
         const rawCat = tx.category === "Makanan" ? "Makanan & Minuman" : tx.category || "Lainnya";
         const amt = Number(tx.amount) || 0;
         if (amt <= 0) return;
         totals[rawCat] = (totals[rawCat] || 0) + amt;
         grandTotal += amt;
      });

      const items = Object.entries(totals)
         .map(([category, amount]) => ({
            category,
            amount,
            percent: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
            swatch: CATEGORY_SWATCH[category] || CATEGORY_SWATCH.Lainnya,
         }))
         .sort((a, b) => b.amount - a.amount);

      return { items, grandTotal };
   }, [transactions]);

   const activeItem =
      breakdown.items.find((i) => i.category === hoveredCat) || breakdown.items[0] || null;

   return (
      <section className="ledger-card rounded-2xl p-5 sm:p-6">
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[var(--color-border)]">
            <div className="flex items-center gap-2.5">
               <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                  <PieChart size={17} className="stroke-[2]" />
               </div>
               <div>
                  <h2 className="font-semibold text-base text-[var(--color-ink)] tracking-[-0.015em]">
                     Distribusi pengeluaran bulan ini
                  </h2>
                  <p className="text-xs text-[var(--color-ink-muted)]">
                     Proporsi kategori pengeluaran aktual berjalan
                  </p>
               </div>
            </div>

            {activeItem && !isLoading && (
               <div className="text-left sm:text-right">
                  <span className="text-xs text-[var(--color-ink-muted)] block">
                     {hoveredCat ? activeItem.category : `Terbesar: ${activeItem.category}`}
                  </span>
                  <span className="font-mono text-sm font-semibold text-[var(--color-ink)] tabular-nums">
                     {activeItem.percent.toFixed(1)}% · Rp {activeItem.amount.toLocaleString("id-ID")}
                  </span>
               </div>
            )}
         </div>

         {isLoading ? (
            <div className="pt-4 space-y-3">
               <div className="h-3.5 w-full rounded-full bg-[var(--color-surface-subtle)] animate-pulse" />
               <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="h-10 rounded-xl bg-[var(--color-surface-subtle)] animate-pulse" />
                  <div className="h-10 rounded-xl bg-[var(--color-surface-subtle)] animate-pulse" />
                  <div className="h-10 rounded-xl bg-[var(--color-surface-subtle)] animate-pulse" />
               </div>
            </div>
         ) : breakdown.items.length === 0 ? (
            <div className="py-6 text-center text-sm text-[var(--color-ink-muted)]">
               Belum ada pengeluaran tercatat pada bulan ini untuk dianalisis.
            </div>
         ) : (
            <div className="pt-4 space-y-4">
               {/* Segmented horizontal bar */}
               <div
                  className="h-3.5 w-full rounded-full bg-[var(--color-surface-subtle)] overflow-hidden flex gap-0.5 p-0.5"
                  role="img"
                  aria-label="Diagram proporsi pengeluaran per kategori"
               >
                  {breakdown.items.map((item, idx) => {
                     const isMuted = hoveredCat && hoveredCat !== item.category;
                     return (
                        <motion.button
                           key={item.category}
                           type="button"
                           initial={{ scaleX: 0 }}
                           animate={{ scaleX: 1, opacity: isMuted ? 0.35 : 1 }}
                           transition={{
                              scaleX: { delay: idx * 0.04, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                              opacity: { duration: 0.15 },
                           }}
                           style={{
                              width: `${Math.max(item.percent, 3)}%`,
                              transformOrigin: "left",
                           }}
                           onMouseEnter={() => setHoveredCat(item.category)}
                           onMouseLeave={() => setHoveredCat(null)}
                           onFocus={() => setHoveredCat(item.category)}
                           onBlur={() => setHoveredCat(null)}
                           className={`h-full rounded-full cursor-pointer transition-opacity ${item.swatch.dot}`}
                           title={`${item.category}: ${item.percent.toFixed(1)}% (Rp ${item.amount.toLocaleString("id-ID")})`}
                           aria-label={`${item.category} ${item.percent.toFixed(1)} persen`}
                        />
                     );
                  })}
               </div>

               {/* Interactive Category Legend */}
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5">
                  {breakdown.items.slice(0, 6).map((item) => {
                     const isActive = hoveredCat === item.category;
                     return (
                        <button
                           key={item.category}
                           type="button"
                           onMouseEnter={() => setHoveredCat(item.category)}
                           onMouseLeave={() => setHoveredCat(null)}
                           onFocus={() => setHoveredCat(item.category)}
                           onBlur={() => setHoveredCat(null)}
                           className={`w-full flex items-center justify-between py-2 px-2.5 rounded-lg transition-colors text-left cursor-pointer ${
                              isActive ? "bg-[var(--color-surface-subtle)]" : "hover:bg-[var(--color-surface-subtle)]/60"
                           }`}
                        >
                           <div className="flex items-center gap-2 min-w-0">
                              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.swatch.dot}`} />
                              <span className="text-xs sm:text-[13px] font-medium text-[var(--color-ink)] truncate">
                                 {item.category}
                              </span>
                           </div>
                           <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums text-xs">
                              <span className="text-[var(--color-ink-muted)]">
                                 {Math.round(item.percent)}%
                              </span>
                              <span className="font-semibold text-[var(--color-ink)]">
                                 Rp {item.amount.toLocaleString("id-ID")}
                              </span>
                           </div>
                        </button>
                     );
                  })}
               </div>
            </div>
         )}
      </section>
   );
}

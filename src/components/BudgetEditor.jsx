import { useState, useEffect } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";
import { Check, SlidersHorizontal, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const BudgetEditor = ({
   budgets,
   setBudgets,
   actualSpending = {},
   monthlyIncome,
   isLoadingEditor = false,
}) => {
   const [editBudgets, setEditBudgets] = useState(() => budgets || []);
   const [loading, setLoading] = useState(false);

   useEffect(() => {
      setEditBudgets(budgets || []);
   }, [budgets]);

   const handleChange = (category, value) => {
      const parsedVal = isNaN(value) ? 0 : Math.max(0, value);
      setEditBudgets((prev) =>
         prev.map((b) =>
            b.category === category ? { ...b, budget: parsedVal } : b
         )
      );
   };

   const totalBudget = editBudgets.reduce((sum, item) => sum + (item.budget || 0), 0);
   const incomeAmount = monthlyIncome?.amount || 0;
   const deltaBudget = incomeAmount - totalBudget;

   const handleSave = async () => {
      if (monthlyIncome !== undefined && monthlyIncome !== null) {
         if (totalBudget !== incomeAmount) {
            toast.error("Total alokasi anggaran harus sama dengan pemasukan bulanan");
            return;
         }
      }

      setLoading(true);
      try {
         await Promise.all(
            editBudgets.map((budget) =>
               api.put(`/budgets/${budget._id}`, { budget: budget.budget })
            )
         );
         setBudgets(editBudgets);
         toast.success("Alokasi anggaran berhasil diperbarui");
      } catch (error) {
         console.error("Error updating budget", error);
         toast.error("Gagal menyimpan alokasi anggaran");
      } finally {
         setLoading(false);
      }
   };

   if (isLoadingEditor) {
      return (
         <div className="ledger-card rounded-2xl p-6">
            <div className="animate-pulse space-y-4">
               <div className="h-6 bg-[var(--color-surface-subtle)] w-48 rounded-md mb-6" />
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                     <div
                        key={i}
                        className="h-36 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                     />
                  ))}
               </div>
            </div>
         </div>
      );
   }

   return (
      <section className="ledger-card rounded-2xl p-6 flex flex-col justify-between h-full">
         <div>
            <div className="flex items-start gap-3 pb-4 mb-5 border-b border-[var(--color-border)]">
               <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                  <SlidersHorizontal size={18} className="stroke-[2]" />
               </div>
               <div>
                  <h2 className="font-semibold text-base sm:text-lg text-[var(--color-ink)] tracking-[-0.015em] leading-tight">
                     Alokasi anggaran per kategori
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[var(--color-ink-muted)] mt-1">
                     Bagi batas pengeluaran bulanan untuk enam pos utama
                  </p>
               </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
               {editBudgets.map((item) => {
                  const spending =
                     item.category === "Makanan"
                        ? (actualSpending["Makanan"] || 0) +
                          (actualSpending["Makanan & Minuman"] || 0)
                        : actualSpending[item.category] || 0;
                  const budget = item.budget || 0;
                  const actualRatio = budget > 0 ? (spending / budget) * 100 : 0;

                  const isOver = spending > budget && budget > 0;
                  const isNear = spending >= budget * 0.8 && !isOver && budget > 0;

                  const progressColor = isOver
                     ? "bg-[var(--color-danger)]"
                     : isNear
                     ? "bg-[var(--color-warning)]"
                     : "bg-[var(--color-accent)]";

                  const badgeStyle = isOver
                     ? "bg-rose-500/10 text-[var(--color-danger)] border-rose-500/20"
                     : isNear
                     ? "bg-amber-500/10 text-[var(--color-warning)] border-amber-500/20"
                     : "bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent)]/20";

                  return (
                     <div
                        key={item._id}
                        className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl p-4 flex flex-col justify-between"
                     >
                        <div>
                           <div className="flex items-center justify-between gap-2 mb-2.5">
                              <span className="font-semibold text-[13px] text-[var(--color-ink)]">
                                 {item.category}
                              </span>
                              {budget > 0 && (
                                 <span className="text-xs font-mono font-semibold tabular-nums text-[var(--color-ink-muted)]">
                                    {Math.round(actualRatio)}%
                                 </span>
                              )}
                           </div>

                           <div className="mb-3">
                              <label className="text-xs font-medium text-[var(--color-ink-muted)] block mb-1">
                                 Target alokasi
                              </label>
                              <div className="relative">
                                 <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-medium text-[var(--color-ink-muted)]">
                                    Rp
                                 </span>
                                 <input
                                    type="number"
                                    value={item.budget}
                                    onChange={(e) =>
                                       handleChange(
                                          item.category,
                                          parseFloat(e.target.value) || 0
                                       )
                                    }
                                    aria-label={`Target alokasi ${item.category}`}
                                    className="w-full min-h-[38px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] rounded-lg text-xs sm:text-sm py-1.5 pl-8 pr-2.5 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-colors"
                                 />
                              </div>
                           </div>

                           <div className="flex items-center justify-between text-xs mb-2">
                              <span className="text-[var(--color-ink-muted)]">Aktual</span>
                              <span className="font-mono font-semibold tabular-nums text-[var(--color-ink)]">
                                 Rp {Number(spending).toLocaleString("id-ID")}
                              </span>
                           </div>

                           <div className="h-2 w-full bg-[var(--color-surface-subtle)] rounded-full overflow-hidden mb-3">
                              <motion.div
                                 initial={{ width: 0 }}
                                 animate={{ width: `${Math.min(100, actualRatio)}%` }}
                                 transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                                 className={`h-full rounded-full ${progressColor}`}
                              />
                           </div>
                        </div>

                        {budget > 0 ? (
                           <div
                              className={`text-xs font-medium border rounded-lg px-2.5 py-1 flex items-center justify-between ${badgeStyle}`}
                           >
                              <span>
                                 {isOver
                                    ? "Melebihi batas"
                                    : isNear
                                    ? "Mendekati batas"
                                    : "Aman"}
                              </span>
                              <span className="font-mono font-semibold tabular-nums">
                                 {isOver
                                    ? `+${Math.round(actualRatio - 100)}%`
                                    : `${Math.round(100 - actualRatio)}% sisa`}
                              </span>
                           </div>
                        ) : (
                           <div className="text-xs border border-dashed border-[var(--color-border)] text-[var(--color-ink-muted)] rounded-lg px-2 py-1 text-center">
                              Belum ditetapkan
                           </div>
                        )}
                     </div>
                  );
               })}
            </div>
         </div>

         <div className="mt-5 pt-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
               <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--color-ink-muted)] font-medium">
                     Total alokasi:
                  </span>
                  <span className="font-semibold text-sm sm:text-base text-[var(--color-ink)] font-mono tabular-nums">
                     Rp {Number(totalBudget).toLocaleString("id-ID")}
                  </span>
               </div>
               {incomeAmount > 0 && (
                  <p
                     className={`text-xs font-mono tabular-nums ${
                        deltaBudget === 0
                           ? "text-[var(--color-accent)]"
                           : "text-[var(--color-warning)]"
                     }`}
                  >
                     {deltaBudget === 0
                        ? "Seimbang dengan pemasukan bulanan"
                        : deltaBudget > 0
                        ? `Sisa belum dialokasikan: Rp ${deltaBudget.toLocaleString("id-ID")}`
                        : `Melebihi pemasukan: Rp ${Math.abs(deltaBudget).toLocaleString("id-ID")}`}
                  </p>
               )}
            </div>

            <button
               type="button"
               onClick={handleSave}
               disabled={loading}
               className="btn-tactile min-h-[42px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium text-sm disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer"
            >
               {loading ? (
                  <>
                     <Loader2 size={15} className="animate-spin" />
                     <span>Menyimpan...</span>
                  </>
               ) : (
                  <>
                     <Check size={15} className="stroke-[2.2]" />
                     <span>Simpan alokasi</span>
                  </>
               )}
            </button>
         </div>
      </section>
   );
};

export default BudgetEditor;

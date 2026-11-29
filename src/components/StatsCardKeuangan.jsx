import { motion } from "framer-motion";
import { PiggyBank, ArrowDownRight, Wallet } from "lucide-react";
import { useCountUp } from "../utils/gsapAnimations";

const StatsCardKeuangan = ({
   budgets,
   actualSpending,
   monthlyIncome,
   totalIncomeRealtime = 0,
   isLoading = false,
}) => {
   const totalBudget = (budgets || []).reduce(
      (sum, item) => sum + (item.budget || 0),
      0
   );

   const totalSpending = Object.values(actualSpending || {}).reduce(
      (sum, val) => sum + (val || 0),
      0
   );

   const incomeAmount = monthlyIncome?.amount || 0;
   const remainingBalance = incomeAmount - totalSpending;

   const animatedBalance = useCountUp(isLoading ? 0 : remainingBalance, 0.55);
   const animatedIncome = useCountUp(isLoading ? 0 : incomeAmount, 0.55);
   const animatedRealtime = useCountUp(isLoading ? 0 : totalIncomeRealtime, 0.55);
   const animatedSpending = useCountUp(isLoading ? 0 : totalSpending, 0.55);
   const animatedBudget = useCountUp(isLoading ? 0 : totalBudget, 0.55);

   const spendRatio =
      incomeAmount > 0 ? Math.min(100, Math.round((totalSpending / incomeAmount) * 100)) : 0;
   const allocRatio =
      incomeAmount > 0 ? Math.round((totalBudget / incomeAmount) * 100) : 0;
   const isOverIncome = remainingBalance < 0;

   return (
      <section
         aria-label="Ringkasan Saldo dan Anggaran"
         className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
         {/* Asymmetric Focal Balance Card (7 Columns on Desktop) */}
         <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 panel-lit rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
         >
            <div className="flex items-start justify-between gap-4">
               <div className="space-y-1.5">
                  <span className="text-[13px] font-medium text-[var(--color-ink-muted)] block">
                     Sisa uang saku bulan ini
                  </span>

                  {isLoading ? (
                     <div className="h-10 bg-[var(--color-surface)]/70 animate-pulse rounded-xl w-56 my-1" />
                  ) : (
                     <p
                        className={`font-mono font-semibold text-3xl sm:text-4xl tracking-[-0.03em] tabular-nums ${
                           isOverIncome
                              ? "text-[var(--color-danger)]"
                              : "text-[var(--color-ink)]"
                        }`}
                     >
                        Rp {Number(animatedBalance || 0).toLocaleString("id-ID")}
                     </p>
                  )}
               </div>

               <div className="w-10 h-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                  <Wallet size={19} className="stroke-[2]" />
               </div>
            </div>

            {/* Utilization Gauge */}
            <div className="space-y-2">
               <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--color-ink-muted)] font-medium">
                     Pemakaian dari pemasukan bulanan
                  </span>
                  <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                     {spendRatio}% terpakai
                  </span>
               </div>
               <div className="h-2.5 w-full rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden">
                  <motion.div
                     initial={{ width: 0 }}
                     animate={{ width: `${spendRatio}%` }}
                     transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                     className={`h-full rounded-full ${
                        isOverIncome
                           ? "bg-[var(--color-danger)]"
                           : spendRatio >= 80
                           ? "bg-[var(--color-warning)]"
                           : "bg-[var(--color-accent)]"
                     }`}
                  />
               </div>
            </div>

            {/* Clean Cashflow Strip */}
            <div className="pt-4 border-t border-[var(--color-border)] grid grid-cols-2 sm:grid-cols-3 gap-4">
               <div>
                  <span className="text-xs text-[var(--color-ink-muted)] block mb-0.5">
                     Pemasukan bulanan
                  </span>
                  {isLoading ? (
                     <div className="h-5 bg-[var(--color-surface)]/70 animate-pulse rounded w-28" />
                  ) : (
                     <span className="font-mono font-semibold text-sm sm:text-base text-[var(--color-ink)] tabular-nums">
                        Rp {Number(animatedIncome || 0).toLocaleString("id-ID")}
                     </span>
                  )}
               </div>

               <div>
                  <span className="text-xs text-[var(--color-ink-muted)] block mb-0.5">
                     Total pengeluaran
                  </span>
                  {isLoading ? (
                     <div className="h-5 bg-[var(--color-surface)]/70 animate-pulse rounded w-28" />
                  ) : (
                     <span className="font-mono font-semibold text-sm sm:text-base text-[var(--color-danger)] tabular-nums">
                        Rp {Number(animatedSpending || 0).toLocaleString("id-ID")}
                     </span>
                  )}
               </div>

               <div className="col-span-2 sm:col-span-1">
                  <span className="text-xs text-[var(--color-ink-muted)] block mb-0.5">
                     Pemasukan ekstra
                  </span>
                  {isLoading ? (
                     <div className="h-5 bg-[var(--color-surface)]/70 animate-pulse rounded w-24" />
                  ) : (
                     <span className="font-mono font-semibold text-sm sm:text-base text-[var(--color-accent)] tabular-nums">
                        + Rp {Number(animatedRealtime || 0).toLocaleString("id-ID")}
                     </span>
                  )}
               </div>
            </div>
         </motion.div>

         {/* Twin Secondary KPI Stack (5 Columns on Desktop) */}
         <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            {/* Total Pengeluaran Aktual */}
            <motion.div
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.05, duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
               className="ledger-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-3"
            >
               <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[13px] font-medium text-[var(--color-ink-muted)]">
                     Total pengeluaran bulan ini
                  </h3>
                  <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-danger)] flex items-center justify-center shrink-0">
                     <ArrowDownRight size={18} className="stroke-[2]" />
                  </div>
               </div>

               {isLoading ? (
                  <div className="h-8 bg-[var(--color-surface-subtle)] animate-pulse rounded-lg w-40" />
               ) : (
                  <p className="font-mono font-semibold text-2xl text-[var(--color-ink)] tabular-nums tracking-[-0.02em]">
                     Rp {Number(animatedSpending || 0).toLocaleString("id-ID")}
                  </p>
               )}

               <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-between text-xs">
                  <span className="text-[var(--color-ink-muted)]">Sisa dari plafon</span>
                  <span
                     className={`font-mono font-semibold tabular-nums ${
                        isOverIncome
                           ? "text-[var(--color-danger)]"
                           : "text-[var(--color-accent)]"
                     }`}
                  >
                     Rp {Number(animatedBalance || 0).toLocaleString("id-ID")}
                  </span>
               </div>
            </motion.div>

            {/* Total Alokasi Anggaran */}
            <motion.div
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.1, duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
               className="ledger-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-3"
            >
               <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[13px] font-medium text-[var(--color-ink-muted)]">
                     Total alokasi anggaran
                  </h3>
                  <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                     <PiggyBank size={18} className="stroke-[2]" />
                  </div>
               </div>

               {isLoading ? (
                  <div className="h-8 bg-[var(--color-surface-subtle)] animate-pulse rounded-lg w-40" />
               ) : (
                  <p className="font-mono font-semibold text-2xl text-[var(--color-ink)] tabular-nums tracking-[-0.02em]">
                     Rp {Number(animatedBudget || 0).toLocaleString("id-ID")}
                  </p>
               )}

               <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-between text-xs">
                  <span className="text-[var(--color-ink-muted)]">Rasio terhadap pemasukan</span>
                  <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                     {allocRatio}% dialokasikan
                  </span>
               </div>
            </motion.div>
         </div>
      </section>
   );
};

export default StatsCardKeuangan;

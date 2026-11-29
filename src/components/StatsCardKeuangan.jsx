import React from "react";
import PropTypes from "prop-types";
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
   const totalBudget = (budgets || []).reduce((sum, item) => sum + (item.budget || 0), 0);
   const totalSpending = Object.values(actualSpending || {}).reduce(
      (sum, val) => sum + (val || 0),
      0
   );

   const incomeAmount = monthlyIncome?.amount || 0;
   const remainingBalance = incomeAmount - totalSpending;
   const budgetRemaining = totalBudget - totalSpending;
   const zeroBasedDelta = incomeAmount - totalBudget;

   const spendRatio =
      incomeAmount > 0 ? Math.min(100, (totalSpending / incomeAmount) * 100) : 0;
   const budgetUsageRatio =
      totalBudget > 0 ? Math.round((totalSpending / totalBudget) * 100) : 0;

   const animRemaining = useCountUp(isLoading ? 0 : remainingBalance, 0.55);
   const animIncome = useCountUp(isLoading ? 0 : incomeAmount, 0.55);
   const animBudget = useCountUp(isLoading ? 0 : totalBudget, 0.55);
   const animSpending = useCountUp(isLoading ? 0 : totalSpending, 0.55);
   const animBudgetRem = useCountUp(isLoading ? 0 : budgetRemaining, 0.55);
   const animExtraIncome = useCountUp(isLoading ? 0 : totalIncomeRealtime, 0.55);

   return (
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
         {/* Primary Lit Balance Focal Card (6 cols) */}
         <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 panel-lit rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5"
         >
            <div>
               <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-[13px] font-medium text-[var(--color-ink-muted)]">
                     Sisa uang saku aktual
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                     <Wallet size={17} className="stroke-[2]" />
                  </div>
               </div>

               {isLoading ? (
                  <div className="h-10 bg-[var(--color-surface)] animate-pulse rounded-xl w-3/5 my-2" />
               ) : (
                  <p
                     className={`font-mono font-semibold text-3xl sm:text-4xl tabular-nums tracking-[-0.03em] ${
                        remainingBalance < 0 ? "text-[var(--color-danger)]" : "text-[var(--color-ink)]"
                     }`}
                  >
                     Rp {Number(animRemaining || 0).toLocaleString("id-ID")}
                  </p>
               )}

               {/* Cashflow Burn Meter */}
               <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                     <span className="text-[var(--color-ink-muted)] font-medium">
                        Rasio pemakaian terhadap pemasukan
                     </span>
                     <span className="font-mono font-semibold tabular-nums text-[var(--color-ink)]">
                        {incomeAmount > 0 ? `${Math.round(spendRatio)}%` : "0%"}
                     </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden">
                     <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: Math.min(1, spendRatio / 100) }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformOrigin: "left" }}
                        className={`h-full rounded-full ${
                           remainingBalance < 0
                              ? "bg-[var(--color-danger)]"
                              : spendRatio >= 80
                              ? "bg-[var(--color-warning)]"
                              : "bg-[var(--color-accent)]"
                        }`}
                     />
                  </div>
               </div>
            </div>

            {/* Bottom Split Summary Row */}
            <div className="pt-4 border-t border-[var(--color-border)] grid grid-cols-2 gap-4 text-xs">
               <div>
                  <span className="text-[var(--color-ink-muted)] block mb-0.5">
                     Plafon pemasukan bulan ini
                  </span>
                  <span className="font-mono font-semibold text-sm text-[var(--color-ink)] tabular-nums">
                     Rp {Number(animIncome || 0).toLocaleString("id-ID")}
                  </span>
               </div>
               <div className="text-right">
                  <span className="text-[var(--color-ink-muted)] block mb-0.5">
                     Pemasukan jurnal tambahan
                  </span>
                  <span className="font-mono font-semibold text-sm text-[var(--color-accent)] tabular-nums">
                     +Rp {Number(animExtraIncome || 0).toLocaleString("id-ID")}
                  </span>
               </div>
            </div>
         </motion.div>

         {/* Companion Ledger Cards (6 cols -> 2 balanced cards) */}
         <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
            {/* Card: Total Anggaran Dialokasikan */}
            <motion.div
               initial={{ opacity: 0, y: 12 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
               className="ledger-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
            >
               <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                     <h3 className="text-[13px] font-medium text-[var(--color-ink-muted)]">
                        Total anggaran dialokasikan
                     </h3>
                     <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                        <PiggyBank size={17} className="stroke-[2]" />
                     </div>
                  </div>

                  {isLoading ? (
                     <div className="h-8 bg-[var(--color-surface-subtle)] animate-pulse rounded-lg w-3/4 my-1.5" />
                  ) : (
                     <p className="font-mono font-semibold text-2xl sm:text-[26px] text-[var(--color-ink)] tabular-nums tracking-[-0.02em]">
                        Rp {Number(animBudget || 0).toLocaleString("id-ID")}
                     </p>
                  )}
               </div>

               <div className="mt-4 pt-3.5 border-t border-[var(--color-border)] flex items-center justify-between text-xs gap-2">
                  <span className="text-[var(--color-ink-muted)] font-medium">
                     Status zero-based
                  </span>
                  <span
                     className={`font-mono font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                        zeroBasedDelta === 0
                           ? "text-[var(--color-accent)]"
                           : zeroBasedDelta < 0
                           ? "text-[var(--color-danger)]"
                           : "text-[var(--color-warm)]"
                     }`}
                  >
                     {zeroBasedDelta === 0
                        ? "Pas 100%"
                        : zeroBasedDelta > 0
                        ? `Sisa Rp ${zeroBasedDelta.toLocaleString("id-ID")}`
                        : `Lebih Rp ${Math.abs(zeroBasedDelta).toLocaleString("id-ID")}`}
                  </span>
               </div>
            </motion.div>

            {/* Card: Total Pengeluaran Aktual */}
            <motion.div
               initial={{ opacity: 0, y: 12 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.12, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
               className="ledger-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
            >
               <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                     <h3 className="text-[13px] font-medium text-[var(--color-ink-muted)]">
                        Total pengeluaran aktual
                     </h3>
                     <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-danger)] flex items-center justify-center shrink-0">
                        <ArrowDownRight size={17} className="stroke-[2]" />
                     </div>
                  </div>

                  {isLoading ? (
                     <div className="h-8 bg-[var(--color-surface-subtle)] animate-pulse rounded-lg w-3/4 my-1.5" />
                  ) : (
                     <p className="font-mono font-semibold text-2xl sm:text-[26px] text-[var(--color-ink)] tabular-nums tracking-[-0.02em]">
                        Rp {Number(animSpending || 0).toLocaleString("id-ID")}
                     </p>
                  )}
               </div>

               <div className="mt-4 pt-3.5 border-t border-[var(--color-border)] flex items-center justify-between text-xs gap-2">
                  <span className="text-[var(--color-ink-muted)] font-medium">
                     Sisa budget ({budgetUsageRatio}%)
                  </span>
                  <span
                     className={`font-mono font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                        budgetRemaining >= 0 ? "text-[var(--color-accent)]" : "text-[var(--color-danger)]"
                     }`}
                  >
                     Rp {Number(animBudgetRem || 0).toLocaleString("id-ID")}
                  </span>
               </div>
            </motion.div>
         </div>
      </section>
   );
};

StatsCardKeuangan.propTypes = {
   budgets: PropTypes.array,
   actualSpending: PropTypes.object,
   monthlyIncome: PropTypes.object,
   totalIncomeRealtime: PropTypes.number,
   isLoading: PropTypes.bool,
};

export default StatsCardKeuangan;

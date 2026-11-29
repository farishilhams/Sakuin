import React from "react";
import { motion } from "framer-motion";
import { PiggyBank, ArrowDownRight, Wallet } from "lucide-react";
import { useCountUp } from "../utils/gsapAnimations";

const cardVariants = {
   hidden: { opacity: 0, y: 10 },
   visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
   }),
};

const StatsCard = ({
   index = 0,
   icon: Icon,
   iconColor = "text-[var(--color-accent)]",
   iconBg = "bg-[var(--color-surface-subtle)]",
   title,
   value,
   isLoading = false,
   additionalInfo = null,
}) => {
   const animatedValue = useCountUp(isLoading ? 0 : value, 0.55);
   const animatedAdditional = useCountUp(
      isLoading || !additionalInfo ? 0 : additionalInfo.value,
      0.55
   );

   return (
      <motion.div
         custom={index}
         initial="hidden"
         animate="visible"
         variants={cardVariants}
         className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden"
      >
         <div>
            <div className="flex items-center justify-between gap-3 mb-4">
               <h3 className="text-[13px] font-medium text-[var(--color-ink-muted)]">
                  {title}
               </h3>
               <div className={`w-9 h-9 rounded-xl border border-[var(--color-border)] ${iconBg} ${iconColor} flex items-center justify-center shrink-0`}>
                  <Icon size={18} className="stroke-[2]" />
               </div>
            </div>

            {isLoading ? (
               <div className="h-8 bg-[var(--color-surface-subtle)] animate-pulse rounded-lg w-3/4 my-1.5" />
            ) : (
               <p className="font-mono font-semibold text-2xl sm:text-[26px] text-[var(--color-ink)] tabular-nums tracking-[-0.02em]">
                  Rp {Number(animatedValue || 0).toLocaleString("id-ID")}
               </p>
            )}
         </div>

         {additionalInfo && (
            <div className="mt-4 pt-3.5 border-t border-[var(--color-border)] flex items-center justify-between text-xs gap-2">
               <span className="text-[var(--color-ink-muted)] font-medium">
                  {additionalInfo.label}
               </span>
               <span
                  className={`font-mono font-semibold tabular-nums ${
                     additionalInfo.value >= 0
                        ? "text-[var(--color-accent)]"
                        : "text-[var(--color-danger)]"
                  }`}
               >
                  Rp {Number(animatedAdditional || 0).toLocaleString("id-ID")}
               </span>
            </div>
         )}
      </motion.div>
   );
};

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

   return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
         <StatsCard
            index={0}
            icon={PiggyBank}
            iconColor="text-emerald-500"
            iconBg="bg-emerald-500/10"
            title="Total Alokasi Budget"
            value={totalBudget}
            isLoading={isLoading}
         />
         <StatsCard
            index={1}
            icon={ArrowDownRight}
            iconColor="text-rose-500"
            iconBg="bg-rose-500/10"
            title="Total Pengeluaran Bulan Ini"
            value={totalSpending}
            isLoading={isLoading}
            additionalInfo={{
               label: "Sisa Saldo Uang",
               value: remainingBalance,
            }}
         />
         <StatsCard
            index={2}
            icon={Wallet}
            iconColor="text-[var(--color-ink)]"
            iconBg="bg-[var(--color-surface-subtle)]"
            title="Pemasukan bulanan"
            value={incomeAmount}
            isLoading={isLoading}
            additionalInfo={
               totalIncomeRealtime > 0
                  ? {
                       label: "+ Pemasukan Tercatat",
                       value: totalIncomeRealtime,
                    }
                  : null
            }
         />
      </div>
   );
};

export default StatsCardKeuangan;

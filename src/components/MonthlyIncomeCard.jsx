import { useState, useEffect, useMemo } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";
import TipsPenggunaanAtDashboard from "./TipsPenggunaanAtDashboard";
import { Check, Banknote, Loader2, CalendarDays, Pencil } from "lucide-react";

function getActivePeriodLabel() {
   return new Intl.DateTimeFormat("id-ID", {
      month: "long",
      year: "numeric",
   }).format(new Date());
}

const MonthlyIncomeCard = ({ monthlyIncome, setMonthlyIncome }) => {
   const initialServerAmount =
      monthlyIncome?.amount !== undefined && monthlyIncome?.amount !== null
         ? monthlyIncome.amount
         : 0;
   const [savedAmount, setSavedAmount] = useState(initialServerAmount);
   const [incomeValue, setIncomeValue] = useState(String(initialServerAmount));
   const [isSavingIncome, setIsSavingIncome] = useState(false);

   useEffect(() => {
      const serverAmount =
         monthlyIncome?.amount !== undefined && monthlyIncome?.amount !== null
            ? monthlyIncome.amount
            : 0;
      setSavedAmount(serverAmount);
      setIncomeValue(String(serverAmount));
   }, [monthlyIncome]);

   const isDirty = useMemo(() => {
      const parsed = parseFloat(incomeValue) || 0;
      return parsed !== savedAmount;
   }, [incomeValue, savedAmount]);

   const activePeriodLabel = useMemo(() => getActivePeriodLabel(), []);

   const handleSaveIncome = async () => {
      if (!isDirty || isSavingIncome) return;

      const amount = parseFloat(incomeValue) || 0;
      try {
         setIsSavingIncome(true);
         const res = await api.post("/pemasukan", {
            month: new Date().getMonth() + 1,
            year: new Date().getFullYear(),
            amount,
         });
         setMonthlyIncome(res.data.pemasukan);
         setSavedAmount(amount);
         toast.success("Pemasukan bulanan berhasil diperbarui");
      } catch (error) {
         console.error("Error updating income", error);
         toast.error("Gagal menyimpan pemasukan bulanan");
      } finally {
         setIsSavingIncome(false);
      }
   };

   return (
      <section className="ledger-card rounded-2xl p-6 flex flex-col justify-between h-full">
         <div>
            <div className="flex items-start gap-3 pb-4 mb-5 border-b border-[var(--color-border)]">
               <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                  <Banknote size={18} className="stroke-[2]" />
               </div>
               <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                     <h2 className="font-semibold text-base sm:text-lg text-[var(--color-ink)] tracking-[-0.015em] leading-tight">
                        Pemasukan bulanan
                     </h2>
                     <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent)] bg-[var(--color-accent-soft)] px-2.5 py-0.5 rounded-lg whitespace-nowrap">
                        <CalendarDays size={12} strokeWidth={2} />
                        <span>{activePeriodLabel}</span>
                     </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[var(--color-ink-muted)] mt-1">
                     Tetapkan plafon pemasukan atau uang saku untuk bulan berjalan
                  </p>
               </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch">
               <div className="relative flex-1">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-semibold text-[var(--color-ink-muted)]">
                     Rp
                  </span>
                  <input
                     type="number"
                     value={incomeValue}
                     onChange={(e) => setIncomeValue(e.target.value)}
                     min={0}
                     aria-label="Nominal pemasukan bulanan"
                     className="w-full min-h-[44px] border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-ink)] rounded-xl py-2.5 pl-10 pr-4 font-mono text-sm sm:text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-colors"
                  />
               </div>

               <button
                  type="button"
                  onClick={handleSaveIncome}
                  disabled={!isDirty || isSavingIncome}
                  className={`btn-tactile min-h-[44px] px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm flex items-center justify-center gap-2 ${
                     isSavingIncome
                        ? "bg-[var(--color-accent)] text-white cursor-wait opacity-80"
                        : isDirty
                        ? "bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white cursor-pointer"
                        : "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] border border-[var(--color-border)] cursor-default"
                  }`}
               >
                  {isSavingIncome ? (
                     <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>Menyimpan...</span>
                     </>
                  ) : isDirty ? (
                     <>
                        <Pencil size={14} className="stroke-[2]" />
                        <span>Perbarui pemasukan</span>
                     </>
                  ) : (
                     <>
                        <Check size={15} className="stroke-[2.2] text-[var(--color-accent)]" />
                        <span>Tersimpan</span>
                     </>
                  )}
               </button>
            </div>

            <p className="mt-3 text-xs text-[var(--color-ink-muted)] leading-relaxed">
               Acuan dasar batas aman pengeluaran dan distribusi alokasi enam kategori.
               {!isDirty && savedAmount > 0 && (
                  <span className="ml-1.5 font-mono font-semibold text-[var(--color-accent)] tabular-nums">
                     Rp {savedAmount.toLocaleString("id-ID")} aktif.
                  </span>
               )}
            </p>
         </div>

         <div className="mt-6 pt-4 border-t border-[var(--color-border)]">
            <TipsPenggunaanAtDashboard />
         </div>
      </section>
   );
};

export default MonthlyIncomeCard;

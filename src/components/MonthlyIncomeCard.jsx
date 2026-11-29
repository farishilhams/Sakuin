import React, { useState, useEffect, useMemo } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";
import TipsPenggunaanAtDashboard from "./TipsPenggunaanAtDashboard";
import { Check, Coins, Loader2, CalendarDays, Pencil } from "lucide-react";

/**
 * Menghitung label periode aktif: "September 2026"
 */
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
   // Nilai yang tersimpan di database (dari props parent)
   const [savedAmount, setSavedAmount] = useState(initialServerAmount);
   // Nilai yang sedang diketik pengguna di input
   const [incomeValue, setIncomeValue] = useState(String(initialServerAmount));
   const [isSavingIncome, setIsSavingIncome] = useState(false);

   // Sinkronkan savedAmount dan incomeValue setiap kali monthlyIncome berubah dari DB
   useEffect(() => {
      const serverAmount =
         monthlyIncome?.amount !== undefined && monthlyIncome?.amount !== null
            ? monthlyIncome.amount
            : 0;
      setSavedAmount(serverAmount);
      setIncomeValue(String(serverAmount));
   }, [monthlyIncome]);

   /**
    * isDirty: true jika nilai input berbeda dari nilai yang sudah tersimpan.
    * Menggunakan parseFloat agar "500000" === 500000 dibandingkan dengan benar.
    */
   const isDirty = useMemo(() => {
      const parsed = parseFloat(incomeValue) || 0;
      return parsed !== savedAmount;
   }, [incomeValue, savedAmount]);

   const activePeriodLabel = useMemo(() => getActivePeriodLabel(), []);

   const handleSaveIncome = async () => {
      // Cegah submit duplikat jika nilai tidak berubah
      if (!isDirty || isSavingIncome) return;

      const amount = parseFloat(incomeValue) || 0;
      try {
         setIsSavingIncome(true);
         const res = await api.post("/pemasukan", {
            month: new Date().getMonth() + 1,
            year: new Date().getFullYear(),
            amount,
         });
         // Update state global Dashboard sekaligus savedAmount lokal
         setMonthlyIncome(res.data.pemasukan);
         setSavedAmount(amount);
         toast.success("Pemasukan bulanan berhasil diperbarui!");
      } catch (error) {
         console.error("Error updating income", error);
         toast.error("Gagal menyimpan pemasukan bulanan");
      } finally {
         setIsSavingIncome(false);
      }
   };

   return (
      <section className="ledger-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-colors">
         <div>
            {/* Header */}
            <div className="flex items-start gap-3 pb-4 mb-5 border-b border-[var(--color-border)]">
               <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                  <Coins size={17} className="stroke-[2]" />
               </div>
               <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                     <h2 className="font-semibold text-base text-[var(--color-ink)] leading-tight tracking-[-0.015em]">
                        Plafon pemasukan bulanan
                     </h2>
                     <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent)] bg-[var(--color-accent-soft)] px-2.5 py-0.5 rounded-lg whitespace-nowrap font-mono">
                        <CalendarDays size={12} strokeWidth={2} />
                        {activePeriodLabel}
                     </span>
                  </div>
                  <p className="text-xs text-[var(--color-ink-muted)] mt-1">
                     Acuan batas pengeluaran dan alokasi zero-based bulan berjalan
                  </p>
               </div>
            </div>

            {/* Input + Button Row */}
            <div className="flex flex-col sm:flex-row gap-2.5 items-stretch">
               <div className="relative flex-1">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-semibold text-[var(--color-ink-muted)]">
                     Rp
                  </span>
                  <input
                     type="number"
                     placeholder="0"
                     value={incomeValue}
                     onChange={(e) => setIncomeValue(e.target.value)}
                     min={0}
                     className="w-full border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-ink)] rounded-xl py-2.5 pl-10 pr-4 font-mono text-sm sm:text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all"
                  />
               </div>

               <button
                  type="button"
                  onClick={handleSaveIncome}
                  disabled={!isDirty || isSavingIncome}
                  className={`btn-tactile min-h-[42px] px-4 py-2.5 rounded-xl font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 ${
                     isSavingIncome
                        ? "bg-[var(--color-accent)] text-white cursor-wait opacity-80"
                        : isDirty
                        ? "bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white cursor-pointer"
                        : "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] border border-[var(--color-border)] cursor-default"
                  }`}
                  aria-label={isDirty ? "Simpan Pemasukan" : "Nilai sudah tersimpan"}
               >
                  {isSavingIncome ? (
                     <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>Menyimpan...</span>
                     </>
                  ) : isDirty ? (
                     <>
                        <Pencil size={14} className="stroke-[2]" />
                        <span>Simpan</span>
                     </>
                  ) : (
                     <>
                        <Check size={15} className="stroke-[2.2]" />
                        <span>Tersimpan</span>
                     </>
                  )}
               </button>
            </div>

            {/* Quick Increment Preset Chips */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
               <span className="text-xs text-[var(--color-ink-muted)]">Tambah cepat:</span>
               {[500000, 1000000, 2500000].map((step) => (
                  <button
                     key={step}
                     type="button"
                     onClick={() => setIncomeValue(String((Number(incomeValue) || 0) + step))}
                     className="btn-tactile px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] hover:bg-[var(--color-surface-subtle)] text-xs font-mono font-medium text-[var(--color-ink)] cursor-pointer"
                  >
                     +{(step / 1000000 >= 1 ? `${step / 1000000}jt` : `${step / 1000}rb`)}
                  </button>
               ))}
               {!isDirty && savedAmount > 0 && (
                  <span className="ml-auto text-xs font-mono font-medium text-[var(--color-accent)]">
                     Rp {savedAmount.toLocaleString("id-ID")} aktif
                  </span>
               )}
            </div>
         </div>

         <div className="mt-5 pt-4 border-t border-[var(--color-border)]">
            <TipsPenggunaanAtDashboard />
         </div>
      </section>
   );
};

export default MonthlyIncomeCard;

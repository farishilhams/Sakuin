import React from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { Plus, ScanLine } from "lucide-react";

export default function WelcomeMessage({
   user,
   onOpenQuickAdd,
   onOpenScanner,
   monthlyIncomeAmount = 0,
   remainingBalance = 0,
}) {
   const userName = user && user.name ? user.name : "Pengguna Sakuin";
   const currentMonthLabel = new Intl.DateTimeFormat("id-ID", {
      month: "long",
      year: "numeric",
   }).format(new Date());

   const statusLabel =
      monthlyIncomeAmount <= 0
         ? "Plafon bulanan belum diatur"
         : remainingBalance >= 0
         ? "Arus kas surplus"
         : "Pengeluaran melampaui pemasukan";

   const statusDot =
      monthlyIncomeAmount <= 0
         ? "bg-[var(--color-ink-muted)]"
         : remainingBalance >= 0
         ? "bg-[var(--color-accent)]"
         : "bg-[var(--color-danger)]";

   return (
      <motion.section
         initial={{ opacity: 0, y: 10 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
         className="ledger-card rounded-2xl p-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
      >
         <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
               <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--color-surface-subtle)] border border-[var(--color-border)] font-medium text-[var(--color-ink)]">
                  <span className={`w-2 h-2 rounded-full ${statusDot}`} />
                  {statusLabel}
               </span>
               <span className="font-mono tabular-nums text-[var(--color-ink-muted)] px-2 py-1">
                  Periode {currentMonthLabel}
               </span>
            </div>

            <h1 className="font-semibold text-2xl sm:text-[28px] text-[var(--color-ink)] tracking-[-0.03em] leading-tight">
               Halo, {userName}
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)] max-w-2xl leading-relaxed">
               Ringkasan pemasukan, alokasi anggaran enam kategori, dan catatan pengeluaran bulan berjalan.
            </p>
         </div>

         {/* Desktop Command Dock */}
         {(onOpenQuickAdd || onOpenScanner) && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
               {onOpenScanner && (
                  <button
                     type="button"
                     onClick={onOpenScanner}
                     className="btn-tactile min-h-[42px] px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-ink)] font-medium text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                     <ScanLine size={16} className="text-[var(--color-accent)] stroke-[2]" />
                     <span>Pindai struk</span>
                  </button>
               )}
               {onOpenQuickAdd && (
                  <button
                     type="button"
                     onClick={onOpenQuickAdd}
                     className="btn-tactile min-h-[42px] px-4 py-2 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                     <Plus size={16} className="stroke-[2.2]" />
                     <span>Catat transaksi</span>
                  </button>
               )}
            </div>
         )}
      </motion.section>
   );
}

WelcomeMessage.propTypes = {
   user: PropTypes.shape({
      name: PropTypes.string,
   }),
   onOpenQuickAdd: PropTypes.func,
   onOpenScanner: PropTypes.func,
   monthlyIncomeAmount: PropTypes.number,
   remainingBalance: PropTypes.number,
};

import { motion } from "framer-motion";

export default function WelcomeMessage({ user, transactions = [] }) {
   const userName = user && user.name ? user.name : "Pengguna Sakuin";
   const now = new Date();
   const currentMonthLabel = new Intl.DateTimeFormat("id-ID", {
      month: "long",
      year: "numeric",
   }).format(now);

   const monthCount = (transactions || []).filter((tx) => {
      const d = new Date(tx.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
   }).length;

   return (
      <motion.section
         initial={{ opacity: 0, y: 8 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
         className="ledger-card rounded-2xl p-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
         <div className="space-y-1.5">
            <h1 className="font-semibold text-2xl sm:text-[28px] text-[var(--color-ink)] tracking-[-0.025em] leading-tight">
               Ringkasan keuangan, {userName}
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed max-w-2xl">
               Pantau saldo kas, alokasi anggaran enam kategori, dan pengeluaran aktual bulan berjalan dalam satu lembar kerja.
            </p>
         </div>

         <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[var(--color-surface-subtle)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-ink)] font-mono tabular-nums">
               {currentMonthLabel}
            </span>
            <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[var(--color-accent-soft)] text-xs font-medium text-[var(--color-accent)] font-mono tabular-nums">
               {monthCount} transaksi bulan ini
            </span>
         </div>
      </motion.section>
   );
}

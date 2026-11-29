import React from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";

export default function WelcomeMessage({ user }) {
   const userName = user && user.name ? user.name : "Pengguna Sakuin";
   const currentMonthLabel = new Intl.DateTimeFormat("id-ID", {
      month: "long",
      year: "numeric",
   }).format(new Date());

   return (
      <motion.section
         initial={{ opacity: 0, y: 8 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
         className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3"
      >
         <div className="space-y-1">
            <h1 className="font-semibold text-xl sm:text-2xl text-[var(--color-ink)] tracking-[-0.025em]">
               Ringkasan keuangan, {userName}
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
               Pantau pemasukan, alokasi anggaran enam kategori, dan catatan transaksi bulan berjalan.
            </p>
         </div>

         <div className="shrink-0 self-start sm:self-center">
            <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[var(--color-surface-subtle)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-ink-muted)] font-mono tabular-nums">
               {currentMonthLabel}
            </span>
         </div>
      </motion.section>
   );
}

WelcomeMessage.propTypes = {
   user: PropTypes.shape({
      name: PropTypes.string,
   }),
};

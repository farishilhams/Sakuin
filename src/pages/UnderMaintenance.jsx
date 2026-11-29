import React from "react";
import { Wrench, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

const UnderMaintenancePage = () => {
   return (
      <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)] flex items-center justify-center p-6">
         <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-lg w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8 sm:p-10 text-center"
         >
            <div className="w-12 h-12 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-warning)] flex items-center justify-center mx-auto mb-5">
               <Wrench size={22} className="stroke-[2]" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold text-[var(--color-ink)] tracking-[-0.025em] mb-2">
               Sistem sedang pemeliharaan
            </h1>

            <p className="text-sm text-[var(--color-ink-muted)] mb-6 max-w-md mx-auto leading-relaxed">
               Kami sedang meningkatkan infrastruktur server agar pencatatan keuangan Anda tetap cepat dan stabil.
            </p>

            <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] rounded-xl text-left mb-7 bg-[var(--color-bg)]">
               <div className="p-4">
                  <span className="text-xs font-medium text-[var(--color-ink-muted)] block mb-1">
                     Status operasional
                  </span>
                  <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                     Pembaruan berkala database dan pengoptimalan respons API.
                  </p>
               </div>

               <div className="p-4">
                  <span className="text-xs font-medium text-[var(--color-ink-muted)] block mb-1">
                     Perkiraan waktu
                  </span>
                  <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                     Layanan akan segera aktif kembali. Muat ulang halaman beberapa saat lagi.
                  </p>
               </div>
            </div>

            <button
               type="button"
               onClick={() => window.location.reload()}
               className="btn-tactile inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium text-sm cursor-pointer"
            >
               <RefreshCw size={15} className="stroke-[2]" />
               <span>Muat ulang halaman</span>
            </button>
         </motion.div>
      </div>
   );
};

export default UnderMaintenancePage;

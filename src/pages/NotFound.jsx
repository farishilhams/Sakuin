import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

const NotFound = () => {
   return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--color-bg)] text-[var(--color-ink)]">
         <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-2xl p-8 sm:p-10 max-w-md w-full text-center"
         >
            <div className="w-12 h-12 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-danger)] flex items-center justify-center mx-auto mb-5">
               <AlertCircle size={22} className="stroke-[2]" />
            </div>

            <h1 className="text-5xl font-semibold tracking-[-0.03em] text-[var(--color-ink)] mb-2 font-mono tabular-nums">
               404
            </h1>

            <p className="text-sm font-semibold text-[var(--color-ink)] mb-2">
               Halaman tidak ditemukan
            </p>

            <p className="text-sm text-[var(--color-ink-muted)] mb-7 max-w-xs mx-auto leading-relaxed">
               Alamat yang Anda tuju tidak terdaftar di sistem Sakuin atau telah dipindahkan.
            </p>

            <Link
               to="/"
               className="btn-tactile inline-flex items-center justify-center gap-2 min-h-[42px] text-sm font-medium bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-5 py-2.5 rounded-xl"
            >
               <ArrowLeft size={16} className="stroke-[2]" />
               <span>Kembali ke Dashboard</span>
            </Link>
         </motion.div>
      </div>
   );
};

export default NotFound;

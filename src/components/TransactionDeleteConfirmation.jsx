import { AlertTriangle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const TransactionDeleteConfirmation = ({
   isOpen,
   onClose,
   onConfirm,
   transactionName,
   transactionAmount,
   isLoading = false,
}) => {
   if (!isOpen) return null;

   return (
      <div
         className="fixed inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center z-50 p-4"
         onClick={onClose}
      >
         <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-xl p-5 sm:p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
         >
            <div className="flex items-center gap-2.5 text-[var(--color-danger)] mb-3 pb-3 border-b border-[var(--color-border)]">
               <div className="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center">
                  <AlertTriangle size={18} className="stroke-[2]" />
               </div>
               <h3 className="font-semibold text-base text-[var(--color-ink)]">
                  Hapus transaksi
               </h3>
            </div>

            <p className="text-sm text-[var(--color-ink-muted)] mb-4 leading-relaxed">
               Apakah Anda yakin ingin menghapus transaksi ini? Tindakan ini tidak dapat dibatalkan.
            </p>

            {transactionName && (
               <div className="border border-[var(--color-border)] bg-[var(--color-bg)] rounded-xl p-3.5 mb-5">
                  <div className="font-medium text-sm text-[var(--color-ink)] mb-1">
                     {transactionName}
                  </div>
                  <div className="text-xs font-semibold text-[var(--color-danger)] font-mono tabular-nums">
                     Rp {Number(transactionAmount || 0).toLocaleString("id-ID")}
                  </div>
               </div>
            )}

            <div className="flex gap-2.5 justify-end">
               <button
                  type="button"
                  onClick={onClose}
                  className="btn-tactile min-h-[40px] px-4 py-2 rounded-xl border border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-ink)] text-xs font-medium cursor-pointer"
               >
                  Batal
               </button>
               <button
                  type="button"
                  onClick={onConfirm}
                  disabled={isLoading}
                  className="btn-tactile min-h-[40px] px-5 py-2 rounded-xl bg-[var(--color-danger)] hover:opacity-90 text-white font-medium text-xs disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
               >
                  {isLoading ? (
                     <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Menghapus...</span>
                     </>
                  ) : (
                     <span>Hapus transaksi</span>
                  )}
               </button>
            </div>
         </motion.div>
      </div>
   );
};

export default TransactionDeleteConfirmation;

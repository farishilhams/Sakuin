import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { pageTransition } from "../utils/motionVariants";
import Header from "../components/Header";
import DraggableFAB from "../components/DraggableFAB";
import BottomNav from "../components/BottomNav";
import TransactionModal from "../components/TransactionModal";
import ReceiptScannerModal from "../components/ReceiptScannerModal";
import HistoryModal from "../components/HistoryModal";

export default function AppShell() {
   const [showQuickAdd, setShowQuickAdd] = useState(false);
   const [showScanner, setShowScanner] = useState(false);
   const [showHistory, setShowHistory] = useState(false);
   const location = useLocation();

   const handleTransactionSaved = (createdTx) => {
      setShowQuickAdd(false);
      window.dispatchEvent(
         new CustomEvent("sakuin:transaction-created", { detail: createdTx })
      );
   };

   return (
      <div className="min-h-[100dvh] w-full relative flex flex-col bg-[var(--color-bg)] text-[var(--color-ink)] selection:bg-[var(--color-accent)] selection:text-white">
         {/* Persistent Opaque Navigation Bar */}
         <Header onOpenScanner={() => setShowScanner(true)} />

         {/* Active Route View */}
         <div className="flex-1 w-full flex flex-col relative">
            <motion.div
               key={location.pathname}
               variants={pageTransition}
               initial="initial"
               animate="animate"
               className="w-full flex-1 flex flex-col"
            >
               <Outlet />
            </motion.div>
         </div>

         {/* Unified Editorial Footer */}
         <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-5 pb-24 md:pb-5 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
               <div className="flex items-center gap-2 font-medium text-[var(--color-ink)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] inline-block" />
                  <span>Sakuin — Pengelola uang saku & anggaran pribadi</span>
               </div>
               <div className="font-mono text-xs tabular-nums">
                  © {new Date().getFullYear()} Sakuin
               </div>
            </div>
         </footer>

         {/* Draggable Quick-Add FAB (Tablet & Desktop only; Mobile uses centered BottomNav CTA) */}
         {!showQuickAdd && !showScanner && !showHistory && (
            <div className="hidden md:block">
               <DraggableFAB onOpenQuickAdd={() => setShowQuickAdd(true)} />
            </div>
         )}

         {/* Mobile Bottom Navigation */}
         <BottomNav onOpenQuickAdd={() => setShowQuickAdd(true)} />

         {/* Global Quick Transaction Modal */}
         {showQuickAdd && (
            <TransactionModal
               onClose={() => setShowQuickAdd(false)}
               editData={null}
               onOpenScanner={() => {
                  setShowQuickAdd(false);
                  setShowScanner(true);
               }}
               refreshTransactions={handleTransactionSaved}
            />
         )}

         {/* Global Receipt / QRIS Scanner Modal */}
         {showScanner && (
            <ReceiptScannerModal
               isOpen={showScanner}
               onClose={() => setShowScanner(false)}
               onTransactionSaved={(newTx) => {
                  handleTransactionSaved(newTx);
                  setShowScanner(false);
               }}
            />
         )}

         {/* Global History Modal */}
         {showHistory && (
            <HistoryModal
               onClose={() => setShowHistory(false)}
               onDelete={() => {
                  window.dispatchEvent(new CustomEvent("sakuin:history-updated"));
               }}
            />
         )}
      </div>
   );
}

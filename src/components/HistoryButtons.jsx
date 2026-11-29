import React, { useState, useEffect } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";
import { History, Archive, AlertTriangle, Check, Loader2 } from "lucide-react";
import { getCache, setCache, getStoredUserId } from "../utils/cacheHelper";

const HistoryButtons = ({
   onOpenHistoryModal,
   isLoadingPengeluaran,
   setIsLoadingPengeluaran,
   historyUpdated = 0,
}) => {
   const userId = getStoredUserId();
   const [isEndOfMonth, setIsEndOfMonth] = useState(() => {
      const today = new Date();
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      return lastDay - today.getDate() <= 3;
   });
   const [alreadySaved, setAlreadySaved] = useState(() => {
      const cached = getCache("history", userId);
      if (!Array.isArray(cached)) return false;
      const month = new Date().getMonth() + 1;
      const year = new Date().getFullYear();
      return cached.some((item) => item.month === month && item.year === year);
   });
   const [checking, setChecking] = useState(() => !Array.isArray(getCache("history", userId)));

   useEffect(() => {
      const checkExistingHistory = async () => {
         const hasCache = Array.isArray(getCache("history", userId));
         try {
            if (!hasCache) setChecking(true);
            const month = new Date().getMonth() + 1;
            const year = new Date().getFullYear();

            const response = await api.get("/history");
            const data = Array.isArray(response.data) ? response.data : [];
            setCache("history", userId, data);

            const historyExists = data.some(
               (item) => item.month === month && item.year === year
            );

            setAlreadySaved(historyExists);

            const today = new Date();
            const lastDay = new Date(
               today.getFullYear(),
               today.getMonth() + 1,
               0
            ).getDate();
            const currentDay = today.getDate();

            setIsEndOfMonth(lastDay - currentDay <= 3);
         } catch (error) {
            console.error("Error checking history status:", error);
         } finally {
            setChecking(false);
         }
      };

      checkExistingHistory();
   }, [historyUpdated, userId]);

   const handleSaveHistory = async () => {
      if (alreadySaved) {
         toast.error("Pengeluaran bulan ini sudah diarsipkan sebelumnya");
         return;
      }

      setIsLoadingPengeluaran(true);
      try {
         const month = new Date().getMonth() + 1;
         const year = new Date().getFullYear();
         await api.post("/history", { month, year });
         toast.success("Pengeluaran bulan ini berhasil diarsipkan!");
         setAlreadySaved(true);
      } catch (error) {
         console.error("Error saving history", error);
         if (error.response && error.response.status === 409) {
            toast.error("Pengeluaran bulan ini sudah diarsipkan sebelumnya");
            setAlreadySaved(true);
         } else {
            toast.error("Gagal menyimpan arsip pengeluaran");
         }
      } finally {
         setIsLoadingPengeluaran(false);
      }
   };

   return (
      <div className="flex flex-col gap-4 mb-8">
         {/* End of Month Alert */}
         {isEndOfMonth && !alreadySaved && (
            <div className="border border-amber-500/30 bg-amber-500/8 rounded-2xl p-4 flex items-center gap-3.5">
               <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-[var(--color-warning)] flex items-center justify-center shrink-0">
                  <AlertTriangle size={18} className="stroke-[2]" />
               </div>
               <div>
                  <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                     Akhir periode bulan berjalan
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--color-ink-muted)] mt-0.5">
                     Bulan ini segera berakhir. Arsipkan rekapan pengeluaran sebelum memasuki periode baru.
                  </p>
               </div>
            </div>
         )}

         {/* Action Buttons */}
         <div className="flex flex-col sm:flex-row justify-end gap-2.5">
            {/* View History Button */}
            <button
               type="button"
               onClick={onOpenHistoryModal}
               className="btn-tactile min-h-[42px] px-4 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] font-medium text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
               <History size={16} className="stroke-[2] text-[var(--color-accent)]" />
               <span>Lihat arsip histori</span>
            </button>

            {/* Save History Button */}
            <button
               type="button"
               onClick={handleSaveHistory}
               disabled={isLoadingPengeluaran || alreadySaved || checking}
               className={`btn-tactile min-h-[42px] px-5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 ${
                  alreadySaved
                     ? "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] border border-[var(--color-border)] cursor-not-allowed"
                     : "bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white cursor-pointer"
               }`}
            >
               {isLoadingPengeluaran ? (
                  <>
                     <Loader2 size={16} className="animate-spin" />
                     <span>Menyimpan arsip...</span>
                  </>
               ) : checking ? (
                  <span>Memeriksa status...</span>
               ) : alreadySaved ? (
                  <>
                     <Check size={16} className="text-[var(--color-accent)] stroke-[2.5]" />
                     <span>Periode ini sudah diarsipkan</span>
                  </>
               ) : (
                  <>
                     <Archive size={16} className="stroke-[2]" />
                     <span>Arsipkan bulan ini</span>
                  </>
               )}
            </button>
         </div>
      </div>
   );
};

export default HistoryButtons;
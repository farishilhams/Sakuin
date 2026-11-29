import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import HistoryDeleteConfirmation from "../components/HistoryDeleteConfirmation";
import ExportHistoryPDFS from "../components/ExportHistoryPDFS";
import toast from "react-hot-toast";
import {
   Archive,
   Calendar,
   ChevronDown,
   Trash2,
   Loader2,
   Inbox,
   Search,
   Filter,
   ArrowLeft,
   RefreshCw,
   Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getCache, setCache, getStoredUserId } from "../utils/cacheHelper";

const getMonthName = (month) => {
   const months = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
   ];
   return months[month - 1] || "";
};

const categoryBadgeStyles = {
   Makanan: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
   "Makanan & Minuman": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
   Transportasi: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
   Belanja: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
   Tagihan: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
   Hiburan: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20",
   Kesehatan: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20",
   Pendidikan: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20",
   "Kebutuhan Pribadi": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
   Lainnya: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20",
};

export default function HistoryPage() {
   const navigate = useNavigate();
   const userId = getStoredUserId();

   const [historyList, setHistoryList] = useState(() => getCache("history", userId) || []);
   const [isLoading, setIsLoading] = useState(() => !Array.isArray(getCache("history", userId)));
   const [loadingDelete, setLoadingDelete] = useState(null);
   const [historyToDelete, setHistoryToDelete] = useState(null);
   const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

   // State pencarian & filter
   const [searchQuery, setSearchQuery] = useState("");
   const [selectedYear, setSelectedYear] = useState("all");

   // State accordion: Set ID periode yang terbuka
   const [expandedPeriods, setExpandedPeriods] = useState(() => {
      const cached = getCache("history", userId);
      if (Array.isArray(cached) && cached.length > 0) {
         return { [cached[0]._id]: true };
      }
      return {};
   });

   const fetchHistory = useCallback(async () => {
      const hasCache = Array.isArray(getCache("history", userId));
      try {
         if (!hasCache) setIsLoading(true);
         const res = await api.get("/history");
         const data = Array.isArray(res.data) ? res.data : [];
         setHistoryList(data);
         setCache("history", userId, data);

         // Buka periode pertama secara default jika ada
         if (data.length > 0) {
            setExpandedPeriods((prev) =>
               Object.keys(prev).length === 0 ? { [data[0]._id]: true } : prev
            );
         }
      } catch (error) {
         console.error("Gagal memuat arsip riwayat:", error);
         if (
            !hasCache &&
            !error?.isAuthError &&
            error?.response?.status !== 401 &&
            error?.response?.status !== 403
         ) {
            toast.error("Gagal memuat arsip riwayat pengeluaran");
         }
      } finally {
         setIsLoading(false);
      }
   }, [userId]);

   useEffect(() => {
      fetchHistory();
   }, [fetchHistory]);

   // Toggle status accordion per periode
   const togglePeriod = (id) => {
      setExpandedPeriods((prev) => ({
         ...prev,
         [id]: !prev[id],
      }));
   };

   // Konfirmasi penghapusan
   const confirmDelete = (item) => {
      setHistoryToDelete(item);
      setShowDeleteConfirmation(true);
   };

   const handleDelete = async () => {
      if (!historyToDelete) return;
      try {
         setLoadingDelete(historyToDelete._id);
         await api.delete(`/history/${historyToDelete._id}`);
         setHistoryList((prev) => {
            const next = prev.filter((item) => item._id !== historyToDelete._id);
            setCache("history", userId, next);
            return next;
         });
         toast.success("Arsip histori berhasil dihapus!");
         window.dispatchEvent(new CustomEvent("sakuin:history-updated"));
      } catch (error) {
         console.error("Error deleting history:", error);
         toast.error("Gagal menghapus arsip riwayat");
      } finally {
         setLoadingDelete(null);
         setShowDeleteConfirmation(false);
         setHistoryToDelete(null);
      }
   };

   const calculateTotal = (totals) => {
      return Object.values(totals || {}).reduce((acc, curr) => acc + (curr || 0), 0);
   };

   // Ekstrak daftar tahun unik untuk filter
   const availableYears = useMemo(() => {
      const years = new Set(historyList.map((item) => item.year).filter(Boolean));
      return Array.from(years).sort((a, b) => b - a);
   }, [historyList]);

   // Filter riwayat berdasarkan pencarian & tahun
   const filteredHistory = useMemo(() => {
      return historyList.filter((item) => {
         const monthName = getMonthName(item.month).toLowerCase();
         const yearString = String(item.year || "");
         const matchesYear = selectedYear === "all" || String(item.year) === selectedYear;

         const matchesSearch =
            !searchQuery ||
            monthName.includes(searchQuery.toLowerCase()) ||
            yearString.includes(searchQuery) ||
            Object.keys(item.totals || {}).some((cat) =>
               cat.toLowerCase().includes(searchQuery.toLowerCase())
            );

         return matchesYear && matchesSearch;
      });
   }, [historyList, searchQuery, selectedYear]);

   const grandTotal = useMemo(() => {
      return filteredHistory.reduce((acc, item) => acc + calculateTotal(item.totals), 0);
   }, [filteredHistory]);

   return (
      <div className="flex-1 w-full bg-transparent flex flex-col justify-between pb-32 md:pb-8 transition-colors">
         <div>
            {/* Main Content Container */}
            <main className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
               {/* Breadcrumb & Navigation Back */}
               <div className="flex items-center justify-between">
                  <button
                     type="button"
                     onClick={() => navigate("/")}
                     className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                  >
                     <ArrowLeft size={16} />
                     <span>Kembali ke Arus Kas</span>
                  </button>

                  <div className="flex items-center gap-2">
                     <button
                        type="button"
                        onClick={fetchHistory}
                        disabled={isLoading}
                        className="p-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer shadow-xs"
                        title="Segarkan Data"
                     >
                        <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
                     </button>
                     {historyList.length > 0 && (
                        <ExportHistoryPDFS history={filteredHistory} />
                     )}
                  </div>
               </div>

               {/* Banner Header Riwayat */}
               <div className="panel-lit rounded-2xl p-6 sm:p-8 relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                     <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                           <Archive size={20} className="stroke-[2]" />
                        </div>
                        <div>
                           <div className="flex items-center gap-2.5 flex-wrap">
                              <h1 className="text-xl sm:text-2xl font-semibold text-[var(--color-ink)] tracking-[-0.025em]">
                                 Riwayat & arsip bulanan
                              </h1>
                              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-medium bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                                 {historyList.length} periode
                              </span>
                           </div>
                           <p className="text-sm text-[var(--color-ink-muted)] mt-0.5">
                              Rekapitulasi total pengeluaran per bulan yang telah ditutup dan diarsipkan.
                           </p>
                        </div>
                     </div>

                     <div className="sm:text-right pt-3 sm:pt-0 border-t sm:border-t-0 border-[var(--color-border)]">
                        <span className="text-xs font-medium text-[var(--color-ink-muted)] block">
                           Total terarsip
                        </span>
                        <span className="text-xl sm:text-2xl font-semibold font-mono tabular-nums text-[var(--color-ink)]">
                           Rp {Number(grandTotal).toLocaleString("id-ID")}
                        </span>
                     </div>
                  </div>
               </div>

               {/* Search & Filter Toolbar */}
               <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="relative flex-1 w-full">
                     <Search
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-muted)]"
                     />
                     <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari berdasarkan bulan, tahun, atau kategori..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] text-xs placeholder:text-[var(--color-ink-muted)] focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all shadow-xs"
                     />
                  </div>

                  {availableYears.length > 0 && (
                     <div className="w-full sm:w-auto shrink-0 flex items-center gap-2">
                        <Filter size={15} className="text-[var(--color-ink-muted)]" />
                        <select
                           value={selectedYear}
                           onChange={(e) => setSelectedYear(e.target.value)}
                           className="w-full sm:w-auto px-3 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all shadow-xs cursor-pointer"
                        >
                           <option value="all">Semua Tahun</option>
                           {availableYears.map((year) => (
                              <option key={year} value={String(year)}>
                                 Tahun {year}
                              </option>
                           ))}
                        </select>
                     </div>
                  )}
               </div>

               {/* Accordion History List */}
               <div className="space-y-4">
                  {isLoading ? (
                     <div className="py-20 text-center text-xs text-[var(--color-ink-muted)] flex flex-col items-center justify-center gap-3">
                        <Loader2 size={28} className="animate-spin text-[var(--color-accent)]" />
                        <span className="font-medium">Memuat arsip riwayat pengeluaran...</span>
                     </div>
                  ) : filteredHistory.length > 0 ? (
                     filteredHistory.map((item) => {
                        const total = calculateTotal(item.totals);
                        const isExpanded = !!expandedPeriods[item._id];
                        const categoriesCount = Object.keys(item.totals || {}).length;

                        return (
                           <div
                              key={item._id}
                              className="ledger-card rounded-2xl overflow-hidden"
                           >
                              {/* Accordion Trigger Header */}
                              <div
                                 onClick={() => togglePeriod(item._id)}
                                 className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[var(--color-surface-subtle)]/50 transition-colors select-none"
                              >
                                 <div className="flex items-center gap-3 min-w-0">
                                    <div
                                       className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                          isExpanded
                                             ? "bg-[var(--color-accent)] text-white"
                                             : "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                                       }`}
                                    >
                                       <Calendar size={18} className="stroke-[2]" />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                       <div className="flex items-center gap-2 flex-wrap">
                                          <h3 className="font-semibold text-sm sm:text-base text-[var(--color-ink)] leading-tight">
                                             {getMonthName(item.month)} {item.year}
                                          </h3>
                                          <span className="text-[11px] font-medium text-[var(--color-ink-muted)] bg-[var(--color-surface-subtle)] px-2 py-0.5 rounded-full">
                                             {categoriesCount} kategori
                                          </span>
                                       </div>
                                       <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                                          Ketuk untuk {isExpanded ? "menutup" : "melihat"} rincian pos pengeluaran
                                       </p>
                                    </div>
                                 </div>

                                 <div className="flex items-center justify-between sm:justify-end gap-3 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-[var(--color-border)] shrink-0">
                                    <div className="text-left sm:text-right">
                                       <span className="text-[11px] font-medium text-[var(--color-ink-muted)] block">
                                          Total periode
                                       </span>
                                       <span className="font-semibold text-sm sm:text-base font-mono tabular-nums text-[var(--color-accent)]">
                                          Rp {Number(total).toLocaleString("id-ID")}
                                       </span>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                       <button
                                          type="button"
                                          onClick={(e) => {
                                             e.stopPropagation();
                                             confirmDelete(item);
                                          }}
                                          disabled={loadingDelete === item._id}
                                          className="p-2.5 rounded-xl text-[var(--color-danger)] hover:bg-rose-500/10 transition-colors cursor-pointer"
                                          title="Hapus Arsip Periode Ini"
                                          aria-label="Hapus arsip periode"
                                       >
                                          <Trash2 size={16} />
                                       </button>

                                       <div className="p-1 text-[var(--color-ink-muted)]">
                                          <ChevronDown
                                             size={18}
                                             className={`transition-transform duration-150 ${
                                                isExpanded ? "rotate-180" : ""
                                             }`}
                                          />
                                       </div>
                                    </div>
                                 </div>
                              </div>

                              {/* Accordion Content Panel */}
                              <AnimatePresence initial={false}>
                                 {isExpanded && (
                                    <motion.div
                                       initial={{ opacity: 0, y: -4 }}
                                       animate={{ opacity: 1, y: 0 }}
                                       exit={{ opacity: 0, y: -4 }}
                                       transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                       className="border-t border-[var(--color-border)] px-4 sm:px-5 py-4"
                                    >
                                       <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                                          {Object.entries(item.totals || {}).map(([category, amount]) => {
                                             const badgeClass =
                                                categoryBadgeStyles[category] ||
                                                "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";

                                             return (
                                                <div
                                                   key={category}
                                                   className="border border-[var(--color-border)] rounded-xl p-3 flex items-center justify-between transition-colors"
                                                >
                                                   <div className="flex items-center gap-2 min-w-0">
                                                      <span
                                                         className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badgeClass} shrink-0`}
                                                      >
                                                         {category}
                                                      </span>
                                                   </div>
                                                   <span className="font-bold font-mono tabular-nums text-xs text-[var(--color-ink)]">
                                                      Rp {Number(amount).toLocaleString("id-ID")}
                                                   </span>
                                                </div>
                                             );
                                          })}
                                       </div>

                                       <div className="mt-4 pt-3 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--color-ink-muted)] gap-2">
                                          <div className="flex items-center gap-2">
                                             <Clock size={13} className="text-emerald-500" />
                                             <span>
                                                Arsip ditutup secara otomatis pada akhir periode {getMonthName(item.month)} {item.year}
                                             </span>
                                          </div>
                                          <span className="font-bold text-[var(--color-ink)]">
                                             100% Data Terverifikasi
                                          </span>
                                       </div>
                                    </motion.div>
                                 )}
                              </AnimatePresence>
                           </div>
                        );
                     })
                  ) : (
                     <div className="bg-[var(--color-surface)] border border-dashed border-[var(--color-border)] rounded-2xl p-12 text-center">
                        <div className="w-12 h-12 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center mx-auto mb-3">
                           <Inbox size={24} className="stroke-[1.8]" />
                        </div>
                        <h3 className="font-semibold text-base text-[var(--color-ink)]">
                           Belum ada arsip pengeluaran
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--color-ink-muted)] mt-1 max-w-md mx-auto">
                           {searchQuery
                              ? "Tidak ditemukan periode arsip yang sesuai dengan kata kunci pencarian Anda."
                              : "Gunakan tombol Arsipkan Bulan Ini pada halaman utama untuk menutup dan menyimpan ringkasan periode berjalan."}
                        </p>
                        {searchQuery && (
                           <button
                              type="button"
                              onClick={() => {
                                 setSearchQuery("");
                                 setSelectedYear("all");
                              }}
                              className="btn-tactile mt-4 px-4 py-2 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium text-xs cursor-pointer"
                           >
                              Reset pencarian
                           </button>
                        )}
                     </div>
                  )}
               </div>
            </main>
         </div>

         {/* Delete Confirmation Modal */}
         <HistoryDeleteConfirmation
            isOpen={showDeleteConfirmation}
            onClose={() => setShowDeleteConfirmation(false)}
            onConfirm={handleDelete}
            historyData={historyToDelete}
            isLoading={loadingDelete === historyToDelete?._id}
         />
      </div>
   );
}

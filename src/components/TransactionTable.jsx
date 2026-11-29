import { useState, useMemo } from "react";
import TransactionModal from "./TransactionModal";
import api from "../utils/api";
import toast from "react-hot-toast";
import TransactionDeleteConfirmation from "./TransactionDeleteConfirmation";
import ExportTransactionsPDF from "./ExportTransactionsPDF";
import ItemPerPageKeuangan from "./ItemPerPageKeuangan";
import TransactionFilter from "./TransactionFilter";
import TransactionTableHeader from "./TransactionTableHeader";
import TransactionTableBody from "./TransactionTableBody";
import { categoryColors } from "../utils/categoryColors";
import ToggleFilterTransactionButton from "./ToggleFilterTransactionButton";
import TransactionPagination from "./TransactionPagination";
import { Plus, ReceiptText, Pencil, Trash2, Inbox } from "lucide-react";
import { motion } from "framer-motion";

const TransactionTable = ({
   transactions = [],
   setTransactions,
   isLoadingTransactions = false,
}) => {
   const [showModal, setShowModal] = useState(false);
   const [editData, setEditData] = useState(null);
   const [isLoading, setIsLoading] = useState(false);
   const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
   const [transactionToDelete, setTransactionToDelete] = useState(null);

   // Pagination states
   const [currentPage, setCurrentPage] = useState(1);
   const [itemsPerPage, setItemsPerPage] = useState(10);
   const [showSearchFilters, setShowSearchFilters] = useState(false);

   // Search and filter states
   const [searchTerm, setSearchTerm] = useState("");
   const [searchColumn, setSearchColumn] = useState("all");
   const [searchAmountOperator, setSearchAmountOperator] = useState("equals");
   const [searchAmountValue, setSearchAmountValue] = useState("");
   const [categoryFilter, setCategoryFilter] = useState("all");
   const [walletFilter, setWalletFilter] = useState("all");

   // Pure derived filtering (zero flicker or double render)
   const filteredTransactions = useMemo(() => {
      if (!transactions || isLoadingTransactions) return transactions || [];
      let results = [...transactions];

      if (searchTerm) {
         const q = searchTerm.toLowerCase();
         results = results.filter((tx) => {
            if (searchColumn === "all") {
               return (
                  (tx.name || "").toLowerCase().includes(q) ||
                  (tx.category || "").toLowerCase().includes(q) ||
                  new Date(tx.date)
                     .toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                     })
                     .toLowerCase()
                     .includes(q)
               );
            }
            if (searchColumn === "date") {
               return new Date(tx.date)
                  .toLocaleDateString("id-ID", {
                     day: "numeric",
                     month: "short",
                     year: "numeric",
                  })
                  .toLowerCase()
                  .includes(q);
            }
            if (searchColumn === "name") {
               return (tx.name || "").toLowerCase().includes(q);
            }
            if (searchColumn === "category") {
               return (tx.category || "").toLowerCase().includes(q);
            }
            return true;
         });
      }

      if (searchAmountValue && searchAmountValue !== "") {
         const amountValue = parseFloat(searchAmountValue);
         if (!isNaN(amountValue)) {
            results = results.filter((tx) => {
               const txAmount = parseFloat(tx.amount);
               switch (searchAmountOperator) {
                  case "equals":
                     return txAmount === amountValue;
                  case "greater":
                     return txAmount > amountValue;
                  case "less":
                     return txAmount < amountValue;
                  case "greaterEqual":
                     return txAmount >= amountValue;
                  case "lessEqual":
                     return txAmount <= amountValue;
                  default:
                     return true;
               }
            });
         }
      }

      if (categoryFilter && categoryFilter !== "all") {
         results = results.filter((tx) => {
            const cat =
               tx.category === "Makanan" ? "Makanan & Minuman" : tx.category;
            return cat === categoryFilter;
         });
      }

      if (walletFilter && walletFilter !== "all") {
         results = results.filter((tx) => tx.wallet === walletFilter);
      }

      return results;
   }, [
      transactions,
      searchTerm,
      searchColumn,
      searchAmountOperator,
      searchAmountValue,
      categoryFilter,
      walletFilter,
      isLoadingTransactions,
   ]);

   const totalPages = useMemo(() => {
      if (filteredTransactions.length === 0) return 0;
      if (itemsPerPage === "all") return 1;
      return Math.ceil(filteredTransactions.length / itemsPerPage);
   }, [filteredTransactions.length, itemsPerPage]);

   const safePage = totalPages === 0 ? 1 : Math.min(currentPage, totalPages);

   const paginatedTransactions = useMemo(() => {
      if (filteredTransactions.length === 0) return [];
      if (itemsPerPage === "all") return filteredTransactions;
      const indexOfLastItem = safePage * itemsPerPage;
      const indexOfFirstItem = indexOfLastItem - itemsPerPage;
      return filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);
   }, [filteredTransactions, itemsPerPage, safePage]);

   const confirmDelete = (transaction) => {
      setTransactionToDelete(transaction);
      setShowDeleteConfirmation(true);
   };

   const handleDelete = async () => {
      if (!transactionToDelete) return;

      setIsLoading(true);
      try {
         await api.delete(`/transactions/${transactionToDelete._id}`);
         setTransactions((prev) =>
            prev.filter((tx) => tx._id !== transactionToDelete._id)
         );
         toast.success("Transaksi berhasil dihapus");
      } catch (error) {
         console.error("Delete transaction error", error);
         toast.error("Gagal menghapus transaksi");
      } finally {
         setIsLoading(false);
         setShowDeleteConfirmation(false);
         setTransactionToDelete(null);
      }
   };

   const openModalForEdit = (transaction) => {
      setEditData(transaction);
      setShowModal(true);
   };

   const goToPage = (page) => {
      if (page < 1 || page > totalPages) return;
      setCurrentPage(page);
   };

   const handleSearchSubmit = (e) => {
      e.preventDefault();
   };

   const resetFilters = () => {
      setSearchTerm("");
      setSearchColumn("all");
      setSearchAmountOperator("equals");
      setSearchAmountValue("");
      setCategoryFilter("all");
      setWalletFilter("all");
      setCurrentPage(1);
   };

   const handleFilterChange = (setter) => (value) => {
      setter(value);
      setCurrentPage(1);
   };

   const pageNumbers = useMemo(() => {
      if (totalPages <= 7) {
         return Array.from({ length: totalPages }, (_, i) => i + 1);
      }

      const pages = [1];
      if (safePage > 3) pages.push("...");

      const start = Math.max(2, safePage - 1);
      const end = Math.min(totalPages - 1, safePage + 1);

      for (let i = start; i <= end; i++) {
         pages.push(i);
      }

      if (safePage < totalPages - 2) pages.push("...");
      if (totalPages > 1) pages.push(totalPages);

      return pages;
   }, [safePage, totalPages]);

   return (
      <section className="ledger-card rounded-2xl p-5 sm:p-6">
         {/* Top Header & Toolbar */}
         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-[var(--color-border)] pb-4">
            <div className="flex items-center gap-3">
               <div className="w-9 h-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                  <ReceiptText size={18} className="stroke-[2]" />
               </div>
               <div>
                  <h2 className="font-semibold text-base sm:text-lg text-[var(--color-ink)] tracking-[-0.015em] leading-tight">
                     Buku catatan transaksi
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[var(--color-ink-muted)] mt-0.5">
                     Riwayat lengkap pengeluaran dan pemasukan pribadi
                  </p>
               </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
               <ToggleFilterTransactionButton
                  showSearchFilters={showSearchFilters}
                  setShowSearchFilters={setShowSearchFilters}
               />

               <ExportTransactionsPDF
                  transactions={transactions}
                  filteredTransactions={filteredTransactions}
               />

               <button
                  type="button"
                  onClick={() => {
                     setEditData(null);
                     setShowModal(true);
                  }}
                  disabled={isLoadingTransactions}
                  className="btn-tactile min-h-[40px] px-4 py-2 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium text-xs sm:text-sm disabled:opacity-50 flex items-center justify-center gap-1.5 flex-1 sm:flex-initial cursor-pointer"
               >
                  <Plus size={15} className="stroke-[2.2]" />
                  <span>Tambah transaksi</span>
               </button>
            </div>
         </div>

         {/* Filter Panel */}
         <TransactionFilter
            searchTerm={searchTerm}
            setSearchTerm={handleFilterChange(setSearchTerm)}
            searchColumn={searchColumn}
            setSearchColumn={handleFilterChange(setSearchColumn)}
            searchAmountOperator={searchAmountOperator}
            setSearchAmountOperator={handleFilterChange(setSearchAmountOperator)}
            searchAmountValue={searchAmountValue}
            setSearchAmountValue={handleFilterChange(setSearchAmountValue)}
            categoryFilter={categoryFilter}
            setCategoryFilter={handleFilterChange(setCategoryFilter)}
            walletFilter={walletFilter}
            setWalletFilter={handleFilterChange(setWalletFilter)}
            resetFilters={resetFilters}
            showSearchFilters={showSearchFilters}
            setShowSearchFilters={setShowSearchFilters}
            filteredTransactions={filteredTransactions}
            transactions={transactions}
            handleSearchSubmit={handleSearchSubmit}
         />

         <ItemPerPageKeuangan
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            filteredTransactions={filteredTransactions}
            setCurrentPage={setCurrentPage}
            currentPage={safePage}
         />

         {/* Desktop & Tablet Table View */}
         <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--color-border)] mt-4">
            <table className="w-full border-collapse">
               <TransactionTableHeader />
               <TransactionTableBody
                  isLoadingTransactions={isLoadingTransactions}
                  filteredTransactions={filteredTransactions}
                  paginatedTransactions={paginatedTransactions}
                  itemsPerPage={itemsPerPage}
                  currentPage={safePage}
                  openModalForEdit={openModalForEdit}
                  confirmDelete={confirmDelete}
                  transactions={transactions}
               />
            </table>
         </div>

         {/* Mobile Card Feed */}
         <div className="md:hidden flex flex-col gap-3 mt-4">
            {isLoadingTransactions ? (
               [1, 2, 3].map((i) => (
                  <div
                     key={i}
                     className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] animate-pulse space-y-2"
                  >
                     <div className="h-4 bg-[var(--color-surface-subtle)] rounded w-1/3" />
                     <div className="h-5 bg-[var(--color-surface-subtle)] rounded w-2/3" />
                     <div className="h-4 bg-[var(--color-surface-subtle)] rounded w-1/2" />
                  </div>
               ))
            ) : paginatedTransactions.length > 0 ? (
               paginatedTransactions.map((tx, idx) => {
                  const catStyle =
                     categoryColors[tx.category] ||
                     "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";

                  return (
                     <motion.div
                        key={tx._id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                           duration: 0.22,
                           delay: Math.min(idx * 0.025, 0.15),
                           ease: [0.22, 1, 0.36, 1],
                        }}
                        className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] flex items-center justify-between gap-3"
                     >
                        <div className="flex flex-col gap-1 min-w-0">
                           <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                 className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${catStyle}`}
                              >
                                 {tx.category}
                              </span>
                              {tx.wallet && (
                                 <span className="text-[11px] text-[var(--color-ink-muted)] bg-[var(--color-surface)] px-2 py-0.5 rounded border border-[var(--color-border)]">
                                    {tx.wallet}
                                 </span>
                              )}
                              <span className="text-[11px] font-mono text-[var(--color-ink-muted)] tabular-nums">
                                 {new Date(tx.date).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "short",
                                 })}
                              </span>
                           </div>
                           <h4 className="font-semibold text-sm text-[var(--color-ink)] truncate">
                              {tx.name}
                           </h4>
                           {tx.notes && (
                              <span className="text-xs text-[var(--color-ink-muted)] truncate block">
                                 {tx.notes}
                              </span>
                           )}
                           <p
                              className={`font-semibold text-sm font-mono tabular-nums ${
                                 tx.type === "income"
                                    ? "text-[var(--color-accent)]"
                                    : "text-[var(--color-ink)]"
                              }`}
                           >
                              {tx.type === "income" ? "+ " : ""}Rp{" "}
                              {Number(tx.amount).toLocaleString("id-ID")}
                           </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                           <button
                              type="button"
                              onClick={() => openModalForEdit(tx)}
                              className="p-2.5 rounded-xl text-[var(--color-ink-muted)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] transition-colors cursor-pointer"
                              title="Edit transaksi"
                              aria-label={`Edit ${tx.name}`}
                           >
                              <Pencil size={16} className="stroke-[2]" />
                           </button>
                           <button
                              type="button"
                              onClick={() => confirmDelete(tx)}
                              className="p-2.5 rounded-xl text-[var(--color-ink-muted)] hover:text-[var(--color-danger)] hover:bg-rose-500/10 transition-colors cursor-pointer"
                              title="Hapus transaksi"
                              aria-label={`Hapus ${tx.name}`}
                           >
                              <Trash2 size={16} className="stroke-[2]" />
                           </button>
                        </div>
                     </motion.div>
                  );
               })
            ) : (
               <div className="py-10 text-center text-sm text-[var(--color-ink-muted)] border border-dashed border-[var(--color-border)] rounded-xl flex flex-col items-center justify-center gap-2">
                  <Inbox size={24} className="opacity-50" />
                  <span>Belum ada transaksi</span>
               </div>
            )}
         </div>

         {totalPages > 1 && (
            <div className="mt-5">
               <TransactionPagination
                  currentPage={safePage}
                  totalPages={totalPages}
                  pageNumbers={pageNumbers}
                  goToPage={goToPage}
               />
            </div>
         )}

         {showModal && (
            <TransactionModal
               onClose={() => setShowModal(false)}
               editData={editData}
               existingTransactions={transactions}
               refreshTransactions={async () => {
                  const res = await api.get("/transactions");
                  setTransactions(res.data);
               }}
            />
         )}

         <TransactionDeleteConfirmation
            isOpen={showDeleteConfirmation}
            onClose={() => setShowDeleteConfirmation(false)}
            onConfirm={handleDelete}
            transactionName={transactionToDelete?.name}
            transactionAmount={transactionToDelete?.amount}
            isLoading={isLoading}
         />
      </section>
   );
};

export default TransactionTable;

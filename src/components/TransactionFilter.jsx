import { Search, RotateCcw, X } from "lucide-react";
import { walletCategories, getCustomWallets } from "../utils/walletsData";

const expenseCategories = [
   "Makanan & Minuman",
   "Transportasi",
   "Belanja",
   "Tagihan",
   "Hiburan",
   "Kesehatan",
   "Pendidikan",
   "Kebutuhan Pribadi",
   "Lainnya",
];

const incomeFilterCategories = [
   "Gaji",
   "Freelance",
   "Bonus",
   "Transfer Masuk",
   "Investasi",
   "Hadiah",
   "Lainnya Pemasukan",
];

const TransactionFilter = ({
   searchTerm,
   setSearchTerm,
   searchColumn,
   setSearchColumn,
   searchAmountOperator,
   setSearchAmountOperator,
   searchAmountValue,
   setSearchAmountValue,
   categoryFilter = "all",
   setCategoryFilter,
   walletFilter = "all",
   setWalletFilter,
   resetFilters,
   showSearchFilters,
   setShowSearchFilters,
   filteredTransactions,
   transactions,
   handleSearchSubmit,
}) => {
   const hasActiveFilter =
      searchTerm ||
      (searchAmountValue && searchAmountValue !== "") ||
      (categoryFilter && categoryFilter !== "all") ||
      (walletFilter && walletFilter !== "all");

   return (
      <div
         className={`mb-6 border border-[var(--color-border)] bg-[var(--color-bg)] rounded-2xl overflow-hidden ${
            !showSearchFilters ? "hidden sm:block" : "block"
         }`}
      >
         <div className="px-4 py-3 bg-[var(--color-surface)] border-b border-[var(--color-border)] flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[var(--color-ink)] flex items-center gap-2">
               <Search size={14} className="text-[var(--color-accent)] stroke-[2]" />
               <span>Filter & cari transaksi</span>
            </h3>
            <button
               type="button"
               onClick={() => setShowSearchFilters(false)}
               className="sm:hidden text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] p-1.5 rounded-lg cursor-pointer"
               aria-label="Tutup filter"
            >
               <X size={16} />
            </button>
         </div>

         <div className="p-4 sm:p-5">
            <form onSubmit={handleSearchSubmit} className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Text Search */}
                  <div>
                     <label
                        htmlFor="searchTerm"
                        className="block mb-1.5 text-xs font-medium text-[var(--color-ink)]"
                     >
                        Kata kunci
                     </label>
                     <div className="flex gap-2">
                        <input
                           type="text"
                           id="searchTerm"
                           value={searchTerm}
                           onChange={(e) => setSearchTerm(e.target.value)}
                           className="flex-1 min-h-[38px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] px-3 py-2 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-colors"
                           placeholder="Cari transaksi..."
                        />
                        <select
                           id="searchColumn"
                           value={searchColumn}
                           onChange={(e) => setSearchColumn(e.target.value)}
                           className="min-h-[38px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] px-2.5 py-2 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] cursor-pointer"
                        >
                           <option value="all">Semua</option>
                           <option value="name">Nama</option>
                           <option value="category">Kategori</option>
                           <option value="date">Tanggal</option>
                        </select>
                     </div>
                  </div>

                  {/* Amount Filter */}
                  <div>
                     <label
                        htmlFor="amountValue"
                        className="block mb-1.5 text-xs font-medium text-[var(--color-ink)]"
                     >
                        Nominal
                     </label>
                     <div className="flex gap-2">
                        <select
                           id="amountOperator"
                           value={searchAmountOperator}
                           onChange={(e) => setSearchAmountOperator(e.target.value)}
                           className="min-h-[38px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] px-2.5 py-2 rounded-xl text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] cursor-pointer"
                        >
                           <option value="equals">=</option>
                           <option value="greater">&gt;</option>
                           <option value="less">&lt;</option>
                           <option value="greaterEqual">≥</option>
                           <option value="lessEqual">≤</option>
                        </select>
                        <div className="relative flex-1">
                           <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-medium text-[var(--color-ink-muted)]">
                              Rp
                           </span>
                           <input
                              type="number"
                              id="amountValue"
                              value={searchAmountValue}
                              onChange={(e) => setSearchAmountValue(e.target.value)}
                              className="w-full min-h-[38px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] px-3 py-2 pl-9 rounded-xl text-xs sm:text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-colors"
                              placeholder="0"
                           />
                        </div>
                     </div>
                  </div>

                  {/* Category Filter */}
                  <div>
                     <label
                        htmlFor="categoryFilter"
                        className="block mb-1.5 text-xs font-medium text-[var(--color-ink)]"
                     >
                        Kategori
                     </label>
                     <select
                        id="categoryFilter"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter && setCategoryFilter(e.target.value)}
                        className="w-full min-h-[38px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] px-3 py-2 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] cursor-pointer"
                     >
                        <option value="all">Semua kategori</option>
                        <optgroup label="Pengeluaran">
                           {expenseCategories.map((c) => (
                              <option key={c} value={c}>
                                 {c}
                              </option>
                           ))}
                        </optgroup>
                        <optgroup label="Pemasukan">
                           {incomeFilterCategories.map((c) => (
                              <option key={c} value={c}>
                                 {c}
                              </option>
                           ))}
                        </optgroup>
                     </select>
                  </div>

                  {/* Wallet Filter */}
                  <div>
                     <label
                        htmlFor="walletFilter"
                        className="block mb-1.5 text-xs font-medium text-[var(--color-ink)]"
                     >
                        Sumber dana
                     </label>
                     <select
                        id="walletFilter"
                        value={walletFilter}
                        onChange={(e) => setWalletFilter && setWalletFilter(e.target.value)}
                        className="w-full min-h-[38px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] px-3 py-2 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] cursor-pointer"
                     >
                        <option value="all">Semua sumber dana</option>
                        {walletCategories.map((cat) => (
                           <optgroup key={cat.category} label={cat.category}>
                              {cat.items.map((item) => (
                                 <option key={item.name} value={item.name}>
                                    {item.name}
                                 </option>
                              ))}
                           </optgroup>
                        ))}
                        {getCustomWallets().length > 0 && (
                           <optgroup label="Sumber dana kustom">
                              {getCustomWallets().map((cw) => (
                                 <option key={cw.name} value={cw.name}>
                                    {cw.name}
                                 </option>
                              ))}
                           </optgroup>
                        )}
                     </select>
                  </div>
               </div>

               <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--color-border)]">
                  <div className="text-xs text-[var(--color-ink-muted)]">
                     {hasActiveFilter && (
                        <span>
                           Filter aktif:{" "}
                           <strong className="text-[var(--color-accent)] font-mono font-semibold tabular-nums">
                              {filteredTransactions.length}
                           </strong>{" "}
                           dari {(transactions || []).length} transaksi ditemukan
                        </span>
                     )}
                  </div>

                  <button
                     type="button"
                     onClick={resetFilters}
                     className="btn-tactile min-h-[36px] text-xs font-medium bg-[var(--color-surface)] text-[var(--color-ink)] border border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)] rounded-xl px-3.5 py-1.5 flex items-center gap-1.5 cursor-pointer ml-auto"
                  >
                     <RotateCcw size={13} className="stroke-[2]" />
                     <span>Reset filter</span>
                  </button>
               </div>
            </form>
         </div>
      </div>
   );
};

export default TransactionFilter;

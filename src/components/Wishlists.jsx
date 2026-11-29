import { useState, useMemo, useCallback } from "react";
import WishlistCard from "./WishlistCard";
import WishlistFilter from "./WishlistFilter";
import { Filter, Target, FolderX } from "lucide-react";

const Wishlists = ({ items, onUpdate, onDelete, isLoadingWishlists }) => {
   const [activeFilters, setActiveFilters] = useState({
      keyword: "",
      minPrice: "",
      maxPrice: "",
      sortBy: "createdAt",
      sortOrder: "desc",
   });
   const [showFilters, setShowFilters] = useState(false);

   const handleApplyFilters = useCallback((filters) => {
      setActiveFilters((prev) => ({
         ...prev,
         ...filters,
      }));
   }, []);

   const filteredItems = useMemo(() => {
      let result = [...(items || [])];

      if (activeFilters.keyword && activeFilters.keyword.trim() !== "") {
         const keywordLower = activeFilters.keyword.toLowerCase();
         result = result.filter(
            (item) =>
               item.name.toLowerCase().includes(keywordLower) ||
               (item.description &&
                  item.description.toLowerCase().includes(keywordLower))
         );
      }

      if (activeFilters.minPrice !== "") {
         const min = Number(activeFilters.minPrice);
         if (!isNaN(min)) {
            result = result.filter((item) => Number(item.price) >= min);
         }
      }

      if (activeFilters.maxPrice !== "") {
         const max = Number(activeFilters.maxPrice);
         if (!isNaN(max)) {
            result = result.filter((item) => Number(item.price) <= max);
         }
      }

      result.sort((a, b) => {
         let valueA;
         let valueB;

         if (activeFilters.sortBy === "price") {
            valueA = Number(a.price);
            valueB = Number(b.price);
         } else if (activeFilters.sortBy === "name") {
            valueA = a.name.toLowerCase();
            valueB = b.name.toLowerCase();
         } else {
            valueA = new Date(a.createdAt || 0);
            valueB = new Date(b.createdAt || 0);
         }

         if (activeFilters.sortOrder === "asc") {
            return valueA > valueB ? 1 : -1;
         }
         return valueA < valueB ? 1 : -1;
      });

      return result;
   }, [items, activeFilters]);

   const handleToggleFilters = () => {
      setShowFilters(!showFilters);
   };

   if (isLoadingWishlists) {
      return (
         <div className="py-16 text-center text-xs font-semibold text-[var(--color-ink-muted)]">
            Memuat daftar wishlist...
         </div>
      );
   }

   if (!items || items.length === 0) {
      return (
         <div className="border border-dashed border-[var(--color-border)] rounded-2xl p-10 sm:p-14 text-center bg-[var(--color-surface)]">
            <div className="w-12 h-12 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center mx-auto mb-4">
               <Target size={22} className="stroke-[2]" />
            </div>
            <h3 className="font-semibold text-lg tracking-tight text-[var(--color-ink)] mb-1.5">
               Target wishlist masih kosong
            </h3>
            <p className="text-sm text-[var(--color-ink-muted)] max-w-md mx-auto">
               Catat barang impian atau rencana tabungan Anda untuk memantau total dana yang perlu disiapkan.
            </p>
         </div>
      );
   }

   return (
      <div className="space-y-6">
         {/* Title & Mobile Toggle */}
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
            <div>
               <h2 className="font-semibold text-xl sm:text-2xl text-[var(--color-ink)] tracking-[-0.02em]">
                  Daftar target wishlist
               </h2>
               <p className="text-xs sm:text-[13px] text-[var(--color-ink-muted)] mt-0.5">
                  Total <span className="font-mono font-semibold text-[var(--color-ink)]">{items.length} item</span> rencana pembelian
               </p>
            </div>

            <button
               type="button"
               onClick={handleToggleFilters}
               className="btn-tactile min-h-[40px] md:hidden self-start px-3.5 py-2 rounded-xl text-xs font-medium bg-[var(--color-surface)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-ink)] border border-[var(--color-border)] flex items-center gap-2 cursor-pointer"
            >
               <Filter size={15} className="stroke-[2]" />
               <span>{showFilters ? "Sembunyikan filter" : "Filter & urutkan"}</span>
            </button>
         </div>

         {/* Filter Component */}
         <WishlistFilter
            onApplyFilters={handleApplyFilters}
            initialFilters={activeFilters}
            onToggleVisibility={handleToggleFilters}
            isVisible={showFilters}
         />

         {/* Filter status */}
         {filteredItems.length !== items.length && (
            <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-xl px-4 py-2.5 text-xs text-[var(--color-ink)] flex items-center justify-between shadow-xs">
               <span>
                  Menampilkan <strong className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">{filteredItems.length}</strong> dari {items.length} item sesuai kriteria pencarian
               </span>
            </div>
         )}

         {/* Grid Cards */}
         {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {filteredItems.map((item, index) => (
                  <WishlistCard
                     key={item._id || index}
                     item={item}
                     onUpdate={onUpdate}
                     onDelete={onDelete}
                     index={index}
                  />
               ))}
            </div>
         ) : (
            <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-2xl p-10 text-center shadow-xs">
               <FolderX size={36} className="mx-auto text-[var(--color-ink-muted)] mb-3 opacity-60" />
               <p className="text-sm font-medium text-[var(--color-ink)] mb-1">
                  Tidak ada item yang cocok
               </p>
               <p className="text-xs text-[var(--color-ink-muted)]">
                  Coba ubah kata kunci pencarian atau rentang harga filter Anda.
               </p>
            </div>
         )}
      </div>
   );
};

export default Wishlists;
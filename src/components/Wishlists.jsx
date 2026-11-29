import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import WishlistCard from "./WishlistCard";
import WishlistFilter from "./WishlistFilter";
import { Filter, Target, FolderX } from "lucide-react";
import { motion } from "framer-motion";
import { setupScrollReveal } from "../utils/gsapAnimations";

const Wishlists = ({ items, onUpdate, onDelete, isLoadingWishlists }) => {
   const gridRef = useRef(null);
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

   useEffect(() => {
      if (isLoadingWishlists || filteredItems.length === 0) return;
      return setupScrollReveal(gridRef.current, "[data-gsap-reveal]", {
         y: 20,
         duration: 0.45,
         stagger: 0.06,
         start: "top 92%",
      });
   }, [isLoadingWishlists, filteredItems.length]);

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
               <h2 className="font-extrabold text-xl sm:text-2xl text-[var(--color-ink)] tracking-tight">
                  Daftar Target Wishlist
               </h2>
               <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                  Total <span className="font-semibold text-[var(--color-ink)]">{items.length} item</span> rencana pembelian
               </p>
            </div>

            <motion.button
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={handleToggleFilters}
               className="md:hidden self-start px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[var(--color-ink)] border border-[var(--color-border)] shadow-xs flex items-center gap-2 cursor-pointer transition-colors"
            >
               <Filter size={15} className="stroke-[2.2]" />
               <span>{showFilters ? "Sembunyikan Filter" : "Filter & Urutkan"}</span>
            </motion.button>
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
            <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {filteredItems.map((item, index) => (
                  <div key={item._id || index} data-gsap-reveal>
                     <WishlistCard
                        item={item}
                        onUpdate={onUpdate}
                        onDelete={onDelete}
                        index={index}
                     />
                  </div>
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
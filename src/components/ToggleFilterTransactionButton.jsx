import { Filter } from "lucide-react";

export default function ToggleFilterTransactionButton({
   showSearchFilters,
   setShowSearchFilters,
}) {
   return (
      <button
         type="button"
         onClick={() => setShowSearchFilters(!showSearchFilters)}
         className="btn-tactile min-h-[40px] sm:hidden text-xs font-medium bg-[var(--color-surface)] text-[var(--color-ink)] border border-[var(--color-border)] rounded-xl px-3.5 py-2 hover:bg-[var(--color-surface-subtle)] flex items-center justify-center gap-1.5 cursor-pointer"
      >
         <Filter size={14} className="stroke-[2]" />
         <span>{showSearchFilters ? "Tutup filter" : "Filter data"}</span>
      </button>
   );
}

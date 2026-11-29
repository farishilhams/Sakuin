import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

export default function TransactionPagination({
   currentPage,
   totalPages,
   goToPage,
   pageNumbers,
}) {
   return (
      <div className="flex justify-center items-center mt-6 gap-1.5 flex-wrap text-xs select-none">
         <button
            type="button"
            onClick={() => goToPage(1)}
            disabled={currentPage === 1}
            className="btn-tactile w-9 h-9 rounded-xl flex items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            aria-label="Halaman Pertama"
         >
            <ChevronsLeft size={14} className="stroke-[2]" />
         </button>

         <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="btn-tactile w-9 h-9 rounded-xl flex items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            aria-label="Halaman Sebelumnya"
         >
            <ChevronLeft size={14} className="stroke-[2]" />
         </button>

         <div className="flex gap-1 overflow-x-auto px-1 max-w-[calc(100%-150px)] sm:max-w-full">
            {pageNumbers.map((page, index) =>
               page === "..." ? (
                  <span
                     key={`ellipsis-${index}`}
                     className="w-9 h-9 flex items-center justify-center text-[var(--color-ink-muted)] font-mono"
                  >
                     ...
                  </span>
               ) : (
                  <button
                     key={page}
                     type="button"
                     onClick={() => goToPage(page)}
                     className={`btn-tactile w-9 h-9 rounded-xl flex items-center justify-center font-mono font-semibold text-xs cursor-pointer ${
                        currentPage === page
                           ? "bg-[var(--color-accent)] text-white"
                           : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
                     }`}
                     aria-current={currentPage === page ? "page" : undefined}
                  >
                     {page}
                  </button>
               )
            )}
         </div>

         <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="btn-tactile w-9 h-9 rounded-xl flex items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            aria-label="Halaman Berikutnya"
         >
            <ChevronRight size={14} className="stroke-[2]" />
         </button>

         <button
            type="button"
            onClick={() => goToPage(totalPages)}
            disabled={currentPage === totalPages}
            className="btn-tactile w-9 h-9 rounded-xl flex items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            aria-label="Halaman Terakhir"
         >
            <ChevronsRight size={14} className="stroke-[2]" />
         </button>
      </div>
   );
}

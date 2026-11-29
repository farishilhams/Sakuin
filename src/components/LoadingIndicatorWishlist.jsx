import { Loader2 } from "lucide-react";

const LoadingIndicatorWishlist = ({ message = "Memproses..." }) => {
   return (
      <div className="py-2 px-3.5 bg-[var(--color-surface-subtle)] text-[var(--color-ink)] rounded-xl border border-[var(--color-border)] inline-flex items-center gap-2 text-xs font-medium">
         <Loader2 size={14} className="animate-spin text-[var(--color-accent)]" />
         <span>{message}</span>
      </div>
   );
};

export default LoadingIndicatorWishlist;

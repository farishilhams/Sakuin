import { useState } from "react";
import WishlistDeleteConfirmation from "./WishlistDeleteConfirmation";
import { Pencil, Trash2, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

const WishlistCard = ({ item, onUpdate, onDelete, index }) => {
   const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
   const [isDeleting, setIsDeleting] = useState(false);

   const confirmDelete = () => {
      setShowDeleteConfirm(true);
   };

   const handleDelete = async () => {
      setIsDeleting(true);
      try {
         await onDelete(item._id);
      } catch (error) {
         console.error("Error deleting wishlist item", error);
      } finally {
         setIsDeleting(false);
         setShowDeleteConfirm(false);
      }
   };

   const rawImage = Array.isArray(item.imageUrls)
      ? item.imageUrls[0]
      : item.imageUrls;
   const safeImageSrc =
      typeof rawImage === "string" && /^https?:\/\//i.test(rawImage.trim())
         ? rawImage.trim()
         : "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250' viewBox='0 0 400 250'%3E%3Crect width='400' height='250' fill='%23eef1ef'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='13' fill='%235b6661'%3ETidak ada foto produk%3C/text%3E%3C/svg%3E";

   const safePurchaseLink =
      typeof item.purchaseLink === "string" &&
      /^https?:\/\//i.test(item.purchaseLink.trim())
         ? item.purchaseLink.trim()
         : "";

   return (
      <>
         <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04, duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl overflow-hidden hover:-translate-y-0.5 transition-transform duration-150 flex flex-col justify-between group"
         >
            {/* Image Container */}
            <div className="relative aspect-[16/10] w-full bg-[var(--color-surface-subtle)] overflow-hidden border-b border-[var(--color-border)]">
               <img
                  src={safeImageSrc}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                  onError={(e) => {
                     e.target.onerror = null;
                     e.target.src =
                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250' viewBox='0 0 400 250'%3E%3Crect width='400' height='250' fill='%23eef1ef'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='13' fill='%235b6661'%3ETidak ada foto produk%3C/text%3E%3C/svg%3E";
                  }}
               />
            </div>

            {/* Content Section */}
            <div className="p-5 flex-1 flex flex-col justify-between">
               <div>
                  <h3 className="font-semibold text-base text-[var(--color-ink)] tracking-tight mb-1 line-clamp-1">
                     {item.name}
                  </h3>
                  <p className="font-mono font-semibold text-sm text-[var(--color-accent)] tabular-nums mb-2.5">
                     Rp {Number(item.price || 0).toLocaleString("id-ID")}
                  </p>

                  <p className="text-xs text-[var(--color-ink-muted)] line-clamp-2 mb-4">
                     {item.description || "Tidak ada catatan deskripsi."}
                  </p>

                  {/* Purchase Link */}
                  {safePurchaseLink && (
                     <div className="mb-2">
                        <a
                           href={safePurchaseLink}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                           <span>Buka Toko / Link Produk</span>
                           <ExternalLink size={12} />
                        </a>
                     </div>
                  )}
               </div>

               {/* Action Buttons */}
               <div className="flex gap-2 pt-4 border-t border-[var(--color-border)] justify-end">
                  <button
                     onClick={() => onUpdate(item)}
                     className="px-3 py-1.5 rounded-xl border border-[var(--color-border)] hover:bg-[var(--color-bg)] text-[var(--color-ink)] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                     <Pencil size={13} className="stroke-[2.2]" />
                     <span>Edit</span>
                  </button>

                  <button
                     onClick={confirmDelete}
                     className="px-3 py-1.5 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                     <Trash2 size={13} className="stroke-[2.2]" />
                     <span>Hapus</span>
                  </button>
               </div>
            </div>
         </motion.div>

         {/* Delete Confirmation Modal */}
         <WishlistDeleteConfirmation
            isOpen={showDeleteConfirm}
            onClose={() => setShowDeleteConfirm(false)}
            onConfirm={handleDelete}
            wishlistItem={item}
            isLoading={isDeleting}
         />
      </>
   );
};

export default WishlistCard;

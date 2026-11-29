import React from "react";
import { Plus } from "lucide-react";

const AddWishlistButton = ({ onClick }) => {
   return (
      <button
         type="button"
         onClick={onClick}
         className="btn-tactile min-h-[42px] px-4 py-2.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium text-sm flex items-center gap-2 cursor-pointer shrink-0"
      >
         <Plus size={16} className="stroke-[2.2]" />
         <span>Tambah target wishlist</span>
      </button>
   );
};

export default AddWishlistButton;

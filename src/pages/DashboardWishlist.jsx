import { useState, useEffect, useContext, useCallback } from "react";
import api from "../utils/api";
import Wishlists from "../components/Wishlists";
import WishlistModal from "../components/WishlistModal";
import { AuthContext } from "../context/AuthContext";
import toast from "react-hot-toast";
import WishlistStatsCard from "../components/WishlistStatsCard";
import AddWishlistButton from "../components/AddWishlistButton";
import LoadingIndicatorWishlist from "../components/LoadingIndicatorWishlist";
import { getCache, setCache, getStoredUserId } from "../utils/cacheHelper";

const DashboardWishlist = () => {
   const { user } = useContext(AuthContext);
   const userId = user?._id || user?.id || getStoredUserId();

   const [items, setItems] = useState(
      () => getCache("wishlist", userId)?.items || []
   );
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [currentItem, setCurrentItem] = useState(null);
   const [totalPrice, setTotalPrice] = useState(
      () => getCache("wishlist", userId)?.totalPrice || 0
   );
   const [totalItem, setTotalItem] = useState(
      () => getCache("wishlist", userId)?.totalItem || 0
   );
   const [isLoadingDelete, setIsLoadingDelete] = useState(false);
   const [isLoadingWishlists, setIsLoadingWishlists] = useState(
      () => !getCache("wishlist", userId)
   );

   const fetchWishlist = useCallback(async () => {
      const hasCache = Boolean(getCache("wishlist", userId));
      try {
         if (!hasCache) setIsLoadingWishlists(true);
         const response = await api.get("/wishlist");
         const nextItems = response.data.items || [];
         const nextTotalPrice = response.data.totalPrice || 0;
         const nextTotalItem = response.data.totalItem || 0;

         setItems(nextItems);
         setTotalPrice(nextTotalPrice);
         setTotalItem(nextTotalItem);
         setCache("wishlist", userId, {
            items: nextItems,
            totalPrice: nextTotalPrice,
            totalItem: nextTotalItem,
         });
      } catch (error) {
         console.error("Error fetching wishlist:", error);
         if (
            !hasCache &&
            !error?.isAuthError &&
            error?.response?.status !== 401 &&
            error?.response?.status !== 403
         ) {
            toast.error("Gagal memuat data wishlist");
         }
      } finally {
         setIsLoadingWishlists(false);
      }
   }, [userId]);

   useEffect(() => {
      if (!isLoadingWishlists && userId) {
         setCache("wishlist", userId, { items, totalPrice, totalItem });
      }
   }, [items, totalPrice, totalItem, isLoadingWishlists, userId]);

   useEffect(() => {
      fetchWishlist();
   }, [fetchWishlist]);

   const handleUpdate = (item) => {
      setCurrentItem(item);
      setIsModalOpen(true);
   };

   const handleDelete = async (itemId) => {
      setIsLoadingDelete(true);
      try {
         const itemToDelete = items.find((item) => item._id === itemId);
         await api.delete(`/wishlist/${itemId}`);
         setItems((prev) => prev.filter((item) => item._id !== itemId));
         setTotalPrice((prev) => Math.max(0, prev - (itemToDelete?.price || 0)));
         setTotalItem((prev) => Math.max(0, prev - 1));
         toast.success("Item berhasil dihapus");
      } catch (error) {
         console.error("Error deleting wishlist item:", error);
         toast.error("Gagal menghapus item");
      } finally {
         setIsLoadingDelete(false);
      }
   };

   const handleSave = async (item) => {
      try {
         if (currentItem) {
            const response = await api.put(`/wishlist/${item._id}`, item);
            setItems((prev) =>
               prev.map((i) =>
                  i._id === item._id ? response.data.whistlist : i
               )
            );
            setTotalPrice(
               (prev) => prev + (item.price || 0) - (currentItem.price || 0)
            );
         } else {
            const response = await api.post("/wishlist", item);
            setItems((prev) => [...prev, response.data.whistlist]);
            setTotalPrice((prev) => prev + (item.price || 0));
            setTotalItem((prev) => prev + 1);
         }
         setIsModalOpen(false);
         toast.success("Item berhasil disimpan");
      } catch (error) {
         console.error("Error saving wishlist item:", error);
         toast.error("Gagal menyimpan item");
      }
   };

   const handleAdd = () => {
      setCurrentItem(null);
      setIsModalOpen(true);
   };

   return (
      <div className="flex-1 w-full bg-transparent">
         <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-7">
            {/* Page Masthead & Action */}
            <section className="ledger-card rounded-2xl p-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
               <div>
                  <h1 className="font-semibold text-2xl sm:text-[28px] text-[var(--color-ink)] tracking-[-0.025em]">
                     Target wishlist
                  </h1>
                  <p className="text-sm text-[var(--color-ink-muted)] mt-1">
                     Catat barang impian dan pantau total estimasi dana yang ingin dicapai.
                  </p>
               </div>
               <div className="flex items-center gap-3 shrink-0">
                  {isLoadingDelete && (
                     <LoadingIndicatorWishlist message="Menghapus item..." />
                  )}
                  <AddWishlistButton onClick={handleAdd} />
               </div>
            </section>

            {/* Asymmetric Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
               <div className="md:col-span-5 flex">
                  <WishlistStatsCard
                     title="Total item wishlist"
                     value={totalItem}
                  />
               </div>
               <div className="md:col-span-7 flex">
                  <WishlistStatsCard
                     title="Total estimasi dana target"
                     value={totalPrice}
                     isPrice={true}
                  />
               </div>
            </div>

            {/* Wishlist Grid */}
            <Wishlists
               isLoadingWishlists={isLoadingWishlists}
               items={items}
               onUpdate={handleUpdate}
               onDelete={handleDelete}
            />
         </main>

         <WishlistModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSave}
            item={currentItem}
         />
      </div>
   );
};

export default DashboardWishlist;

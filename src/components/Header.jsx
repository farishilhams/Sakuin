import { useState, useRef, useEffect, useContext } from "react";
import { useNavigate, useLocation, NavLink } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import ThemeSwitcher from "./ThemeSwitcher";
import ReceiptScannerModal from "./ReceiptScannerModal";
import {
   LogOut,
   Wallet,
   Receipt,
   User,
   ShieldCheck,
   ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { dropdownMenu, tapScale, tapScaleSubtle } from "../utils/motionVariants";
import { getAvatarUrl } from "../utils/avatarHelper";

const NAV_TABS = [
   { key: "dashboard", to: "/", end: true, label: "Arus kas & anggaran" },
   { key: "wishlist", to: "/wishlist", end: false, label: "Target wishlist" },
   { key: "history", to: "/history", end: false, label: "Riwayat & arsip" },
];

export default function Header({ onTransactionSaved, onOpenScanner }) {
   const { user, logout } = useContext(AuthContext);
   const navigate = useNavigate();
   const location = useLocation();

   const [isScannerOpen, setIsScannerOpen] = useState(false);
   const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

   const profileDropdownRef = useRef(null);
   const tabRefs = useRef({});
   const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

   const isDashboard = location.pathname === "/";
   const isWishlist = location.pathname === "/wishlist";
   const isHistory =
      location.pathname === "/history" || location.pathname === "/riwayat";
   const isProfile =
      location.pathname === "/profile" || location.pathname === "/profil";

   const activeTabKey = isDashboard
      ? "dashboard"
      : isWishlist
      ? "wishlist"
      : isHistory
      ? "history"
      : null;

   useEffect(() => {
      const updatePillPosition = () => {
         if (!activeTabKey) {
            setPillStyle((prev) => ({ ...prev, opacity: 0 }));
            return;
         }
         const activeEl = tabRefs.current[activeTabKey];
         if (activeEl) {
            setPillStyle({
               left: activeEl.offsetLeft,
               width: activeEl.offsetWidth,
               opacity: 1,
            });
         }
      };

      updatePillPosition();
      document.fonts?.ready?.then(updatePillPosition);
      window.addEventListener("resize", updatePillPosition);
      return () => window.removeEventListener("resize", updatePillPosition);
   }, [activeTabKey]);

   const handleOpenScanner = () => {
      if (onOpenScanner) {
         onOpenScanner();
      } else {
         setIsScannerOpen(true);
      }
   };

   const initials = user?.name
      ? user.name
           .split(" ")
           .filter(Boolean)
           .map((n) => n[0])
           .slice(0, 2)
           .join("")
           .toUpperCase()
      : "SK";

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (
            profileDropdownRef.current &&
            !profileDropdownRef.current.contains(event.target)
         ) {
            setIsProfileDropdownOpen(false);
         }
      };

      const handleKeyDown = (event) => {
         if (event.key === "Escape") {
            setIsProfileDropdownOpen(false);
         }
      };

      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
         document.removeEventListener("mousedown", handleClickOutside);
         document.removeEventListener("keydown", handleKeyDown);
      };
   }, []);

   const handleLogoutClick = async () => {
      setIsProfileDropdownOpen(false);
      await logout();
   };

   return (
      <>
         <header className="sticky top-0 z-40 glass-header px-4 sm:px-6 lg:px-8 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
               {/* Brand / Logo */}
               <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="cursor-pointer flex items-center gap-2.5 select-none text-left focus-visible:rounded-xl"
               >
                  <div className="w-9 h-9 rounded-xl bg-[var(--color-accent)] flex items-center justify-center text-white shrink-0">
                     <Wallet size={18} className="stroke-[2.2]" />
                  </div>
                  <div className="flex flex-col">
                     <span className="font-semibold text-lg sm:text-xl tracking-[-0.03em] text-[var(--color-ink)] leading-none">
                        Saku<span className="text-[var(--color-accent)]">in</span>
                     </span>
                     <span className="text-xs font-medium text-[var(--color-ink-muted)] mt-0.5 leading-none">
                        Pengelola uang saku
                     </span>
                  </div>
               </button>

               {/* Desktop Navigation Links */}
               <nav className="hidden md:flex items-center gap-2" aria-label="Navigasi Utama">
                  <div className="relative flex items-center bg-[var(--color-surface-subtle)] p-1 rounded-xl border border-[var(--color-border)]">
                     {/* Horizontal-only active pill */}
                     <motion.div
                        aria-hidden="true"
                        initial={false}
                        animate={{
                           x: pillStyle.left,
                           width: pillStyle.width,
                           opacity: pillStyle.opacity,
                        }}
                        transition={{
                           duration: 0.24,
                           ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute top-1 bottom-1 left-0 bg-[var(--color-accent)] rounded-lg pointer-events-none"
                     />

                     {NAV_TABS.map((tab) => {
                        const isTabActive = activeTabKey === tab.key;
                        return (
                           <NavLink
                              key={tab.key}
                              ref={(el) => {
                                 tabRefs.current[tab.key] = el;
                              }}
                              to={tab.to}
                              end={tab.end}
                              className={`relative z-10 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                                 isTabActive
                                    ? "text-white"
                                    : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                              }`}
                           >
                              {tab.label}
                           </NavLink>
                        );
                     })}
                  </div>

                  {/* Receipt / QRIS Scanner CTA */}
                  <motion.button
                     whileTap={tapScale}
                     type="button"
                     onClick={handleOpenScanner}
                     className="btn-tactile min-h-[40px] flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium text-[13px] cursor-pointer"
                     title="Pindai struk atau bukti transfer QRIS"
                  >
                     <Receipt size={15} className="stroke-[2]" />
                     <span>Pindai struk</span>
                  </motion.button>

                  {/* Theme Switcher */}
                  <div className="border border-[var(--color-border)] rounded-xl p-0.5 bg-[var(--color-surface)]">
                     <ThemeSwitcher />
                  </div>
               </nav>

               {/* Right Section: Mobile Controls & Profile Dropdown */}
               <div className="flex items-center gap-2">
                  <div className="md:hidden">
                     <motion.button
                        whileTap={tapScaleSubtle}
                        type="button"
                        onClick={handleOpenScanner}
                        className="btn-tactile min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-medium cursor-pointer"
                        aria-label="Pindai Struk"
                     >
                        <Receipt size={14} />
                        <span>Pindai</span>
                     </motion.button>
                  </div>

                  <div className="md:hidden border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)]">
                     <ThemeSwitcher />
                  </div>

                  {/* User Profile Dropdown */}
                  <div className="relative" ref={profileDropdownRef}>
                     <motion.button
                        whileTap={tapScaleSubtle}
                        type="button"
                        onClick={() =>
                           setIsProfileDropdownOpen(!isProfileDropdownOpen)
                        }
                        aria-expanded={isProfileDropdownOpen}
                        className={`min-h-[38px] flex items-center gap-2 p-1 pl-1 pr-2 rounded-xl border transition-colors cursor-pointer select-none ${
                           isProfileDropdownOpen || isProfile
                              ? "bg-[var(--color-accent-soft)] border-[var(--color-accent)]/30 text-[var(--color-accent)]"
                              : "bg-[var(--color-surface)] border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-ink)]"
                        }`}
                        aria-label="Menu profil pengguna"
                        title="Profil & Pengaturan Akun"
                     >
                        {user?.avatar ? (
                           <img
                              src={getAvatarUrl(user.avatar)}
                              alt={user.name || "Profil"}
                              className="w-7 h-7 rounded-lg object-cover border border-[var(--color-border)]"
                              onError={(e) => {
                                 e.target.onerror = null;
                                 e.target.style.display = "none";
                              }}
                           />
                        ) : (
                           <div className="w-7 h-7 rounded-lg bg-[var(--color-accent)] text-white flex items-center justify-center font-semibold text-xs">
                              {initials}
                           </div>
                        )}
                        <span className="hidden sm:inline font-medium text-[13px] max-w-[100px] truncate text-[var(--color-ink)]">
                           {user?.name?.split(" ")[0] || "Akun"}
                        </span>
                        <ChevronDown
                           size={13}
                           className={`transition-transform duration-150 text-[var(--color-ink-muted)] ${
                              isProfileDropdownOpen ? "rotate-180" : ""
                           }`}
                        />
                     </motion.button>

                     <AnimatePresence>
                        {isProfileDropdownOpen && (
                           <motion.div
                              variants={dropdownMenu}
                              initial="initial"
                              animate="animate"
                              exit="exit"
                              className="absolute right-0 mt-2 w-64 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-lg p-2 z-50 select-none"
                           >
                              <div className="p-3 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] mb-1.5 flex items-center gap-3">
                                 {user?.avatar ? (
                                    <img
                                       src={getAvatarUrl(user.avatar)}
                                       alt={user.name || "User"}
                                       className="w-10 h-10 rounded-xl object-cover border border-[var(--color-border)] shrink-0"
                                    />
                                 ) : (
                                    <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                                       {initials}
                                    </div>
                                 )}
                                 <div className="min-w-0 flex-1">
                                    <div className="font-semibold text-xs text-[var(--color-ink)] truncate">
                                       {user?.name || "Pengguna Sakuin"}
                                    </div>
                                    <div className="text-xs text-[var(--color-ink-muted)] truncate">
                                       {user?.email || "-"}
                                    </div>
                                    <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded-md text-[11px] font-medium bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                                       <ShieldCheck size={11} />
                                       <span>
                                          {user?.provider === "google"
                                             ? "Akun Google"
                                             : "Terverifikasi"}
                                       </span>
                                    </span>
                                 </div>
                              </div>

                              <button
                                 type="button"
                                 onClick={() => {
                                    setIsProfileDropdownOpen(false);
                                    navigate("/profile");
                                 }}
                                 className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                                    isProfile
                                       ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                                       : "text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
                                 }`}
                              >
                                 <User
                                    size={15}
                                    className="text-[var(--color-accent)] stroke-[2]"
                                 />
                                 <span>Profil akun saya</span>
                              </button>

                              <div className="my-1.5 border-t border-[var(--color-border)]" />

                              <button
                                 type="button"
                                 onClick={handleLogoutClick}
                                 className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium text-[var(--color-danger)] bg-rose-500/8 hover:bg-rose-500/14 transition-colors cursor-pointer"
                              >
                                 <span>Keluar dari akun</span>
                                 <LogOut size={14} className="stroke-[2]" />
                              </button>
                           </motion.div>
                        )}
                     </AnimatePresence>
                  </div>
               </div>
            </div>
         </header>

         {!onOpenScanner && (
            <ReceiptScannerModal
               isOpen={isScannerOpen}
               onClose={() => setIsScannerOpen(false)}
               onTransactionSaved={(newTx) => {
                  if (onTransactionSaved) {
                     onTransactionSaved(newTx);
                  }
               }}
            />
         )}
      </>
   );
}

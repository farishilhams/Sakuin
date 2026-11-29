import React, { useState, useRef, useEffect, useContext } from "react";
import { useNavigate, useLocation, NavLink } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import ThemeSwitcher from "./ThemeSwitcher";
import ReceiptScannerModal from "./ReceiptScannerModal";
import {
   LogOut,
   Receipt,
   User,
   ShieldCheck,
   ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { dropdownMenu, tapScale, tapScaleSubtle } from "../utils/motionVariants";
import { getAvatarUrl } from "../utils/avatarHelper";

export default function Header({ onTransactionSaved, onOpenScanner }) {
   const { user, logout } = useContext(AuthContext);
   const navigate = useNavigate();
   const location = useLocation();

   const [isScannerOpen, setIsScannerOpen] = useState(false);
   const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

   const profileDropdownRef = useRef(null);
   const navContainerRef = useRef(null);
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

   // Hitung posisi horizontal pill secara lokal terhadap container nav (kebal terhadap scrollY)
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
      window.addEventListener("resize", updatePillPosition);

      let ro = null;
      if (typeof ResizeObserver !== "undefined" && navContainerRef.current) {
         ro = new ResizeObserver(updatePillPosition);
         ro.observe(navContainerRef.current);
      }

      if (typeof document !== "undefined" && document.fonts?.ready) {
         document.fonts.ready.then(updatePillPosition).catch(() => {});
      }

      return () => {
         window.removeEventListener("resize", updatePillPosition);
         ro?.disconnect();
      };
   }, [activeTabKey]);

   const handleOpenScanner = () => {
      if (onOpenScanner) {
         onOpenScanner();
      } else {
         setIsScannerOpen(true);
      }
   };

   // Hitung inisial nama jika foto profil belum ada
   const initials = user?.name
      ? user.name
           .split(" ")
           .filter(Boolean)
           .map((n) => n[0])
           .slice(0, 2)
           .join("")
           .toUpperCase()
      : "SK";

   // Menutup dropdown saat klik di luar area atau menekan tombol Escape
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
         <header className="sticky top-0 z-40 glass-header border-b border-[var(--color-border)] px-4 sm:px-8 py-3 transition-colors duration-200">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
               {/* Brand / Logo */}
               <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={tapScale}
                  onClick={() => navigate("/")}
                  className="cursor-pointer flex items-center gap-2.5 select-none"
               >
                  <div className="w-9 h-9 rounded-xl bg-[var(--color-accent)] flex items-center justify-center text-white shrink-0">
                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="2" />
                        <path d="M15 12H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="15" cy="12" r="1.5" fill="currentColor" />
                     </svg>
                  </div>
                  <div className="flex flex-col">
                     <span className="font-semibold text-xl sm:text-2xl tracking-[-0.03em] text-[var(--color-ink)] leading-none">
                        Saku<span className="text-[var(--color-accent)]">in</span>
                     </span>
                     <span className="text-[11px] font-medium text-[var(--color-ink-muted)] mt-0.5 hidden min-[420px]:block whitespace-nowrap">
                        Pengelola uang saku
                     </span>
                  </div>
               </motion.div>

               {/* Desktop Navigation Links — Architectural Underline Indicator */}
               <nav className="hidden md:flex items-center gap-4">
                  <div
                     ref={navContainerRef}
                     className="relative flex items-center gap-1 border-b border-[var(--color-border)]"
                  >
                     {/* Horizontal-only Crisp 2px Underline Indicator */}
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
                        className="absolute -bottom-[1px] left-0 h-[2px] bg-[var(--color-accent)] pointer-events-none"
                     />

                     {/* Nav Tab: Arus Kas */}
                     <NavLink
                        ref={(el) => {
                           tabRefs.current.dashboard = el;
                        }}
                        to="/"
                        end
                        className={({ isActive }) =>
                           `relative z-10 px-3.5 py-2.5 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                              isActive
                                 ? "text-[var(--color-ink)] font-semibold"
                                 : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                           }`
                        }
                     >
                        <span>Arus kas & anggaran</span>
                     </NavLink>

                     {/* Nav Tab: Wishlist */}
                     <NavLink
                        ref={(el) => {
                           tabRefs.current.wishlist = el;
                        }}
                        to="/wishlist"
                        className={({ isActive }) =>
                           `relative z-10 px-3.5 py-2.5 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                              isActive
                                 ? "text-[var(--color-ink)] font-semibold"
                                 : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                           }`
                        }
                     >
                        <span>Target wishlist</span>
                     </NavLink>

                     {/* Nav Tab: Riwayat & Arsip */}
                     <NavLink
                        ref={(el) => {
                           tabRefs.current.history = el;
                        }}
                        to="/history"
                        className={() =>
                           `relative z-10 px-3.5 py-2.5 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                              isHistory
                                 ? "text-[var(--color-ink)] font-semibold"
                                 : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                           }`
                        }
                     >
                        <span>Riwayat & arsip</span>
                     </NavLink>
                  </div>

                  {/* Receipt / QRIS Scanner CTA Button */}
                  <motion.button
                     whileHover={{ scale: 1.03 }}
                     whileTap={tapScale}
                     type="button"
                     onClick={handleOpenScanner}
                     className="btn-tactile flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium text-xs cursor-pointer"
                     title="Pindai Struk atau Bukti Transfer QRIS"
                  >
                     <Receipt size={15} className="stroke-[2.2]" />
                     <span>Pindai Struk</span>
                  </motion.button>

                  {/* Theme Switcher */}
                  <div className="border border-[var(--color-border)] rounded-xl p-0.5 bg-[var(--color-surface)]">
                     <ThemeSwitcher />
                  </div>
               </nav>

               {/* Right Section: Universal User Avatar Dropdown (All Breakpoints) */}
               <div className="flex items-center gap-2">
                  {/* Quick Mobile Pindai CTA */}
                  <div className="md:hidden">
                     <motion.button
                        whileTap={tapScaleSubtle}
                        type="button"
                        onClick={handleOpenScanner}
                        className="btn-tactile flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-medium cursor-pointer"
                        aria-label="Pindai Struk"
                     >
                        <Receipt size={14} />
                        <span className="font-semibold text-xs">Pindai</span>
                     </motion.button>
                  </div>

                  {/* Mobile Theme Switcher */}
                  <div className="md:hidden border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)]">
                     <ThemeSwitcher />
                  </div>

                  {/* User Profile Avatar with Animated Dropdown Menu */}
                  <div className="relative" ref={profileDropdownRef}>
                     <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={tapScaleSubtle}
                        type="button"
                        onClick={() =>
                           setIsProfileDropdownOpen(!isProfileDropdownOpen)
                        }
                        className={`flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-2xl border transition-all cursor-pointer select-none ${
                           isProfileDropdownOpen || isProfile
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 shadow-xs"
                              : "bg-[var(--color-surface)] border-[var(--color-border)] hover:border-emerald-500/30 text-[var(--color-ink)]"
                        }`}
                        aria-label="Menu profil pengguna"
                        title="Profil & Pengaturan Akun"
                     >
                        {user?.avatar ? (
                           <img
                              src={getAvatarUrl(user.avatar)}
                              alt={user.name || "Profil"}
                              className="w-8 h-8 rounded-xl object-cover border border-emerald-500/30"
                              onError={(e) => {
                                 e.target.onerror = null;
                                 e.target.style.display = "none";
                              }}
                           />
                        ) : (
                           <div className="w-8 h-8 rounded-xl bg-[var(--color-accent)] text-white flex items-center justify-center font-semibold text-xs">
                              {initials}
                           </div>
                        )}
                        <span className="hidden sm:inline font-semibold text-xs max-w-[100px] truncate text-[var(--color-ink)]">
                           {user?.name?.split(" ")[0] || "Akun"}
                        </span>
                        <ChevronDown
                           size={13}
                           className={`transition-transform duration-200 text-[var(--color-ink-muted)] ${
                              isProfileDropdownOpen ? "rotate-180" : ""
                           }`}
                        />
                     </motion.button>

                     {/* Animated Dropdown Menu (Framer Motion) */}
                     <AnimatePresence>
                        {isProfileDropdownOpen && (
                           <motion.div
                              variants={dropdownMenu}
                              initial="initial"
                              animate="animate"
                              exit="exit"
                              className="absolute right-0 mt-2 w-64 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xl p-2 z-50 select-none backdrop-blur-md"
                           >
                              {/* Non-interactive Profile Header */}
                              <div className="p-3 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] mb-1.5 flex items-center gap-3">
                                 {user?.avatar ? (
                                    <img
                                       src={getAvatarUrl(user.avatar)}
                                       alt={user.name || "User"}
                                       className="w-10 h-10 rounded-xl object-cover border border-emerald-500/30 shrink-0"
                                    />
                                 ) : (
                                    <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                                       {initials}
                                    </div>
                                 )}
                                 <div className="min-w-0 flex-1">
                                    <div className="font-bold text-xs text-[var(--color-ink)] truncate">
                                       {user?.name || "Pengguna Sakuin"}
                                    </div>
                                    <div className="text-[11px] text-[var(--color-ink-muted)] truncate">
                                       {user?.email || "-"}
                                    </div>
                                    <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded-md text-[9px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                       <ShieldCheck size={10} />
                                       <span>
                                          {user?.provider === "google"
                                             ? "Google Akun"
                                             : "Akun Terverifikasi"}
                                       </span>
                                    </span>
                                 </div>
                              </div>

                              {/* Menu Actions (Zero Duplication with BottomNav) */}
                              <div className="space-y-0.5">
                                 <button
                                    type="button"
                                    onClick={() => {
                                       setIsProfileDropdownOpen(false);
                                       navigate("/profile");
                                    }}
                                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                                       isProfile
                                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                          : "text-[var(--color-ink)] hover:bg-[var(--color-bg)]"
                                    }`}
                                 >
                                    <User
                                       size={15}
                                       className="text-emerald-500 stroke-[2.2]"
                                    />
                                    <span>Profil Akun Saya</span>
                                 </button>
                              </div>

                              {/* Divider */}
                              <div className="my-1.5 border-t border-[var(--color-border)]" />

                              {/* Logout Button */}
                              <button
                                 type="button"
                                 onClick={handleLogoutClick}
                                 className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 transition-colors cursor-pointer"
                              >
                                 <span>Keluar dari Akun</span>
                                 <LogOut size={14} className="stroke-[2.2]" />
                              </button>
                           </motion.div>
                        )}
                     </AnimatePresence>
                  </div>
               </div>
            </div>
         </header>

         {/* Fallback Receipt / QRIS Scanner Modal jika Header dirender di luar AppShell */}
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

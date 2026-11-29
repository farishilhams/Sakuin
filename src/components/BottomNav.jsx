import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Target, Plus, History, User } from "lucide-react";

export default function BottomNav({ onOpenQuickAdd }) {
   return (
      <nav
         aria-label="Navigasi Utama Ponsel"
         className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--color-surface)] border-t border-[var(--color-border)] px-2 py-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] select-none transition-colors"
      >
         <div className="max-w-md mx-auto flex items-center justify-between relative">
            {/* 1. Arus Kas */}
            <NavLink
               to="/"
               end
               className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center flex-1 py-1.5 transition-colors cursor-pointer ${
                     isActive
                        ? "text-[var(--color-accent)] font-semibold"
                        : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                  }`
               }
            >
               {({ isActive }) => (
                  <>
                     {isActive && (
                        <span className="absolute -top-1.5 w-6 h-[2px] rounded-full bg-[var(--color-accent)]" />
                     )}
                     <LayoutDashboard size={20} className="stroke-[2]" />
                     <span className="text-[11px] mt-1 font-medium">Arus kas</span>
                  </>
               )}
            </NavLink>

            {/* 2. Target Wishlist */}
            <NavLink
               to="/wishlist"
               className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center flex-1 py-1.5 transition-colors cursor-pointer ${
                     isActive
                        ? "text-[var(--color-accent)] font-semibold"
                        : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                  }`
               }
            >
               {({ isActive }) => (
                  <>
                     {isActive && (
                        <span className="absolute -top-1.5 w-6 h-[2px] rounded-full bg-[var(--color-accent)]" />
                     )}
                     <Target size={20} className="stroke-[2]" />
                     <span className="text-[11px] mt-1 font-medium">Wishlist</span>
                  </>
               )}
            </NavLink>

            {/* 3. Central Quick Add */}
            <div className="flex-1 flex justify-center -mt-5">
               <button
                  type="button"
                  onClick={(e) => {
                     e.preventDefault();
                     onOpenQuickAdd();
                  }}
                  style={{ touchAction: "manipulation" }}
                  className="btn-tactile w-13 h-13 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white shadow-md flex items-center justify-center border-2 border-[var(--color-surface)] cursor-pointer"
                  title="Catat Pengeluaran Sat-Set"
                  aria-label="Catat Pengeluaran Cepat"
               >
                  <Plus size={24} className="stroke-[2.5]" />
               </button>
            </div>

            {/* 4. Riwayat & Arsip */}
            <NavLink
               to="/history"
               className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center flex-1 py-1.5 transition-colors cursor-pointer ${
                     isActive
                        ? "text-[var(--color-accent)] font-semibold"
                        : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                  }`
               }
               title="Riwayat dan Arsip Bulanan"
            >
               {({ isActive }) => (
                  <>
                     {isActive && (
                        <span className="absolute -top-1.5 w-6 h-[2px] rounded-full bg-[var(--color-accent)]" />
                     )}
                     <History size={20} className="stroke-[2]" />
                     <span className="text-[11px] mt-1 font-medium">Riwayat</span>
                  </>
               )}
            </NavLink>

            {/* 5. Profil Akun */}
            <NavLink
               to="/profile"
               className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center flex-1 py-1.5 transition-colors cursor-pointer ${
                     isActive
                        ? "text-[var(--color-accent)] font-semibold"
                        : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                  }`
               }
               title="Profil Akun Pengguna"
            >
               {({ isActive }) => (
                  <>
                     {isActive && (
                        <span className="absolute -top-1.5 w-6 h-[2px] rounded-full bg-[var(--color-accent)]" />
                     )}
                     <User size={20} className="stroke-[2]" />
                     <span className="text-[11px] mt-1 font-medium">Profil</span>
                  </>
               )}
            </NavLink>
         </div>
      </nav>
   );
}

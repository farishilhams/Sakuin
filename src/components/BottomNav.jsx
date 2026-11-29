import { NavLink } from "react-router-dom";
import { LayoutDashboard, Target, Plus, History, User } from "lucide-react";
import { motion } from "framer-motion";
import { tapScale } from "../utils/motionVariants";

const LEFT_ITEMS = [
   { to: "/", end: true, label: "Arus kas", icon: LayoutDashboard },
   { to: "/wishlist", end: false, label: "Wishlist", icon: Target },
];

const RIGHT_ITEMS = [
   { to: "/history", end: false, label: "Riwayat", icon: History },
   { to: "/profile", end: false, label: "Profil", icon: User },
];

function NavTab({ item }) {
   const Icon = item.icon;
   return (
      <NavLink
         to={item.to}
         end={item.end}
         className={({ isActive }) =>
            `flex flex-col items-center justify-center flex-1 min-h-[44px] py-1 transition-colors cursor-pointer ${
               isActive
                  ? "text-[var(--color-accent)] font-semibold"
                  : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] font-medium"
            }`
         }
      >
         {({ isActive }) => (
            <>
               <div className="relative">
                  <Icon size={19} className="stroke-[2]" />
                  {isActive && (
                     <motion.span
                        layoutId="bottom-nav-dot"
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--color-accent)]"
                     />
                  )}
               </div>
               <span className="text-[11px] mt-1.5 leading-none">{item.label}</span>
            </>
         )}
      </NavLink>
   );
}

export default function BottomNav({ onOpenQuickAdd }) {
   return (
      <nav
         aria-label="Navigasi Utama Ponsel"
         className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--color-surface)] border-t border-[var(--color-border)] px-2 py-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] select-none"
      >
         <div className="max-w-md mx-auto flex items-center justify-between relative">
            {LEFT_ITEMS.map((item) => (
               <NavTab key={item.to} item={item} />
            ))}

            {/* Central Quick Add Button */}
            <div className="flex-1 flex justify-center -mt-4">
               <motion.button
                  type="button"
                  whileTap={tapScale}
                  onClick={(e) => {
                     e.preventDefault();
                     onOpenQuickAdd();
                  }}
                  style={{ touchAction: "manipulation" }}
                  className="btn-tactile w-12 h-12 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white shadow-md flex items-center justify-center border-2 border-[var(--color-surface)] cursor-pointer"
                  title="Catat Pengeluaran Cepat"
                  aria-label="Catat Pengeluaran Cepat"
               >
                  <Plus size={22} className="stroke-[2.5]" />
               </motion.button>
            </div>

            {RIGHT_ITEMS.map((item) => (
               <NavTab key={item.to} item={item} />
            ))}
         </div>
      </nav>
   );
}

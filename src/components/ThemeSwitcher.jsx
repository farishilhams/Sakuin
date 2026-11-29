import { useTheme } from "../context/ThemeContext";
import { Sun, Moon } from "lucide-react";
import { motion } from "framer-motion";
import { tapScaleSubtle } from "../utils/motionVariants";

const ThemeSwitcher = () => {
   const { isDarkMode, toggleTheme } = useTheme();

   return (
      <motion.button
         whileTap={tapScaleSubtle}
         type="button"
         onClick={toggleTheme}
         className="btn-tactile min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-transparent hover:bg-[var(--color-surface-subtle)] text-[var(--color-ink)] text-xs font-medium cursor-pointer"
         aria-label={isDarkMode ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
         title={isDarkMode ? "Mode terang" : "Mode gelap"}
      >
         {isDarkMode ? (
            <>
               <Sun size={15} className="text-[var(--color-warning)] stroke-[2]" />
               <span className="hidden sm:inline">Terang</span>
            </>
         ) : (
            <>
               <Moon size={15} className="text-[var(--color-ink)] stroke-[2]" />
               <span className="hidden sm:inline">Gelap</span>
            </>
         )}
      </motion.button>
   );
};

export default ThemeSwitcher;

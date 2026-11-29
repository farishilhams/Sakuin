import { useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const GoogleAuthSuccess = () => {
   const { processGoogleAuthSuccess } = useContext(AuthContext);
   const navigate = useNavigate();

   useEffect(() => {
      const success = processGoogleAuthSuccess();
      if (success) {
         navigate("/", { replace: true });
      } else {
         navigate("/login?error=auth_processing_failed", { replace: true });
      }
   }, [processGoogleAuthSuccess, navigate]);

   return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--color-bg)] p-4">
         <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="text-center p-8 sm:p-10 ledger-card rounded-2xl max-w-sm w-full"
         >
            <div className="w-12 h-12 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)] flex items-center justify-center mx-auto mb-4">
               <Loader2 size={22} className="animate-spin" />
            </div>
            <h2 className="font-semibold text-lg text-[var(--color-ink)] tracking-tight">
               Mengotentikasi akun...
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)] mt-1.5 leading-relaxed">
               Menyinkronkan sesi akun Google Anda dengan sistem Sakuin.
            </p>
         </motion.div>
      </div>
   );
};

export default GoogleAuthSuccess;

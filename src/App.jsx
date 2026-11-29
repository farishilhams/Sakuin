import React from "react";
import {
   BrowserRouter as Router,
   Routes,
   Route,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Dashboard from "./pages/Dashboard";
import DashboardWishlist from "./pages/DashboardWishlist";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import UnderMaintenancePage from "./pages/UnderMaintenance";
import GoogleAuthSuccess from "./components/GoogleAuthSuccess";
import { ThemeProvider } from "./context/ThemeContext";
import { Toaster } from "react-hot-toast";
import AppShell from "./layouts/AppShell";
import SmoothScrollManager from "./components/SmoothScrollManager";
import ProfilePage from "./pages/ProfilePage";
import HistoryPage from "./pages/HistoryPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function App() {
   const isUnderMaintenance =
      import.meta.env.VITE_PUBLIC_MAINTENANCE_MODE === "true";
   console.log(
      "Maintenance mode:",
      import.meta.env.VITE_PUBLIC_MAINTENANCE_MODE
   );

   return (
      <ThemeProvider>
         <AuthProvider>
            <Toaster
               position="top-right"
               toastOptions={{
                  duration: 3500,
                  style: {
                     background: "var(--color-surface)",
                     color: "var(--color-ink)",
                     border: "1px solid var(--color-border)",
                     borderRadius: "12px",
                     fontFamily: '"Instrument Sans", sans-serif',
                     fontSize: "0.875rem",
                     boxShadow: "0 8px 24px -6px rgba(14, 36, 40, 0.12)",
                     fontWeight: 500,
                     padding: "0.75rem 1rem",
                  },
                  success: {
                     style: {
                        border: "1px solid var(--color-accent)",
                     },
                     iconTheme: {
                        primary: "var(--color-accent)",
                        secondary: "#FFFFFF",
                     },
                  },
                  error: {
                     style: {
                        border: "1px solid var(--color-danger)",
                     },
                     iconTheme: {
                        primary: "var(--color-danger)",
                        secondary: "#FFFFFF",
                     },
                  },
               }}
            />
            <Router>
               <SmoothScrollManager />
               {isUnderMaintenance ? (
                  <UnderMaintenancePage />
               ) : (
                   <Routes>
                      {/* Protected Routes wrapped in AppShell (DraggableFAB, BottomNav, Global Modals) */}
                      <Route
                         element={
                            <ProtectedRoute>
                               <AppShell />
                            </ProtectedRoute>
                         }
                      >
                         <Route path="/" element={<Dashboard />} />
                         <Route path="/wishlist" element={<DashboardWishlist />} />
                         <Route path="/history" element={<HistoryPage />} />
                         <Route path="/riwayat" element={<HistoryPage />} />
                         <Route path="/profile" element={<ProfilePage />} />
                         <Route path="/profil" element={<ProfilePage />} />
                      </Route>

                      {/* Public Routes */}
                      <Route path="/login" element={<Login initialMode="sign-in" />} />
                      <Route path="/register" element={<Login initialMode="sign-up" />} />
                      <Route path="/auth" element={<Login initialMode="sign-in" />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password/:token" element={<ResetPassword />} />
                      <Route path="/maintenance" element={<UnderMaintenancePage />} />
                      <Route path="/auth/google/success" element={<GoogleAuthSuccess />} />
                      <Route path="*" element={<NotFound />} />
                   </Routes>
               )}
            </Router>
         </AuthProvider>
      </ThemeProvider>
   );
}

export default App;

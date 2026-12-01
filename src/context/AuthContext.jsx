import { createContext, useState, useEffect, useCallback } from "react";
import api, {
   isTokenValid,
   clearStoredAuth,
   handleSessionExpired,
} from "../utils/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
   const [user, setUser] = useState(null);
   const [loading, setLoading] = useState(false);
   const [authError, setAuthError] = useState("");
   const [isAuthChecked, setIsAuthChecked] = useState(false);

   // Memeriksa status autentikasi & validitas JWT token (termasuk masa berlaku exp)
   const checkAuthStatus = useCallback(async () => {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      if (!token || !storedUser || !isTokenValid(token)) {
         clearStoredAuth();
         setUser(null);
         setIsAuthChecked(true);
         return;
      }

      try {
         const parsedUser = JSON.parse(storedUser);
         api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
         setUser(parsedUser);
         setIsAuthChecked(true);

         // Validasi diam-diam ke server untuk memastikan token & akun masih aktif di database
         try {
            const res = await api.get("/auth/me");
            if (res.data?.user) {
               const merged = { ...parsedUser, ...res.data.user };
               localStorage.setItem("user", JSON.stringify(merged));
               setUser(merged);
            }
         } catch (verifyErr) {
            const status = verifyErr.response?.status;
            if (verifyErr.isAuthError || status === 401 || status === 403 || status === 404) {
               clearStoredAuth();
               setUser(null);
            }
         }
      } catch (err) {
         console.error("Token invalid", err);
         clearStoredAuth();
         setUser(null);
         setIsAuthChecked(true);
      }
   }, []);

   useEffect(() => {
      checkAuthStatus();
   }, [checkAuthStatus]);

   // Sinkronisasi jika sesi kedaluwarsa saat tab dibiarkan terbuka lama atau ditolak server
   useEffect(() => {
      const onSessionExpired = () => {
         setUser(null);
         setIsAuthChecked(true);
      };

      const onVisibilityOrFocus = () => {
         if (document.visibilityState === "hidden") return;
         const token = localStorage.getItem("token");
         if (token && !isTokenValid(token)) {
            setUser(null);
            handleSessionExpired(true);
         }
      };

      window.addEventListener("sakuin:session-expired", onSessionExpired);
      window.addEventListener("focus", onVisibilityOrFocus);
      document.addEventListener("visibilitychange", onVisibilityOrFocus);

      return () => {
         window.removeEventListener("sakuin:session-expired", onSessionExpired);
         window.removeEventListener("focus", onVisibilityOrFocus);
         document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      };
   }, []);

   // Fungsi untuk memproses Google auth success (membaca hash fragment atau fallback query)
   const processGoogleAuthSuccess = useCallback(() => {
      if (window.location.pathname === "/auth/google/success") {
         const rawHash = window.location.hash.startsWith("#")
            ? window.location.hash.slice(1)
            : "";
         const hashParams = new URLSearchParams(rawHash);
         const queryParams = new URLSearchParams(window.location.search);
         const token = hashParams.get("token") || queryParams.get("token");
         const userParam = hashParams.get("user") || queryParams.get("user");

         if (token && userParam) {
            try {
               const userData = JSON.parse(decodeURIComponent(userParam));

               // Clear any existing auth data first
               clearStoredAuth();

               // Set new auth data
               localStorage.setItem("token", token);
               localStorage.setItem("user", JSON.stringify(userData));
               api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
               setUser(userData);
               setIsAuthChecked(true);

               // Bersihkan fragment/query sensitif dari history URL secepatnya
               window.history.replaceState(null, "", "/auth/google/success");

               return true;
            } catch (err) {
               console.error("Error processing Google auth response", err);
               setAuthError("Failed to process Google authentication response");
               return false;
            }
         }
      }
      return Boolean(localStorage.getItem("token") && isTokenValid(localStorage.getItem("token")));
   }, []);

   useEffect(() => {
      // Process Google auth on component mount if in success URL
      processGoogleAuthSuccess();
   }, [processGoogleAuthSuccess]);

   const login = async (formData) => {
      try {
         setLoading(true);
         setAuthError("");
         const response = await api.post("/auth/login", formData);
         const { token, user } = response.data;

         // Clear any existing auth data first
         localStorage.removeItem("token");
         localStorage.removeItem("user");
         delete api.defaults.headers.common["Authorization"];

         // Set new auth data
         localStorage.setItem("token", token);
         localStorage.setItem("user", JSON.stringify(user));
         api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
         setUser(user);
      } catch (error) {
         console.error("Login error:", error.response?.data);
         setAuthError(error.response?.data?.message || "Login failed");
         throw error;
      } finally {
         setLoading(false);
      }
   };
   const [googleLoginLoading, setGoogleLoginLoading] = useState(false);

   const loginWithGoogle = async () => {
      try {
         // Set loading state to true
         setGoogleLoginLoading(true);

         // Clear any existing auth data before redirecting
         localStorage.removeItem("token");
         localStorage.removeItem("user");
         delete api.defaults.headers.common["Authorization"];
         setUser(null);

         const apiUrl =
            import.meta.env.VITE_API_BASE_URL ||
            import.meta.env.VITE_PUBLIC_API_URL ||
            "http://localhost:5000/api";

         // Make a preflight request to wake up the server
         try {
            // Attempt a lightweight request to wake the server
            await api.get(`${apiUrl}/health-check`);
         } catch {
            // Ignore errors - just trying to wake up the server
            console.log("Server wake-up request sent");
         }

         // Redirect to Google login
         window.location.href = `${apiUrl}/auth/google`;

         // The loading state will remain true until the page navigates away
         // which is appropriate because we're waiting for the redirect
      } catch (error) {
         console.error("Google login error:", error);
         setAuthError("Failed to initiate Google login");
         setGoogleLoginLoading(false); // Reset loading state if there's an error
      }
   };

   const logout = async () => {
      try {
         await api.post("/auth/logout");
      } catch (error) {
         console.warn("Logout session clear warning:", error);
      } finally {
         setUser(null);
         clearStoredAuth();
         window.location.href = "/login";
      }
   };

   const register = async (formData) => {
      try {
         setLoading(true);
         setAuthError("");
         await api.post("/auth/register", formData);
         await login({ email: formData.email, password: formData.password });
      } catch (error) {
         console.error("Register error:", error.response?.data);
         setAuthError(error.response?.data?.message || "Registration failed");
         throw error;
      } finally {
         setLoading(false);
      }
   };

   const updateUser = (updatedUserData) => {
      setUser((prevUser) => {
         const merged = { ...prevUser, ...updatedUserData };
         localStorage.setItem("user", JSON.stringify(merged));
         return merged;
      });
   };

   return (
      <AuthContext.Provider
         value={{
            user,
            updateUser,
            login,
            logout,
            register,
            loading,
            authError,
            isAuthChecked,
            loginWithGoogle,
            googleLoginLoading,
            processGoogleAuthSuccess,
         }}
      >
         {children}
      </AuthContext.Provider>
   );
};

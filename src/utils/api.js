// src/utils/api.js
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import toast from "react-hot-toast";
import { clearUserCaches } from "./cacheHelper";

const baseURL =
   import.meta.env.VITE_API_BASE_URL ||
   import.meta.env.VITE_PUBLIC_API_URL ||
   "http://localhost:5000/api";

const PUBLIC_AUTH_PATHS = [
   "/auth/login",
   "/auth/register",
   "/auth/forgot-password",
   "/auth/reset-password",
];

const PUBLIC_FRONTEND_ROUTES = [
   "/login",
   "/register",
   "/auth",
   "/forgot-password",
   "/reset-password",
   "/auth/google/success",
];

export const isTokenValid = (token) => {
   if (!token || typeof token !== "string") return false;
   try {
      const decoded = jwtDecode(token);
      if (!decoded || typeof decoded.exp !== "number") return false;
      // Beri buffer 5 detik agar token yang tepat habis tidak lolos lalu gagal di server
      return decoded.exp * 1000 > Date.now() + 5000;
   } catch {
      return false;
   }
};

export const clearStoredAuth = () => {
   localStorage.removeItem("token");
   localStorage.removeItem("user");
   clearUserCaches();
   delete api.defaults.headers.common["Authorization"];
};

let isHandlingSessionExpired = false;

export const handleSessionExpired = (showToast = true) => {
   const hadToken = Boolean(
      localStorage.getItem("token") || localStorage.getItem("user")
   );

   clearStoredAuth();
   window.dispatchEvent(new CustomEvent("sakuin:session-expired"));

   if (isHandlingSessionExpired) return;
   isHandlingSessionExpired = true;

   setTimeout(() => {
      isHandlingSessionExpired = false;
   }, 2000);

   if (showToast && hadToken) {
      toast.error("Sesi Anda telah berakhir. Silakan masuk kembali.", {
         id: "sakuin-session-expired",
      });
   }

   const currentPath = window.location.pathname;
   const isOnPublicRoute = PUBLIC_FRONTEND_ROUTES.some((route) =>
      currentPath.startsWith(route)
   );

   if (!isOnPublicRoute) {
      window.location.replace("/login");
   }
};

const api = axios.create({
   baseURL,
   withCredentials: true,
   timeout: 15000,
});

// Request interceptor: selalu sinkronkan token terbaru & cegah pengiriman token kedaluwarsa
api.interceptors.request.use(
   (config) => {
      const url = config.url || "";
      const isPublicAuthRequest = PUBLIC_AUTH_PATHS.some((path) =>
         url.includes(path)
      );

      if (isPublicAuthRequest) {
         return config;
      }

      const token = localStorage.getItem("token");
      if (token) {
         if (!isTokenValid(token)) {
            handleSessionExpired(true);
            const expiredError = new Error("Token kedaluwarsa");
            expiredError.isAuthError = true;
            return Promise.reject(expiredError);
         }
         config.headers = config.headers || {};
         config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
   },
   (error) => Promise.reject(error)
);

// Response interceptor: tangani respons 401 / 403 (token invalid atau expired dari server)
api.interceptors.response.use(
   (response) => response,
   (error) => {
      const status = error.response?.status;
      const url = error.config?.url || "";
      const isPublicAuthRequest = PUBLIC_AUTH_PATHS.some((path) =>
         url.includes(path)
      );

      if (!isPublicAuthRequest && (status === 401 || status === 403)) {
         error.isAuthError = true;
         handleSessionExpired(true);
      }

      return Promise.reject(error);
   }
);

export default api;

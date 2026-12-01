require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const passport = require("./config/passport");

// Import passport config
require("./config/passport");

// Import routes
const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const historyRoutes = require("./routes/historyRoutes");
const pemasukanRoutes = require("./routes/pemasukanRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");

connectDB();

const app = express();

// Trust proxy for secure cookies and rate limiter when behind reverse proxies
app.set("trust proxy", 1);

// Security Headers with Helmet
app.use(
   helmet({
      crossOriginResourcePolicy: false,
      contentSecurityPolicy: {
         directives: {
            defaultSrc: ["'none'"],
            frameAncestors: ["'none'"],
         },
      },
   })
);

// CORS configuration
const allowedOrigins = [
   process.env.CLIENT_URL,
   process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
   process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : null,
   "https://sakuinfree.vercel.app",
   "http://localhost:5173",
   "http://localhost:5000",
   "http://127.0.0.1:5173",
].filter(Boolean);

app.use(
   cors({
      origin: (origin, callback) => {
         if (!origin) return callback(null, true);
         if (
            allowedOrigins.includes(origin) ||
            process.env.NODE_ENV !== "production"
         ) {
            return callback(null, true);
         }
         return callback(new Error("Origin tidak diizinkan oleh kebijakan CORS"), false);
      },
      methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE"],
      credentials: true,
      optionsSuccessStatus: 204,
   })
);

// Body parser & Cookie parser
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// NoSQL Query Injection Sanitization
app.use(mongoSanitize());

// General Rate Limiter untuk seluruh API (anti-spam & DoS ringan)
const apiLimiter = rateLimit({
   windowMs: 60 * 1000, // 1 menit
   max: 180, // maks 180 request per IP per menit
   standardHeaders: true,
   legacyHeaders: false,
   message: {
      message: "Terlalu banyak permintaan ke server. Silakan tunggu sebentar.",
   },
});

// Rate Limiter khusus endpoint autentikasi
const authLimiter = rateLimit({
   windowMs: 15 * 60 * 1000, // 15 menit
   max: 60, // maks 60 request per IP per 15 menit
   standardHeaders: true,
   legacyHeaders: false,
   message: {
      message: "Terlalu banyak percobaan autentikasi. Silakan coba lagi beberapa saat.",
   },
});

// Initialize stateless Passport (autentikasi menggunakan JWT tanpa session MongoStore tambahan)
app.use(passport.initialize());

// Pastikan koneksi database siap sebelum mengeksekusi route API (krusial untuk Vercel Serverless cold start)
app.use("/api", apiLimiter, async (req, res, next) => {
   if (req.path === "/health-check") return next();
   try {
      await connectDB();
      return next();
   } catch {
      return res.status(503).json({
         message: "Koneksi database sedang tidak tersedia. Silakan coba lagi beberapa saat.",
      });
   }
});

// Mount Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/pemasukan", pemasukanRoutes);
app.use("/api/wishlist", wishlistRoutes);

// Health check endpoint
app.get("/api/health-check", async (req, res) => {
   const mongoose = require("mongoose");
   try {
      await connectDB();
   } catch {
      // tetap laporkan status readyState aktual
   }
   const dbState = mongoose.connection.readyState;
   const dbStatusMap = {
      0: "Disconnected",
      1: "Connected",
      2: "Connecting",
      3: "Disconnecting",
   };
   res.status(200).json({
      status: "OK",
      service: "Sakuin API Server",
      database: dbStatusMap[dbState] || "Unknown",
      timestamp: new Date().toISOString(),
   });
});

app.get("/", (req, res) => {
   res.send("Sakuin API Server is active!");
});

// Centralized error handler
app.use((err, req, res, _next) => {
   const isDev = process.env.NODE_ENV === "development";
   const isCorsError = Boolean(err.message?.includes("CORS"));
   const statusCode = err.status || (isCorsError ? 403 : 500);
   if (statusCode >= 500) {
      console.error("Internal Server Error:", err.stack);
   }
   res.status(statusCode).json({
      message:
         statusCode >= 500 && !isDev
            ? "Terjadi kesalahan pada server"
            : err.message || "Terjadi kesalahan pada server",
      error: isDev ? err.stack : undefined,
   });
});

// Tangani unhandled rejection agar nodemon tidak crash saat MongoDB offline
process.on("unhandledRejection", (reason) => {
   if (reason && (reason.name === "MongoServerSelectionError" || reason.code === "ECONNREFUSED")) {
      console.warn("[MongoDB Offline]: Menunggu database aktif (ECONNREFUSED). Server tetap berjalan.");
   } else {
      console.error("Unhandled Rejection:", reason);
   }
});

const PORT = process.env.PORT || 5000;
if (require.main === module) {
   app.listen(PORT, () => console.log(`Sakuin server running on port ${PORT}`));
}

module.exports = app;

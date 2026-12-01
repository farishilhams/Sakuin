const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = (req, res, next) => {
   const authHeader = req.headers.authorization;
   const token =
      typeof authHeader === "string" && authHeader.startsWith("Bearer ")
         ? authHeader.slice(7).trim()
         : null;

   if (!token) {
      return res.status(401).json({
         message: "Sesi tidak ditemukan. Silakan masuk kembali.",
         code: "NO_TOKEN",
      });
   }

   if (!process.env.JWT_SECRET) {
      return res.status(500).json({
         message: "Konfigurasi keamanan server belum lengkap.",
      });
   }

   jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] },
      async (err, decoded) => {
         if (err) {
            if (err.name === "TokenExpiredError") {
               return res.status(401).json({
                  message: "Sesi Anda telah berakhir. Silakan masuk kembali.",
                  code: "TOKEN_EXPIRED",
               });
            }
            return res.status(401).json({
               message: "Token sesi tidak valid. Silakan masuk kembali.",
               code: "INVALID_TOKEN",
            });
         }

         try {
            const user = await User.findById(decoded.userId)
               .select("_id tokenVersion")
               .lean();

            if (!user) {
               return res.status(401).json({
                  message: "Akun tidak ditemukan atau telah dihapus.",
                  code: "USER_NOT_FOUND",
               });
            }

            if ((user.tokenVersion || 0) !== (decoded.tokenVersion ?? 0)) {
               return res.status(401).json({
                  message: "Sesi telah dicabut. Silakan masuk kembali.",
                  code: "TOKEN_REVOKED",
               });
            }

            req.user = decoded;
            return next();
         } catch (dbErr) {
            console.error("authMiddleware DB check error:", dbErr);
            return res.status(500).json({
               message: "Gagal memverifikasi sesi akun.",
            });
         }
      }
   );
};

module.exports = authMiddleware;

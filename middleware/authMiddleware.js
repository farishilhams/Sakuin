const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
   const token = req.headers.authorization?.split(" ")[1];
   if (!token) {
      return res.status(401).json({
         message: "Sesi tidak ditemukan. Silakan masuk kembali.",
         code: "NO_TOKEN",
      });
   }

   jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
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
      req.user = decoded;
      next();
   });
};

module.exports = authMiddleware;

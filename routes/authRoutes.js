const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const { handleAvatarUpload } = require("../middleware/uploadMiddleware");
const passport = require("passport");

// Rate limiter ketat khusus aksi sensitif (anti brute-force login, register, reset password)
const sensitiveAuthLimiter = rateLimit({
   windowMs: 15 * 60 * 1000,
   max: 20,
   standardHeaders: true,
   legacyHeaders: false,
   message: {
      message: "Terlalu banyak percobaan. Silakan coba lagi dalam 15 menit.",
   },
});

router.post("/register", sensitiveAuthLimiter, authController.register);
router.post("/login", sensitiveAuthLimiter, authController.login);
router.post("/logout", authController.logout);
router.post("/forgot-password", sensitiveAuthLimiter, authController.forgotPassword);
router.post("/reset-password/:token", sensitiveAuthLimiter, authController.resetPassword);

// Protected Auth Routes
router.get("/me", authMiddleware, authController.getMe);
router.post("/upload-avatar", authMiddleware, handleAvatarUpload, authController.uploadAvatar);
router.put("/profile", authMiddleware, handleAvatarUpload, authController.updateProfile);
router.put("/change-password", authMiddleware, authController.changePassword);

// Google OAuth routes
router.get(
   "/google",
   (req, res, next) => {
      // Clear any previous session if exists
      if (req.session) {
         req.session.destroy();
      }
      next();
   },
   passport.authenticate("google", {
      scope: ["profile", "email"],
      prompt: "select_account", // Force to select account every time
      session: false,
   })
);

router.get(
   "/google/callback",
   (req, res, next) => {
      passport.authenticate("google", {
         failureRedirect: `${process.env.CLIENT_URL}/login?error=google_auth_failed`,
         session: false,
      })(req, res, next);
   },
   authController.googleAuthCallback
);

module.exports = router;

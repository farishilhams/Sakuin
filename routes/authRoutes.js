const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const { handleAvatarUpload } = require("../middleware/uploadMiddleware");
const passport = require("passport");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", authController.logout);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password/:token", authController.resetPassword);

// Protected Auth Routes
router.get("/me", authMiddleware, authController.getMe);
router.post("/upload-avatar", authMiddleware, handleAvatarUpload, authController.uploadAvatar);
router.put("/profile", authMiddleware, handleAvatarUpload, authController.updateProfile);
router.put("/change-password", authMiddleware, authController.changePassword);

// Google OAuth routes
router.get(
   "/google",
   (req, res, next) => {
       console.log("Request headers:", req.headers);
       console.log("Request host:", req.get("host"));
       console.log("Base URL:", req.protocol + "://" + req.get("host"));
       console.log(
          "Auth callback will be:",
          req.protocol + "://" + req.get("host") + "/api/auth/google/callback"
       );
       console.log(
          "Environment callback URL:",
          process.env.GOOGLE_CALLBACK_URL
       );
      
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

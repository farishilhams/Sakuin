const User = require("../models/User");
const Budget = require("../models/Budget");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { uploadBufferToStorage } = require("../config/cloudinary");

const hasUnexpectedFields = (body, allowed) => {
   if (!body || typeof body !== "object" || Array.isArray(body)) return true;
   return Object.keys(body).some((k) => !allowed.includes(k));
};

const isSafeAvatarValue = (val) => {
   if (val === null || val === "") return true;
   if (typeof val !== "string") return false;
   const trimmed = val.trim();
   if (/^https?:\/\//i.test(trimmed)) return trimmed.length <= 2048;
   return /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed);
};

const register = async (req, res) => {
   try {
      if (hasUnexpectedFields(req.body, ["name", "email", "password"])) {
         return res.status(400).json({ message: "Parameter permintaan tidak dikenali" });
      }
      const { name, email, password } = req.body;
      if (
         typeof name !== "string" ||
         typeof email !== "string" ||
         typeof password !== "string" ||
         !name.trim() ||
         name.trim().length > 100 ||
         !email.trim() ||
         email.trim().length > 150 ||
         password.length < 6 ||
         password.length > 128
      ) {
         return res.status(400).json({
            message: "Nama, email valid, dan kata sandi (6–128 karakter) wajib diisi",
         });
      }

      const normalizedEmail = email.toLowerCase().trim();
      let user = await User.findOne({ email: normalizedEmail });
      if (user)
         return res.status(400).json({ message: "User sudah terdaftar" });

      user = new User({
         name: name.trim(),
         email: normalizedEmail,
         password,
         provider: "local",
      });
      await user.save();

      // Buat budget default
      const categories = [
         "Makanan",
         "Transportasi",
         "Hiburan",
         "Kesehatan",
         "Pendidikan",
         "Kebutuhan Pribadi",
      ];
      const budgetDocs = categories.map((cat) => ({
         userId: user._id,
         category: cat,
         budget: 0,
      }));
      await Budget.insertMany(budgetDocs);

      res.status(201).json({ message: "Register berhasil" });
   } catch (error) {
      if (error.name === "ValidationError") {
         return res.status(400).json({ message: "Format data pendaftaran tidak valid" });
      }
      console.error("register error:", error);
      res.status(500).json({ message: "Terjadi kesalahan pada server" });
   }
};

const login = async (req, res) => {
   try {
      if (hasUnexpectedFields(req.body, ["email", "password"])) {
         return res.status(400).json({ message: "Parameter permintaan tidak dikenali" });
      }
      const { email, password } = req.body;
      if (
         typeof email !== "string" ||
         typeof password !== "string" ||
         !email.trim() ||
         email.trim().length > 150 ||
         !password ||
         password.length > 128
      ) {
         return res.status(400).json({ message: "Email dan password wajib diisi" });
      }

      if (!process.env.JWT_SECRET) {
         return res.status(500).json({ message: "Konfigurasi keamanan server belum lengkap" });
      }

      const normalizedEmail = email.toLowerCase().trim();
      const user = await User.findOne({ email: normalizedEmail });
      if (!user || !(await user.comparePassword(password))) {
         return res.status(400).json({ message: "Email atau password salah" });
      }
      const token = jwt.sign(
         { userId: user._id, tokenVersion: user.tokenVersion || 0 },
         process.env.JWT_SECRET,
         {
            expiresIn: "7d",
            algorithm: "HS256",
         }
      );
      res.json({
         token,
         user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone || "",
            avatar: user.avatar || null,
            createdAt: user.createdAt,
         },
      });
   } catch (error) {
      console.error("login error:", error);
      res.status(500).json({ message: "Terjadi kesalahan pada server" });
   }
};

const googleAuthCallback = (req, res) => {
   const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
   try {
      const user = req.user;
      if (!user || !process.env.JWT_SECRET) {
         return res.redirect(`${clientUrl}/login?error=auth_failed`);
      }

      const token = jwt.sign(
         { userId: user._id, tokenVersion: user.tokenVersion || 0 },
         process.env.JWT_SECRET,
         {
            expiresIn: "7d",
            algorithm: "HS256",
         }
      );

      const timestamp = Date.now();

      // Kirim token lewat URL hash fragment (#) agar tidak tercatat di server/proxy access log
      res.redirect(
         `${clientUrl}/auth/google/success#token=${encodeURIComponent(
            token
         )}&user=${encodeURIComponent(
            JSON.stringify({
               id: user._id,
               name: user.name,
               email: user.email,
               phone: user.phone || "",
               avatar: user.avatar || null,
               createdAt: user.createdAt,
            })
         )}&t=${timestamp}`
      );
   } catch (error) {
      console.error("Google auth callback error:", error);
      res.redirect(`${clientUrl}/login?error=auth_failed`);
   }
};

// GET /api/auth/me
const getMe = async (req, res) => {
   try {
      const user = await User.findById(req.user.userId).select("-password -resetPasswordToken -resetPasswordExpires");
      if (!user) {
         return res.status(404).json({ message: "Pengguna tidak ditemukan" });
      }
      res.json({
         user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone || "",
            avatar: user.avatar || null,
            createdAt: user.createdAt,
         },
      });
   } catch (error) {
      console.error("getMe error:", error);
      res.status(500).json({ message: "Gagal mengambil data profil" });
   }
};

// POST /api/auth/upload-avatar
const uploadAvatar = async (req, res) => {
   try {
      if (!req.file || !req.file.buffer) {
         return res.status(400).json({
            message: "Silakan pilih berkas foto untuk diunggah",
         });
      }

      const user = await User.findById(req.user.userId);
      if (!user) {
         return res.status(404).json({ message: "Pengguna tidak ditemukan" });
      }

      // Upload buffer ke Cloudinary atau fallback Data URI base64 (serverless-friendly)
      const avatarUrl = await uploadBufferToStorage(
         req.file.buffer,
         req.file.mimetype,
         "sakuin_avatars"
      );

      user.avatar = avatarUrl;
      await user.save();

      res.status(200).json({
         message: "Foto profil berhasil diunggah",
         avatarUrl,
         user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone || "",
            avatar: user.avatar,
            createdAt: user.createdAt,
         },
      });
   } catch (error) {
      console.error("uploadAvatar error:", error);
      res.status(500).json({
         message: "Gagal mengunggah foto profil",
      });
   }
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
   try {
      if (req.body && Object.keys(req.body).length > 0 && hasUnexpectedFields(req.body, ["name", "email", "phone", "avatar", "currentPassword"])) {
         return res.status(400).json({ message: "Parameter pembaruan profil tidak dikenali" });
      }
      const { name, email, phone, avatar, currentPassword } = req.body || {};
      const user = await User.findById(req.user.userId);
      if (!user) {
         return res.status(404).json({ message: "Pengguna tidak ditemukan" });
      }

      if (name !== undefined) {
         if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
            return res.status(400).json({ message: "Nama lengkap maksimal 100 karakter" });
         }
         user.name = name.trim();
      }
      if (phone !== undefined) {
         if (typeof phone !== "string" || phone.trim().length > 30) {
            return res.status(400).json({ message: "Nomor telepon maksimal 30 karakter" });
         }
         user.phone = phone.trim();
      }

      // Jika ada berkas foto yang diunggah via multipart di endpoint ini
      if (req.file && req.file.buffer) {
         const avatarUrl = await uploadBufferToStorage(
            req.file.buffer,
            req.file.mimetype,
            "sakuin_avatars"
         );
         user.avatar = avatarUrl;
      } else if (avatar !== undefined) {
         if (!isSafeAvatarValue(avatar)) {
            return res.status(400).json({ message: "Format URL atau data foto profil tidak valid" });
         }
         user.avatar = typeof avatar === "string" ? avatar.trim() || null : null;
      }

      // Jika email diubah, wajib konfirmasi kata sandi untuk akun yang memiliki password lokal
      if (typeof email === "string" && email.trim() && email.toLowerCase().trim() !== user.email) {
         if (email.trim().length > 150) {
            return res.status(400).json({ message: "Alamat email maksimal 150 karakter" });
         }
         if (user.password) {
            if (typeof currentPassword !== "string" || !currentPassword) {
               return res.status(400).json({ message: "Masukkan kata sandi saat ini untuk mengubah alamat email" });
            }
            const isPasswordValid = await user.comparePassword(currentPassword);
            if (!isPasswordValid) {
               return res.status(400).json({ message: "Kata sandi konfirmasi tidak sesuai" });
            }
         }
         const normalizedEmail = email.toLowerCase().trim();
         const existingEmail = await User.findOne({ email: normalizedEmail });
         if (existingEmail && existingEmail._id.toString() !== user._id.toString()) {
            return res.status(400).json({ message: "Alamat email sudah digunakan oleh akun lain" });
         }
         user.email = normalizedEmail;
      }

      await user.save();

      res.json({
         message: "Profil akun berhasil diperbarui",
         user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone || "",
            avatar: user.avatar || null,
            createdAt: user.createdAt,
         },
      });
   } catch (error) {
      if (error.name === "ValidationError") {
         return res.status(400).json({ message: "Format profil tidak valid" });
      }
      console.error("updateProfile error:", error);
      res.status(500).json({ message: "Gagal memperbarui profil" });
   }
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
   try {
      if (hasUnexpectedFields(req.body, ["currentPassword", "newPassword"])) {
         return res.status(400).json({ message: "Parameter permintaan tidak dikenali" });
      }
      const { currentPassword, newPassword } = req.body;

      if (
         typeof currentPassword !== "string" ||
         typeof newPassword !== "string" ||
         !currentPassword ||
         newPassword.length < 6 ||
         newPassword.length > 128
      ) {
         return res.status(400).json({ message: "Kata sandi saat ini dan kata sandi baru (6–128 karakter) wajib diisi" });
      }

      const user = await User.findById(req.user.userId);
      if (!user) {
         return res.status(404).json({ message: "Pengguna tidak ditemukan" });
      }

      // Verifikasi kata sandi saat ini
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
         return res.status(400).json({ message: "Kata sandi saat ini tidak sesuai" });
      }

      // Update kata sandi baru dan cabut seluruh token lama
      user.password = newPassword;
      user.tokenVersion = (user.tokenVersion || 0) + 1;
      await user.save();

      res.json({ message: "Kata sandi berhasil diubah. Silakan masuk kembali dengan kata sandi baru." });
   } catch (error) {
      console.error("changePassword error:", error);
      res.status(500).json({ message: "Gagal mengubah kata sandi" });
   }
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
   try {
      if (hasUnexpectedFields(req.body, ["email"])) {
         return res.status(400).json({ message: "Parameter permintaan tidak dikenali" });
      }
      const { email } = req.body;
      if (typeof email !== "string" || !email.trim() || email.trim().length > 150) {
         return res.status(400).json({ message: "Alamat email wajib diisi" });
      }

      const user = await User.findOne({ email: email.toLowerCase().trim() });

      // Generik respons untuk mencegah user enumeration (Security Best Practice)
      const genericMessage = "Jika alamat email terdaftar di Sakuin, instruksi dan tautan reset kata sandi telah dikirimkan.";

      if (user) {
         // Buat reset token
         const resetToken = crypto.randomBytes(32).toString("hex");
         user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
         user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 menit
         await user.save();

         // Jangan mencetak token/URL reset rahasia ke log produksi
         if (process.env.NODE_ENV === "development") {
            const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
            const resetUrl = `${clientUrl}/reset-password/${resetToken}`;
            console.log(`[DEV PASSWORD RESET LINK]: ${resetUrl}`);
         }
      }

      res.json({ message: genericMessage });
   } catch (error) {
      console.error("forgotPassword error:", error);
      res.status(500).json({ message: "Gagal memproses permintaan reset kata sandi" });
   }
};

// POST /api/auth/reset-password/:token
const resetPassword = async (req, res) => {
   try {
      if (hasUnexpectedFields(req.body, ["password"])) {
         return res.status(400).json({ message: "Parameter permintaan tidak dikenali" });
      }
      const { token } = req.params;
      const { password } = req.body;

      if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
         return res.status(400).json({ message: "Tautan reset kata sandi tidak valid atau telah kedaluwarsa" });
      }

      if (typeof password !== "string" || password.length < 6 || password.length > 128) {
         return res.status(400).json({ message: "Kata sandi baru (6–128 karakter) wajib diisi" });
      }

      const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

      const user = await User.findOne({
         resetPasswordToken: hashedToken,
         resetPasswordExpires: { $gt: Date.now() },
      });

      if (!user) {
         return res.status(400).json({ message: "Tautan reset kata sandi tidak valid atau telah kedaluwarsa" });
      }

      // Update password, bersihkan token reset, dan cabut seluruh JWT lama
      user.password = password;
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      user.tokenVersion = (user.tokenVersion || 0) + 1;
      await user.save();

      res.json({ message: "Kata sandi berhasil diperbarui! Silakan masuk dengan kata sandi baru Anda." });
   } catch (error) {
      console.error("resetPassword error:", error);
      res.status(500).json({ message: "Gagal mereset kata sandi" });
   }
};

// POST /api/auth/logout
const logout = async (req, res) => {
   try {
      const authHeader = req.headers.authorization;
      const bearerToken =
         typeof authHeader === "string" && authHeader.startsWith("Bearer ")
            ? authHeader.slice(7).trim()
            : null;
      if (bearerToken && process.env.JWT_SECRET) {
         try {
            const decoded = jwt.verify(bearerToken, process.env.JWT_SECRET, {
               algorithms: ["HS256"],
            });
            if (decoded?.userId) {
               await User.updateOne(
                  { _id: decoded.userId, tokenVersion: decoded.tokenVersion ?? 0 },
                  { $inc: { tokenVersion: 1 } }
               );
            }
         } catch {
            // Token sudah tidak valid/expired; tetap lanjutkan pembersihan sesi
         }
      }

      if (req.session && req.logout) {
         req.logout((err) => {
            if (err) console.error("Passport logout error:", err);
         });
      }
      if (req.session) {
         req.session.destroy();
      }
      res.clearCookie("connect.sid", {
         httpOnly: true,
         secure: process.env.NODE_ENV === "production",
         sameSite: "lax",
      });
      return res.status(200).json({ message: "Berhasil keluar dari akun Sakuin." });
   } catch (error) {
      console.error("logout error:", error);
      return res.status(200).json({ message: "Sesi telah dibersihkan." });
   }
};

module.exports = {
   register,
   login,
   logout,
   googleAuthCallback,
   getMe,
   updateProfile,
   uploadAvatar,
   changePassword,
   forgotPassword,
   resetPassword,
};

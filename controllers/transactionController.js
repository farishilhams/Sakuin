const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

const isValidHttpUrl = (val) =>
   typeof val === "string" && (val === "" || (/^https?:\/\//i.test(val.trim()) && val.trim().length <= 2048));

const hasUnexpectedFields = (body, allowed) => {
   if (!body || typeof body !== "object" || Array.isArray(body)) return true;
   return Object.keys(body).some((k) => !allowed.includes(k));
};

const getTransactions = async (req, res) => {
   try {
      const transactions = await Transaction.find({
         userId: req.user.userId,
      })
         .sort({ date: -1 })
         .lean();
      res.json(transactions);
   } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Gagal mengambil daftar transaksi" });
   }
};

const createTransaction = async (req, res) => {
   try {
      if (hasUnexpectedFields(req.body, ["name", "category", "amount", "date", "type", "wallet", "notes", "receiptUrl"])) {
         return res.status(400).json({ message: "Parameter transaksi tidak dikenali" });
      }
      const { name, category, amount, date, type, wallet, notes, receiptUrl } = req.body;
      const parsedAmount = Number(amount);

      if (amount === undefined || amount === null || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 1e12) {
         return res.status(400).json({ message: "Nominal transaksi wajib diisi dengan rentang yang valid" });
      }

      if (typeof name === "string" && name.trim().length > 150) {
         return res.status(400).json({ message: "Nama transaksi maksimal 150 karakter" });
      }
      if (typeof wallet === "string" && wallet.trim().length > 60) {
         return res.status(400).json({ message: "Nama sumber dana maksimal 60 karakter" });
      }
      if (typeof notes === "string" && notes.trim().length > 500) {
         return res.status(400).json({ message: "Catatan transaksi maksimal 500 karakter" });
      }

      const parsedDate = date ? new Date(date) : new Date();
      if (Number.isNaN(parsedDate.getTime())) {
         return res.status(400).json({ message: "Format tanggal transaksi tidak valid" });
      }

      if (receiptUrl !== undefined && !isValidHttpUrl(receiptUrl)) {
         return res.status(400).json({ message: "URL bukti struk tidak valid" });
      }

      const finalName = (name && typeof name === "string" && name.trim()) ? name.trim() : (category || "Pengeluaran");

      const newTransaction = new Transaction({
         userId: req.user.userId,
         name: finalName,
         category: category || "Makanan & Minuman",
         amount: parsedAmount,
         date: parsedDate,
         type: type || "expense",
         wallet: typeof wallet === "string" && wallet.trim() ? wallet.trim() : "Tunai",
         notes: typeof notes === "string" ? notes.trim() : "",
         receiptUrl: typeof receiptUrl === "string" ? receiptUrl.trim() : "",
      });

      await newTransaction.save();
      res.status(201).json({
         message: "Transaksi berhasil dicatat",
         transaction: newTransaction,
      });
   } catch (error) {
      if (error.name === "ValidationError") {
         return res.status(400).json({ message: error.message });
      }
      console.error("Error creating transaction:", error);
      res.status(500).json({ message: "Gagal mencatat transaksi" });
   }
};

const updateTransaction = async (req, res) => {
   try {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
         return res.status(400).json({ message: "ID transaksi tidak valid" });
      }

      if (hasUnexpectedFields(req.body, ["_id", "name", "category", "amount", "date", "type", "wallet", "notes", "receiptUrl"])) {
         return res.status(400).json({ message: "Parameter transaksi tidak dikenali" });
      }

      const { name, category, amount, date, type, wallet, notes, receiptUrl } = req.body;

      const updateFields = {};
      if (typeof name === "string" && name.trim()) {
         if (name.trim().length > 150) return res.status(400).json({ message: "Nama transaksi maksimal 150 karakter" });
         updateFields.name = name.trim();
      }
      if (typeof category === "string" && category.trim()) updateFields.category = category.trim();
      if (amount !== undefined) {
         const parsedAmount = Number(amount);
         if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 1e12) {
            return res.status(400).json({ message: "Nominal transaksi harus valid dan lebih dari 0" });
         }
         updateFields.amount = parsedAmount;
      }
      if (date) {
         const parsedDate = new Date(date);
         if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({ message: "Format tanggal transaksi tidak valid" });
         }
         updateFields.date = parsedDate;
      }
      if (typeof type === "string" && type.trim()) updateFields.type = type.trim();
      if (typeof wallet === "string" && wallet.trim()) {
         if (wallet.trim().length > 60) return res.status(400).json({ message: "Nama sumber dana maksimal 60 karakter" });
         updateFields.wallet = wallet.trim();
      }
      if (typeof notes === "string") {
         if (notes.trim().length > 500) return res.status(400).json({ message: "Catatan transaksi maksimal 500 karakter" });
         updateFields.notes = notes.trim();
      }
      if (receiptUrl !== undefined) {
         if (!isValidHttpUrl(receiptUrl)) {
            return res.status(400).json({ message: "URL bukti struk tidak valid" });
         }
         updateFields.receiptUrl = receiptUrl.trim();
      }

      const updatedTransaction = await Transaction.findOneAndUpdate(
         { _id: id, userId: req.user.userId },
         updateFields,
         { new: true, runValidators: true }
      );

      if (!updatedTransaction) {
         return res.status(404).json({ message: "Transaksi tidak ditemukan" });
      }

      res.json({
         message: "Transaksi berhasil diperbarui",
         transaction: updatedTransaction,
      });
   } catch (error) {
      if (error.name === "ValidationError") {
         return res.status(400).json({ message: error.message });
      }
      console.error("Error updating transaction:", error);
      res.status(500).json({ message: "Gagal memperbarui transaksi" });
   }
};

const deleteTransaction = async (req, res) => {
   try {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
         return res.status(400).json({ message: "ID transaksi tidak valid" });
      }

      const deleted = await Transaction.findOneAndDelete({
         _id: id,
         userId: req.user.userId,
      });

      if (!deleted) {
         return res.status(404).json({ message: "Transaksi tidak ditemukan" });
      }

      res.json({ message: "Transaksi berhasil dihapus" });
   } catch (error) {
      console.error("Error deleting transaction:", error);
      res.status(500).json({ message: "Gagal menghapus transaksi" });
   }
};

module.exports = {
   getTransactions,
   createTransaction,
   updateTransaction,
   deleteTransaction,
};

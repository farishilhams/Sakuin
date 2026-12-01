const mongoose = require("mongoose");
const HistoryPengeluaran = require("../models/HistoryPengeluaran");
const Transaction = require("../models/Transaction");

const hasUnexpectedFields = (body, allowed) => {
   if (!body || typeof body !== "object" || Array.isArray(body)) return true;
   return Object.keys(body).some((k) => !allowed.includes(k));
};

const saveMonthlyHistory = async (req, res) => {
   if (hasUnexpectedFields(req.body, ["month", "year"])) {
      return res.status(400).json({ message: "Parameter arsip tidak dikenali" });
   }
   const parsedMonth = Number(req.body.month);
   const parsedYear = Number(req.body.year);
   const userId = req.user.userId;

   if (
      !Number.isInteger(parsedMonth) ||
      parsedMonth < 1 ||
      parsedMonth > 12 ||
      !Number.isInteger(parsedYear) ||
      parsedYear < 1970 ||
      parsedYear > 2100
   ) {
      return res.status(400).json({ message: "Bulan (1-12) dan tahun tidak valid" });
   }

   try {
      const transactions = await Transaction.find({
         userId,
         type: { $ne: "income" },
         date: {
            $gte: new Date(parsedYear, parsedMonth - 1, 1),
            $lt: new Date(parsedYear, parsedMonth, 1),
         },
      }).lean();

      const totals = {
         Makanan: 0,
         "Makanan & Minuman": 0,
         Transportasi: 0,
         Belanja: 0,
         Tagihan: 0,
         Kesehatan: 0,
         Pendidikan: 0,
         Lainnya: 0,
         Hiburan: 0,
         "Kebutuhan Pribadi": 0,
      };
      transactions.forEach((tx) => {
         if (totals[tx.category] !== undefined) {
            totals[tx.category] += tx.amount;
         } else {
            totals.Lainnya += tx.amount;
         }
      });

      const history = new HistoryPengeluaran({
         userId,
         month: parsedMonth,
         year: parsedYear,
         totals,
      });
      await history.save();
      res.json({ message: "History pengeluaran berhasil disimpan", history });
   } catch (error) {
      console.error("saveMonthlyHistory error:", error);
      res.status(500).json({ message: "Gagal menyimpan arsip pengeluaran bulanan" });
   }
};

const getMonthlyHistory = async (req, res) => {
   const userId = req.user.userId;
   try {
      const histories = await HistoryPengeluaran.find({ userId })
         .sort({
            year: -1,
            month: -1,
         })
         .lean();
      res.json(histories);
   } catch (error) {
      console.error("getMonthlyHistory error:", error);
      res.status(500).json({ message: "Gagal memuat arsip riwayat pengeluaran" });
   }
};

const deleteMonthlyHistory = async (req, res) => {
   try {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
         return res.status(400).json({ message: "ID arsip tidak valid" });
      }

      const userId = req.user.userId;

      const history = await HistoryPengeluaran.findOneAndDelete({
         _id: id,
         userId,
      });

      if (!history) {
         return res.status(404).json({ message: "History tidak ditemukan" });
      }

      res.json({ message: "History pengeluaran berhasil dihapus", id });
   } catch (error) {
      console.error("deleteMonthlyHistory error:", error);
      res.status(500).json({ message: "Gagal menghapus arsip pengeluaran" });
   }
};

module.exports = {
   saveMonthlyHistory,
   getMonthlyHistory,
   deleteMonthlyHistory, // export
};

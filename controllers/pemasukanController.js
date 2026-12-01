const Pemasukan = require("../models/Pemasukan");

const hasUnexpectedFields = (body, allowed) => {
   if (!body || typeof body !== "object" || Array.isArray(body)) return true;
   return Object.keys(body).some((k) => !allowed.includes(k));
};

const upsertMonthlyIncome = async (req, res) => {
   if (hasUnexpectedFields(req.body, ["month", "year", "amount"])) {
      return res.status(400).json({ message: "Parameter pemasukan tidak dikenali" });
   }
   const parsedMonth = Number(req.body.month);
   const parsedYear = Number(req.body.year);
   const parsedAmount = Number(req.body.amount);
   const userId = req.user.userId;

   if (
      !Number.isInteger(parsedMonth) ||
      parsedMonth < 1 ||
      parsedMonth > 12 ||
      !Number.isInteger(parsedYear) ||
      parsedYear < 1970 ||
      parsedYear > 2100
   ) {
      return res.status(400).json({ message: "Bulan dan tahun pemasukan tidak valid" });
   }

   if (!Number.isFinite(parsedAmount) || parsedAmount < 0 || parsedAmount > 1e12) {
      return res.status(400).json({ message: "Nominal pemasukan bulanan tidak valid" });
   }

   try {
      let pemasukan = await Pemasukan.findOne({
         userId,
         month: parsedMonth,
         year: parsedYear,
      });
      if (pemasukan) {
         pemasukan.amount = parsedAmount;
         pemasukan.updatedAt = Date.now();
         await pemasukan.save();
      } else {
         pemasukan = new Pemasukan({
            userId,
            month: parsedMonth,
            year: parsedYear,
            amount: parsedAmount,
         });
         await pemasukan.save();
      }
      res.json({ message: "Pemasukan bulanan berhasil disimpan", pemasukan });
   } catch (error) {
      console.error("upsertMonthlyIncome error:", error);
      res.status(500).json({ message: "Gagal menyimpan pemasukan bulanan" });
   }
};

const getMonthlyIncome = async (req, res) => {
   const userId = req.user.userId;
   try {
      const incomes = await Pemasukan.find({ userId })
         .sort({
            year: -1,
            month: -1,
         })
         .lean();
      res.json(incomes);
   } catch (error) {
      console.error("getMonthlyIncome error:", error);
      res.status(500).json({ message: "Gagal mengambil data pemasukan bulanan" });
   }
};

module.exports = { upsertMonthlyIncome, getMonthlyIncome };

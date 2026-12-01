const mongoose = require("mongoose");
const Budget = require("../models/Budget");

const hasUnexpectedFields = (body, allowed) => {
   if (!body || typeof body !== "object" || Array.isArray(body)) return true;
   return Object.keys(body).some((k) => !allowed.includes(k));
};

const getBudgets = async (req, res) => {
   try {
      const budgets = await Budget.find({ userId: req.user.userId }).lean();
      res.json(budgets);
   } catch (error) {
      console.error("getBudgets error:", error);
      res.status(500).json({ message: "Gagal mengambil data anggaran" });
   }
};

const updateBudget = async (req, res) => {
   try {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
         return res.status(400).json({ message: "ID anggaran tidak valid" });
      }

      if (hasUnexpectedFields(req.body, ["budget"])) {
         return res.status(400).json({ message: "Parameter anggaran tidak dikenali" });
      }

      const parsedBudget = Number(req.body.budget);
      if (!Number.isFinite(parsedBudget) || parsedBudget < 0 || parsedBudget > 1e12) {
         return res.status(400).json({ message: "Nominal anggaran tidak valid atau di luar batas" });
      }

      const updatedBudget = await Budget.findOneAndUpdate(
         { _id: id, userId: req.user.userId },
         { budget: parsedBudget },
         { new: true, runValidators: true }
      );
      if (!updatedBudget)
         return res.status(404).json({ message: "Budget tidak ditemukan" });
      res.json({ message: "Budget berhasil diupdate", budget: updatedBudget });
   } catch (error) {
      if (error.name === "ValidationError") {
         return res.status(400).json({ message: error.message });
      }
      console.error("updateBudget error:", error);
      res.status(500).json({ message: "Gagal memperbarui anggaran" });
   }
};

const createBudget = async (req, res) => {
   try {
      if (hasUnexpectedFields(req.body, ["category", "budget"])) {
         return res.status(400).json({ message: "Parameter anggaran tidak dikenali" });
      }

      const { category, budget } = req.body;
      const parsedBudget = Number(budget);
      if (typeof category !== "string" || !category.trim() || !Number.isFinite(parsedBudget) || parsedBudget < 0 || parsedBudget > 1e12) {
         return res.status(400).json({ message: "Kategori dan nominal anggaran valid wajib diisi" });
      }

      const newBudget = new Budget({
         userId: req.user.userId,
         category: category.trim(),
         budget: parsedBudget,
      });
      await newBudget.save();
      res.status(201).json({ message: "Budget berhasil ditambahkan", budget: newBudget });
   } catch (error) {
      if (error.code === 11000) {
         return res.status(409).json({ message: "Anggaran untuk kategori ini sudah ada" });
      }
      if (error.name === "ValidationError") {
         return res.status(400).json({ message: error.message });
      }
      console.error("createBudget error:", error);
      res.status(500).json({ message: "Gagal menambahkan anggaran" });
   }
};

module.exports = { getBudgets, updateBudget, createBudget };

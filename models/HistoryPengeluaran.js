const mongoose = require("mongoose");

const HistoryPengeluaranSchema = new mongoose.Schema({
   userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
   },
   month: { type: Number, required: true, min: 1, max: 12 },
   year: { type: Number, required: true, min: 1970, max: 2100 },
   totals: {
      Makanan: { type: Number, default: 0 },
      "Makanan & Minuman": { type: Number, default: 0 },
      Transportasi: { type: Number, default: 0 },
      Belanja: { type: Number, default: 0 },
      Tagihan: { type: Number, default: 0 },
      "Kebutuhan Pribadi": { type: Number, default: 0 },
      Hiburan: { type: Number, default: 0 },
      Kesehatan: { type: Number, default: 0 },
      Pendidikan: { type: Number, default: 0 },
      Lainnya: { type: Number, default: 0 },
   },
   createdAt: { type: Date, default: Date.now },
});

HistoryPengeluaranSchema.index({ userId: 1, year: -1, month: -1 });

module.exports = mongoose.model("HistoryPengeluaran", HistoryPengeluaranSchema);

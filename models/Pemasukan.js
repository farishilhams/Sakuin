const mongoose = require("mongoose");

const PemasukanSchema = new mongoose.Schema({
   userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
   },
   month: { type: Number, required: true, min: 1, max: 12 },
   year: { type: Number, required: true, min: 1970, max: 2100 },
   amount: { type: Number, required: true, min: 0 },
   updatedAt: { type: Date, default: Date.now },
});

PemasukanSchema.index({ userId: 1, year: -1, month: -1 });

module.exports = mongoose.model("Pemasukan", PemasukanSchema);

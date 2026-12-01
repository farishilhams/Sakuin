const mongoose = require('mongoose');

const WishlistSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true },
    purchaseLink: { type: String, trim: true },
    imageUrls: [{ type: String }],
    date: { type: Date, default: Date.now },
});

WishlistSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model("Wishlist", WishlistSchema);
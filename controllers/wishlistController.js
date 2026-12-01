
const mongoose = require("mongoose");
const whistlist = require("../models/Wishlist");

const hasUnexpectedFields = (body, allowed) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) return true;
    return Object.keys(body).some((k) => !allowed.includes(k));
};

const isSafeHttpUrl = (val) => {
    if (!val || typeof val !== "string" || !val.trim()) return true;
    return /^https?:\/\//i.test(val.trim()) && val.trim().length <= 2048;
};

const sanitizeImageUrls = (raw) => {
    if (!raw) return [];
    const list = Array.isArray(raw) ? raw : [raw];
    return list
        .filter((u) => typeof u === "string" && /^https?:\/\//i.test(u.trim()) && u.trim().length <= 2048)
        .map((u) => u.trim());
};

const getWishlist = async (req, res) => {
    try {
        const whistlists = await whistlist
            .find({
                userId: req.user.userId,
            })
            .sort({ date: -1 })
            .lean();
        const totalPrice = whistlists.reduce((acc, item) => acc + (Number(item.price) || 0), 0);
        res.json({ items: whistlists, totalPrice, totalItem: whistlists.length });
    } catch (error) {
        console.error("getWishlist error:", error);
        res.status(500).json({ message: "Gagal memuat daftar wishlist" });
    }
};

const createWishlist = async (req, res) => {
    try {
        if (hasUnexpectedFields(req.body, ["name", "price", "description", "purchaseLink", "imageUrls"])) {
            return res.status(400).json({ message: "Parameter wishlist tidak dikenali" });
        }
        const { name, price, description, purchaseLink, imageUrls } = req.body;
        const parsedPrice = Number(price);

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 150 ||
            !Number.isFinite(parsedPrice) ||
            parsedPrice <= 0 ||
            parsedPrice > 1e12
        ) {
            return res.status(400).json({ message: "Nama (maks 150 karakter) dan estimasi harga valid wajib diisi" });
        }

        if (typeof description === "string" && description.trim().length > 1000) {
            return res.status(400).json({ message: "Deskripsi wishlist maksimal 1000 karakter" });
        }

        if (!isSafeHttpUrl(purchaseLink)) {
            return res.status(400).json({ message: "Tautan pembelian harus diawali http:// atau https://" });
        }

        const newWhistlist = new whistlist({
            userId: req.user.userId,
            name: name.trim(),
            price: parsedPrice,
            description: typeof description === "string" ? description.trim() : "",
            purchaseLink: typeof purchaseLink === "string" ? purchaseLink.trim() : "",
            imageUrls: sanitizeImageUrls(imageUrls),
        });
        await newWhistlist.save();
        res.status(201).json({
            message: "Wishlist berhasil ditambahkan",
            whistlist: newWhistlist,
        });
    } catch (error) {
        console.error("createWishlist error:", error);
        res.status(500).json({ message: "Gagal menambahkan item wishlist" });
    }
};

const updateWishlist = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "ID wishlist tidak valid" });
        }

        if (hasUnexpectedFields(req.body, ["_id", "name", "price", "description", "purchaseLink", "imageUrls"])) {
            return res.status(400).json({ message: "Parameter wishlist tidak dikenali" });
        }

        const { name, price, description, purchaseLink, imageUrls } = req.body;
        const parsedPrice = Number(price);

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 150 ||
            !Number.isFinite(parsedPrice) ||
            parsedPrice <= 0 ||
            parsedPrice > 1e12
        ) {
            return res.status(400).json({ message: "Nama (maks 150 karakter) dan estimasi harga valid wajib diisi" });
        }

        if (typeof description === "string" && description.trim().length > 1000) {
            return res.status(400).json({ message: "Deskripsi wishlist maksimal 1000 karakter" });
        }

        if (!isSafeHttpUrl(purchaseLink)) {
            return res.status(400).json({ message: "Tautan pembelian harus diawali http:// atau https://" });
        }

        const updatedWhistlist = await whistlist.findOneAndUpdate(
            { _id: id, userId: req.user.userId },
            {
                name: name.trim(),
                price: parsedPrice,
                description: typeof description === "string" ? description.trim() : "",
                purchaseLink: typeof purchaseLink === "string" ? purchaseLink.trim() : "",
                imageUrls: sanitizeImageUrls(imageUrls),
            },
            { new: true, runValidators: true }
        );
        if (!updatedWhistlist)
            return res.status(404).json({ message: "Wishlist tidak ditemukan" });
        res.json({
            message: "Wishlist berhasil diupdate",
            whistlist: updatedWhistlist,
        });
    } catch (error) {
        console.error("updateWishlist error:", error);
        res.status(500).json({ message: "Gagal memperbarui item wishlist" });
    }
};

const deleteWishlist = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "ID wishlist tidak valid" });
        }

        const deleted = await whistlist.findOneAndDelete({
            _id: id,
            userId: req.user.userId,
        });
        if (!deleted)
            return res.status(404).json({ message: "Wishlist tidak ditemukan" });
        res.json({ message: "Wishlist berhasil dihapus" });
    } catch (error) {
        console.error("deleteWishlist error:", error);
        res.status(500).json({ message: "Gagal menghapus item wishlist" });
    }
};

module.exports = { getWishlist, createWishlist, updateWishlist, deleteWishlist };
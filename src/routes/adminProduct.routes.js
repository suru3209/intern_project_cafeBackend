"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../utils/prisma"));
const isAuth_1 = require("../middlewares/isAuth");
const upload_1 = require("../utils/upload");
const router = (0, express_1.Router)();
/* =========================
   GET ALL PRODUCTS
========================= */
router.get("/", isAuth_1.isAuth, async (_, res) => {
    try {
        const products = await prisma_1.default.menuItem.findMany({
            include: {
                category: true,
                options: { include: { values: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        res.json({ products });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch products" });
    }
});
/* =========================
   CREATE PRODUCT
========================= */
router.post("/", isAuth_1.isAuth, upload_1.upload.single("image"), async (req, res) => {
    try {
        const { name, description, basePrice, categoryId, isVeg, options } = req.body;
        const product = await prisma_1.default.menuItem.create({
            data: {
                name,
                description,
                basePrice: Number(basePrice),
                isVeg: isVeg === "true" || isVeg === true,
                category: { connect: { id: categoryId } },
                image: req.file ? req.file.path : null,
                options: {
                    create: JSON.parse(options).map((opt) => ({
                        name: opt.name,
                        required: opt.required ?? false,
                        values: {
                            create: opt.values.map((v) => ({
                                value: v.value,
                                priceDelta: Number(v.priceDelta),
                            })),
                        },
                    })),
                },
            },
        });
        res.json({ success: true, product });
    }
    catch (err) {
        console.error("CREATE ERROR:", err);
        res.status(500).json({ message: "Create failed" });
    }
});
/* =========================
   GET SINGLE PRODUCT
========================= */
router.get("/:id", isAuth_1.isAuth, async (req, res) => {
    try {
        const product = await prisma_1.default.menuItem.findUnique({
            where: { id: req.params.id },
            include: {
                options: { include: { values: true } },
                category: true,
            },
        });
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.json({ product });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch product" });
    }
});
/* =========================
   UPDATE PRODUCT + OPTIONS
========================= */
router.put("/:id", isAuth_1.isAuth, upload_1.upload.single("image"), async (req, res) => {
    try {
        const { name, description, basePrice, isVeg, isAvailable, options } = req.body;
        // 1️⃣ Update product
        await prisma_1.default.menuItem.update({
            where: { id: req.params.id },
            data: {
                name,
                description,
                basePrice: Number(basePrice),
                isVeg: isVeg === "true" || isVeg === true,
                isAvailable: isAvailable === "true" || isAvailable === true,
                image: req.file ? req.file.path : undefined,
            },
        });
        // 2️⃣ Delete old options (cascade deletes values)
        await prisma_1.default.menuOption.deleteMany({
            where: { menuItemId: req.params.id },
        });
        // 3️⃣ Re-create options safely
        if (options) {
            const parsedOptions = typeof options === "string" ? JSON.parse(options) : options;
            for (const opt of parsedOptions) {
                await prisma_1.default.menuOption.create({
                    data: {
                        name: opt.name,
                        required: opt.required ?? false,
                        menuItem: { connect: { id: req.params.id } },
                        values: {
                            create: opt.values.map((v) => ({
                                value: v.value,
                                priceDelta: Number(v.priceDelta),
                            })),
                        },
                    },
                });
            }
        }
        res.json({ success: true });
    }
    catch (err) {
        console.error("UPDATE ERROR:", err);
        res.status(500).json({ message: "Update failed" });
    }
});
/* =========================
   DELETE PRODUCT (CASCADE)
========================= */
router.delete("/:id", isAuth_1.isAuth, async (req, res) => {
    try {
        await prisma_1.default.menuItem.delete({
            where: { id: req.params.id },
        });
        res.json({ success: true, message: "Product deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Delete failed" });
    }
});
exports.default = router;

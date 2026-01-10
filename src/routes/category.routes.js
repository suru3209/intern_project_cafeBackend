"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../utils/prisma"));
const router = (0, express_1.Router)();
//get all categories
router.get("/", async (req, res) => {
    const categories = await prisma_1.default.category.findMany({
        orderBy: { name: "asc" },
    });
    res.json({ success: true, categories });
});
exports.default = router;

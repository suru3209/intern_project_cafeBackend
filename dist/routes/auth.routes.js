"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../utils/prisma"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const router = (0, express_1.Router)();
//signup
router.post("/signup", async (req, res) => {
    const { name, email, password } = req.body;
    const hashed = await bcrypt_1.default.hash(password, 10);
    const user = await prisma_1.default.user.create({
        data: { name, email, password: hashed }
    });
    req.session.userId = user.id;
    req.session.role = user.role;
    res.json({ success: true, user });
});
//login
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await prisma_1.default.user.findUnique({ where: { email } });
    if (!user)
        return res.status(400).json({ message: "Invalid credentials" });
    const match = await bcrypt_1.default.compare(password, user.password);
    if (!match)
        return res.status(400).json({ message: "Invalid credentials" });
    req.session.userId = user.id;
    req.session.role = user.role;
    res.json({ success: true, user });
});
//me
router.get("/me", (req, res) => {
    if (!req.session.userId)
        return res.json({ user: null });
    res.json({
        user: {
            id: req.session.userId,
            role: req.session.role,
        }
    });
});
//Logout
router.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie("aniicones.sid");
        res.json({ success: true });
    });
});
exports.default = router;

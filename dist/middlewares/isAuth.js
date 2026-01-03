"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAdmin = exports.isAuth = void 0;
const isAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ message: "Not authenticated" });
    }
    next();
};
exports.isAuth = isAuth;
const isAdmin = (req, res, next) => {
    if (req.session.role !== "ADMIN") {
        return res.status(403).json({ message: "Admin Only" });
    }
    next();
};
exports.isAdmin = isAdmin;

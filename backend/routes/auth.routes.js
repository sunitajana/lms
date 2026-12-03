import express from "express";
import { studentsignup, teachersignup, login, logout } from "../controllers/auth.controller.js";
import upload from "../middleware/image.middleware.js";
import { verifyUser } from "../middleware/auth.middleware.js"; // 1. Notun import

const router = express.Router();

// Student Signup API
router.post("/studentsignup", upload.single("image"), studentsignup);

// Teacher Signup API
router.post("/teachersignup", upload.single("image"), teachersignup);

// Login API
router.post("/login", login);

// Logout API
router.post("/logout", verifyUser, logout); // 2. Ekhane verifyUser add kora holo

export default router;
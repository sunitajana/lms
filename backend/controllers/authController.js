import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { image as uploadToImageKit } from "../services/image.services.js";

const secretKey = process.env.JWT_SECRET_KEY || "12d7959c68e6f6e6d0754e9a53f9b2cf";

// Token create ar cookie set korar chhoto helper function
const generateTokenAndSetCookie = (res, user) => {
  const token = jwt.sign({ id: user._id, role: user.role }, secretKey, {
    expiresIn: "1d",
  });
  res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });
  return token;
};
// Student ar Teacher signup-er common logic
const registerUser = async (req, res, role, status, successMessage) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2. Email age theke ache kina check
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // 3. Chobi thakle ImageKit-e upload kora
    let imageUrl = "";
    if (req.file) {
      const uploadedImage = await uploadToImageKit(req.file.buffer, req.file.originalname);
      imageUrl = uploadedImage.url;
    }

    // 4. Password hash kora
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Notun user save kora
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      image: imageUrl,
      role,
      status,
    });

    // 6. Token banano
    const token = generateTokenAndSetCookie(res, newUser);

    return res.status(201).json({
      message: successMessage,
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        image: newUser.image,
        role: newUser.role,
        status: newUser.status,
      },
    });
  } catch (error) {
    console.error(`${role} Signup Error:`, error);
    return res.status(500).json({ message: "Server error occurred" });
  }
};

// Student Signup
export const studentsignup = (req, res) => {
  return registerUser(req, res, "student", "approved", "Student registered successfully!");
};

// Teacher Signup
export const teachersignup = (req, res) => {
  return registerUser(req, res, "teacher", "pending", "Teacher registered successfully! Waiting for admin approval." );
};



// Login
export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // User khuje ber kora
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Login failed! Email not found." });
    }

    // Role match korano
    if (role && user.role !== role) {
      return res.status(403).json({
        message: `Access denied! This account is registered as a ${user.role}, not ${role}.`,
      });
    }

    // Password check kora
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Login failed! Incorrect password." });
    }

    // Teacher approved kina check kora
    if (user.role === "teacher" && user.status !== "approved") {
      return res.status(403).json({
        message: "Your teacher account is not approved yet. Please wait for admin approval.",
      });
    }

    // Token generate kora
    const token = generateTokenAndSetCookie(res, user);

    return res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: "Server error occurred" });
  }
};

// Logout (Token verify ekhon middleware korbe, tai ekhane code khub chhoto)
export const logout = async (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({ message: "User logout successful" });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({ message: "Logout failed" });
  }
};
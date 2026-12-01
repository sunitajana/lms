import jwt from "jsonwebtoken";
import User from "../models/User.js";

const secretKey = process.env.JWT_SECRET_KEY || "12d7959c68e6f6e6d0754e9a53f9b2cf";

// Token check korar middleware
export const verifyUser = async (req, res, next) => {
  try {
    // 1. Cookie athoba Header theke token neya
    const token =
      req.cookies?.token ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "Access denied! No token provided." });
    }

    // 2. Token verify kora
    const decoded = jwt.verify(token, secretKey);

    // 3. Database theke user khuje ber kora (password chara)
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Invalid token! User not found." });
    }

    // 4. Request-er sathe user-ke jukto kore poroborti step-e pathano
    req.user = user;
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error.message);
    return res.status(401).json({ message: "Invalid or expired token!" });
  }
};

// Optional: Specific role (jemon 'teacher' ba 'admin') check korar middleware
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied! Only ${allowedRoles.join(", ")} can access this.`,
      });
    }
    next();
  };
};

export const roleMiddleware = (requirerole) => {
    return (req, res, next) => {
        if(req.user?.role !== requirerole){
            return res.status(403).json({message:`Access denied! Only ${requirerole} can access this.`})
        }
        next();
    }
}
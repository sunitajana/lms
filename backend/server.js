import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";
import routerImage from "./routes/image.routes.js";
import adminRouter from "./routes/admin.routes.js";
import paymentRoutes from "./routes/payment.routes.js"; // hyphen (-) thik kora hoyeche

const app = express();

// server.js
app.use(
  cors({
    origin: "http://localhost:5173", // তোমার React/Vite ফ্রন্টএন্ডের URL
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

connectDB();

app.use("/api", authRoutes);
app.use("/image", routerImage);
app.use("/api/admin", adminRouter);
app.use("/api/payment", paymentRoutes);

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
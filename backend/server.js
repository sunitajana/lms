import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import routerImage from "./routes/image.routes.js";
import adminRouter from "./routes/admin.routes.js";
import paymentRoutes from "./routes/payment.routes.js"; // hyphen (-) thik kora hoyeche
import CreateCourse from "./routes/course.routes.js"
import { ISTDate } from "./utils/ISTDate.js";
const app = express();

// server.js
app.use(cors({
  origin: ["http://localhost:5173", "https://lms-sepia-kappa-62.vercel.app"],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

connectDB();

app.use("/api", authRoutes);
app.use("/image", routerImage);
app.use("/api/admin", adminRouter);
app.use("/api/payment", paymentRoutes);
app.use("/api/course", CreateCourse);
ISTDate();
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
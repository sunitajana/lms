import dns from "node:dns";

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
// import { ISTDate } from "./utils/ISTDate.js";
import attandanceRouter from "./routes/attandance.routes.js"
import studentAttandanceRouter from "./routes/student.routes.js";
const app = express();
//server ta tik vabe run korar jono
dns.setServers(["8.8.8.8", "8.8.4.4"]);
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
app.use("/api/teacher", attandanceRouter);
app.use("/api/student", studentAttandanceRouterattandanceRouter);

// ISTDate();
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
import {
  attandanceStudentMarkin,
  attandanceStudentMarkout,
  getTodayStudentAttendance,
  getAttandanceHistroy
} from "../controllers/student.controller.js";
import express from "express";
import { roleMiddleware, verifyUser } from "../middleware/auth.middleware.js";

const studentAttandanceRouter = express.Router();

studentAttandanceRouter.post("/markin", verifyUser, roleMiddleware("student"), attandanceStudentMarkin);
studentAttandanceRouter.post("/markout", verifyUser, roleMiddleware("student"), attandanceStudentMarkout);
studentAttandanceRouter.get("/today-attendance", verifyUser, roleMiddleware("student"), getTodayStudentAttendance);
studentAttandanceRouter.get("/getAttandanceHistroy", verifyUser, roleMiddleware("student"), getAttandanceHistroy);

export default studentAttandanceRouter;
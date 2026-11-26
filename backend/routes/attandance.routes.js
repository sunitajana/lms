import {
  attandanceTeacherMarkin,
  attandanceTeacherMarkout,
  getTodayTeacherAttendance
} from "../controllers/attandence.controller.js";
import express from "express";
import { roleMiddleware, verifyUser } from "../middleware/auth.middleware.js";

const attandanceRouter = express.Router();

attandanceRouter.post("/markin", verifyUser, roleMiddleware("teacher"), attandanceTeacherMarkin);
attandanceRouter.post("/markout", verifyUser, roleMiddleware("teacher"), attandanceTeacherMarkout);
attandanceRouter.get("/today-attendance", verifyUser, roleMiddleware("teacher"), getTodayTeacherAttendance);

export default attandanceRouter;
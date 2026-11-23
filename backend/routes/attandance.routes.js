import {
  attandanceTeacherMarkin,
  attandanceTeacherMarkout,
  getTodayTeacherAttendance,
  getAttandanceHistroy
} from "../controllers/attandence.controller.js";
import express from "express";
import { roleMiddleware, verifyUser } from "../middleware/auth.middleware.js";

const attandanceRouter = express.Router();

attandanceRouter.post("/markin", verifyUser, roleMiddleware("teacher"), attandanceTeacherMarkin);
attandanceRouter.post("/markout", verifyUser, roleMiddleware("teacher"), attandanceTeacherMarkout);
attandanceRouter.get("/today-attendance", verifyUser, roleMiddleware("teacher"), getTodayTeacherAttendance);
attandanceRouter.get("/getAttandanceHistroy", verifyUser, roleMiddleware("teacher"), getAttandanceHistroy);

export default attandanceRouter;
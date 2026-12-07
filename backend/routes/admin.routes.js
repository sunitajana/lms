import {
  getPendingTeachers,
  approveTeacher,
  rejectTeacher,
  getAllStudent,
  getAllTeacher,
  deleteUser,
  getAllCourses,
  updateCourse,
  deleteCourse,
} from "../controllers/admin.controller.js";
import { roleMiddleware, verifyUser } from "../middleware/auth.middleware.js";
import Course from "../models/course.model.js";
import express from "express";

const adminRouter = express.Router();

adminRouter.get("/pending-teachers", verifyUser, roleMiddleware("admin"), getPendingTeachers);
adminRouter.put("/approve-teacher/:teacherId", verifyUser, roleMiddleware("admin"), approveTeacher);
adminRouter.put("/reject-teacher/:teacherId", verifyUser, roleMiddleware("admin"), rejectTeacher);
adminRouter.get("/getAllStudent", verifyUser, roleMiddleware("admin"), getAllStudent);
adminRouter.get("/getAllTeacher", verifyUser, roleMiddleware("admin"), getAllTeacher);
adminRouter.delete("/deleteUser/:id", verifyUser, roleMiddleware("admin"), deleteUser);
adminRouter.get("/getAllCourses", verifyUser, roleMiddleware("admin"), getAllCourses);
adminRouter.put("/updateCourse/:id", verifyUser, roleMiddleware("admin"), updateCourse);
adminRouter.delete("/deleteCourse/:id", verifyUser, roleMiddleware("admin"), deleteCourse);

export default adminRouter;
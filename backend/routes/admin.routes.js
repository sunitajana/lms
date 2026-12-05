import {
  getPendingTeachers,
  approveTeacher,
  rejectTeacher,
  getAllStudent,
  getAllTeacher,
  deleteUser,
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

// ১. সব কোর্স আনার জন্য
adminRouter.get("/getAllCourses", verifyUser, roleMiddleware("admin"), async (req, res) => {
  try {
    const courses = await Course.find().populate("teacher", "name email");
    res.status(200).json({ success: true, courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ২. কোর্স এডিট/আপডেট করার জন্য
adminRouter.put("/updateCourse/:id", verifyUser, roleMiddleware("admin"), async (req, res) => {
  try {
    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, course: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ৩. কোর্স ডিলিট করার জন্য
adminRouter.delete("/deleteCourse/:id", verifyUser, roleMiddleware("admin"), async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Course deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default adminRouter;
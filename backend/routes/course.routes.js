import { CreateCourse } from "../controllers/course.controller.js";
import { roleMiddleware,verifyUser } from "../middleware/auth.middleware.js";
import express from "express";
const courseRouter = express.Router();


courseRouter.post("/create-course",verifyUser,roleMiddleware("teacher"), CreateCourse);  

export default courseRouter; 
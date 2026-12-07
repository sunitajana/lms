import { CreateCourse,getAllCourse,deleteCourse} from "../controllers/course.controller.js";
import { roleMiddleware,verifyUser } from "../middleware/auth.middleware.js";
import express from "express";
const courseRouter = express.Router();


courseRouter.post("/create-course",verifyUser,roleMiddleware("teacher"), CreateCourse);  
courseRouter.get("/getallcourse/:id",verifyUser,roleMiddleware("teacher"), getAllCourse);  
courseRouter.delete("/delete-course/:id",verifyUser,roleMiddleware("teacher"), deleteCourse);  

export default courseRouter; 
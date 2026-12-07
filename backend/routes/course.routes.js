import { CreateCourse,getAllCourse,updateCourse,deleteCourse} from "../controllers/course.controller.js";
import { roleMiddleware,verifyUser } from "../middleware/auth.middleware.js";
import express from "express";
const courseRouter = express.Router();


courseRouter.post("/create-course",verifyUser,roleMiddleware("teacher"), CreateCourse);  
courseRouter.get("/getallcourse",verifyUser,roleMiddleware("teacher"), getAllCourse);  
courseRouter.put("/update-course/:id", verifyUser, roleMiddleware("teacher"), updateCourse);
courseRouter.delete("/delete-course/:id",verifyUser,roleMiddleware("teacher"), deleteCourse);  

export default courseRouter; 
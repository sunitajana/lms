import { getPendingTeachers , approveTeacher,rejectTeacher,getAllStudent,getAllTeacher,deleteUser} from "../controllers/admin.controller.js";
import { roleMiddleware,verifyUser } from "../middleware/auth.middleware.js";
import express from "express";
const adminRouter = express.Router();


adminRouter.get("/pending-teachers",verifyUser,roleMiddleware("admin"), getPendingTeachers);    
adminRouter.put("/approve-teacher/:teacherId",verifyUser,roleMiddleware("admin"), approveTeacher);   
adminRouter.put("/reject-teacher/:teacherId",verifyUser,roleMiddleware("admin"), rejectTeacher);   
adminRouter.get("/getAllStudent",verifyUser,roleMiddleware("admin"), getAllStudent);   
adminRouter.get("/getAllTeacher",verifyUser,roleMiddleware("admin"), getAllTeacher);  
adminRouter.delete("/deleteUser/:id",verifyUser,roleMiddleware("admin"), deleteUser);  

export default adminRouter; 
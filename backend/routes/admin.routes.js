import { getPendingTeachers } from "../controllers/admin.controller.js";
import { roleMiddleware,verifyUser } from "../middleware/auth.middleware.js";
import express from "express";
const adminRouter = express.Router();


adminRouter.get("/pending-teachers",verifyUser,roleMiddleware("admin"), getPendingTeachers);    
export default adminRouter; 
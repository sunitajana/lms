import {attandanceTeacher} from "../controllers/attandence.controller.js";
import express from "express";
import { roleMiddleware, verifyUser } from "../middleware/auth.middleware.js";
const attandanceRouter = express.Router();

attandanceRouter.post("/attandanceTeacher", verifyUser, roleMiddleware("teacher"), attandanceTeacher);
export default attandanceRouter;
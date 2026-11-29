import {attandanceTeacherMarkin,attandanceTeacherMarkout} from "../controllers/attandence.controller.js";
import express from "express";
import { roleMiddleware, verifyUser } from "../middleware/auth.middleware.js";
const attandanceRouter = express.Router();

attandanceRouter.post("/markin", verifyUser, roleMiddleware("teacher"), attandanceTeacherMarkin);
attandanceRouter.post("/markout", verifyUser, roleMiddleware("teacher"), attandanceTeacherMarkout);
export default attandanceRouter;
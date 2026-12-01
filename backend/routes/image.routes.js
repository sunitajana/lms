import express from "express";
import { imageController } from "../controllers/image.controller.js";
import upload from "../middleware/image.middleware.js";
const router=express.Router();
router.post("/images",upload.single("image"),imageController);

export default router;
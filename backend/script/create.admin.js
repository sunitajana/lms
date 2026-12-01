import mongoose from "mongoose";
import User from "../models/User.js";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
dotenv.config();
async function Admin() {
    try {
        await mongoose.connect(process.env.LOCAL_MONGO_URI);
        const admin = await User.findOne({role: "admin"});
        if(admin) {
            console.log("Admin already exists");
            return;
        } 
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);

        await User.create({
            name: "Admin",
            email: process.env.ADMIN_EMAIL,
            password: hashedPassword,
            role: "admin",
            status: "approved",
        });
        console.log("Admin created successfully");
    }catch (error) {
        console.log(error);
    }finally{
        await mongoose.disconnect();
    }
}
Admin();
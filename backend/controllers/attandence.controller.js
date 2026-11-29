import Attandence from "../models/attandance.model.js";
import { ISTDate } from "../utils/ISTDate.js";
import { ISTTime } from "../utils/ISTTime.js";

export async function attandanceTeacher(req, res) {
    try {
        const teacher = req.user._id;
        const date = ISTDate();
        const existingAttandance = await Attandence.findOne({ teacher, date })
        if (!existingAttandance) {
            return res.status(200).json({ message: "Teacher Already MarkIn Today" });
        }
        const attandance = await Attandence.create({
            teacher,
            date,
            status: "present",      
            markin: new Date()
        });

        return res.status(201).json({
            message: "attandance successfully",
            attandance:{
                markin:ISTTime()
            }
        });
    } catch (error) {
        console.error("Attendance Error:", error);
        return res.status(500).json({
            message: "Server error occurred",
            error: error.message
        });
    }
}
import Attandence from "../models/attandance.model.js";
import { ISTDate } from "../utils/ISTDate.js";
import { ISTTime } from "../utils/ISTTime.js";

export async function attandanceTeacherMarkin(req, res) {
    try {
        const teacher = req.user._id;
        const date = ISTDate();
        const time = ISTTime();

        if (!date || !time) {
            return res.status(400).json({ message: "ISTDate ba ISTTime kaj korche na!" });
        }

        const existingAttandance = await Attandence.findOne({ teacher, date });
        if (existingAttandance) {
            return res.status(200).json({
                message: "Teacher Already MarkIn Today",
                existingAttandance
            });
        }

        const attandance = await Attandence.create({
            teacher,
            date,
            status: "present",
            markin: time // Database-e direct Indian Time string save hobe (e.g. "10:43:01 am")
        });

        return res.status(201).json({
            message: "attandance successfully",
            attandance: {
                date,
                status: "present",
                markin: time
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

export async function attandanceTeacherMarkout(req, res) {
    try {
        const teacher = req.user._id;
        const date = ISTDate();
        const time = ISTTime();

        if (!date || !time) {
            return res.status(400).json({ message: "ISTDate ba ISTTime kaj korche na!" });
        }

        const existingAttandance = await Attandence.findOne({ teacher, date });

        if (!existingAttandance) {
            return res.status(404).json({
                message: "Teacher has not marked in today"
            });
        }

        if (existingAttandance.markout) {
            return res.status(200).json({
                message: "Teacher Already MarkOut Today",
                existingAttandance
            });
        }

        // Mongoose-er createdAt timestamp (exact MarkIn time) theke duration hours ber kora holo
        const markoutNow = new Date();
        const ms = markoutNow - new Date(existingAttandance.createdAt);

        const totalHours = Number((ms / (1000 * 60 * 60)).toFixed(2));
        const seconds = Math.floor((ms / 1000) % 60);
        const minutes = Math.floor((ms / (1000 * 60)) % 60);
        const hours = Math.floor(ms / (1000 * 60 * 60));

        existingAttandance.markout = time; // Database-e direct Indian Time string save hobe
        existingAttandance.totalduration = totalHours;
        await existingAttandance.save();

        return res.status(200).json({
            message: "attandance markout successfully",
            attandance: {
                date,
                status: existingAttandance.status,
                markin: existingAttandance.markin,
                markout: time,
                totalduration: totalHours,
                activeTime: `${hours} hr ${minutes} min ${seconds} sec`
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


export async function getTodayTeacherAttendance(req, res) {
    try {
        const teacher = req.user._id;
        const date = ISTDate();

        const todayAttendance = await Attandence.findOne({ teacher, date });

        if (!todayAttendance) {
            return res.status(200).json({
                markedIn: false,
                status: "absent",
                attandance: null
            });
        }

        return res.status(200).json({
            markedIn: true,
            status: todayAttendance.status || "present",
            attandance: todayAttendance
        });
    } catch (error) {
        console.error("Get Today Attendance Error:", error);
        return res.status(500).json({
            message: "Server error occurred",
            error: error.message
        });
    }
}



export async function getAttandanceHistroy(req, res) {
    try {
        const teacherId = req.user._id || req.user.id;

        const Attendance = await Attandence.find({
            
                teacher: teacherId 
            
        })
        .populate("teacher", "name email")
        .select("name teacher date markin markout totalduration status approvalStatus createdAt")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Fetched all attendance history successfully",
            count: Attendance.length,
            Attendance
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error occurred",
            error: error.message
        });
    }
}
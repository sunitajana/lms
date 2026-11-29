import Attandence from "../models/attandance.model.js";
import { ISTDate } from "../utils/ISTDate.js";
import { ISTTime } from "../utils/ISTTime.js";

export async function attandanceTeacherMarkin(req, res) {
    try {
        const teacher = req.user._id;
        const date = ISTDate();

        if (!date) {
            return res.status(400).json({ message: "ISTDate function kono date return korche na!" });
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
            markin: new Date().toISOString()
        });

        return res.status(201).json({
            message: "attandance successfully",
            attandance: {
                date,
                status: "present",
                markin: ISTTime()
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

        if (!date) {
            return res.status(400).json({ message: "ISTDate function kono date return korche na!" });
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

        // Direct milliseconds ber korar logic
        const markoutNow = new Date();
        const totalMilliseconds = markoutNow - new Date(existingAttandance.markin);

        existingAttandance.markout = markoutNow.toISOString();
        existingAttandance.totalduration = totalMilliseconds;
        await existingAttandance.save();

        return res.status(200).json({
            message: "attandance markout successfully",
            attandance: {
                date,
                status: existingAttandance.status,
                markin: new Date(existingAttandance.markin).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" }),
                markout: ISTTime(),
                totalduration: totalMilliseconds // Direct milliseconds save ar show hobe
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
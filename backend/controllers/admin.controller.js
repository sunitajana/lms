import User from "../models/User.js";
export async function getPendingTeachers(req, res) {
    try {
        const teachers = await User.find({ role: "teacher", status: "pending" }).select("-password");
        if (!teachers || teachers.length === 0) {
            return res.status(404).json({ message: "No pending teachers found." });
        }
        return res.status(200).json({ message: "Pending teachers fetched successfully", teachers });
    }catch (error) {
        console.error("Error fetching pending teachers:", error);
        return res.status(500).json({ message: "Server error occurred" });
    }
}
export async function approveTeacher(req, res) {
    try {
        const { teacherId } = req.params;
        const teacher = await User.findByIdAndUpdate(teacherId, { role: "teacher", status: "approved" }, { new: true }).select("-password");
        if (!teacher) {
            return res.status(404).json({ message: "Teacher not found." });
        }
        return res.status(200).json({ message: "Teacher approved successfully", teacher });
    } catch (error) {
        console.error("Error approving teacher:", error);
        return res.status(500).json({ message: "Server error occurred" });
    }
}
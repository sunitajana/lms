import mongoose from "mongoose";

const studentsAttandanceSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    date: {
        type: String,
        required: true
    },
    markin: {
        type: String,
        default: null
    },
    markout: {
        type: String,
        default: null
    },
    totalduration: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ["present", "absent"],
        default: "absent",
    },
    approvalStatus: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending", 
    }
}, { timestamps: true });

studentsAttandanceSchema.index({ student: 1, date: 1 }, { unique: true });

const StudentAttandence = mongoose.model("StudentAttandence", studentsAttandanceSchema);
export default StudentAttandence;
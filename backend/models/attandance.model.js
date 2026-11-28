import mongoose from "mongoose";

const attandanceSchema = new mongoose.Schema({
    teacher: {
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
        type: String,
        default: null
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

attandanceSchema.index({ teacher: 1, date: 1 }, { unique: true });

const Attandence = mongoose.model("Attandence", attandanceSchema);
export default Attandence;
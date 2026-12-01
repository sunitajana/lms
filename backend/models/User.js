import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  }, email: {
    type: String,
    required: true,
    unique: true,
  }, password: {
    type: String,
    required: true,
  }, role: {
    type: String,
    enum: ["student", "admin", "teacher"],
    default: "student",
    required: true,
  },status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "approved",
    required: true,
  }, image: {
    type: String,
    default: "",
  },
},{timestamps: true});

const User = mongoose.model("User", userSchema);

export default User;
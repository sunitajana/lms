import User from "../models/User.js";

import Course from "../models/course.model.js";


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
        const teacher = await User.findByIdAndUpdate({_id:teacherId, role: "teacher", status: "pending" }, { $set: { status: "approved" } }, {returnDocument:"after",runValidators:true }).select("-password");
        
        if (!teacher) {
            return res.status(404).json({ message: "Pending teacher not found." });
        }
        return res.status(200).json({ message: "Teacher approved successfully", teacher });
        
    } catch (error) {
        console.error("Error approving teacher:", error);
        return res.status(500).json({ message: "Server error occurred" });
    }
}

export async function rejectTeacher(req, res) {
    try{
        const { teacherId } = req.params;
        const teacher = await User.findByIdAndUpdate({_id:teacherId, role: "teacher", status: "pending" }, { $set: { status: "rejected" } }, {returnDocument:"after",runValidators:true }).select("-password"); 
        if (!teacher) {
            return res.status(404).json({ message: "Pending teacher not found." });
        }
        return res.status(200).json({ message: "Teacher rejected successfully", teacher });
    } catch (error) {
        console.error("Error rejecting teacher:", error);
        return res.status(500).json({ message: "Server error occurred" });
    }
}

export async function getAllStudent(req,res) {
    try{
        const student=await User.find({role:"student"}).select("-password");
        if(!student){
            return res.status(401).json({message:"student not found!"})
        }
        return res.status(200).json({ message: "all student fetch successfully", student ,studentLength:student.length});
    }catch(error){
        return res.status(500).json({message:error.message})
    }
}

export async function getAllTeacher(req,res) {
    try{
        const teacher=await User.find({role:"teacher"}).select("-password");
        if(!teacher){
            return res.status(401).json({message:"student not found!"})
        }
        return res.status(200).json({ message: "all student fetch successfully", teacher,teacherLength:teacher.length });
    }catch(error){
        return res.status(500).json({message:error.message})
    }
}

export async function deleteUser(req,res) {
    try{
        const {id}=req.params;
        const deleteUser=await User.findOneAndDelete({_id:id,role:{$in:["student","teacher"]}})
        if(!deleteUser){
            return res.status(201).json({message:"User not found"})
        }
        return res.status(200).json({ message: `${deleteUser.role} delete successfully`, deleteUser });
    }catch(error){
        return res.status(500).json({message:error.message});
    }
}





export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().populate("teacher", "name email");
    res.status(200).json({ success: true, courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedCourse = await Course.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    if (!updatedCourse) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    res.status(200).json({ success: true, course: updatedCourse });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedCourse = await Course.findByIdAndDelete(id);

    if (!deletedCourse) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    res.status(200).json({ success: true, message: "Course deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
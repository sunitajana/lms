import Course from "../models/course.model.js";

export async function CreateCourse(req, res) {
  try {
    const { title, description, catagory, fees, image } = req.body;
    if (!title || !description || !catagory) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newCourse = await Course.create({
      title,
      description,
      catagory,
      fees: Number(fees) || 0,
      image,
      teacher: req.user._id,
    });

    return res.status(201).json({
      message: "Course created successfully",
      newCourse,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

export async function getAllCourse(req, res) {
  try {
    const teacherId = req.user._id;
    const findCourse = await Course.find({ teacher: teacherId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      message: "Fetched all courses successfully",
      courses: findCourse,
      totalCourse: findCourse.length,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

export async function updateCourse(req, res) {
  try {
    const { id } = req.params;

    const updatedCourse = await Course.findByIdAndUpdate(
      { _id: id, teacher: req.user._id },
      req.body,
      {returnDocument:"after",runValidators:true }
    );

    if (!updatedCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    return res.status(200).json({
      message: "Course updated successfully",
      updatedCourse,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

export async function deleteCourse(req, res) {
  try {
    const { id } = req.params;
    const deletedCourse = await Course.findOneAndDelete({
      _id: id,
      teacher: req.user._id,
    });

    if (!deletedCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    return res.status(200).json({
      message: "Course deleted successfully",
      deletedCourse,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}


export async function updateCourseStutas(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body; // এখানে req.params এর বদলে req.body হবে

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const updateStatus = await Course.findOneAndUpdate(
      { _id: id, teacher: req.user._id },
      { $set: { status: status } },
      { returnDocument: "after", runValidators: true }
    );

    if (!updateStatus) {
      return res.status(404).json({ message: "Course not found" });
    }

    return res.status(200).json({
      message: "Status updated successfully",
      updateStatus,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}
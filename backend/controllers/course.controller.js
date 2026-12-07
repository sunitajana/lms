import Course from "../models/course.model.js";

export async function CreateCourse(req, res) {
    try {
        const { title, description, catagory, fees, image } = req.body;
        if (!title || !description || !catagory) {
            return res.status(400).json({ message: "All Fields are required" })
        }
        const newCourse = await Course.create({
            title,
            description,
            catagory,
            fees,
            image,
            teacher: req.user._id
        })
        return res.status(200).json({ message: "Course create a successfully", newCourse });
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}
export async function getAllCourse(req, res) {
    try {
        const teacherId = req.user._id;
        const findCourse=(await Course.find({teacher:teacherId})).toSorted({createdAt:-1})
        if(!findCourse){
            return res.status(404).json({
                message:"no course found",
                findCourse,
                totalCourse:findCourse.length
            });
        }
        return res.status(500).json({ message: "fetch the all course successfully" });

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}
export async function deleteCourse(req, res) {
    try {
        const teacherId = req.user._id;
        const findCourse=(await Course.find({teacher:teacherId})).toSorted({createdAt:-1})
        if(!findCourse){
            return res.status(404).json({
                message:"no course found",
                findCourse,
                totalCourse:findCourse.length
            });
        }
        return res.status(500).json({ message: "delete course successfully" });

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}
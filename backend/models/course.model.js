import mongoose from "mongoose";
const courseSchema=new mongoose.Schema({
    title:{
        type:String,
        require:true,
        maxlength:100,
        minlength:20,

    },
    description:{
        type:String,
        require:true,
        
    },
    catagory:{
        type:String,
        require:true,
        trim:true,
    },
    teacher:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        require:true
    },
    image:{
        type:String,
    },
    fees:{
        type:Number,
        require:true,
    },
    status:{
        type:String,
        enum:["draft","publist"],
        default:"draft",

    }
    
},{timestamps:true})
const Course=mongoose.model("Course", courseSchema);
export default Course;
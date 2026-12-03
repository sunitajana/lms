import mongoose from "mongoose";
const attandanceSchema = new mongoose.Schema({
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        require: true
    },date:{
        type:String,
        require:true
    },markin:{
        type:Date,
        require:true
    },markout:{
        type:Date,
        require:true
    },totalduration:{
        type:Number, 
    }, status: {
        type: String,
        enum: ["present", "absent"],
        default: "absent",
    }
},{timestamps:true})
attandanceSchema.index({teacher:1,date:1},{unique:true});
const Attandence=mongoose.model("Attandence", attandanceSchema);
export default Attandence; 
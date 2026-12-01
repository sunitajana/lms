import mongoose from "mongoose";
const imageSchema=new mongoose.Schema({
    image:{
        type:String,
        require:true,
    },
    fileid:{
        type:String,
        require:true
    }
});
const Image=mongoose.model("image",imageSchema);
export default Image;
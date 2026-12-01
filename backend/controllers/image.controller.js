import Image from "../models/image.model.js";
import {image} from "../services/image.services.js"
export async function imageController(req,res){
try {
    if(!req.file){
        return res.status(401).json({
            message:"pls uploafd the file"
        })
    }
    const response=await image(req.file.buffer,req.file.originalname);
    const setdata=await Image.create({
       image:response.url,
       fileid:response.fileid
    });
    res.status(201).json({
        message:"file upload successfully",
        setdata
      
    })
} catch (error) {
    res.status(500).json({
message:error.message
 })  
}
}
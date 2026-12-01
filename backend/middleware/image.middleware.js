import multer from "multer";
const storage=multer.memoryStorage();
const upload=multer({
  storage,
  limits:{
    fileSize:50*1024*1024
  },
  fileFilter:(req,file,cb)=>{
    const filetype=["image/jpeg","image/png","image/gif","image/jpg"];
    if(filetype.includes(file.mimetype)){//multipurpose internet mail extension type
       cb(null,true);
    }
    else{
       cb(new Error("invalid file type"),false);
    }
  }

}) ;
export default upload;
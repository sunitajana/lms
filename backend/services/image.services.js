import ImageKit, { toFile } from '@imagekit/nodejs';
import "dotenv/config"
const privateKey=process.env.IMAGEKIT_PRIVATE_KIT;
if(!privateKey){
    throw new Error("private key is missing");
}
const imagekit=new ImageKit({
   privateKey
});
export async function image(buffer,filename) {
    const response=await imagekit.files.upload({
        file:await toFile(buffer,filename),
        fileName:filename,
        folder:"uploadfolder"
    });
    return {
        url:response.url,
        fileid:response.fileId
    }
}
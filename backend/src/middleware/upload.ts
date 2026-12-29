import multer from "multer";
import fs from "node:fs";
import path from "node:path";

const uploadDir = path.resolve("uploads");

// Create uploads directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}



const storage = multer.diskStorage({
   destination:(_req, _file, cb) => {
    cb(null, "uploads/");
},
 filename: (_req, file, cb) => {
   cb(null, `${Date.now()}-${file.originalname}`);
   }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10*1024*1024
    },
    fileFilter: (_req, file, cb) => {
      if (file.mimetype === "application/pdf") {
    cb(null, true);
} else {
    cb(null , false);
}
}
});

export default upload;

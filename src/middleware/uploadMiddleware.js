import multer from "multer";
import path from "path";
import fs from "fs";

// ================================
// Ensure uploads/profile folder exists
// ================================
const uploadPath = path.resolve("uploads/profile");
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// ================================
// Multer Storage Config
// ================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },


  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const fileName = `user_${req.user.sub}_${Date.now()}${ext}`;
    cb(null, fileName);
  }
});

// ================================
// File Filter (Allow only images)
// ================================
const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

  if (!allowed.includes(file.mimetype)) {
    return cb(new Error("Only image files are allowed"), false);
  }

  cb(null, true);
};

// ================================
// Multer Export
// ================================
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB
  fileFilter
});

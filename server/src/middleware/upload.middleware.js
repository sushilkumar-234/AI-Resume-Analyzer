import multer from "multer";
import path from "path";
import { env } from "../config/env.js";

const allowedTypes = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
];

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  const extension = path.extname(file.originalname).toLowerCase();

  const allowedExtensions = [".pdf", ".docx"];

  if (
    !allowedExtensions.includes(extension) ||
    !allowedTypes.includes(file.mimetype)
  ) {
    return callback(
      new Error("Only PDF and DOCX files are allowed.")
    );
  }

  callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: (env.maxFileSizeMb || 5) * 1024 * 1024,
    files: 1
  }
});

export const uploadResume = upload.single("resume");
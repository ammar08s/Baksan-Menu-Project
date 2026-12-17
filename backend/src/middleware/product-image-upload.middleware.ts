import multer from "multer";

export const parseProductImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 3, // categoryId, name, description
    parts: 4,  // those three fields plus the image
  },
}).single("image");


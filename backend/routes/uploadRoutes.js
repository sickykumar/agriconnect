const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { protect } = require("../middleware/authMiddleware");

// 1. Configure Cloudinary using credentials from environment variables (.env)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 2. Setup Multer with memory storage (buffers are processed directly without local disk writes)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // limit file size to 5MB
});

// POST /api/upload - uploads an image to Cloudinary and returns its secure URL
router.post("/", protect, upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    // Convert memory buffer to stream and pipe to Cloudinary API
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "agriconnect",
        resource_type: "auto",
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return res.status(500).json({ message: "Image upload to Cloudinary failed", error });
        }
        res.status(200).json({ url: result.secure_url });
      }
    );

    // End upload stream and write file buffer
    uploadStream.end(req.file.buffer);
  } catch (error) {
    console.error("Upload handler error:", error);
    res.status(500).json({ message: "Something went wrong during file upload" });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Video = require("../models/Video");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware"); // 🔑 checks JWT & sets req.user

// 📂 Multer storage setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath);
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

/* ================================
   🟢 ROUTES
================================ */

// Upload a video (auth required)
router.post("/upload", authMiddleware, upload.single("video"), async (req, res) => {
  try {
    const video = new Video({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category || null,
      url: `/uploads/${req.file.filename}`,
      views: 0,
      likes: 0,
      uploadedBy: req.user.id, // 👈 from JWT
    });

    await video.save();

    // Link video to user
    await User.findByIdAndUpdate(req.user.id, { $push: { videos: video._id } });

    // Return video with uploader username
    const populatedVideo = await Video.findById(video._id).populate("uploadedBy", "username");

    res.json(populatedVideo);
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get all videos
router.get("/", async (req, res) => {
  try {
    const videos = await Video.find()
      .sort({ createdAt: -1 })
      .populate("uploadedBy", "username"); // ✅ only return username
    res.json(videos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single video by ID
router.get("/:id", async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate("uploadedBy", "username"); // ✅ only return username
    if (!video) return res.status(404).json({ message: "Video not found" });
    res.json(video);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Increment views
router.post("/:id/view", async (req, res) => {
  try {
    const video = await Video.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!video) return res.status(404).json({ message: "Video not found" });
    res.json({ views: video.views });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Like a video
router.post("/:id/like", async (req, res) => {
  try {
    const video = await Video.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!video) return res.status(404).json({ message: "Video not found" });
    res.json({ likes: video.likes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a video (only uploader can delete)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: "Video not found" });

    if (video.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await video.deleteOne();
    await User.findByIdAndUpdate(req.user.id, { $pull: { videos: video._id } });

    res.json({ message: "Video deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

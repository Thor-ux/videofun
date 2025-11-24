const express = require("express");
const Like = require("../models/Like");
const Video = require("../models/Video");

const router = express.Router();

// @route POST /api/likes
// @desc Add a like
router.post("/", async (req, res) => {
  try {
    const { videoId, user } = req.body;

    // Prevent duplicate likes from same user
    const existing = await Like.findOne({ videoId, user });
    if (existing) {
      return res.status(400).json({ error: "User already liked this video" });
    }

    const newLike = new Like({ videoId, user });
    await newLike.save();

    // Increment like count on Video
    await Video.findByIdAndUpdate(videoId, { $inc: { likes: 1 } });

    res.json(newLike);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route GET /api/likes/:videoId
// @desc Get likes for a video
router.get("/:videoId", async (req, res) => {
  try {
    const count = await Like.countDocuments({ videoId: req.params.videoId });
    res.json({ likes: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
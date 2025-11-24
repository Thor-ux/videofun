const express = require("express");
const Comment = require("../models/Comment");
const authMiddleware = require("../middleware/authMiddleware"); // JWT middleware

const router = express.Router();

// @route POST /api/comments
// @desc Add a comment (requires login)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const newComment = new Comment({
      videoId: req.body.videoId,
      user: req.user.username,   // take from logged-in user
      text: req.body.text,
      createdAt: new Date(),
    });
    await newComment.save();
    res.json(newComment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route GET /api/comments/:videoId
// @desc Get comments for a video
router.get("/:videoId", async (req, res) => {
  try {
    const comments = await Comment.find({ videoId: req.params.videoId }).sort({
      createdAt: -1,
    });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

const mongoose = require("mongoose");

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    category: String,
    url: { type: String, required: true },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // links to the User model
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Video", videoSchema);
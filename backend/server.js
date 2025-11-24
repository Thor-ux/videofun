const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");

const videoRoutes = require("./routes/videoRoutes");
const commentRoutes = require("./routes/commentRoutes");
const likeRoutes = require("./routes/likeRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const authRoutes = require("./routes/authRoutes");
const Visit = require("./models/Visit");

// ✅ Load .env variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ✅ Ensure uploads folder exists
const uploadPath = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath);
}
app.use("/uploads", express.static(uploadPath));

// ✅ MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
mongoose.connection.once("open", () =>
  console.log("✅ MongoDB connected successfully")
);
mongoose.connection.on("error", (err) =>
  console.error("❌ MongoDB connection error:", err)
);

// ✅ Track visits middleware
app.use(async (req, res, next) => {
  try {
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;

    const visit = new Visit({
      ip,
      path: req.originalUrl,
      startTime: new Date(),
    });

    await visit.save();
    req.visitId = visit._id;

    res.on("finish", async () => {
      const endTime = new Date();
      const duration = (endTime - visit.startTime) / 1000;
      await Visit.findByIdAndUpdate(req.visitId, { endTime, duration });
    });
  } catch (err) {
    console.error("Visit tracking error:", err);
  }
  next();
});

// ✅ API Routes
app.use("/api/videos", videoRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", require("./routes/adminRoutes"));

// ✅ Start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

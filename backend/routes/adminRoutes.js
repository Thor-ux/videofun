// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Visit = require("../models/Visit");
const Video = require("../models/Video");

// -----------------------------
// Helper: compute total duration for an IP or user.signupIp
// -----------------------------
async function computeTotalDurationByIp(ip) {
  if (!ip) return 0;
  const visits = await Visit.find({ ip }).lean();
  return visits.reduce((sum, v) => sum + (v.duration || 0), 0);
}

// -----------------------------
// Analytics: visits (with pagination, date filter, IP filter)
// GET /api/admin/analytics?from=YYYY-MM-DD&to=YYYY-MM-DD&page=1&limit=20&ip=1.2.3.4
// -----------------------------
router.get("/analytics", async (req, res) => {
  try {
    const { from, to, page = 1, limit = 20, ip } = req.query;
    const query = {};
    if (from || to) {
      query.startTime = {};
      if (from) query.startTime.$gte = new Date(from);
      if (to) query.startTime.$lte = new Date(to);
    }
    if (ip) {
      query.ip = ip;
    }

    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);
    const visits = await Visit.find(query)
      .sort({ startTime: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Visit.countDocuments(query);

    res.json({
      visits,
      total,
      page: parseInt(page),
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    console.error("GET /api/admin/analytics error:", err);
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------
// Analytics summary
// GET /api/admin/analytics/summary
// -----------------------------
router.get("/analytics/summary", async (req, res) => {
  try {
    const totalVisits = await Visit.countDocuments();
    const uniqueVisitors = await Visit.distinct("ip");
    res.json({ totalVisits, uniqueVisitors: uniqueVisitors.length });
  } catch (err) {
    console.error("GET /api/admin/analytics/summary error:", err);
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------
// Analytics CSV export (optional from/to & ip filter)
// GET /api/admin/analytics/csv?from=...&to=...&ip=...
// -----------------------------
router.get("/analytics/csv", async (req, res) => {
  try {
    const { from, to, ip } = req.query;
    const query = {};
    if (from || to) {
      query.startTime = {};
      if (from) query.startTime.$gte = new Date(from);
      if (to) query.startTime.$lte = new Date(to);
    }
    if (ip) query.ip = ip;

    const visits = await Visit.find(query).lean();

    const header = "IP,Path,Start Time,Duration (seconds)\n";
    const rows = visits.map(v =>
      `${v.ip},${(v.path || "").replace(/,/g, " ")},${v.startTime ? v.startTime.toISOString() : ""},${v.duration || 0}`
    );
    const csv = header + rows.join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=analytics.csv");
    res.send(csv);
  } catch (err) {
    console.error("GET /api/admin/analytics/csv error:", err);
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------
// Users list with pagination & search by email
// GET /api/admin/users?page=1&limit=20&search=test@example.com
// Response: { users: [...], total, page, pages }
// -----------------------------
router.get("/users", async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);

    const query = {};
    if (search) {
      // simple case-insensitive email search
      query.email = { $regex: search, $options: "i" };
    }

    const usersRaw = await User.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ signupDate: -1 })
      .lean();

    // attach totalDuration for each user
    const users = await Promise.all(usersRaw.map(async (u) => {
      const totalDuration = await computeTotalDurationByIp(u.signupIp);
      return {
        email: u.email,
        signupDate: u.signupDate,
        signupIp: u.signupIp,
        totalDuration,
        _id: u._id,
      };
    }));

    const total = await User.countDocuments(query);

    res.json({
      users,
      total,
      page: parseInt(page),
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------
// Top users by time spent
// GET /api/admin/users/top
// -----------------------------
router.get("/users/top", async (req, res) => {
  try {
    const users = await User.find().lean();
    const withVisits = await Promise.all(users.map(async (user) => {
      const totalDuration = await computeTotalDurationByIp(user.signupIp);
      return {
        email: user.email,
        signupDate: user.signupDate,
        signupIp: user.signupIp,
        totalDuration,
      };
    }));
    withVisits.sort((a, b) => b.totalDuration - a.totalDuration);
    res.json(withVisits.slice(0, 10));
  } catch (err) {
    console.error("GET /api/admin/users/top error:", err);
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------
// Users CSV export
// GET /api/admin/users/csv
// -----------------------------
router.get("/users/csv", async (req, res) => {
  try {
    const users = await User.find().lean();
    const withVisits = await Promise.all(users.map(async (user) => {
      const totalDuration = await computeTotalDurationByIp(user.signupIp);
      return {
        email: user.email,
        signupDate: user.signupDate,
        signupIp: user.signupIp,
        totalDuration,
      };
    }));

    const header = "Email,Signup Date,Signup IP,Total Duration (sec)\n";
    const rows = withVisits.map(u =>
      `${u.email},${u.signupDate ? u.signupDate.toISOString() : ""},${u.signupIp || ""},${u.totalDuration}`
    );
    const csv = header + rows.join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=users.csv");
    res.send(csv);
  } catch (err) {
    console.error("GET /api/admin/users/csv error:", err);
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------
// Videos management for admin (list + delete)
// GET /api/admin/videos
// DELETE /api/admin/videos/:id
// -----------------------------
router.get("/videos", async (req, res) => {
  try {
    const videos = await Video.find().populate("uploadedBy", "email username").lean();
    res.json(videos);
  } catch (err) {
    console.error("GET /api/admin/videos error:", err);
    res.status(500).json({ error: err.message });
  }
});

router.delete("/videos/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const video = await Video.findById(id);
    if (!video) return res.status(404).json({ message: "Video not found" });

    // remove record and unlink from user if exists
    await video.deleteOne();
    if (video.uploadedBy) {
      await User.findByIdAndUpdate(video.uploadedBy, { $pull: { videos: video._id } });
    }

    res.json({ message: "Video deleted" });
  } catch (err) {
    console.error("DELETE /api/admin/videos/:id error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

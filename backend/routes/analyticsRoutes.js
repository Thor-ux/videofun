const express = require("express");
const Visit = require("../models/Visit");
const router = express.Router();

// Get all visits
router.get("/", async (req, res) => {
  const visits = await Visit.find().sort({ startTime: -1 });
  res.json(visits);
});

// Total visitors count
router.get("/summary", async (req, res) => {
  const totalVisits = await Visit.countDocuments();
  const uniqueIps = await Visit.distinct("ip");
  res.json({
    totalVisits,
    uniqueVisitors: uniqueIps.length
  });
});

router.get("/", async (req, res) => {
  let { from, to } = req.query;
  let filter = {};

  if (from || to) {
    filter.startTime = {};
    if (from) filter.startTime.$gte = new Date(from);
    if (to) filter.startTime.$lte = new Date(to);
  }

  const visits = await Analytics.find(filter).sort({ startTime: -1 });
  res.json(visits);
});

const { Parser } = require("json2csv");

// Download analytics as CSV
router.get("/csv", async (req, res) => {
  try {
    let { from, to } = req.query;
    let filter = {};

    if (from || to) {
      filter.startTime = {};
      if (from) filter.startTime.$gte = new Date(from);
      if (to) filter.startTime.$lte = new Date(to);
    }

    const visits = await Analytics.find(filter).sort({ startTime: -1 });

    const fields = ["ip", "path", "startTime", "duration"];
    const opts = { fields };
    const parser = new Parser(opts);
    const csv = parser.parse(visits);

    res.header("Content-Type", "text/csv");
    res.attachment("analytics.csv");
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
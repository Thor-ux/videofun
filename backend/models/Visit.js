const mongoose = require("mongoose");

const visitSchema = new mongoose.Schema({
  ip: String,
  path: String,          // page visited
  startTime: { type: Date, default: Date.now },
  endTime: Date,
  duration: Number       // in seconds
});

module.exports = mongoose.model("Visit", visitSchema);
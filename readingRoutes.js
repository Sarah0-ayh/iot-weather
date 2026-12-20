const express = require("express");
const mongoose = require("mongoose");
const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

const router = express.Router();

// POST /api/readings/fetch-now : fetch and store a new reading
router.post("/readings/fetch-now", async (req, res) => {
  try {
    const data = await fetchWeather();
    const reading = await Reading.create(data);
    res.status(201).json(reading);
  } catch (err) {
    console.error("fetch-now error:", err.message);
    res.status(500).json({ error: "Failed to fetch or store reading" });
  }
});

// GET /api/readings/current : latest reading
router.get("/readings/current", async (req, res) => {
  try {
    const reading = await Reading.findOne().sort({ timestamp: -1 });
    if (!reading) return res.status(404).json({ error: "No readings yet" });
    res.json(reading);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/readings/last24 : readings from the last 24 hours
router.get("/readings/last24", async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const readings = await Reading.find({ timestamp: { $gte: since } }).sort({
      timestamp: -1,
    });
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/readings : all readings
router.get("/readings", async (req, res) => {
  try {
    const readings = await Reading.find().sort({ timestamp: -1 });
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/readings/:id : delete one reading
router.delete("/readings/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid id" });
    }
    const deleted = await Reading.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Reading not found" });
    res.json({ message: "Reading deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

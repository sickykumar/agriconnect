// routes/weatherRoutes.js
const express = require("express");
const router = express.Router();
const { getWeatherData } = require("../controllers/weatherController");

// GET /api/weather?location=Nashik
router.get("/", getWeatherData);

module.exports = router;

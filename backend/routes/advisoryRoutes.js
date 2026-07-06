// routes/advisoryRoutes.js
const express = require("express");
const router = express.Router();
const { generateAdvisory, sendNotificationSMS, handleBotChat, subscribeNewsletter } = require("../controllers/advisoryController");

// POST /api/advisory/generate
router.post("/generate", generateAdvisory);

// POST /api/advisory/notify
router.post("/notify", sendNotificationSMS);

// POST /api/advisory/chat
router.post("/chat", handleBotChat);

// POST /api/advisory/subscribe
router.post("/subscribe", subscribeNewsletter);

module.exports = router;

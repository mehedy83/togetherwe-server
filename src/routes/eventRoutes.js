
const express = require("express");

const {
  getUpcomingEvents,
  getRecentEvents,
} = require("../controllers/eventController");

const router = express.Router();

router.get("/upcoming", getUpcomingEvents);
router.get("/recent", getRecentEvents);

module.exports = router;

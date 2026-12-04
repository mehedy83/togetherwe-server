
const { getDB } = require("../config/db");

// Get all upcoming events
const getUpcomingEvents = async (req, res) => {
  try {
    const db = getDB();

    const events = await db
      .collection("events")
      .find({ eventDate: { $gt: new Date() } })
      .sort({ eventDate: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch upcoming events",
    });
  }
};

// Get 6 recent upcoming events for Home Page
const getRecentEvents = async (req, res) => {
  try {
    const db = getDB();

    const events = await db
      .collection("events")
      .find({ eventDate: { $gt: new Date() } })
      .sort({ eventDate: 1 })
      .limit(6)
      .toArray();

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch recent events",
    });
  }
};

module.exports = {
  getUpcomingEvents,
  getRecentEvents,
};

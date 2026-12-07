
import { getDB } from "../config/db.js";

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
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch upcoming events",
    });
  }
};

// Get 6 recent upcoming events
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
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch recent events",
    });
  }
};

// Create Event
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      eventType,
      thumbnailUrl,
      location,
      eventDate,
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !eventType ||
      !thumbnailUrl?.trim() ||
      !location?.trim() ||
      !eventDate
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const parsedDate = new Date(eventDate);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Event date must be in the future",
      });
    }

    const creatorEmail = req.user?.email;

    if (!creatorEmail) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const db = getDB();

    const newEvent = {
      title: title.trim(),
      description: description.trim(),
      eventType,
      thumbnailUrl: thumbnailUrl.trim(),
      location: location.trim(),
      eventDate: parsedDate,
      creatorEmail,
      createdAt: new Date(),
    };

    const result = await db
      .collection("events")
      .insertOne(newEvent);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: {
        _id: result.insertedId,
        ...newEvent,
      },
    });
  } catch (error) {
    console.error("Create event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create event",
    });
  }
};

export {
  getUpcomingEvents,
  getRecentEvents,
  createEvent,
};

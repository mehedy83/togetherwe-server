import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";

const ALLOWED_EVENT_TYPES = [
  "Cleanup",
  "Plantation",
  "Donation",
  "Education",
  "Health",
  "Awareness",
  "Other",
];

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const isValidUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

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

// Get Single Event by ID
const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const db = getDB();

    const event = await db
      .collection("events")
      .findOne({ _id: new ObjectId(id) });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      data: event,
    });

  } catch (error) {
    console.error("Get event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch event",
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
      !isNonEmptyString(title) ||
      !isNonEmptyString(description) ||
      !isNonEmptyString(eventType) ||
      !isNonEmptyString(thumbnailUrl) ||
      !isNonEmptyString(location) ||
      !eventDate
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!ALLOWED_EVENT_TYPES.includes(eventType)) {
      return res.status(400).json({
        success: false,
        message: `Event type must be one of: ${ALLOWED_EVENT_TYPES.join(", ")}`,
      });
    }

    if (!isValidUrl(thumbnailUrl.trim())) {
      return res.status(400).json({
        success: false,
        message: "Thumbnail must be a valid image URL",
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

// Update Event (Owner Only)
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      eventType,
      thumbnailUrl,
      location,
      eventDate,
    } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const db = getDB();

    const updateData = {};

    const stringFields = { title, description, thumbnailUrl, location };

    for (const [field, value] of Object.entries(stringFields)) {
      if (value === undefined) continue;

      if (!isNonEmptyString(value)) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a non-empty string`,
        });
      }

      updateData[field] = value.trim();
    }

    if (
      thumbnailUrl !== undefined &&
      !isValidUrl(updateData.thumbnailUrl)
    ) {
      return res.status(400).json({
        success: false,
        message: "Thumbnail must be a valid image URL",
      });
    }

    if (eventType !== undefined) {
      if (!ALLOWED_EVENT_TYPES.includes(eventType)) {
        return res.status(400).json({
          success: false,
          message: `Event type must be one of: ${ALLOWED_EVENT_TYPES.join(", ")}`,
        });
      }

      updateData.eventType = eventType;
    }

    if (eventDate !== undefined) {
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

      updateData.eventDate = parsedDate;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update",
      });
    }

    updateData.updatedAt = new Date();

    const result = await db.collection("events").updateOne(
      {
        _id: new ObjectId(id),
        creatorEmail: req.user.email,
      },
      {
        $set: updateData,
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found or you are not the owner",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
    });

  } catch (error) {
    console.error("Update event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update event",
    });
  }
};

// delete Event (Owner Only)

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const db = getDB();

    const result = await db.collection("events").deleteOne({
      _id: new ObjectId(id),
      creatorEmail: req.user.email,
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found or you are not the owner",
      });
    }

    // Remove join records so Joined Events never points at a
    // deleted event.
    await db.collection("eventJoins").deleteMany({
      eventId: new ObjectId(id),
    });

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });

  } catch (error) {
    console.error("Delete event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete event",
    });
  }
};

// Join Event (Authenticated Users)

const joinEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const db = getDB();

    const event = await db.collection("events").findOne({
      _id: new ObjectId(id),
      eventDate: { $gt: new Date() },
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Upcoming event not found",
      });
    }

    const userEmail = req.user.email;

    // Check duplicate registration
    const existingJoin = await db.collection("eventJoins").findOne({
      eventId: new ObjectId(id),
      userEmail,
    });

    if (existingJoin) {
      return res.status(409).json({
        success: false,
        message: "You have already joined this event",
      });
    }

    const joinData = {
      eventId: new ObjectId(id),
      userEmail,
      eventTitle: event.title,
      joinedAt: new Date(),
    };

    await db.collection("eventJoins").insertOne(joinData);

    res.status(201).json({
      success: true,
      message: "Event joined successfully",
    });

  } catch (error) {
    if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "You have already joined this event",
    });
  }
    console.error("Join event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to join event",
    });
  }
};

// Get Joined Events (Logged-in User)
const getJoinedEvents = async (req, res) => {
  try {
    const db = getDB();

    const joinedEvents = await db
      .collection("eventJoins")
      .aggregate([
        
        {
          $match: {
            userEmail: req.user.email,
          },
        },

        {
          $lookup: {
            from: "events",
            localField: "eventId",
            foreignField: "_id",
            as: "event",
          },
        },

        {
          $unwind: "$event",
        },

        {
          $sort: {
            "event.eventDate": 1,
          },
        },

        {
          $replaceRoot: {
            newRoot: {
              $mergeObjects: [
                "$event",
                {
                  joinedAt: "$joinedAt",
                },
              ],
            },
          },
        },
      ])
      .toArray();

    res.status(200).json({
      success: true,
      count: joinedEvents.length,
      data: joinedEvents,
    });

  } catch (error) {
    console.error("Get joined events error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch joined events",
    });
  }
};

//  Manage Events API

const getManageEvents = async (req, res) => {
  try {
    const db = getDB();

    const events = await db.collection("events")
      .find({
        creatorEmail: req.user.email,
      })
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });

  } catch (error) {
    console.error("Get manage events error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch your events",
    });
  }
};


export {
  getUpcomingEvents,
  getRecentEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  joinEvent,
  getJoinedEvents,
  getManageEvents,
};

import express from "express";

import {
  getUpcomingEvents,
  getRecentEvents,
  createEvent,
  getEventById,
  updateEvent,
  deleteEvent,
  joinEvent,
  getJoinedEvents,
  getManageEvents,
} from "../controllers/eventController.js";
import jwtMiddleware from "../middleware/jwtMiddleware.js";

const router = express.Router();

// Public routes
router.get("/upcoming", getUpcomingEvents);
router.get("/recent", getRecentEvents);

// Private routes — protected with JWT validation.
// The client sends: Authorization: Bearer <token>
router.post("/", jwtMiddleware, createEvent);
router.get("/joined", jwtMiddleware, getJoinedEvents);
router.get("/manage", jwtMiddleware, getManageEvents);
router.post("/:id/join", jwtMiddleware, joinEvent);
router.patch("/:id", jwtMiddleware, updateEvent);
router.delete("/:id", jwtMiddleware, deleteEvent);

// Public event details (must stay after /joined and /manage)
router.get("/:id", getEventById);

export default router;

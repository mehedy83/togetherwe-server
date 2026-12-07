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
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/upcoming", getUpcomingEvents);
router.get("/recent", getRecentEvents);
router.post("/", authMiddleware, createEvent);
router.patch("/:id", authMiddleware, updateEvent);
router.delete("/:id", authMiddleware, deleteEvent); 
router.post("/:id/join", authMiddleware, joinEvent);
router.get("/joined", authMiddleware, getJoinedEvents);
router.get("/manage", authMiddleware, getManageEvents);
router.get("/:id", getEventById);
export default router;

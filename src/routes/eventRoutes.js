import express from "express";

import {
  getUpcomingEvents,
  getRecentEvents,
  createEvent,
} from "../controllers/eventController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/upcoming", getUpcomingEvents);
router.get("/recent", getRecentEvents);
router.post("/", authMiddleware, createEvent);
export default router;

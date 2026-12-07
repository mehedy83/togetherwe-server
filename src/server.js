
import "dotenv/config";

import express from "express";
import cors from "cors";

import { toNodeHandler } from "better-auth/node";
import { auth } from "./config/auth.js";
import { connectDB } from "./config/db.js";
import eventRoutes from "./routes/eventRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import jwtMiddleware from "./middleware/jwtMiddleware.js";
const app = express();

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

// BetterAuth handler (must come before express.json)
app.all("/api/auth/*splat", toNodeHandler(auth));

// Body parser
app.use(express.json());

// Protected test route
app.get("/api/protected/me", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You are authenticated!",
    user: req.user,
  });
});

app.get("/api/jwt-protected/me", jwtMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "JWT authentication successful!",
    user: req.user,
  });
});


// Event routes
app.use("/api/events", eventRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("TogetherWe API is running!");
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
  }
};

startServer();

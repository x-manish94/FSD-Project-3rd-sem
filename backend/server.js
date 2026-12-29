const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check endpoint (used by Render)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "MERN Student Management System",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

// Guard database routes cleanly when MongoDB is not connected
app.use("/api/students", (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database not connected yet. Configure MONGO_URI and ensure MongoDB is reachable.",
    });
  }
  next();
});

app.use("/api/students", studentRoutes);

// Serve built React frontend in production
const frontendDist = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get("*", (req, res) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ message: `Route ${req.method} ${req.path} not found` });
    }
    res.sendFile(path.join(frontendDist, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.status(200).json({
      message: "MERN Student Management System API is running.",
      health: "/api/health",
      students: "/api/students",
    });
  });
}

// Start HTTP server immediately and connect to MongoDB
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  connectDB();
});

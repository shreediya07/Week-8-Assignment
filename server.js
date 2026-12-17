// Load environment variables
require("dotenv").config();

// Import required packages
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// Import route files
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

// Create Express application
const app = express();

// Configure frontend connection
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

// Parse JSON data
app.use(express.json());

// Default API route
app.get("/", (_req, res) => {
  res.json({ message: "To-Do Task Management API is running." });
});

// Authentication and task routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Handle server errors
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "An unexpected server error occurred."
  });
});

// Set server port
const PORT = process.env.PORT || 5000;

// Connect to MongoDB and start the server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");

    // Start the server
    const server = app.listen(PORT, "127.0.0.1", () => {
      console.log(`Server running at http://127.0.0.1:${PORT}`);
    });

    // Handle server errors
    server.on("error", (error) => {
      console.error("Server Error:", error.message);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  });
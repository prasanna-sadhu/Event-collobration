const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ---------------- ROUTES ---------------- //

// Auth Routes
app.use("/api/auth", require("./routes/authRoutes"));

// Event Routes
app.use("/api/events", require("./routes/eventRoutes"));

// Task Routes
app.use("/api/tasks", require("./routes/taskRoutes"));

// Registration Routes
app.use("/api/registrations", require("./routes/registrationRoutes"));

// Announcement Routes
app.use("/api/announcements", require("./routes/announcementRoutes"));

// Dashboard Routes
app.use("/api/dashboard", require("./routes/dashboardRoutes"));

// User Management Routes (Admin only)
app.use("/api/users", require("./routes/userRoutes"));

// Default Route
app.get("/", (req, res) => {
  res.send("🚀 Event Collaboration System API Running");
});

// Global Error Handler (Optional but Recommended)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Server Error" });
});

// Server Listening
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
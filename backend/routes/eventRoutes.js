const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");

// Create Event (Admin only)
router.post(
  "/",
  protect,
  authorize("Admin"),
  createEvent
);

// Get All Events (All logged users)
router.get("/", protect, getEvents);

// Get Single Event by ID
router.get("/:id", protect, getEventById);

// Update Event (Admin)
router.put(
  "/:id",
  protect,
  authorize("Admin"),
  updateEvent
);

// Delete Event (Admin only)
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteEvent
);

module.exports = router;
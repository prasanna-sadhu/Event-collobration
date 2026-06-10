const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const {
  registerForEvent,
  markAttendance,
  getParticipants,
  getMyRegistrations,
} = require("../controllers/registrationController");

// Register for Event (Participants)
router.post(
  "/:eventId",
  protect,
  authorize("Participant"),
  registerForEvent
);

// Mark Attendance (Admin/Participant)
router.put(
  "/attendance/:id",
  protect,
  authorize("Admin", "Participant"),
  markAttendance
);

// Get My Registrations (Participant)
router.get(
  "/my-registrations",
  protect,
  authorize("Participant"),
  getMyRegistrations
);

// Get Participant List (Admin)
router.get(
  "/:eventId",
  protect,
  authorize("Admin"),
  getParticipants
);

module.exports = router;
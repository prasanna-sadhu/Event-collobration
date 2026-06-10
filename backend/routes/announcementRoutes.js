const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const {
  createAnnouncement,
  getAnnouncements,
  getAllAnnouncements,
  getGeneralAnnouncements,
} = require("../controllers/announcementController");

// Create Announcement (Admin)
router.post(
  "/:eventId",
  protect,
  authorize("Admin"),
  createAnnouncement
);

// Get All Announcements (for dashboard)
router.get("/all", protect, getAllAnnouncements);

// Get General Announcements
router.get("/", protect, getGeneralAnnouncements);

// Get Announcements (All logged users)
router.get("/:eventId", protect, getAnnouncements);

module.exports = router;
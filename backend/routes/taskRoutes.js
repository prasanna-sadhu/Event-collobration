const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const {
  createTask,
  getTasksByEvent,
  getTaskById,
  updateTaskStatus,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

// Create Task (Admin)
router.post(
  "/",
  protect,
  authorize("Admin"),
  createTask
);

// Get Single Task by ID
router.get("/id/:id", protect, getTaskById);

// Get Tasks by Event (All logged users)
router.get("/:eventId", protect, getTasksByEvent);

// Update Task Status (Assigned member, Admin)
router.put(
  "/:id/status",
  protect,
  authorize("Admin", "Team Member"),
  updateTaskStatus
);

// Update Task (Admin)
router.put(
  "/:id",
  protect,
  authorize("Admin"),
  updateTask
);

// Delete Task (Admin)
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteTask
);

module.exports = router;
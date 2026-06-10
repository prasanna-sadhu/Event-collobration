const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const {
  getAllUsers,
  updateUserRole,
  deleteUser,
} = require("../controllers/userController");

// All routes are protected and require Admin role
router.use(protect);
router.use(authorize("Admin"));

// Get all users
router.get("/", getAllUsers);

// Update user role
router.put("/:id", updateUserRole);

// Delete user
router.delete("/:id", deleteUser);

module.exports = router;

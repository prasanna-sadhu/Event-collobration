const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const { getStats } = require("../controllers/dashboardController");

router.get("/", protect, getStats);

module.exports = router;
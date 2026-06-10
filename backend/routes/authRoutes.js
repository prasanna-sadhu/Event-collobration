const router = require("express").Router();
const { register, login, seedData } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.post("/seed", seedData); // For development only - adds test data

module.exports = router;

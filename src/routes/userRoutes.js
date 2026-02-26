const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");

const authController = require("../controllers/authController");
const userController = require("../controllers/userController");
const { protect, restrictTo } = require("../middleware/authMiddlewares");

// Limiters
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many login attempts. Try again later.",
});

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  message: "Too many accounts created from this IP.",
});

// Auth routes
router.post("/signup", signupLimiter, authController.signup);
router.post("/login", loginLimiter, authController.login);

// Logged in users
router.get("/me", protect, userController.getMe);
router.patch("/me", protect, userController.updateMe);

// Admin only
router.get("/", protect, restrictTo("admin"), userController.getAllUsers);
router.delete("/:id", protect, restrictTo("admin"), userController.deleteUser);
router.get("/totalUsers", protect, restrictTo("admin"), userController.totalUsers);

module.exports = router;
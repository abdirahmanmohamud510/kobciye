const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const userController = require("../controllers/userController");
const { protect, restrictTo } = require("../middleware/authMiddlewares");

router.post("/signup", authController.signup);
router.post("/login", authController.login);

// Logged in users
router.get("/me", protect, userController.getMe);
router.patch("/me", protect, userController.updateMe);

// Admin only
router.get("/", protect, restrictTo("admin"), userController.getAllUsers);
router.get("/:id", protect, restrictTo("admin"), userController.getOneUser);
router.delete("/:id", protect, restrictTo("admin"), userController.deleteUser);

module.exports = router;

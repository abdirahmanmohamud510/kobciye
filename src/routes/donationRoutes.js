const express = require("express");
const donationController = require("../controllers/donationController");
const { protect, restrictTo } = require("../middleware/authMiddlewares");

const router = express.Router();

// All routes require authentication
router.use(protect);

// Initialize payment (for logged-in users)
router.post("/initialize-payment", donationController.initializePayment);

// Verify payment after Paystack redirect
router.get("/verify-payment/:reference", donationController.verifyPayment);

// Get my donations (logged-in user)
router.get("/me", donationController.getMyDonations);

// Get all donations (admin only)
router.get("/", restrictTo("admin"), donationController.getAllDonations);

module.exports = router;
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

// Get total donated amount
router.get("/totalAmount", donationController.calculateTotalDonations);

// Add monthly donations
router.post("/monthlyDonation", restrictTo("admin"), donationController.monthlyDonations);

// Get monthly donation overveiw
router.get("/monthly-stats", protect, restrictTo("admin"), donationController.getMonthlyStats);

// Get donate to donateToProject
router.post("/donate/:id", protect, donationController.donateToProject);

module.exports = router;

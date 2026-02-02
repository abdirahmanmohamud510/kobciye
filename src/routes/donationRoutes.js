const express = require("express");
const donationController = require("../controllers/donationController");
const { protect, restrictTo } = require("../middleware/authMiddlewares");

const router = express.Router();

router.use(protect);

router.route("/").post(donationController.createDonation);
router.route("/me").get(donationController.getMyDonations);

router.route("/").get(restrictTo("admin"), donationController.getAllDonations);

module.exports = router;

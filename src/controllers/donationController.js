const axios = require("axios");
const Donation = require("../models/Donation");
const Project = require("../models/Project");
require("dotenv").config();

// Initialize Paystack payment
exports.initializePayment = async (req, res) => {
  try {
    const { project, amount, paymentMethod } = req.body;

    // Validate input
    if (!project || !amount) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide project and amount",
      });
    }

    // Check if project exists and is active
    const projectDoc = await Project.findById(project);
    if (!projectDoc || projectDoc.status !== "active") {
      return res.status(404).json({
        status: "fail",
        message: "Project not available for donation",
      });
    }

    // Convert amount to kobo
    const amountInKobo = amount * 100;

    // Initialize Paystack transaction
    const paystackResponse = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email: req.user.email, // User's email from JWT
        amount: amountInKobo,
        currency: "KES",
        metadata: {
          donor: req.user.name,
          project: project,
          projectTitle: projectDoc.title,
        },
        callback_url: `${process.env.FRONTEND_URL}/payment/success`,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (paystackResponse.data.status) {
      // Save pending donation to database
      await Donation.create({
        donor: req.user.name,
        project: project,
        amount: amount,
        paymentMethod: paymentMethod,
        reference: paystackResponse.data.data.reference,
        status: "pending",
      });

      res.status(200).json({
        status: "success",
        authorizationUrl: paystackResponse.data.data.authorization_url,
        reference: paystackResponse.data.data.reference,
      });
    } else {
      res.status(400).json({
        status: "fail",
        message: "Payment initialization failed",
      });
    }
  } catch (error) {
    console.error("Paystack initialization error:", error);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Verify payment and complete donation
exports.verifyPayment = async (req, res) => {
  try {
    const { reference } = req.params;

    // Verify transaction with Paystack
    const paystackResponse = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    if (paystackResponse.data.data.status === "success") {
      // Find the pending donation
      const donation = await Donation.findOne({ reference: reference });

      if (!donation) {
        return res.status(404).json({
          status: "fail",
          message: "Donation not found",
        });
      }

      // Update donation status
      donation.status = "success";
      await donation.save();

      // Update project raised amount
      const projectDoc = await Project.findById(donation.project);
      projectDoc.raisedAmount += donation.amount;

      // Auto-complete if project goal is reached
      if (projectDoc.raisedAmount >= projectDoc.goalAmount) {
        projectDoc.status = "completed";
      }

      await projectDoc.save();

      res.status(200).json({
        status: "success",
        message: "Payment verified successfully",
        data: donation,
      });
    } else {
      res.status(400).json({
        status: "fail",
        message: "Payment verification failed",
      });
    }
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Get My donations (Current logged in user)
exports.getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user.id }).populate(
      "project",
      "title goalAmount"
    );

    res.status(200).json({
      status: "success",
      results: donations.length,
      data: donations,
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
};

// Get All donations (ADMIN ONLY)
exports.getAllDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate("donor", "name email")
      .populate("project", "title");

    res.status(200).json({
      status: "success",
      results: donations.length,
      data: donations,
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
};

//  Calculate total donations
exports.calculateTotalDonations = async (req, res) => {
  try {
    const result = await Donation.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          totalCount: { $sum: 1 },
        },
      },
    ]);

    const data =
      result.length > 0
        ? {
            totalAmount: result[0].totalAmount,
            totalCount: result[0].totalCount,
          }
        : {
            totalAmount: 0,
            totalCount: 0,
          };

    res.status(200).json({
      status: "success",
      data: {
        totalAmount: data.totalAmount,
        totalCount: data.totalCount,
        currency: "KES",
      },
    });
    console.log(data);
  } catch (error) {
    console.error("Calculate donations error:", error);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// MONTHLY DONATIONS
exports.monthlyDonations = async (req, res) => {
  try {
    const { donor, amount, paymentMethod, project } = req.body;

    const donation = await Donation.create({
      donor,
      amount,
      paymentMethod,
      project,
      status: "success",
    });

    res.status(201).json({
      status: "success",
      data: donation,
    });
  } catch (error) {
    console.error("DONATION ERROR:", error);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

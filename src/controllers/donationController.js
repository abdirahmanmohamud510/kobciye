const axios = require("axios");
const Donation = require("../models/Donation");
const Project = require("../models/Project");
const User = require("../models/User");
require("dotenv").config();

/* ============================================================
   INITIALIZE PAYMENT
============================================================ */

exports.initializePayment = async (req, res) => {
  try {
    const { project, amount, paymentMethod } = req.body;

    if (!project || !amount) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide project and amount",
      });
    }

    if (amount < 10) {
      return res.status(400).json({
        status: "fail",
        message: "Minimum donation amount is KES 10",
      });
    }

    const projectDoc = await Project.findById(project);
    if (!projectDoc || projectDoc.status !== "active") {
      return res.status(404).json({
        status: "fail",
        message: "Project not available for donation",
      });
    }

    const amountInKobo = amount * 100;

    const paystackResponse = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email: req.user.email,
        amount: amountInKobo,
        currency: "KES",
        metadata: {
          donorId: req.user.id,
          donorName: req.user.name,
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
      await Donation.create({
        donor: req.user.id,
        project: project,
        amount: amount,
        paymentMethod: paymentMethod || "card",
        reference: paystackResponse.data.data.reference,
        status: "pending",
      });

      res.status(200).json({
        status: "success",
        data: {
          authorizationUrl: paystackResponse.data.data.authorization_url,
          reference: paystackResponse.data.data.reference,
        },
      });
    } else {
      res.status(400).json({
        status: "fail",
        message: "Payment initialization failed",
      });
    }
  } catch (error) {
    console.error("Paystack initialization error:", error.response?.data || error.message);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

/* ============================================================
   VERIFY PAYMENT
============================================================ */

exports.verifyPayment = async (req, res) => {
  try {
    const { reference } = req.params;

    const paystackResponse = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    if (paystackResponse.data.data.status === "success") {
      const donation = await Donation.findOne({ reference });

      if (!donation) {
        return res.status(404).json({
          status: "fail",
          message: "Donation not found",
        });
      }

      if (donation.status === "success") {
        return res.status(200).json({
          status: "success",
          message: "Payment already verified",
          data: donation,
        });
      }

      donation.status = "success";
      await donation.save();

      const projectDoc = await Project.findById(donation.project);
      if (projectDoc) {
        projectDoc.raisedAmount += donation.amount;
        if (projectDoc.raisedAmount >= projectDoc.goalAmount) {
          projectDoc.status = "completed";
        }
        await projectDoc.save();
      }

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
    console.error("Payment verification error:", error.response?.data || error.message);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

/* ============================================================
   PAYSTACK WEBHOOK
============================================================ */

exports.handleWebhook = async (req, res) => {
  try {
    const crypto = require("crypto");
    const hash = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
      .update(JSON.stringify(req.body))
      .digest("hex");

    if (hash !== req.headers["x-paystack-signature"]) {
      return res.status(401).send("Invalid signature");
    }

    const event = req.body;

    if (event.event === "charge.success") {
      const reference = event.data.reference;
      const donation = await Donation.findOne({ reference });

      if (donation && donation.status !== "success") {
        donation.status = "success";
        await donation.save();

        const projectDoc = await Project.findById(donation.project);
        if (projectDoc) {
          projectDoc.raisedAmount += donation.amount;
          if (projectDoc.raisedAmount >= projectDoc.goalAmount) {
            projectDoc.status = "completed";
          }
          await projectDoc.save();
        }

        console.log("✅ Webhook: Donation marked successful:", reference);
      }
    }

    res.status(200).send("Webhook received");
  } catch (error) {
    console.error("Webhook error:", error);
    res.status(500).send("Webhook error");
  }
};

/* ============================================================
   GET MY DONATIONS
============================================================ */

exports.getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user.id })
      .populate("project", "title goalAmount image")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      results: donations.length,
      data: donations,
    });
  } catch (err) {
    console.error("Get my donations error:", err);
    res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
};

/* ============================================================
   GET ALL DONATIONS (ADMIN)
============================================================ */

exports.getAllDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate("donor", "name email")
      .populate("project", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      results: donations.length,
      data: donations,
    });
  } catch (err) {
    console.error("Get all donations error:", err);
    res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
};

/* ============================================================
   CALCULATE TOTAL DONATIONS
============================================================ */

exports.calculateTotalDonations = async (req, res) => {
  try {
    const result = await Donation.aggregate([
      { $match: { status: "success" } },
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
        ? { totalAmount: result[0].totalAmount, totalCount: result[0].totalCount }
        : { totalAmount: 0, totalCount: 0 };

    res.status(200).json({
      status: "success",
      data: {
        totalAmount: data.totalAmount,
        totalCount: data.totalCount,
        currency: "KES",
      },
    });
  } catch (error) {
    console.error("Calculate donations error:", error);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

/* ============================================================
   MONTHLY DONATIONS 
============================================================ */

exports.monthlyDonations = async (req, res) => {
  try {
    const { donor, amount, paymentMethod, project } = req.body;

    if (!donor || !amount || !paymentMethod || !project) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide donor name, amount, payment method and project",
      });
    }  

    // Check project exists
    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found",
      });
    }

    const donation = await Donation.create({
      donor,
      amount,
      paymentMethod,
      project,
      status: "success",
    });

    // Update project raised amount
    projectDoc.raisedAmount += Number(amount);
    if (projectDoc.raisedAmount >= projectDoc.goalAmount) {
      projectDoc.status = "completed";
    }
    await projectDoc.save();

    await donation.populate("donor", "name email");
    await donation.populate("project", "title");

    res.status(201).json({
      status: "success",
      data: donation,
    });
  } catch (error) {
    console.error("Monthly donation error:", error);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

/* ============================================================
   MONTHLY STATS (ADMIN)
============================================================ */

exports.getMonthlyStats = async (req, res) => {
  try {
    const stats = await Donation.aggregate([
      { $match: { status: "success" } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          totalAmount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const formatted = stats.map((item) => ({
      month: months[item._id - 1],
      totalAmount: item.totalAmount,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    console.error("Monthly stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.donateToProject = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || isNaN(amount) || Number(amount) < 1) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide a valid amount",
      });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found",
      });
    }

    if (project.status === "completed") {
      return res.status(400).json({
        status: "fail",
        message: "This project has already reached its goal",
      });
    }

    project.raisedAmount += Number(amount);

    const completedByThisDonation = project.raisedAmount >= project.goalAmount;
    if (completedByThisDonation) {
      project.status = "completed";
      project.raisedAmount = project.goalAmount; // cap at goal
    }

    await project.save();

    res.status(200).json({
      status: "success",
      message: completedByThisDonation
        ? "Goal reached! Project completed 🎉"
        : "Donation successful",
      data: {
        project: {
          _id: project._id,
          raisedAmount: project.raisedAmount,
          goalAmount: project.goalAmount,
          remainingAmount: project.remainingAmount,
          progressPercentage: Math.min(
            Math.round((project.raisedAmount / project.goalAmount) * 100),
            100
          ),
          status: project.status,
        },
      },
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
};
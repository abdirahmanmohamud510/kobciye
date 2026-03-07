// controllers/donationController.js

const axios = require("axios");
const Donation = require("../models/Donation");
const Project = require("../models/Project");
require("dotenv").config();



/* ============================================================
   POLL PAYMENT STATUS
============================================================ */

exports.verifyPayment = async (req, res) => {
  try {
    const donation = await Donation.findOne({ reference: req.params.reference });

    if (!donation) {
      return res.status(404).json({ status: "fail", message: "Donation not found" });
    }

    res.status(200).json({
      status: "success",
      data:   { paymentStatus: donation.status },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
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

    res.status(200).json({ status: "success", results: donations.length, data: donations });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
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

    res.status(200).json({ status: "success", results: donations.length, data: donations });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

/* ============================================================
   CALCULATE TOTAL DONATIONS
============================================================ */

exports.calculateTotalDonations = async (req, res) => {
  try {
    const result = await Donation.aggregate([
      { $match: { status: "success" } },
      { $group: { _id: null, totalAmount: { $sum: "$amount" }, totalCount: { $sum: 1 } } },
    ]);

    const data = result.length > 0
      ? { totalAmount: result[0].totalAmount, totalCount: result[0].totalCount }
      : { totalAmount: 0, totalCount: 0 };

    res.status(200).json({ status: "success", data: { ...data, currency: "KES" } });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

/* ============================================================
   MONTHLY DONATIONS (ADMIN MANUAL ENTRY)
============================================================ */

exports.monthlyDonations = async (req, res) => {
  try {
    const { donor, amount, paymentMethod, project } = req.body;

    if (!donor || !amount || !paymentMethod || !project) {
      return res.status(400).json({
        status: "fail", message: "Please provide donor name, amount, payment method and project",
      });
    }

    const projectDoc = await Project.findById(project);
    if (!projectDoc) return res.status(404).json({ status: "fail", message: "Project not found" });

    const donation = await Donation.create({ donor, amount, paymentMethod, project, status: "success" });

    projectDoc.raisedAmount += Number(amount);
    if (projectDoc.raisedAmount >= projectDoc.goalAmount) projectDoc.status = "completed";
    await projectDoc.save();

    await donation.populate("donor", "name email");
    await donation.populate("project", "title");

    res.status(201).json({ status: "success", data: donation });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

/* ============================================================
   MONTHLY STATS (ADMIN CHART)
============================================================ */

exports.getMonthlyStats = async (req, res) => {
  try {
    const stats = await Donation.aggregate([
      { $match: { status: "success" } },
      { $group: { _id: { $month: "$createdAt" }, totalAmount: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
    ]);

    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const formatted = stats.map((i) => ({ month: months[i._id - 1], totalAmount: i.totalAmount }));

    res.status(200).json(formatted);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ============================================================
   DONATE TO PROJECT (DIRECT)
============================================================ */

exports.donateToProject = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || isNaN(amount) || Number(amount) < 1) {
      return res.status(400).json({ status: "fail", message: "Please provide a valid amount" });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ status: "fail", message: "Project not found" });
    if (project.status === "completed") {
      return res.status(400).json({ status: "fail", message: "This project has already reached its goal" });
    }

    project.raisedAmount += Number(amount);
    const completed = project.raisedAmount >= project.goalAmount;
    if (completed) { project.status = "completed"; project.raisedAmount = project.goalAmount; }
    await project.save();

    res.status(200).json({
      status:  "success",
      message: completed ? "Goal reached! Project completed 🎉" : "Donation successful",
      data: {
        project: {
          _id:                project._id,
          raisedAmount:       project.raisedAmount,
          goalAmount:         project.goalAmount,
          progressPercentage: Math.min(Math.round((project.raisedAmount / project.goalAmount) * 100), 100),
          status:             project.status,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};
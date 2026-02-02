const Donation = require("../models/Donation");
const Project = require("../models/Project");

exports.createDonation = async (req, res) => {
  try {
    const { amount, project, paymentMethod } = req.body;
    // 1. Check if project exist
    const projectDoc = await Project.findById(project);
    if (!projectDoc || projectDoc.status !== "active") {
      return res.status(404).json({
        status: "fail",
        message: "Project not available for donation",
      });
    }
    // 2. Create Donation (simulate payment success)
    const donation = await Donation.create({
      amount,
      project,
      paymentMethod,
      donor: req.user.id,
      status: "success",
    });
    // 3. Update project raisedAmount
    projectDoc.raisedAmount += amount;
    // 4.Auto-complete if project goal is reached
    if (projectDoc.raisedAmount >= projectDoc.goalAmount) {
      projectDoc.status = "completed";
    }

    await projectDoc.save();

    res.status(200).json({
      status: "success",
      data: donation,
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
};

// Get My donation Currentt logged in user
exports.getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user.id }).populate(
      "project",
      "title goalAmount",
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

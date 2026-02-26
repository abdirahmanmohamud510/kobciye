const User = require("../models/User");
const Member = require("../models/members");

// Get All users (only Admin)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json({
      status: "success",
      results: users.length,
      data: users,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get me
exports.getMe = async (req, res) => {
  res.status(200).json({
    status: "success",
    data: req.user,
  });
};

// Update user details (only user)
exports.updateMe = async (req, res) => {
  try {
    const allowedFields = ["name", "email"];
    const updates = {};

    Object.keys(req.body).forEach((field) => {
      if (allowedFields.includes(field)) {
        updates[field] = req.body[field];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      status: "success",
      data: updatedUser,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete user (only admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(204).json({
      status: "success",
      data: null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//  Get total users
exports.totalUsers = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    res.status(200).json({
      status: "success",
      data: {
        totalUsers,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get total members
exports.getAllMembers = async (req, res) => {
  try {
    const totalMembers = await Member.countDocuments();

    res.status(200).json({
      status: "success",
      data: {
        totalMembers,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

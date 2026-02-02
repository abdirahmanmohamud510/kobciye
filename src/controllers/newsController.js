const News = require("../models/News");

// Get all News (Public access)
exports.getAllNews = async (req, res) => {
  try {
    const news = await News.find().sort({ createdAt: -1 });
    res.status(200).json({
      status: "success",
      result: news.length,
      data: news,
    });
  } catch (err) {
    res.staus(500).json({
      status: "error",
      message: err.message,
    });
  }
};

// Get single News (Public access)
exports.getSingleNews = async (req, res) => {
  try {
    const news = await News.findById(req.params.id);

    if (!news) {
      return res.status(404).json({
        status: "fail",
        message: "News not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: news,
    });
  } catch (err) {
    res.staus(500).json({
      status: "error",
      message: err.message,
    });
  }
};

// Create News (Admin access only )
exports.createNews = async (req, res) => {
  try {
    const news = await News.create({
      ...req.body,
      publishedBy: req.user.id,
    });

    res.status(201).json({
      status: "success",
      data: news,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

// update News (Admin access only )
exports.updateNews = async (req, res) => {
  try {
    const news = await News.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!news) {
      return res.status(404).json({
        status: "fail",
        message: "News not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: news,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

// delete News (Admin access only)
exports.deleteNews = async (req, res) => {
  try {
    const news = await News.findByIdAndDelete(req.params.id);

    if (!news) {
      return res.status(404).json({
        status: "fail",
        message: "News not found",
      });
    }

    res.status(204).json({
      status: "success",
      data: null,
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
};

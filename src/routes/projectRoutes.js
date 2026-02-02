const express = require("express");
const authController = require("../controllers/authController");
const projectController = require("../controllers/projectController");
const { protect, restrictTo } = require("../middleware/authMiddlewares");

const router = express.Router();

router
  .route("/")
  .get(projectController.getAllProjects)
  .post(protect, restrictTo("admin"), projectController.createProject);

router
  .route("/:id")
  .get(projectController.getSingleProject)
  .patch(protect, restrictTo("admin"), projectController.updateProject)
  .delete(protect, restrictTo("admin"), projectController.deleteProject);

module.exports = router;

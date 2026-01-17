const express = require("express");
const cors = require("cors");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.get("/api/projects", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Charity platform Api is Running!!",
  });
});

module.exports = app;

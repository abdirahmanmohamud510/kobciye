const express = require("express");
const cors = require("cors");
const userRoutes = require("./routes/userRoutes");
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

app.use("/api/users", userRoutes);

// Routes
app.get("/api/projects", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Charity platform Api is Running!!",
  });
});

module.exports = app;

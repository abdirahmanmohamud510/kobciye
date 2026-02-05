const express = require("express");
const cors = require("cors");
const path = require("path");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const newsRoutes = require("./routes/newsRoutes");
const donationRoutes = require("./routes/donationRoutes");
const viewsRoutes = require("./routes/viewsRoutes");

const app = express();

// set the application pug engine 
app.set("view engine", "pug");
// set the view path
app.set("views", path.join(__dirname, "views"));
// Point to views/public
app.use(express.static(path.join(__dirname, "views/public")));

// Middlewares
app.use(cors());
app.use(express.json());

app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/donations", donationRoutes);
app.use("/", viewsRoutes);

// Routes
app.get("/api/projects", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Charity platform Api is Running!!",
  });
});

module.exports = app;
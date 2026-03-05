const express = require("express");
const cors = require("cors");
const path = require("path");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const newsRoutes = require("./routes/newsRoutes");
const donationRoutes = require("./routes/donationRoutes");
const viewsRoutes = require("./routes/viewsRoutes");
const contactRoutes = require("./routes/contactRoutes");
const membersRoutes = require("./routes/membersRoutes");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const helmet = require("helmet");
const hpp = require("hpp");
const slowDown = require("express-slow-down");

//  set speed limiter
const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000,
  delayAfter: 30,
  delayMs: (used) => (used - 30) * 100,
});
const app = express();
// set the application pug engine
app.set("view engine", "pug");
// set the view path
app.set("views", path.join(__dirname, "views"));
// Point to views/public
app.use(express.static(path.join(__dirname, "views/public")));

// Middlewares
app.use(cors());
app.use(helmet());
app.use(express.json({ limit: "10kb" }));
app.use(mongoSanitize());
app.use(xss());
app.use(hpp());
app.use("/api", speedLimiter)
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/donations", donationRoutes);
app.use("/", viewsRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/members", membersRoutes);

app.use((err, req, res, next) => {
  console.error("Global error:", err);
  res.status(500).send("Something broke!");
});
// Routes
app.get("/api/projects", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Charity platform Api is Running!!",
  });
});

module.exports = app;

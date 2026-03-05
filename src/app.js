const express = require("express");
const cors = require("cors");
const path = require("path");

// ── Route imports ──────────────────────────────────────────
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const newsRoutes = require("./routes/newsRoutes");
const donationRoutes = require("./routes/donationRoutes");
const viewsRoutes = require("./routes/viewsRoutes");
const contactRoutes = require("./routes/contactRoutes");
const membersRoutes = require("./routes/membersRoutes");

// ── Security imports ───────────────────────────────────────
const mongoSanitize = require("express-mongo-sanitize"); // blocks NoSQL injection
const xss = require("xss-clean");                        // blocks XSS script injection
const helmet = require("helmet");                        // sets secure HTTP headers
const hpp = require("hpp");                              // blocks HTTP parameter pollution
const slowDown = require("express-slow-down");           // slows down repeated requests

// ============================================================
// SPEED LIMITER
// After 30 requests in 15 min, each extra request is delayed
// by +100ms — makes automated attack scripts crawl to a halt
// ============================================================
const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000, // 15 minute window
  delayAfter: 30,            // start delaying after 30 requests
  delayMs: (used) => (used - 30) * 100, // +100ms per request above 30
});

const app = express();

// ============================================================
// VIEW ENGINE — pug templates
// ============================================================
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

// ── Serve static files (css, js, images) ──────────────────
app.use(express.static(path.join(__dirname, "views/public")));

// ============================================================
// SECURITY MIDDLEWARES
// Order matters — these run on every request before routes
// ============================================================

// Sets secure response headers — must be first
// Blocks: clickjacking, MIME sniffing, info leakage, forces HTTPS
app.use(cors());
app.use(helmet());

// Limits request body to 10kb — prevents payload DoS attacks
// where attacker sends huge JSON to crash/slow the server
app.use(express.json({ limit: "10kb" }));

// Strips $ and . from req.body/params — blocks NoSQL injection
// e.g. { "email": { "$gt": "" } } would bypass password checks
app.use(mongoSanitize());

// Sanitizes HTML tags from user input — blocks stored XSS
// e.g. <script>steal(document.cookie)</script> saved to DB
app.use(xss());

// Keeps only the last value of duplicate query params
// blocks: ?role=user&role=admin crashing your string methods
app.use(hpp());

// Applies speed limiter to all /api routes only
// legitimate users won't notice, attack scripts slow to a halt
app.use("/api", speedLimiter);

// ── Serve uploaded files (images etc.) ────────────────────
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// ============================================================
// ROUTES
// ============================================================
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/members", membersRoutes);
app.use("/", viewsRoutes); // views last — catches all unmatched GET routes

// ============================================================
// GLOBAL ERROR HANDLER
// Catches any error passed via next(err) from any route
// ============================================================
app.use((err, req, res, next) => {
  console.error("Global error:", err);
  res.status(500).send("Something broke!");
});

// ── Health check route ─────────────────────────────────────
app.get("/api/projects", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Charity platform Api is Running!!",
  });
});

module.exports = app;
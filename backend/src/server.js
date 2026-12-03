const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const adminRoutes = require("./routes/adminRoutes");
const giveawayRoutes = require("./routes/giveawayRoutes");
const authRoutes = require("./routes/authRoutes");
const { protect } = require("./middleware/auth");
const participationRoutes = require("./routes/participationRoutes");
const walletRoutes = require("./routes/walletRoutes");
const prizeClaimRoutes = require("./routes/prizeClaimRoutes");
const auditLogRoutes = require("./routes/auditLogRoutes");
const app = express();


app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

// Apply rate limiting before API routes
app.use("/api", limiter);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// Protected profile API
app.get("/api/auth/profile", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      wallet: req.user.wallet,
    },
  });
});

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "VELOOP Rewards Backend is running!",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/giveaways", giveawayRoutes);
app.use("/api/participations", participationRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/prize-claims", prizeClaimRoutes);
app.use("/api/audit-logs", auditLogRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`VELOOP backend running on port ${PORT}`);
  });
};

startServer();


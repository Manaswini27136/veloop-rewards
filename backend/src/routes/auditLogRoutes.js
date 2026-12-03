
const express = require("express");

const {
  getAllAuditLogs,
  getUserAuditLogs,
} = require("../controllers/auditLogController");

const {
  protect,
  adminOnly,
} = require("../middleware/auth");

const router = express.Router();

// Admin views all audit logs
router.get("/", protect, adminOnly, getAllAuditLogs);

// Admin views logs for a specific user
router.get("/user/:userId", protect, adminOnly, getUserAuditLogs);

module.exports = router;


const express = require("express");

const {
  submitPrizeClaim,
  getMyPrizeClaims,
  getAllPrizeClaims,
  reviewPrizeClaim,
  fulfillPrizeClaim,
} = require("../controllers/prizeClaimController");

const {
  protect,
  adminOnly,
} = require("../middleware/auth");

const router = express.Router();

// User submits a prize claim
router.post("/:id/submit", protect, submitPrizeClaim);

// User views their own claims
router.get("/my", protect, getMyPrizeClaims);

// Admin views all claims
router.get("/", protect, adminOnly, getAllPrizeClaims);

// Admin approves or rejects a claim
router.patch("/:id/review", protect, adminOnly, reviewPrizeClaim);

// Admin marks an approved claim as fulfilled
router.patch("/:id/fulfill", protect, adminOnly, fulfillPrizeClaim);

module.exports = router;

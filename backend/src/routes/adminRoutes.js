
const express = require("express");

const {
  getAllUsers,
  selectGiveawayWinner,
  creditUserWallet,
} = require("../controllers/adminController");

const {
  protect,
  adminOnly,
} = require("../middleware/auth");

const router = express.Router();

// Get all registered users (Admin only)
router.get("/users", protect, adminOnly, getAllUsers);

// Select giveaway winner (Admin only)
router.post(
  "/giveaways/:id/select-winner",
  protect,
  adminOnly,
  selectGiveawayWinner
);

// Credit user wallet (Admin only)
router.post(
  "/users/:id/credit-wallet",
  protect,
  adminOnly,
  creditUserWallet
);

module.exports = router;

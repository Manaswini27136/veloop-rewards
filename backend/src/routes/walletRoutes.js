
const express = require("express");

const {
  getWalletTransactions,
  getWalletBalance,
} = require("../controllers/walletController");

const { protect } = require("../middleware/auth");

const router = express.Router();

// Get current wallet balance
router.get("/balance", protect, getWalletBalance);

// Get wallet transaction history
router.get("/transactions", protect, getWalletTransactions);

module.exports = router;

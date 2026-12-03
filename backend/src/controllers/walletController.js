
const WalletTransaction = require("../models/WalletTransaction");

// Get logged-in user's wallet transaction history
const getWalletTransactions = async (req, res) => {
  try {
    const transactions = await WalletTransaction.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    console.error("WALLET TRANSACTIONS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch wallet transactions",
    });
  }
};

const User = require("../models/User");

// Get current wallet balance
const getWalletBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("wallet");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      wallet: user.wallet,
    });
  } catch (error) {
    console.error("WALLET BALANCE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch wallet balance",
    });
  }
};

module.exports = { 
    getWalletTransactions,
    getWalletBalance,
 };

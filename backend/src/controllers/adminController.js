
const User = require("../models/User");
const mongoose = require("mongoose");
const crypto = require("crypto");
const Giveaway = require("../models/Giveaway");
const Participation = require("../models/Participation");
const logAudit = require("../utils/auditLogger");
const WalletTransaction = require("../models/WalletTransaction");
// Get all registered users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("GET USERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};

// Admin selects a random winner for a completed giveaway
const selectGiveawayWinner = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid giveaway ID",
      });
    }

    let selectedWinner;
    let selectedGiveawayTitle;

    await session.withTransaction(async () => {
      const giveaway = await Giveaway.findById(id).session(session);

      if (!giveaway) {
        throw new Error("GIVEAWAY_NOT_FOUND");
      }

      if (giveaway.winner) {
        throw new Error("WINNER_ALREADY_SELECTED");
      }

      if (
        giveaway.status === "draft" ||
        giveaway.status === "cancelled"
      ) {
        throw new Error("GIVEAWAY_NOT_ELIGIBLE");
      }

      if (new Date(giveaway.endDate) > new Date()) {
        throw new Error("GIVEAWAY_NOT_ENDED");
      }

      // Get actual participation records
      const participations = await Participation.find({
        giveaway: id,
        status: "joined",
      }).session(session);

      if (participations.length === 0) {
        throw new Error("NO_PARTICIPANTS");
      }

      // Randomly select one participant
      const randomIndex = crypto.randomInt(participations.length);
      const winnerParticipation = participations[randomIndex];

      // Save winner in giveaway
      const updatedGiveaway = await Giveaway.findOneAndUpdate(
        {
          _id: id,
          winner: null,
        },
        {
          $set: {
            winner: winnerParticipation.user,
            status: "completed",
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!updatedGiveaway) {
        throw new Error("WINNER_ALREADY_SELECTED");
      }

      // Update winner participation status
      await Participation.updateOne(
        {
          _id: winnerParticipation._id,
        },
        {
          $set: { status: "winner" },
        },
        { session }
      );

      // Update remaining participants
      await Participation.updateMany(
        {
          giveaway: id,
          _id: { $ne: winnerParticipation._id },
          status: "joined",
        },
        {
          $set: { status: "not_selected" },
        },
        { session }
      );

      selectedWinner = winnerParticipation.user;
      selectedGiveawayTitle = giveaway.title;
    });

    // Record audit log after successful winner selection
    await logAudit({
      user: req.user._id,
      action: "GIVEAWAY_WINNER_SELECTED",
      entity: "Giveaway",
      entityId: id,
      details: `Admin selected winner ${selectedWinner} for giveaway ${selectedGiveawayTitle}`,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Giveaway winner selected successfully",
      winner: selectedWinner,
    });
  } catch (error) {
    console.error("SELECT WINNER ERROR:", error);

    const errors = {
      GIVEAWAY_NOT_FOUND: [404, "Giveaway not found"],
      WINNER_ALREADY_SELECTED: [409, "Winner already selected"],
      GIVEAWAY_NOT_ELIGIBLE: [
        400,
        "Giveaway is not eligible for winner selection",
      ],
      GIVEAWAY_NOT_ENDED: [400, "Giveaway has not ended yet"],
      NO_PARTICIPANTS: [400, "No participants found for this giveaway"],
    };

    if (errors[error.message]) {
      return res.status(errors[error.message][0]).json({
        success: false,
        message: errors[error.message][1],
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to select giveaway winner",
    });
  } finally {
    await session.endSession();
  }
};

// Admin credits a user's wallet
const creditUserWallet = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const { currency, amount } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const walletFields = {
      VEs: "VEs",
      SVEs: "SVEs",
      Tokens: "tokens",
    };

    if (!walletFields[currency]) {
      return res.status(400).json({
        success: false,
        message: "Invalid currency. Use VEs, SVEs, or Tokens",
      });
    }

    const creditAmount = Number(amount);

    if (
      !Number.isFinite(creditAmount) ||
      creditAmount <= 0 ||
      creditAmount > 1000000
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than 0 and at most 1000000",
      });
    }

    let updatedUser;
    let transaction;

    await session.withTransaction(async () => {
      updatedUser = await User.findOneAndUpdate(
        { _id: id, isActive: true },
        {
          $inc: {
            [`wallet.${walletFields[currency]}`]: creditAmount,
          },
        },
        {
          new: true,
          runValidators: true,
          session,
        }
      );

      if (!updatedUser) {
        throw new Error("USER_NOT_FOUND");
      }

      const transactions = await WalletTransaction.create(
        [
          {
            user: id,
            type: "credit",
            currency,
            amount: creditAmount,
            description: "Wallet credited by administrator",
          },
        ],
        { session }
      );

      transaction = transactions[0];
    });

    await logAudit({
      user: req.user._id,
      action: "WALLET_CREDITED",
      entity: "User",
      entityId: id,
      details: `Admin credited ${creditAmount} ${currency} to user`,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Wallet credited successfully",
      wallet: updatedUser.wallet,
      transaction,
    });
  } catch (error) {
    console.error("WALLET CREDIT ERROR:", error);

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "User not found or inactive",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to credit wallet",
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  getAllUsers,
  selectGiveawayWinner,
  creditUserWallet,
};

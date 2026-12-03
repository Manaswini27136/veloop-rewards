
const mongoose = require("mongoose");
const User = require("../models/User");
const Giveaway = require("../models/Giveaway");
const Participation = require("../models/Participation");
const WalletTransaction = require("../models/WalletTransaction");
const logAudit = require("../utils/auditLogger");

// Join a giveaway
const joinGiveaway = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid giveaway ID",
      });
    }

    let joinedParticipation;
    let joinedGiveawayTitle;
    let joinedEntryFee;

    await session.withTransaction(async () => {
      // Find an active giveaway with available slots
      const giveaway = await Giveaway.findOne({
        _id: id,
        status: "active",
        startDate: { $lte: new Date() },
        endDate: { $gt: new Date() },
        $expr: {
          $lt: [{ $size: "$participants" }, "$totalSlots"],
        },
      }).session(session);

      if (!giveaway) {
        throw new Error("GIVEAWAY_NOT_AVAILABLE");
      }

      // Prevent duplicate participation
      const existingParticipation = await Participation.findOne({
        user: userId,
        giveaway: id,
      }).session(session);

      if (existingParticipation) {
        throw new Error("ALREADY_JOINED");
      }

      const currencyField = giveaway.entryFee.currency;
      const amount = giveaway.entryFee.amount;

      // Deduct entry fee from wallet
      const updatedUser = await User.findOneAndUpdate(
        {
          _id: userId,
          [`wallet.${currencyField}`]: { $gte: amount },
        },
        {
          $inc: {
            [`wallet.${currencyField}`]: -amount,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!updatedUser) {
        throw new Error("INSUFFICIENT_BALANCE");
      }

      // Create participation record
      const [participation] = await Participation.create(
        [
          {
            user: userId,
            giveaway: id,
            entryFee: {
              amount,
              currency: currencyField,
            },
          },
        ],
        { session }
      );

      // Record wallet debit transaction
      if (amount > 0) {
        await WalletTransaction.create(
          [
            {
              user: userId,
              type: "debit",
              currency: currencyField,
              amount,
              description: `Entry fee for ${giveaway.title}`,
              reference: giveaway._id,
            },
          ],
          { session }
        );
      }

      // Add user to giveaway participants
      await Giveaway.updateOne(
        { _id: id },
        { $addToSet: { participants: userId } },
        { session }
      );

      joinedParticipation = participation;
      joinedGiveawayTitle = giveaway.title;
      joinedEntryFee = {
        amount,
        currency: currencyField,
      };
    });

    // Record audit logs after successful transaction
    await logAudit({
      user: userId,
      action: "GIVEAWAY_JOINED",
      entity: "Participation",
      entityId: joinedParticipation._id,
      details: `User joined ${joinedGiveawayTitle}`,
      ipAddress: req.ip,
    });

    if (joinedEntryFee.amount > 0) {
      await logAudit({
        user: userId,
        action: "WALLET_DEBIT",
        entity: "Wallet",
        entityId: joinedParticipation._id,
        details: `Deducted ${joinedEntryFee.amount} ${joinedEntryFee.currency} for ${joinedGiveawayTitle}`,
        ipAddress: req.ip,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Successfully joined the giveaway",
      participation: joinedParticipation,
    });
  } catch (error) {
    console.error("JOIN GIVEAWAY ERROR:", error);

    if (error.message === "GIVEAWAY_NOT_AVAILABLE") {
      return res.status(400).json({
        success: false,
        message: "Giveaway is not active or has no available slots",
      });
    }

    if (error.message === "ALREADY_JOINED" || error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already joined this giveaway",
      });
    }

    if (error.message === "INSUFFICIENT_BALANCE") {
      return res.status(400).json({
        success: false,
        message: "Insufficient wallet balance",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to join giveaway",
    });
  } finally {
    await session.endSession();
  }
};

// Get all giveaways joined by the logged-in user
const getMyParticipations = async (req, res) => {
  try {
    const participations = await Participation.find({
      user: req.user._id,
    })
      .populate(
        "giveaway",
        "title description prize status startDate endDate"
      )
      .sort({ joinedAt: -1 });

    return res.status(200).json({
      success: true,
      count: participations.length,
      participations,
    });
  } catch (error) {
    console.error("GET MY PARTICIPATIONS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your participations",
    });
  }
};

module.exports = {
  joinGiveaway,
  getMyParticipations,
};

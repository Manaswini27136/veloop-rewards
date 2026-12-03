
const mongoose = require("mongoose");
const PrizeClaim = require("../models/PrizeClaim");
const Giveaway = require("../models/Giveaway");
const Participation = require("../models/Participation");
const logAudit = require("../utils/auditLogger");

// Winner submits a prize claim
const submitPrizeClaim = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const { claimDetails } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid giveaway ID",
      });
    }

    const giveaway = await Giveaway.findById(id);

    if (!giveaway || !giveaway.winner) {
      return res.status(404).json({
        success: false,
        message: "Winner or giveaway not found",
      });
    }

    if (giveaway.winner.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the selected winner can claim this prize",
      });
    }

    const participation = await Participation.findOne({
      user: userId,
      giveaway: id,
      status: "winner",
    });

    if (!participation) {
      return res.status(403).json({
        success: false,
        message: "Winner participation record not found",
      });
    }

    const claim = await PrizeClaim.create({
      user: userId,
      giveaway: id,
      claimDetails,
    });

    await logAudit({
      user: userId,
      action: "PRIZE_CLAIM_SUBMITTED",
      entity: "PrizeClaim",
      entityId: claim._id,
      details: `Prize claim submitted for giveaway: ${giveaway.title}`,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Prize claim submitted successfully",
      claim,
    });
  } catch (error) {
    console.error("SUBMIT PRIZE CLAIM ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a claim",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to submit prize claim",
    });
  }
};

// User views their own prize claims
const getMyPrizeClaims = async (req, res) => {
  try {
    const claims = await PrizeClaim.find({
      user: req.user._id,
    })
      .populate("giveaway", "title prize status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    console.error("GET PRIZE CLAIMS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your prize claims",
    });
  }
};

// Admin views all prize claims
const getAllPrizeClaims = async (req, res) => {
  try {
    const claims = await PrizeClaim.find()
      .populate("user", "name email")
      .populate("giveaway", "title prize")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    console.error("GET ALL PRIZE CLAIMS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch prize claims",
    });
  }
};

// Admin approves or rejects a claim
const reviewPrizeClaim = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid claim ID",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
      });
    }

    const claim = await PrizeClaim.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
      },
      {
        $set: {
          status,
          reviewedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    );

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Pending prize claim not found",
      });
    }

    await logAudit({
      user: req.user._id,
      action: status === "approved"
        ? "PRIZE_CLAIM_APPROVED"
        : "PRIZE_CLAIM_REJECTED",
      entity: "PrizeClaim",
      entityId: claim._id,
      details: `Admin ${status} prize claim ${claim._id}`,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: `Prize claim ${status} successfully`,
      claim,
    });
  } catch (error) {
    console.error("REVIEW PRIZE CLAIM ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to review prize claim",
    });
  }
};

// Admin marks an approved prize claim as fulfilled
const fulfillPrizeClaim = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid claim ID",
      });
    }

    const claim = await PrizeClaim.findOneAndUpdate(
      {
        _id: id,
        status: "approved",
      },
      {
        $set: {
          status: "fulfilled",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Approved prize claim not found",
      });
    }

    await logAudit({
      user: req.user._id,
      action: "PRIZE_CLAIM_FULFILLED",
      entity: "PrizeClaim",
      entityId: claim._id,
      details: `Admin fulfilled prize claim ${claim._id}`,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Prize marked as fulfilled successfully",
      claim,
    });
  } catch (error) {
    console.error("FULFILL PRIZE CLAIM ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fulfill prize claim",
    });
  }
};

module.exports = {
  submitPrizeClaim,
  getMyPrizeClaims,
  getAllPrizeClaims,
  reviewPrizeClaim,
  fulfillPrizeClaim,
};

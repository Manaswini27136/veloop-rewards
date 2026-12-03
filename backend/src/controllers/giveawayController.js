
const mongoose = require("mongoose");
const Giveaway = require("../models/Giveaway");
const logAudit = require("../utils/auditLogger");

// Create a giveaway (Admin only)
const createGiveaway = async (req, res) => {
  try {
    const {
      title,
      description,
      prize,
      entryFee,
      totalSlots,
      startDate,
      endDate,
      status,
    } = req.body;

    if (
      !title ||
      !description ||
      !prize ||
      !entryFee ||
      totalSlots === undefined ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required giveaway details",
      });
    }

    if (
      !Number.isInteger(totalSlots) ||
      totalSlots < 1 ||
      !Number.isFinite(entryFee.amount) ||
      entryFee.amount < 0 ||
      !["VEs", "SVEs", "Tokens"].includes(entryFee.currency)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid slots or entry fee",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }

    const giveaway = await Giveaway.create({
      title,
      description,
      prize,
      entryFee,
      totalSlots,
      startDate: start,
      endDate: end,
      status: status || "upcoming",
      createdBy: req.user._id,
    });

    await logAudit({
      user: req.user._id,
      action: "GIVEAWAY_CREATED",
      entity: "Giveaway",
      entityId: giveaway._id,
      details: `Admin created giveaway: ${giveaway.title}`,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Giveaway created successfully",
      giveaway,
    });
  } catch (error) {
    console.error("CREATE GIVEAWAY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create giveaway",
    });
  }
};

// Get all giveaways
const getAllGiveaways = async (req, res) => {
  try {
    const giveaways = await Giveaway.find()
      .populate("createdBy", "name email")
      .populate("winner", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: giveaways.length,
      giveaways,
    });
  } catch (error) {
    console.error("GET GIVEAWAYS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch giveaways",
    });
  }
};

// Get a single giveaway by ID
const getGiveawayById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid giveaway ID",
      });
    }

    const giveaway = await Giveaway.findById(id)
      .populate("createdBy", "name email")
      .populate("winner", "name email");

    if (!giveaway) {
      return res.status(404).json({
        success: false,
        message: "Giveaway not found",
      });
    }

    return res.status(200).json({
      success: true,
      giveaway,
    });
  } catch (error) {
    console.error("GET GIVEAWAY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch giveaway",
    });
  }
};

// Update a giveaway (Admin only)
const updateGiveaway = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid giveaway ID",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "prize",
      "entryFee",
      "totalSlots",
      "startDate",
      "endDate",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
      
    }

    if (
      updates.title !== undefined &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Title cannot be empty",
      });
    }

    if (
      updates.totalSlots !== undefined &&
      (!Number.isInteger(updates.totalSlots) || updates.totalSlots < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Total slots must be a positive integer",
      });
    }

    if (updates.entryFee !== undefined) {
      if (
        !updates.entryFee ||
        !Number.isFinite(updates.entryFee.amount) ||
        updates.entryFee.amount < 0 ||
        !["VEs", "SVEs", "Tokens"].includes(updates.entryFee.currency)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid entry fee",
        });
      }
    }

    if (updates.prize !== undefined) {
      if (
        !updates.prize ||
        typeof updates.prize.name !== "string" ||
        !updates.prize.name.trim() ||
        !Number.isFinite(updates.prize.value) ||
        updates.prize.value < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid prize details",
        });
      }
    }

    if (
      updates.status !== undefined &&
      !["draft", "upcoming", "active", "completed", "cancelled"].includes(
        updates.status
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid giveaway status",
      });
    }

    const existingGiveaway = await Giveaway.findById(id);

    if (!existingGiveaway) {
      return res.status(404).json({
        success: false,
        message: "Giveaway not found",
      });
    }

    const start = new Date(
      updates.startDate || existingGiveaway.startDate
    );

    const end = new Date(
      updates.endDate || existingGiveaway.endDate
    );

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }

    if (updates.startDate !== undefined) {
      updates.startDate = start;
    }

    if (updates.endDate !== undefined) {
      updates.endDate = end;
    }

    const updatedGiveaway = await Giveaway.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("createdBy", "name email")
      .populate("winner", "name email");

    await logAudit({
      user: req.user._id,
      action: "GIVEAWAY_UPDATED",
      entity: "Giveaway",
      entityId: updatedGiveaway._id,
      details: `Admin updated giveaway: ${updatedGiveaway.title}`,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Giveaway updated successfully",
      giveaway: updatedGiveaway,
    });
  } catch (error) {
    console.error("UPDATE GIVEAWAY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update giveaway",
    });
  }
};

// Delete a giveaway (Admin only)
const deleteGiveaway = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid giveaway ID",
      });
    }

    const giveaway = await Giveaway.findByIdAndDelete(id);

    if (!giveaway) {
      return res.status(404).json({
        success: false,
        message: "Giveaway not found",
      });
    }

    await logAudit({
      user: req.user._id,
      action: "GIVEAWAY_DELETED",
      entity: "Giveaway",
      entityId: giveaway._id,
      details: `Admin deleted giveaway: ${giveaway.title}`,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Giveaway deleted successfully",
    });
  } catch (error) {
    console.error("DELETE GIVEAWAY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete giveaway",
    });
  }
};

module.exports = {
  createGiveaway,
  getAllGiveaways,
  getGiveawayById,
  updateGiveaway,
  deleteGiveaway,
};

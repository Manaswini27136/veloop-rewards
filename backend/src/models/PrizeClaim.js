
const mongoose = require("mongoose");

const prizeClaimSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    giveaway: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Giveaway",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "fulfilled"],
      default: "pending",
    },

    claimDetails: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// One claim per winner per giveaway
prizeClaimSchema.index(
  { user: 1, giveaway: 1 },
  { unique: true }
);

module.exports = mongoose.model("PrizeClaim", prizeClaimSchema);


const mongoose = require("mongoose");

const participationSchema = new mongoose.Schema(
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

    entryFee: {
      amount: {
        type: Number,
        required: true,
        min: 0,
      },
      currency: {
        type: String,
        enum: ["VEs", "SVEs", "Tokens"],
        required: true,
      },
    },

    status: {
      type: String,
      enum: ["joined", "winner", "not_selected", "cancelled"],
      default: "joined",
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent the same user from joining the same giveaway twice
participationSchema.index(
  { user: 1, giveaway: 1 },
  { unique: true }
);

module.exports = mongoose.model("Participation", participationSchema);

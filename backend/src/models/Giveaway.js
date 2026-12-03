
const mongoose = require("mongoose");

const giveawaySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    prize: {
      name: {
        type: String,
        required: true,
      },
      value: {
        type: Number,
        required: true,
        min: 0,
      },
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

    totalSlots: {
      type: Number,
      required: true,
      min: 1,
    },

    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "upcoming", "active", "completed", "cancelled"],
      default: "draft",
    },

    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

giveawaySchema.index({ status: 1, endDate: 1 });

module.exports = mongoose.model("Giveaway", giveawaySchema);


const express = require("express");

const {
  createGiveaway,
  getAllGiveaways,
  getGiveawayById,
  updateGiveaway,
  deleteGiveaway,
} = require("../controllers/giveawayController");

const {
  protect,
  adminOnly,
} = require("../middleware/auth");

const router = express.Router();

// Get all giveaways
router.get("/", getAllGiveaways);

// Get giveaway by ID
router.get("/:id", getGiveawayById);

// Create giveaway (Admin only)
router.post("/", protect, adminOnly, createGiveaway);

// Update giveaway (Admin only)
router.put("/:id", protect, adminOnly, updateGiveaway);

// Delete giveaway (Admin only)
router.delete("/:id", protect, adminOnly, deleteGiveaway);
module.exports = router;

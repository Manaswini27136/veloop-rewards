
const express = require("express");

const {
  joinGiveaway,
  getMyParticipations,
} = require("../controllers/participationController");

const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/my", protect, getMyParticipations);

router.post("/:id/join", protect, joinGiveaway);

module.exports = router;

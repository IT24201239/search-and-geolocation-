const express = require("express");
const router = express.Router();
const { createFeedback, getFeedback } = require("../controllers/feedbackController");
const auth = require('../middleware/authMiddleware');
const adminAuth = require('../middleware/adminAuth');

router.post("/", auth, createFeedback);
router.get("/", adminAuth, getFeedback);

module.exports = router;

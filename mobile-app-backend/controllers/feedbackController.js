const Feedback = require("../models/Feedback");

exports.createFeedback = async (req, res) => {
  try {
    const { rating, message } = req.body;
    if (!rating || !message) {
      return res.status(400).json('Rating and message are required');
    }

    const feedback = await Feedback.create({
      userId: req.userId,
      rating,
      message
    });

    res.json(feedback);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

exports.getFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().populate('userId', '-password').sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

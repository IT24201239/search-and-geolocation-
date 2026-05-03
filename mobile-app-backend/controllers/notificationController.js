const Notification = require("../models/Notification");

// GET ALL for user
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// MARK AS READ
exports.markAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.userId, read: false }, { read: true });
    res.json("Notifications marked as read");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// HELPER to create notification (internal use). Errors are logged and re-thrown
// only in non-production so problems surface during dev/test.
exports.createNotification = async (userId, title, message, type) => {
  try {
    return await Notification.create({ userId, title, message, type });
  } catch (err) {
    console.error("Error creating notification:", err.message, { userId, type });
    if (process.env.NODE_ENV === "test") throw err;
  }
};

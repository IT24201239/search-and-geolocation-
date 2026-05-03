const Payment = require("../models/Payment");
const Booking = require("../models/Booking");

// CREATE PAYMENT (mock mode — no Stripe needed)
exports.createPayment = async (req, res) => {
  try {
    const { bookingId, amount, currency = "usd", method = "card" } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.touristId.toString() !== req.userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (!booking.adminApproved) {
      return res.status(400).json({ message: "Booking is not yet approved by admin" });
    }

    if (booking.paymentStatus === "Paid") {
      return res.status(400).json({ message: "Booking already paid" });
    }

    // Create payment record
    const reference = `WMT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const payment = await Payment.create({
      bookingId,
      touristId: req.userId,
      amount,
      currency,
      status:    "completed",
      method,
      reference
    });

    // Update booking payment status
    await Booking.findByIdAndUpdate(bookingId, {
      paymentStatus:    "Paid",
      paymentIntentId:  reference,
      status:           "Completed"
    });

    // Notify vendor
    const { createNotification } = require("./notificationController");
    await createNotification(
      booking.vendorId,
      "Payment Received! 💰",
      `Payment of $${amount} received for your service booking.`,
      "payment"
    );

    res.json({ success: true, payment, reference });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET PAYMENT HISTORY for a tourist
exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ touristId: req.userId })
      .populate("bookingId")
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  bookingId:   { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
  touristId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount:      { type: Number, required: true },
  currency:    { type: String, default: "usd" },
  status:      { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
  method:      { type: String, default: "card" },
  reference:   { type: String }
}, { timestamps: true });

module.exports = mongoose.model("Payment", paymentSchema);

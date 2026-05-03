const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  touristId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  vendorId:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  date:      { type: String, required: true },
  time:      { type: String, required: true },
  notes:     { type: String },
  status:    { type: String, enum: ["Pending", "Confirmed", "Cancelled", "Completed"], default: "Pending" },
  adminApproved: { type: Boolean, default: false },
  paymentStatus: { type: String, enum: ["Unpaid", "Paid"], default: "Unpaid" },
  paymentIntentId: { type: String },
  price:     { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);

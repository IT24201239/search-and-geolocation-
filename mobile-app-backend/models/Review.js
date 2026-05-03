const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  locationId: { type: mongoose.Schema.Types.ObjectId, ref: "Location" },
  vendorId:   { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  serviceId:  { type: mongoose.Schema.Types.ObjectId, ref: "Service" },
  rating:     { type: Number, min: 1, max: 5, required: true },
  title:      { type: String },
  comment:    { type: String },
  hidden:     { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Review", reviewSchema);
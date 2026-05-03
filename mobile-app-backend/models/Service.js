const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema({
  vendorId:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name:         { type: String, required: true },
  description:  { type: String },
  price:        { type: Number, required: true },
  category:     { type: String },
  duration:     { type: String },
  images:       [{ type: String }],
  tags:         [{ type: String }],
  maxSlots:     { type: Number, default: 10 },
  approved:     { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Service", serviceSchema);

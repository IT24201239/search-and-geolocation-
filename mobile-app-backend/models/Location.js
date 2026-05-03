const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  name: { type: String, required: true },
  description: { type: String },
  address: { type: String },
  latitude: Number,
  longitude: Number,
  geometry: {
    type: { type: String, enum: ['Point'] },
    coordinates: { type: [Number] }
  },
  photos: [{ type: String }],
  tags: [{ type: String }]
}, { timestamps: true });

locationSchema.index({ geometry: '2dsphere' });

module.exports = mongoose.model("Location", locationSchema);
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name:                { type: String, required: true },
  email:               { type: String, unique: true, required: true },
  password:            { type: String, required: true },
  role:                { type: String, enum: ["tourist", "guide", "admin", "vendor"], default: "tourist" },
  bio:                 { type: String },
  businessName:        { type: String },
  businessDescription: { type: String },
  phoneNumber:         { type: String },
  languages:           [{ type: String }],
  location:            { type: String },
  profileImage:        { type: String },
  geometry: {
    type:        { type: String, enum: ['Point'] },
    coordinates: { type: [Number] }
  },
  verified:            { type: Boolean, default: false },
  verificationStatus:  { type: String, enum: ['unverified', 'pending', 'verified'], default: 'unverified' },
  trustScore:          { type: Number, default: 0 }
}, { timestamps: true });

userSchema.index({ geometry: '2dsphere' });

module.exports = mongoose.model("User", userSchema);
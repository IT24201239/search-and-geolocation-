const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { createNotification } = require("./notificationController");

// REGISTER
exports.register = async (req, res) => {
  try {
    const {
      name, email, password, role, bio, languages, location, latitude, longitude,
      businessName, businessDescription, phoneNumber
    } = req.body;
    const hashed = await bcrypt.hash(password, 10);

    let geometry;
    if (latitude !== undefined && longitude !== undefined) {
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);
      if (isNaN(lat) || isNaN(lng)) return res.status(400).json("Invalid latitude or longitude format");
      if (lng < -180 || lng > 180)  return res.status(400).json("Longitude must be between -180 and 180");
      if (lat < -90  || lat > 90)   return res.status(400).json("Latitude must be between -90 and 90");
      geometry = { type: "Point", coordinates: [lng, lat] };
    }

    const assignedRole = role || "tourist";
    // Vendors start as 'pending' for admin verification
    const verificationStatus = assignedRole === "vendor" ? "pending" : "unverified";

    const user = await User.create({
      name,
      email,
      password: hashed,
      role: assignedRole,
      bio:                 bio                 || undefined,
      businessName:        businessName        || undefined,
      businessDescription: businessDescription || undefined,
      phoneNumber:         phoneNumber         || undefined,
      languages:           languages           || [],
      location:            location            || undefined,
      verificationStatus,
      ...(geometry && { geometry })
    });

    // Notify admins of new vendor registration
    if (assignedRole === "vendor") {
      const admins = await User.find({ role: "admin" }).select("_id");
      for (const admin of admins) {
        await createNotification(
          admin._id,
          "New Vendor Registered 🏪",
          `Vendor "${businessName || name}" just registered and is awaiting verification.`,
          "verification"
        );
      }
    }

    const userObj = user.toObject();
    delete userObj.password;

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user: userObj });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json("User not found");

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json("Wrong password");

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    const userObj = user.toObject();
    delete userObj.password;

    res.json({ token, user: userObj });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json(err.message);
  }
};

// GET ALL USERS
exports.getUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    const users = await User.find(filter).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// GET PENDING VENDORS (admin)
exports.getPendingVendors = async (req, res) => {
  try {
    const vendors = await User.find({ role: "vendor", verificationStatus: "pending" }).select("-password");
    res.json(vendors);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// GET ALL VENDORS (with verificationStatus filter)
exports.getAllVendors = async (req, res) => {
  try {
    const filter = { role: "vendor" };
    if (req.query.verificationStatus) filter.verificationStatus = req.query.verificationStatus;
    const vendors = await User.find(filter).select("-password");
    res.json(vendors);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// VERIFY VENDOR (admin)
exports.verifyVendor = async (req, res) => {
  try {
    const { action } = req.body; // "verify" or "reject"
    const verificationStatus = action === "verify" ? "verified" : "unverified";
    const verified = action === "verify";

    const vendor = await User.findByIdAndUpdate(
      req.params.id,
      { verificationStatus, verified },
      { new: true }
    ).select("-password");

    if (!vendor) return res.status(404).json({ message: "Vendor not found" });

    // Notify vendor
    await createNotification(
      vendor._id,
      verified ? "Account Verified! ✅" : "Verification Rejected",
      verified
        ? "Congratulations! Your vendor account has been verified by admin. You can now offer services."
        : "Your vendor verification was not approved. Please contact support.",
      "verification"
    );

    res.json(vendor);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// UPDATE USER
exports.updateUser = async (req, res) => {
  try {
    if (req.userRole !== "admin" && req.userId !== req.params.id) {
      return res.status(403).json("Forbidden: You can only update your own profile");
    }
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// DELETE USER
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json("User deleted");
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// GET CURRENT PROFILE
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) return res.status(404).json("User not found");
    res.json(user);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// GET VENDORS (geo-aware)
exports.getVendors = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 50000, location } = req.query;

    let query = { role: "vendor" };

    if (longitude && latitude) {
      const lng = parseFloat(longitude);
      const lat = parseFloat(latitude);
      if (!isNaN(lng) && !isNaN(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90) {
        query.geometry = {
          $near: {
            $geometry: { type: "Point", coordinates: [lng, lat] },
            $maxDistance: parseInt(maxDistance)
          }
        };
      }
    } else if (location) {
      query.location = new RegExp(location, "i");
    }

    const vendors = await User.find(query).select("-password");
    res.json(vendors);
  } catch (err) {
    console.error("GET VENDORS ERROR:", err);
    res.status(500).json({ error: "Spatial query failed. Ensure 2dsphere index exists.", details: err.message });
  }
};
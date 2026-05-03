const mongoose = require("mongoose");
const Location = require("../models/Location");

// CREATE location
exports.createLocation = async (req, res) => {
  try {
    const { name, description, address, latitude, longitude, photos, tags } = req.body;
    if (!name) return res.status(400).json('name is required');

    let geometry;
    if (latitude !== undefined && longitude !== undefined) {
      geometry = {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)]
      };
    }

    const location = await Location.create({
      userId: req.userId || req.body.userId,
      name,
      description,
      address,
      latitude,
      longitude,
      ...(geometry && { geometry }),
      photos: photos || [],
      tags: tags || []
    });

    res.json(location);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// GET all locations
exports.getLocations = async (req, res) => {
  try {
    const locations = await Location.find().populate("userId");
    res.json(locations);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// GET location by ID
exports.getLocationById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Location not found" });
    }
    const location = await Location.findById(id).populate("userId");
    if (!location) return res.status(404).json({ message: "Location not found" });
    res.json(location);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE location
exports.updateLocation = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.latitude !== undefined && updateData.longitude !== undefined) {
      updateData.geometry = {
        type: 'Point',
        coordinates: [parseFloat(updateData.longitude), parseFloat(updateData.latitude)]
      };
    }

    const location = await Location.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    res.json(location);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// DELETE location
exports.deleteLocation = async (req, res) => {
  try {
    await Location.findByIdAndDelete(req.params.id);
    res.json("Location deleted");
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// GET nearby locations
exports.getNearbyLocations = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 50000 } = req.query; // maxDistance in meters (50km default)
    if (!longitude || !latitude) {
      return res.status(400).json("Longitude and latitude are required");
    }

    const locations = await Location.find({
      geometry: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    }).populate("userId");

    res.json(locations);
  } catch (err) {
    console.error("NEARBY SEARCH ERROR:", err);
    res.status(500).json({ 
      error: "Spatial query failed. Ensure 2dsphere index exists.",
      details: err.message 
    });
  }
};

// GET general stats for Home screen
exports.getGeneralStats = async (req, res) => {
  try {
    const Location = require("../models/Location");
    const User = require("../models/User");
    const Review = require("../models/Review");

    const [placeCount, vendorCount, reviews] = await Promise.all([
      Location.countDocuments(),
      User.countDocuments({ role: 'vendor' }),
      Review.find().select('rating')
    ]);

    const avgRating = reviews.length > 0 
      ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1)
      : "4.5";

    res.json({
      places: placeCount,
      vendors: vendorCount,
      rating: avgRating
    });
  } catch (err) {
    res.status(500).json(err.message);
  }
};

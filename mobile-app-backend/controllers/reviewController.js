const Review = require("../models/Review");
const Booking = require("../models/Booking");
const mongoose = require("mongoose");

// CREATE — tourists may only review a vendor/service they actually booked and completed.
// Location reviews are always allowed (no booking required).
exports.createReview = async (req, res) => {
  try {
    const { locationId, vendorId, serviceId, rating, title, comment } = req.body;
    if ((!locationId && !vendorId && !serviceId) || rating === undefined) {
      return res.status(400).json({ message: "locationId, vendorId, or serviceId and rating required" });
    }

    if (locationId && !mongoose.Types.ObjectId.isValid(locationId)) {
      return res.status(400).json({ message: "Invalid locationId" });
    }
    if (vendorId && !mongoose.Types.ObjectId.isValid(vendorId)) {
      return res.status(400).json({ message: "Invalid vendorId" });
    }
    if (serviceId && !mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({ message: "Invalid serviceId" });
    }

    // Spec rule: reviews can only be submitted after using the service.
    // Admins can post on behalf and are exempt.
    if ((vendorId || serviceId) && req.userRole !== "admin") {
      const bookingFilter = {
        touristId: req.userId,
        status: { $in: ["Confirmed", "Completed"] },
      };
      if (serviceId) bookingFilter.serviceId = serviceId;
      else if (vendorId) bookingFilter.vendorId = vendorId;

      const used = await Booking.exists(bookingFilter);
      if (!used) {
        return res.status(403).json({
          message: "You can only review a service after a confirmed or completed booking.",
        });
      }
    }

    const review = await Review.create({
      userId: req.userId || req.body.userId,
      locationId: locationId || undefined,
      vendorId:   vendorId   || undefined,
      serviceId:  serviceId  || undefined,
      rating,
      title,
      comment
    });

    const populated = await Review.findById(review._id)
      .populate("userId",    "-password")
      .populate("locationId")
      .populate("vendorId",  "-password")
      .populate("serviceId");

    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET with filters (locationId, vendorId, serviceId, rating, hidden)
exports.getReviews = async (req, res) => {
  try {
    const filter = {};
    if (req.query.locationId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.locationId)) return res.json([]);
      filter.locationId = req.query.locationId;
    }
    if (req.query.vendorId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.vendorId)) return res.json([]);
      filter.vendorId = req.query.vendorId;
    }
    if (req.query.serviceId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.serviceId)) return res.json([]);
      filter.serviceId = req.query.serviceId;
    }
    if (req.query.rating) {
      filter.rating = parseInt(req.query.rating);
    }

    if (req.query.includeHidden === "true" && req.userRole === "admin") {
      // Allow admin to see all
    } else {
      filter.hidden = { $ne: true };
    }

    const reviews = await Review.find(filter)
      .populate("userId",    "-password")
      .populate("locationId")
      .populate("vendorId",  "-password")
      .populate("serviceId")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET RATING SUMMARY (distribution) for a location or vendor
exports.getRatingSummary = async (req, res) => {
  try {
    const filter = {};
    if (req.query.locationId) filter.locationId = req.query.locationId;
    if (req.query.vendorId)   filter.vendorId   = req.query.vendorId;
    if (req.query.serviceId)  filter.serviceId  = req.query.serviceId;
    filter.hidden = { $ne: true };

    const reviews = await Review.find(filter).select("rating");
    const total = reviews.length;
    const avg = total > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / total).toFixed(1) : 0;

    const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(r => { dist[r.rating] = (dist[r.rating] || 0) + 1; });

    res.json({ total, average: parseFloat(avg), distribution: dist });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE (admin hide/unhide or owner edit)
exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json("Review not found");

    if (req.userRole !== "admin" && review.userId.toString() !== req.userId) {
      return res.status(403).json("Forbidden");
    }

    const updated = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json("Review not found");

    if (req.userRole !== "admin" && review.userId.toString() !== req.userId) {
      return res.status(403).json("Forbidden");
    }

    await Review.findByIdAndDelete(req.params.id);
    res.json("Deleted");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
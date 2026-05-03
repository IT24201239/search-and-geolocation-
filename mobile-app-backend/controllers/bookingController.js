const Booking = require("../models/Booking");
const Service = require("../models/Service");
const { createNotification } = require("./notificationController");

// CREATE
exports.createBooking = async (req, res) => {
  try {
    const { serviceId, vendorId, date, time, notes, price } = req.body;

    // Check availability: count existing Pending/Confirmed bookings for same service+date
    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: "Service not found" });

    const existing = await Booking.countDocuments({
      serviceId,
      date,
      status: { $in: ["Pending", "Confirmed"] }
    });

    if (existing >= (service.maxSlots || 10)) {
      return res.status(409).json({ message: "No availability for this date. Please pick another date." });
    }

    const booking = await Booking.create({
      touristId: req.userId,
      vendorId,
      serviceId,
      date,
      time,
      notes: notes || "",
      price
    });

    // Notify vendor
    await createNotification(
      vendorId,
      "New Booking Received! 🎉",
      `A tourist has booked your service "${service.name}" for ${date}. Check your bookings.`,
      "booking"
    );

    // Notify all admins — fetch admin users
    const User = require("../models/User");
    const admins = await User.find({ role: "admin" }).select("_id");
    for (const admin of admins) {
      await createNotification(
        admin._id,
        "New Booking Awaiting Approval",
        `A new booking was made for "${service.name}". Please review and approve.`,
        "booking"
      );
    }

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CHECK AVAILABILITY
exports.checkAvailability = async (req, res) => {
  try {
    const { serviceId, date } = req.query;
    if (!serviceId || !date) return res.status(400).json({ message: "serviceId and date required" });

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: "Service not found" });

    const booked = await Booking.countDocuments({
      serviceId,
      date,
      status: { $in: ["Pending", "Confirmed"] }
    });

    const maxSlots = service.maxSlots || 10;
    const available = maxSlots - booked;

    res.json({ available: available > 0, slotsLeft: Math.max(0, available), maxSlots });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET Bookings (role-aware)
exports.getBookings = async (req, res) => {
  try {
    const filter = {};
    if (req.userRole === "vendor") {
      filter.vendorId = req.userId;
    } else if (req.userRole === "tourist") {
      filter.touristId = req.userId;
    }
    // Admin gets all; explicit query overrides
    if (req.query.touristId) filter.touristId = req.query.touristId;
    if (req.query.vendorId)  filter.vendorId  = req.query.vendorId;
    if (req.query.status)    filter.status     = req.query.status;
    if (req.query.adminApproved !== undefined) {
      filter.adminApproved = req.query.adminApproved === "true";
    }

    const bookings = await Booking.find(filter)
      .populate("touristId", "name email")
      .populate("vendorId",  "name businessName")
      .populate("serviceId", "name price")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE STATUS (vendor confirms/cancels)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("touristId", "name email")
     .populate("serviceId", "name");

    // Notify tourist when vendor confirms or cancels
    if (status === "Confirmed" || status === "Cancelled") {
      await createNotification(
        booking.touristId,
        status === "Confirmed" ? "Booking Confirmed! ✅" : "Booking Cancelled ❌",
        status === "Confirmed"
          ? `Your booking for "${updated.serviceId?.name}" has been confirmed by the vendor. Awaiting admin approval.`
          : `Your booking for "${updated.serviceId?.name}" was cancelled by the vendor.`,
        "booking"
      );
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ADMIN APPROVE BOOKING
exports.adminApproveBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("serviceId", "name")
      .populate("touristId", "name email");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { adminApproved: true, status: "Confirmed" },
      { new: true }
    );

    // Notify tourist
    await createNotification(
      booking.touristId._id,
      "Booking Approved! 🎉",
      `Your booking for "${booking.serviceId?.name}" has been approved by admin. You can now proceed with payment.`,
      "booking"
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// TOURIST CANCEL BOOKING
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.touristId.toString() !== req.userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (booking.status === "Completed") {
      return res.status(400).json({ message: "Cannot cancel a completed booking" });
    }

    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: "Cancelled" },
      { new: true }
    );

    // Notify vendor
    await createNotification(
      booking.vendorId,
      "Booking Cancelled",
      `A tourist has cancelled their booking.`,
      "booking"
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const Service = require("../models/Service");

// CREATE
exports.createService = async (req, res) => {
  try {
    const { name, description, price, category, duration, images, tags, maxSlots } = req.body;
    const service = await Service.create({
      vendorId:    req.userId,
      name,
      description,
      price:       parseFloat(price),
      category:    category || "",
      duration:    duration || "",
      images:      images   || [],
      tags:        tags     || [],
      maxSlots:    maxSlots ? parseInt(maxSlots) : 10
    });
    res.json(service);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET ALL (or by vendor)
exports.getServices = async (req, res) => {
  try {
    const filter = {};
    if (req.query.vendorId) filter.vendorId = req.query.vendorId;
    if (req.query.approvedOnly === "true") filter.approved = true;
    if (req.query.category) filter.category = new RegExp(req.query.category, "i");

    const services = await Service.find(filter)
      .populate("vendorId", "name businessName verified verificationStatus")
      .sort({ createdAt: -1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET BY ID
exports.getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate("vendorId", "name businessName verified verificationStatus location");
    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json(service);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE
exports.updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });
    if (service.vendorId.toString() !== req.userId && req.userRole !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    const updated = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE
exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });
    if (service.vendorId.toString() !== req.userId && req.userRole !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    await Service.findByIdAndDelete(req.params.id);
    res.json("Deleted");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ADMIN: APPROVE/REJECT
exports.approveService = async (req, res) => {
  try {
    const { approved } = req.body;
    const service = await Service.findByIdAndUpdate(req.params.id, { approved }, { new: true });
    res.json(service);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

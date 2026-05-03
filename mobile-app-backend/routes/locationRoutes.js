const router = require("express").Router();
const {
  createLocation,
  getLocations,
  getLocationById,
  updateLocation,
  deleteLocation,
  getNearbyLocations,
  getGeneralStats
} = require("../controllers/locationController");
const auth = require('../middleware/authMiddleware');
const adminAuth = require('../middleware/adminAuth');

router.post("/", adminAuth, createLocation);
router.get("/nearby", getNearbyLocations);
router.get("/stats/general", getGeneralStats);
router.get("/:id", getLocationById);
router.get("/", getLocations);
router.put("/:id", adminAuth, updateLocation);
router.delete("/:id", adminAuth, deleteLocation);

module.exports = router;
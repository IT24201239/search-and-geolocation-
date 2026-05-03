const router = require("express").Router();
const {
  createBooking,
  getBookings,
  updateBookingStatus,
  adminApproveBooking,
  cancelBooking,
  checkAvailability
} = require("../controllers/bookingController");
const auth      = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminAuth");

router.post("/",                        auth,      createBooking);
router.get("/",                         auth,      getBookings);
router.get("/check-availability",       auth,      checkAvailability);
router.put("/:id",                      auth,      updateBookingStatus);
router.put("/:id/admin-approve",        adminAuth, adminApproveBooking);
router.put("/:id/cancel",               auth,      cancelBooking);

module.exports = router;

const router = require("express").Router();
const { createPayment, getPayments } = require("../controllers/paymentController");
const auth = require("../middleware/authMiddleware");

router.post("/",  auth, createPayment);
router.get("/",   auth, getPayments);

module.exports = router;

const router = require("express").Router();
const { getReviews, createReview, updateReview, deleteReview, getRatingSummary } = require("../controllers/reviewController");
const auth         = require("../middleware/authMiddleware");
const optionalAuth = require("../middleware/optionalAuth");

router.get("/",           optionalAuth, getReviews);
router.get("/summary",    getRatingSummary);
router.post("/",          auth, createReview);
router.put("/:id",        auth, updateReview);
router.delete("/:id",     auth, deleteReview);

module.exports = router;

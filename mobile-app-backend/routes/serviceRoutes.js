const router = require("express").Router();
const {
  createService, getServices, getServiceById,
  updateService, deleteService, approveService
} = require("../controllers/serviceController");
const auth      = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminAuth");

router.get("/",           getServices);
router.get("/:id",        getServiceById);
router.post("/",          auth,      createService);
router.put("/:id",        auth,      updateService);
router.delete("/:id",     auth,      deleteService);
router.put("/:id/approve",adminAuth, approveService);

module.exports = router;

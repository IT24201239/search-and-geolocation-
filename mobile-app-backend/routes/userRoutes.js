const express = require("express");
const router  = express.Router();
const {
  register, login, getUsers, updateUser, deleteUser,
  getVendors, getProfile, getPendingVendors, getAllVendors, verifyVendor
} = require("../controllers/userController");

const auth      = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminAuth");

router.post("/register",              register);
router.post("/login",                 login);
router.get("/vendors",                getVendors);
router.get("/all-vendors",            adminAuth, getAllVendors);
router.get("/pending-vendors",        adminAuth, getPendingVendors);
router.get("/me",                     auth,      getProfile);
router.get("/",                       adminAuth, getUsers);
router.put("/:id",                    auth,      updateUser);
router.put("/:id/verify",             adminAuth, verifyVendor);
router.delete("/:id",                 adminAuth, deleteUser);

module.exports = router;

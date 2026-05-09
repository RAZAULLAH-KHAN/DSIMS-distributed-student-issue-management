const express = require("express");
const {
  registerStudent,
  registerAdmin,
  verifyEmail,
  loginUser
} = require("../controllers/auth.controller");

const router = express.Router();

router.post("/register", registerStudent);
router.post("/register-admin", registerAdmin);
router.get("/verify/:token", verifyEmail);
router.post("/login", loginUser);

module.exports = router;
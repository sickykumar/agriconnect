// routes/authRoutes.js
// These are the URLs for signing up and logging in.

const express = require("express");
const router = express.Router();
const {
  register,
  login,
  logout,
  getMe,
  changePassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/auth/register  -> create a new account
router.post("/register", register);

// POST /api/auth/login     -> log in to an existing account
router.post("/login", login);

// POST /api/auth/logout    -> log out (frontend should delete the token)
router.post("/logout", logout);

// GET /api/auth/me               -> get my profile (must be logged in)
router.get("/me", protect, getMe);

// PUT /api/auth/change-password  -> change my password (must be logged in)
router.put("/change-password", protect, changePassword);

module.exports = router;

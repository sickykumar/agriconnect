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
  getAllUsers,
  verifyFarmer,
  updateProfile,
  walletTopUp,
  forgotPassword,
} = require("../controllers/authController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

// POST /api/auth/register  -> create a new account
router.post("/register", register);

// POST /api/auth/login     -> log in to an existing account
router.post("/login", login);

// POST /api/auth/forgot-password -> send 5-minute temporary password
router.post("/forgot-password", forgotPassword);

// POST /api/auth/logout    -> log out (frontend should delete the token)
router.post("/logout", logout);

// GET /api/auth/me               -> get my profile (must be logged in)
router.get("/me", protect, getMe);

// PUT /api/auth/change-password  -> change my password (must be logged in)
router.put("/change-password", protect, changePassword);

// GET /api/auth/users            -> get all users (Admin only)
router.get("/users", protect, allowRoles("admin"), getAllUsers);

// PUT /api/auth/verify-farmer/:id -> verify/approve or reject farmer (Admin only)
router.put("/verify-farmer/:id", protect, allowRoles("admin"), verifyFarmer);

// PUT /api/auth/update-profile   -> update farmer or customer profile
router.put("/update-profile", protect, updateProfile);

// POST /api/auth/wallet-topup    -> add money to wallet
router.post("/wallet-topup", protect, walletTopUp);

module.exports = router;

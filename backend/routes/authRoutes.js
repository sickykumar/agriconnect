// routes/authRoutes.js
// These are the URLs for signing up and logging in.

const express = require("express");
const router = express.Router();
const { register, login, logout } = require("../controllers/authController");

// POST /api/auth/register  -> create a new account
router.post("/register", register);

// POST /api/auth/login     -> log in to an existing account
router.post("/login", login);

// POST /api/auth/logout    -> log out (frontend should delete the token)
router.post("/logout", logout);

module.exports = router;

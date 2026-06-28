// controllers/authController.js
// These functions handle signing up and logging in.

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Small helper to create a login token for a user.
function createToken(user) {
  // The token stores the user id and role. It expires in 7 days.
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// Register a new user (customer or farmer).
async function register(req, res) {
  try {
    const { name, email, password, role, phone } = req.body;

    // 1. Check the required fields are present
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    // 2. Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    // 3. Hash (scramble) the password so we never store it as plain text
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Create and save the new user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "customer",
      phone,
    });

    // 5. Send back a token and basic user info (never send the password)
    res.status(201).json({
      token: createToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Log in an existing user.
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // 1. Check the fields are present
    if (!email || !password) {
      return res.status(400).json({ message: "Please enter email and password" });
    }

    // 2. Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // 3. Compare the given password with the stored hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // 4. Send back a token and basic user info
    res.json({
      token: createToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Log out the user.
// Note: We use JWT, which is "stateless" - the server does not store sessions.
// So logging out simply means the FRONTEND should delete the saved token.
// This route just sends back a confirmation message.
async function logout(req, res) {
  res.json({ message: "Logged out successfully. Please remove the token on the client." });
}

// Get the logged-in user's profile.
// "protect" middleware already found the user and put it on req.user.
async function getMe(req, res) {
  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    phone: req.user.phone,
  });
}

// Change the logged-in user's password.
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Please enter both passwords" });
    }

    // We need the full user (with password) to check the current password
    const user = await User.findById(req.user._id);

    // Check the current password is correct
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is wrong" });
    }

    // Hash and save the new password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = { register, login, logout, getMe, changePassword };

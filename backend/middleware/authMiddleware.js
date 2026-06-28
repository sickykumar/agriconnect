// middleware/authMiddleware.js
// These functions run BEFORE a controller to check the user is allowed.

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// "protect" makes sure the user is logged in (has a valid token).
async function protect(req, res, next) {
  try {
    // The token is sent in the header like: "Authorization: Bearer <token>"
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not logged in" });
    }

    // Get just the token part (after the word "Bearer")
    const token = authHeader.split(" ")[1];

    // Check the token is valid and read the data inside it
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user and attach them to the request (so controllers can use it)
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next(); // everything is fine, move on to the controller
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

// "allowRoles" checks the user has one of the allowed roles.
// Example use: allowRoles("admin") or allowRoles("farmer", "admin")
function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You are not allowed to do this" });
    }
    next();
  };
}

module.exports = { protect, allowRoles };

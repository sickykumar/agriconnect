// routes/categoryRoutes.js
// URLs for categories.

const express = require("express");
const router = express.Router();
const {
  getCategories,
  createCategory,
  deleteCategory,
} = require("../controllers/categoryController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

// GET /api/categories            -> anyone can see categories
router.get("/", getCategories);

// POST /api/categories           -> only admins can create
router.post("/", protect, allowRoles("admin"), createCategory);

// DELETE /api/categories/:id     -> only admins can delete
router.delete("/:id", protect, allowRoles("admin"), deleteCategory);

module.exports = router;

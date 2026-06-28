// routes/productRoutes.js
// URLs for products.

const express = require("express");
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

// GET /api/products        -> anyone can see all products
router.get("/", getProducts);

// GET /api/products/:id    -> anyone can see one product
router.get("/:id", getProductById);

// POST /api/products       -> only farmers or admins can add
router.post("/", protect, allowRoles("farmer", "admin"), createProduct);

// PUT /api/products/:id    -> only farmers or admins can edit
router.put("/:id", protect, allowRoles("farmer", "admin"), updateProduct);

// DELETE /api/products/:id -> only farmers or admins can delete
router.delete("/:id", protect, allowRoles("farmer", "admin"), deleteProduct);

module.exports = router;

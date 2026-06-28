// routes/orderRoutes.js
// URLs for orders.

const express = require("express");
const router = express.Router();
const {
  placeOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

// POST /api/orders            -> a customer places an order
router.post("/", protect, allowRoles("customer"), placeOrder);

// GET /api/orders/my          -> the logged-in customer sees their own orders
router.get("/my", protect, getMyOrders);

// GET /api/orders             -> admin sees all orders
router.get("/", protect, allowRoles("admin"), getAllOrders);

// GET /api/orders/:id         -> view one order (owner or admin)
router.get("/:id", protect, getOrderById);

// PUT /api/orders/:id/status  -> admin updates the order status
router.put("/:id/status", protect, allowRoles("admin"), updateOrderStatus);

module.exports = router;

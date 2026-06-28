const express = require("express");
const router = express.Router();
const {
  requestWithdrawal,
  getMyWithdrawals,
  getAllWithdrawals,
  processWithdrawal,
} = require("../controllers/withdrawalController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

// POST /api/withdrawals     -> User requests a withdrawal (Farmer or Admin)
router.post("/", protect, allowRoles("farmer", "admin"), requestWithdrawal);

// GET /api/withdrawals/my   -> User views their own withdrawal history (Farmer or Admin)
router.get("/my", protect, allowRoles("farmer", "admin"), getMyWithdrawals);

// GET /api/withdrawals      -> Admin views all withdrawal requests
router.get("/", protect, allowRoles("admin"), getAllWithdrawals);

// PUT /api/withdrawals/:id  -> Admin approves or rejects a request
router.put("/:id", protect, allowRoles("admin"), processWithdrawal);

module.exports = router;

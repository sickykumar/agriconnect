// routes/reviewRoutes.js
// URLs for product reviews.

const express = require("express");
const router = express.Router();
const {
  getProductReviews,
  addReview,
} = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

// GET /api/reviews/:productId   -> see all reviews for a product
router.get("/:productId", getProductReviews);

// POST /api/reviews/:productId  -> add a review (must be logged in)
router.post("/:productId", protect, addReview);

module.exports = router;

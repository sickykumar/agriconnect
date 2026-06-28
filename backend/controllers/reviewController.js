// controllers/reviewController.js
// Functions to add and read product reviews.

const Review = require("../models/Review");

// Get all reviews for one product (anyone can view).
async function getProductReviews(req, res) {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate("user", "name")
      .sort({ createdAt: -1 }); // newest first

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Add a review to a product (must be logged in).
async function addReview(req, res) {
  try {
    const { rating, comment } = req.body;
    const productId = req.params.productId;

    if (!rating) {
      return res.status(400).json({ message: "Please give a rating" });
    }

    // Stop the same user reviewing the same product twice
    const existing = await Review.findOne({
      product: productId,
      user: req.user._id,
    });
    if (existing) {
      return res.status(400).json({ message: "You already reviewed this product" });
    }

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      rating,
      comment,
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = { getProductReviews, addReview };

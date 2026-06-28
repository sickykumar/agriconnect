// models/Product.js
// A product is something a farmer sells (e.g. Tomatoes, Organic Honey).

const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    // Link to the farmer (a User) who owns this product
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Link to the category this product belongs to
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0, // discount in percent
    },
    stock: {
      type: Number,
      default: 0,
    },
    unit: {
      type: String, // e.g. "kg", "litre", "dozen"
      default: "kg",
    },
    images: {
      type: [String], // a list of image URLs
      default: [],
    },
    isOrganic: {
      type: Boolean,
      default: false,
    },
    location: {
      type: String, // where the product comes from
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Product", productSchema);

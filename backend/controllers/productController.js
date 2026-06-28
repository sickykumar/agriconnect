// controllers/productController.js
// Functions to manage products.

const Product = require("../models/Product");

// Get all products (anyone can view).
// Supports optional filters in the URL, e.g. /api/products?category=<id>
async function getProducts(req, res) {
  try {
    // Build a simple filter object based on the query parameters
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.organic === "true") {
      filter.isOrganic = true;
    }

    const products = await Product.find(filter)
      .populate("farmer", "name") // include the farmer's name
      .populate("category", "name"); // include the category name

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Get one product by its id.
async function getProductById(req, res) {
  try {
    const product = await Product.findById(req.params.id)
      .populate("farmer", "name")
      .populate("category", "name");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Create a product (farmer or admin only).
// The logged-in farmer becomes the owner of the product.
async function createProduct(req, res) {
  try {
    // Check if farmer is approved by admin before letting them add products
    if (req.user.role === "farmer" && !req.user.isApproved) {
      return res.status(403).json({ message: "Your farmer profile is pending admin approval. You cannot list products yet." });
    }

    const { name, description, category, price, discount, stock, unit, images, isOrganic, location, harvestDate, weight, deliveryTime, returnPolicy } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ message: "Name, category and price are required" });
    }

    const product = await Product.create({
      name,
      description,
      category,
      price,
      discount,
      stock,
      unit,
      images,
      isOrganic,
      location,
      harvestDate,
      weight,
      deliveryTime,
      returnPolicy,
      farmer: req.user._id, // the logged-in user owns this product
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Update a product (only the farmer who owns it, or an admin).
async function updateProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check the user is the owner OR an admin
    const isOwner = product.farmer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only edit your own products" });
    }

    // Update only the fields that were sent
    const fields = ["name", "description", "category", "price", "discount", "stock", "unit", "images", "isOrganic", "location", "harvestDate", "weight", "deliveryTime", "returnPolicy"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Delete a product (only the owner farmer or an admin).
async function deleteProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const isOwner = product.farmer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only delete your own products" });
    }

    await product.deleteOne();
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};

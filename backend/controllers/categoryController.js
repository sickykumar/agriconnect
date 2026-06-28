// controllers/categoryController.js
// Functions to create and read categories.

const Category = require("../models/Category");

// Get all categories (anyone can view).
async function getCategories(req, res) {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Create a new category (admin only).
async function createCategory(req, res) {
  try {
    const { name, description, image } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const category = await Category.create({ name, description, image });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Delete a category by its id (admin only).
async function deleteCategory(req, res) {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json({ message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = { getCategories, createCategory, deleteCategory };

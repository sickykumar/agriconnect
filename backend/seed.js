// seed.js
// This script fills the database with some sample data so you can test the app.
//
// HOW TO RUN:
//   1. Make sure your .env file has a working MONGO_URI
//   2. Run:  node seed.js   (or: npm run seed)
//
// WARNING: This deletes existing users, categories, and products first,
// then adds fresh sample data.

const bcrypt = require("bcryptjs");
require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");

async function seed() {
  try {
    // 1. Connect to the database
    await connectDB();

    // 2. Clear old data (start fresh)
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    console.log("Old data cleared");

    // 3. Create an admin and a farmer.
    //    Both passwords are "123456" (hashed before saving).
    const hashedPassword = await bcrypt.hash("123456", 10);

    const admin = await User.create({
      name: "Admin User",
      email: "admin@agriconnect.com",
      password: hashedPassword,
      role: "admin",
      isApproved: true,
    });

    const farmer = await User.create({
      name: "Ramesh Farmer",
      email: "farmer@agriconnect.com",
      password: hashedPassword,
      role: "farmer",
      isApproved: true,
    });

    console.log("Users created (admin and farmer)");

    // 4. Create some categories
    const vegetables = await Category.create({
      name: "Vegetables",
      description: "Fresh farm vegetables",
    });
    const fruits = await Category.create({
      name: "Fruits",
      description: "Fresh seasonal fruits",
    });
    const organic = await Category.create({
      name: "Organic Foods",
      description: "Certified organic products",
    });

    console.log("Categories created");

    // 5. Create some products owned by the farmer
    await Product.create([
      {
        name: "Fresh Tomatoes",
        description: "Juicy red tomatoes straight from the farm",
        farmer: farmer._id,
        category: vegetables._id,
        price: 40,
        stock: 100,
        unit: "kg",
        location: "Nashik",
      },
      {
        name: "Organic Spinach",
        description: "Pesticide-free green spinach",
        farmer: farmer._id,
        category: organic._id,
        price: 30,
        stock: 50,
        unit: "kg",
        isOrganic: true,
        location: "Pune",
      },
      {
        name: "Alphonso Mangoes",
        description: "Sweet and famous Alphonso mangoes",
        farmer: farmer._id,
        category: fruits._id,
        price: 250,
        discount: 10,
        stock: 30,
        unit: "dozen",
        location: "Ratnagiri",
      },
    ]);

    console.log("Products created");
    console.log("");
    console.log("Seed complete! You can log in with:");
    console.log("  Admin  -> admin@agriconnect.com  / 123456");
    console.log("  Farmer -> farmer@agriconnect.com / 123456");

    process.exit(0); // stop the script when done
  } catch (error) {
    console.log("Seeding failed:", error.message);
    process.exit(1);
  }
}

seed();

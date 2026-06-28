// seed.js
// This script fills the database with some sample data so you can test the app.
//
// HOW TO RUN:
//   1. Make sure your .env file has a working MONGO_URI
//   2. Run:  node seed.js   (or: npm run seed)

const bcrypt = require("bcryptjs");
require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");
const Order = require("./models/Order");

async function seed() {
  try {
    // 1. Connect to the database
    await connectDB();

    // 2. Clear old data (start fresh)
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();
    console.log("Old data cleared");

    // 3. Create mock accounts (Admin, Farmer, Customer).
    const hashedPassword = await bcrypt.hash("123456", 10);

    const admin = await User.create({
      name: "Super Admin",
      email: "admin@agriconnect.com",
      password: hashedPassword,
      role: "admin",
      isApproved: true,
      phone: "+91 9876543210"
    });

    const farmer = await User.create({
      name: "Ramesh Kumar",
      email: "farmer@agriconnect.com",
      password: hashedPassword,
      role: "farmer",
      isApproved: true, // Already approved for testing
      phone: "+91 9988776655",
      farmName: "Green Valley Organic Farm",
      farmAddress: "Nashik Highway, Village Pimpalgaon, Maharashtra",
      bankAccount: "SBI A/C 30291029102",
      aadhaarNumber: "1234-5678-9012",
      panNumber: "ABCDE1234F",
      walletBalance: 2500
    });

    const pendingFarmer = await User.create({
      name: "Suresh Patil",
      email: "suresh@agriconnect.com",
      password: hashedPassword,
      role: "farmer",
      isApproved: false, // Pending admin approval
      phone: "+91 9123456789",
      farmName: "Sunrise Agro Farm",
      farmAddress: "Pune District, Indapur, Maharashtra",
      bankAccount: "HDFC A/C 98765432101",
      aadhaarNumber: "9876-5432-1098",
      panNumber: "XYZWR5678A",
      walletBalance: 0
    });

    const customer = await User.create({
      name: "Anjali Sharma",
      email: "customer@agriconnect.com",
      password: hashedPassword,
      role: "customer",
      phone: "+91 9000111222",
      walletBalance: 1500
    });

    console.log("Users created: admin, approved farmer, pending farmer, customer");

    // 4. Create some categories
    const vegetables = await Category.create({
      name: "Vegetables",
      description: "Fresh farm green vegetables"
    });
    const fruits = await Category.create({
      name: "Fruits",
      description: "Sweet and seasonal organic fruits"
    });
    const organicFoods = await Category.create({
      name: "Organic Foods",
      description: "Certified chemical-free foods"
    });
    const seedsAndFert = await Category.create({
      name: "Seeds & Fertilizers",
      description: "High-quality hybrid seeds and organic manure"
    });
    const grains = await Category.create({
      name: "Grains & Pulses",
      description: "Wheat, rice, and fresh farm lentils"
    });

    console.log("Categories created");

    // 5. Create some products owned by the farmer
    const productsData = [
      {
        name: "Fresh Red Tomatoes",
        description: "Juicy organic tomatoes sourced directly from the fields of Nashik. Pesticide-free and freshly plucked.",
        farmer: farmer._id,
        category: vegetables._id,
        price: 40,
        discount: 10, // 10% off
        stock: 120,
        unit: "kg",
        isOrganic: true,
        location: "Nashik, Maharashtra",
        harvestDate: new Date(),
        weight: 1,
        deliveryTime: "1-2 Days",
        returnPolicy: "Perishable item. No return unless damaged during transit.",
        averageRating: 4.5,
        numReviews: 24
      },
      {
        name: "Organic Spinach (Palak)",
        description: "Nutritious and clean spinach bundles. Rinsed with ozone water and packed under hygienic conditions.",
        farmer: farmer._id,
        category: vegetables._id,
        price: 25,
        discount: 0,
        stock: 60,
        unit: "bundle",
        isOrganic: true,
        location: "Pune, Maharashtra",
        harvestDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        weight: 0.5,
        deliveryTime: "1-2 Days",
        returnPolicy: "No return on fresh leaves.",
        averageRating: 4.8,
        numReviews: 12
      },
      {
        name: "Premium Alphonso Mangoes",
        description: "The king of mangoes, sweet and aromatic Alphonso direct from Devgad. Selected carefully for export quality.",
        farmer: farmer._id,
        category: fruits._id,
        price: 450,
        discount: 15,
        stock: 35,
        unit: "dozen",
        isOrganic: true,
        location: "Ratnagiri, Maharashtra",
        harvestDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        weight: 3,
        deliveryTime: "3-4 Days",
        returnPolicy: "Easy replacement within 24 hours of delivery if spoiled.",
        averageRating: 4.9,
        numReviews: 45
      },
      {
        name: "Kashmiri Apples",
        description: "Crispy and sweet red apples direct from Sopore orchards in Kashmir. High in fiber and loaded with antioxidants.",
        farmer: farmer._id,
        category: fruits._id,
        price: 180,
        discount: 5,
        stock: 80,
        unit: "kg",
        isOrganic: false,
        location: "Sopore, Kashmir",
        harvestDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        weight: 1,
        deliveryTime: "3-5 Days",
        returnPolicy: "Returnable if received bruised or raw.",
        averageRating: 4.2,
        numReviews: 18
      },
      {
        name: "Natural Forest Honey",
        description: "100% pure and unprocessed honey collected from wild bee hives in the dense forests of Western Ghats.",
        farmer: farmer._id,
        category: organicFoods._id,
        price: 320,
        discount: 8,
        stock: 50,
        unit: "bottle",
        isOrganic: true,
        location: "Western Ghats, Goa",
        harvestDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        weight: 0.5,
        deliveryTime: "2-4 Days",
        returnPolicy: "7 days return policy if seal is unopened.",
        averageRating: 4.7,
        numReviews: 30
      },
      {
        name: "Hybrid Tomato Seeds",
        description: "High-yield hybrid tomato seeds resistant to common pests and bacterial wilts. Best for kitchen gardens.",
        farmer: farmer._id,
        category: seedsAndFert._id,
        price: 80,
        discount: 0,
        stock: 200,
        unit: "packet",
        isOrganic: false,
        location: "Kalyan, Maharashtra",
        harvestDate: new Date(),
        weight: 0.1,
        deliveryTime: "3-5 Days",
        returnPolicy: "7 days easy refund if packed packet is returned.",
        averageRating: 4.0,
        numReviews: 8
      },
      {
        name: "Basmati Rice (Rozana)",
        description: "Long-grain aromatic basmati rice perfect for daily dishes. Aged for 12 months for extra fluffiness and flavor.",
        farmer: farmer._id,
        category: grains._id,
        price: 90,
        discount: 10,
        stock: 500,
        unit: "kg",
        isOrganic: false,
        location: "Karnal, Haryana",
        harvestDate: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000),
        weight: 1,
        deliveryTime: "2-4 Days",
        returnPolicy: "Returnable within 7 days of delivery if quality is not satisfactory.",
        averageRating: 4.6,
        numReviews: 54
      }
    ];

    await Product.create(productsData);
    console.log("Products created");

    console.log("");
    console.log("==============================================================");
    console.log("Seed complete! You can log in with:");
    console.log("  Admin    -> admin@agriconnect.com    / 123456");
    console.log("  Farmer   -> farmer@agriconnect.com   / 123456");
    console.log("  Suresh (Pending Farmer) -> suresh@agriconnect.com / 123456");
    console.log("  Customer -> customer@agriconnect.com / 123456");
    console.log("==============================================================");

    process.exit(0);
  } catch (error) {
    console.log("Seeding failed:", error.message);
    process.exit(1);
  }
}

seed();

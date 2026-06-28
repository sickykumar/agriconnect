// config/db.js
// This file connects our app to the MongoDB database.

const mongoose = require("mongoose");

// This function connects to MongoDB using the URL from the .env file.
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.log("MongoDB connection failed:", error.message);
    process.exit(1); // stop the app if we cannot connect
  }
}

module.exports = connectDB;

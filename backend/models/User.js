// models/User.js
// This model stores everyone who uses the app: customers, farmers, and admins.
// We use one User model and a "role" field to tell them apart (keeps it simple).

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true, // no two users can have the same email
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    // role decides what the user can do
    role: {
      type: String,
      enum: ["customer", "farmer", "admin"],
      default: "customer",
    },
    phone: {
      type: String,
    },
    // Farmers need to be approved by an admin before selling
    isApproved: {
      type: Boolean,
      default: false,
    },
    // Farmer specific details
    farmName: {
      type: String,
      default: "",
    },
    farmAddress: {
      type: String,
      default: "",
    },
    aadhaarNumber: {
      type: String,
      default: "",
    },
    panNumber: {
      type: String,
      default: "",
    },
    bankAccount: {
      type: String,
      default: "",
    },
    walletBalance: {
      type: Number,
      default: 0,
    },
    profileImage: {
      type: String,
      default: "",
    },
    isTempPassword: {
      type: Boolean,
      default: false,
    },
    tempPasswordExpires: {
      type: Date,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

module.exports = mongoose.model("User", userSchema);

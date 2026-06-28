// models/Order.js
// An order is created when a customer buys one or more products.

const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    // The customer (a User) who placed the order
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // The list of items in this order
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          default: 1,
        },
        price: {
          type: Number, // price of one item at the time of order
          required: true,
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
    // Where to deliver the order
    shippingAddress: {
      type: String,
      required: true,
    },
    // How the customer pays
    paymentMethod: {
      type: String,
      enum: ["cod", "online", "wallet"],
      default: "cod",
    },
    // The current stage of the order
    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "packed",
        "shipped",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "returned",
      ],
      default: "pending",
    },
    cashbackCredited: {
      type: Boolean,
      default: false,
    },
    cancelReason: {
      type: String,
      default: "",
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Order", orderSchema);

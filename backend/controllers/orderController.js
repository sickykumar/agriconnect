// controllers/orderController.js
// Functions to place and manage orders.

const Order = require("../models/Order");
const Product = require("../models/Product");

// Place a new order (customer only).
// The customer sends a list of items, a shipping address, and a payment method.
async function placeOrder(req, res) {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    // 1. Check we got some items and an address
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping address is required" });
    }

    // 2. Build the order items and calculate the total amount.
    //    We read the price from the database (not from the user) so it is correct.
    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: "A product in your cart was not found" });
      }

      const quantity = item.quantity || 1;

      // Check there is enough stock
      if (product.stock < quantity) {
        return res.status(400).json({ message: `Not enough stock for ${product.name}` });
      }

      orderItems.push({
        product: product._id,
        quantity: quantity,
        price: product.price,
      });

      totalAmount += product.price * quantity;

      // Reduce the stock for this product
      product.stock = product.stock - quantity;
      await product.save();
    }

    // 3. Create the order
    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod || "cod",
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Get the orders of the logged-in customer.
async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate("items.product", "name images")
      .sort({ createdAt: -1 }); // newest first

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Get one order by id (only the owner customer or an admin can view).
async function getOrderById(req, res) {
  try {
    const order = await Order.findById(req.params.id)
      .populate("items.product", "name images")
      .populate("customer", "name email");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const isOwner = order.customer._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "You cannot view this order" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Get all orders (admin only).
async function getAllOrders(req, res) {
  try {
    const orders = await Order.find()
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Update the status of an order (admin only).
async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};

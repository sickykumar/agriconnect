// controllers/orderController.js
// Functions to place and manage orders.

const Order = require("../models/Order");
const Product = require("../models/Product");
const emailService = require("../utils/emailService");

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

    // 3. Process according to payment method
    if (paymentMethod === "wallet") {
      const User = require("../models/User");
      const customer = await User.findById(req.user._id);

      if ((customer.walletBalance || 0) < totalAmount) {
        // Rollback stock since order failed
        for (const item of orderItems) {
          const product = await Product.findById(item.product);
          if (product) {
            product.stock = product.stock + item.quantity;
            await product.save();
          }
        }
        return res.status(400).json({ message: "Insufficient wallet balance" });
      }

      // Deduct wallet funds
      customer.walletBalance = (customer.walletBalance || 0) - totalAmount;
      await customer.save();

      const order = await Order.create({
        customer: req.user._id,
        items: orderItems,
        totalAmount,
        shippingAddress,
        paymentMethod: "wallet",
        isPaid: true,
      });

      // Send order confirmation + auto-reply (non-blocking)
      const populatedWallet = await Order.findById(order._id).populate("items.product", "name");
      emailService.sendOrderConfirmationEmail(req.user, populatedWallet).catch((e) =>
        console.error("Order confirmation email failed:", e.message)
      );
      emailService.sendAutoReply(req.user, "Your order was placed successfully on AgriConnect").catch((e) =>
        console.error("Auto-reply email failed:", e.message)
      );

      return res.status(201).json({ order, walletBalance: customer.walletBalance });
    }

    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod === "online" ? "online" : "cod",
    });

    if (paymentMethod === "online") {
      const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "inr",
              product_data: {
                name: "AgriConnect Produce Order Purchase",
                description: `Direct harvest items from local farms. Order ID: ${order._id}`,
              },
              unit_amount: Math.round(totalAmount * 100),
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/orders?session_id={CHECKOUT_SESSION_ID}&order_id=${order._id}`,
        cancel_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/checkout?payment=cancel`,
      });

      return res.status(201).json({ order, checkoutUrl: session.url });
    }

    // Send order confirmation for COD orders (non-blocking)
    const populatedCod = await Order.findById(order._id).populate("items.product", "name");
    emailService.sendOrderConfirmationEmail(req.user, populatedCod).catch((e) =>
      console.error("Order confirmation email failed:", e.message)
    );
    emailService.sendAutoReply(req.user, "Your order was placed successfully on AgriConnect").catch((e) =>
      console.error("Auto-reply email failed:", e.message)
    );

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

// Update the status of an order (admin, farmer, or customer cancellation).
async function updateOrderStatus(req, res) {
  try {
    const { status, cancelReason } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Allow admins, farmers who own items, or the customer owner cancelling a pending/accepted/packed order
    const isOwner = order.customer.toString() === req.user._id.toString();
    const isCustomerCancel = isOwner && status === "cancelled" && 
      (order.status === "pending" || order.status === "accepted" || order.status === "packed");

    // If the customer attempts to cancel but it is already shipped/delivered:
    if (isOwner && status === "cancelled" && !isCustomerCancel) {
      return res.status(400).json({ message: "This order has already been shipped and cannot be cancelled." });
    }

    const isAllowed = req.user.role === "admin" || req.user.role === "farmer" || isCustomerCancel;

    if (!isAllowed) {
      return res.status(403).json({ message: "Not authorized to update order status" });
    }

    // Save cancellation reason and process refunds if applicable
    if (status === "cancelled") {
      order.cancelReason = cancelReason || "No reason specified";

      // 1. Restock products
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock = product.stock + item.quantity;
          await product.save();
        }
      }

      // 2. Refund wallet payments back to customer's wallet balance
      var updatedWalletBalance;
      if (order.paymentMethod === "wallet" && order.isPaid) {
        const User = require("../models/User");
        const customer = await User.findById(order.customer);
        if (customer) {
          customer.walletBalance = (customer.walletBalance || 0) + order.totalAmount;
          await customer.save();
          updatedWalletBalance = customer.walletBalance;
        }
        order.isPaid = false;
      }
    }

    order.status = status;

    let payoutMessage = "";
    if (status === "delivered" && !order.cashbackCredited) {
      const User = require("../models/User");
      
      // 1. Admin Commission (10%)
      const admin = await User.findOne({ role: "admin" });
      const commission = Math.round(order.totalAmount * 0.10);
      if (admin) {
        admin.walletBalance = (admin.walletBalance || 0) + commission;
        await admin.save();
      }

      // 2. Farmer Profits (90%)
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product && product.farmer) {
          const farmer = await User.findById(product.farmer);
          if (farmer) {
            const itemTotal = item.price * item.quantity;
            const farmerShare = Math.round(itemTotal * 0.90);
            farmer.walletBalance = (farmer.walletBalance || 0) + farmerShare;
            await farmer.save();
          }
        }
      }

      // 3. Customer Cashback (5%)
      const customer = await User.findById(order.customer);
      const cashback = Math.round(order.totalAmount * 0.05);
      if (customer) {
        customer.walletBalance = (customer.walletBalance || 0) + cashback;
        await customer.save();
      }

      order.cashbackCredited = true;
      payoutMessage = `Order marked as delivered! Payouts settled: ₹${commission} to Admin (10%), farmer(s) credited (90%), and ₹${cashback} cashback added to customer's wallet (5%).`;
    }

    await order.save();

    // Send order status email to customer (non-blocking)
    const User = require("../models/User");
    const customer = await User.findById(order.customer).select("name email");
    if (customer) {
      emailService.sendOrderStatusEmail(customer, order, status).catch((e) =>
        console.error("Order status email failed:", e.message)
      );
      emailService.sendAutoReply(customer, `Your order status was updated to: ${status}`).catch((e) =>
        console.error("Auto-reply email failed:", e.message)
      );
    }

    if (payoutMessage) {
      return res.json({ message: payoutMessage, order, walletBalance: updatedWalletBalance });
    }
    res.json(updatedWalletBalance !== undefined ? { order, walletBalance: updatedWalletBalance } : order);
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Get orders containing the farmer's products (farmer or admin)
async function getFarmerOrders(req, res) {
  try {
    // 1. Find all products owned by this farmer
    const myProducts = await Product.find({ farmer: req.user._id });
    const productIds = myProducts.map((p) => p._id.toString());

    // 2. Find orders containing these products
    const orders = await Order.find({ "items.product": { $in: myProducts.map(p => p._id) } })
      .populate("items.product")
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch farmer orders" });
  }
}

// Verify Stripe payment status
async function verifyStripePayment(req, res) {
  try {
    const { sessionId, orderId } = req.body;
    if (!sessionId || !orderId) {
      return res.status(400).json({ message: "Missing sessionId or orderId" });
    }

    const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session && session.payment_status === "paid") {
      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      order.isPaid = true;
      await order.save();

      return res.json({ message: "Payment verified successfully", order });
    } else {
      return res.status(400).json({ message: "Payment was not completed successfully" });
    }
  } catch (error) {
    console.error("Stripe verification failed:", error);
    res.status(500).json({ message: "Stripe payment verification failed" });
  }
}

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  getFarmerOrders,
  verifyStripePayment,
};

// testEmail.js — Run with: node testEmail.js
// Sends one test email of each type to verify the email service is working.

require("dotenv").config();
const emailService = require("./utils/emailService");

const testUser = {
  name: "Sicky Kumar",
  email: process.env.EMAIL_USERNAME, // sends to yourself
  role: "farmer",
};

const testOrder = {
  _id: "TEST123456789ABC",
  items: [
    { product: { name: "Fresh Tomatoes" }, quantity: 2, price: 40 },
    { product: { name: "Organic Wheat" },  quantity: 1, price: 120 },
  ],
  totalAmount: 200,
  shippingAddress: "123 Farm Lane, Green Valley, Delhi - 110001",
  paymentMethod: "cod",
  cancelReason: null,
};

async function runTests() {
  console.log("\n🌿 AgriConnect Email Test Suite\n" + "─".repeat(40));

  try {
    console.log("\n[1/5] Sending AUTO-REPLY email...");
    await emailService.sendAutoReply(testUser, "Test action triggered from testEmail.js");
    console.log("      ✅ Auto-reply sent!");

    console.log("\n[2/5] Sending WELCOME email...");
    await emailService.sendWelcomeEmail(testUser);
    console.log("      ✅ Welcome email sent!");

    console.log("\n[3/5] Sending FORGOT PASSWORD email...");
    await emailService.sendForgotPasswordEmail(testUser, "ABC123");
    console.log("      ✅ Forgot password email sent!");

    console.log("\n[4/5] Sending ORDER CONFIRMATION email...");
    await emailService.sendOrderConfirmationEmail(testUser, testOrder);
    console.log("      ✅ Order confirmation email sent!");

    console.log("\n[5/5] Sending ORDER STATUS (delivered) email...");
    await emailService.sendOrderStatusEmail(testUser, testOrder, "delivered");
    console.log("      ✅ Order status email sent!");

    console.log("\n" + "─".repeat(40));
    console.log("🎉 All 5 test emails sent to:", testUser.email);
    console.log("   Check your inbox now!\n");
  } catch (err) {
    console.error("\n❌ Test failed:", err.message);
    console.error("   Full error:", err);
    process.exit(1);
  }
}

runTests();

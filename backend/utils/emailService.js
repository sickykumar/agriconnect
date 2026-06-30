// utils/emailService.js
// ─────────────────────────────────────────────────────────────
// Centralized AgriConnect email sender.
// Owns the nodemailer transporter (singleton, verified on startup).
// All HTML templates are imported from ./email.js
// ─────────────────────────────────────────────────────────────

const nodemailer = require("nodemailer");
const {
  buildAutoReply,
  buildWelcomeEmail,
  buildForgotPasswordEmail,
  buildOrderConfirmationEmail,
  buildOrderStatusEmail,
} = require("./email");

// ─────────────────────────────────────────────────────────────
// Singleton Transporter
// ─────────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD, // Use a Gmail App Password (16 chars)
  },
});

// Verify connection on server start — instantly shows any config error
transporter.verify((error) => {
  if (error) {
    console.error("❌ Email transporter error:", error.message);
  } else {
    console.log("✅ Email transporter is ready to send");
  }
});

// ─────────────────────────────────────────────────────────────
// Core Send Helper
// ─────────────────────────────────────────────────────────────
/**
 * Send an email using the shared transporter.
 * @param {string} to      – recipient address
 * @param {string} subject – email subject
 * @param {string} html    – full HTML content (from email.js builders)
 */
async function sendEmail(to, subject, html) {
  const info = await transporter.sendMail({
    from: `"AgriConnect 🌿" <${process.env.EMAIL_FROM}>`,
    to,
    subject,
    html,
  });
  console.log(`📧 Email sent → ${to} | ID: ${info.messageId}`);
  return info;
}

// ─────────────────────────────────────────────────────────────
// Public API — one function per email type
// ─────────────────────────────────────────────────────────────

/**
 * Instant auto-reply confirming any user-initiated action.
 * @param {object} user   – { name, email }
 * @param {string} action – e.g. "Password reset requested"
 */
async function sendAutoReply(user, action) {
  const { subject, html } = buildAutoReply(user, action);
  await sendEmail(user.email, subject, html);
}

/**
 * Welcome email sent on successful registration.
 * @param {object} user – { name, email, role }
 */
async function sendWelcomeEmail(user) {
  const { subject, html } = buildWelcomeEmail(user);
  await sendEmail(user.email, subject, html);
}

/**
 * Forgot-password email with temporary OTP code.
 * @param {object} user     – { name, email }
 * @param {string} tempPass – generated temporary password
 */
async function sendForgotPasswordEmail(user, tempPass) {
  const { subject, html } = buildForgotPasswordEmail(user, tempPass);
  await sendEmail(user.email, subject, html);
}

/**
 * Order confirmation email after a successful order placement.
 * @param {object} user  – { name, email }
 * @param {object} order – Mongoose Order document (items populated)
 */
async function sendOrderConfirmationEmail(user, order) {
  const { subject, html } = buildOrderConfirmationEmail(user, order);
  await sendEmail(user.email, subject, html);
}

/**
 * Order status update email whenever an order status changes.
 * @param {object} user      – { name, email }
 * @param {object} order     – Mongoose Order document
 * @param {string} newStatus – updated status string
 */
async function sendOrderStatusEmail(user, order, newStatus) {
  const { subject, html } = buildOrderStatusEmail(user, order, newStatus);
  await sendEmail(user.email, subject, html);
}

// ─────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────
module.exports = {
  sendEmail,
  sendAutoReply,
  sendWelcomeEmail,
  sendForgotPasswordEmail,
  sendOrderConfirmationEmail,
  sendOrderStatusEmail,
};

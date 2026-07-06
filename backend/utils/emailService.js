// utils/emailService.js
// ─────────────────────────────────────────────────────────────
// Centralized AgriConnect email sender.
// Supports both Brevo SMTP keys (xsmtpsib...) and REST API keys (xkeysib...)
// All HTML templates are imported from ./email.js
// ─────────────────────────────────────────────────────────────

const nodemailer = require("nodemailer");
const { BrevoClient } = require("@getbrevo/brevo");
const {
  buildAutoReply,
  buildWelcomeEmail,
  buildForgotPasswordEmail,
  buildOrderConfirmationEmail,
  buildOrderStatusEmail,
  buildNewsletterWelcomeEmail,
} = require("./email");

// Check Brevo key availability on startup
if (process.env.BRAVO_AGREECONNECT_KEY) {
  const isSmtpKey = process.env.BRAVO_AGREECONNECT_KEY.startsWith("xsmtpsib");
  console.log(`✅ Brevo configured in [${isSmtpKey ? "SMTP Relay Mode" : "SDK REST API Mode"}]`);
} else {
  console.warn("⚠️ Warning: BRAVO_AGREECONNECT_KEY is missing in .env. Emails will be logged locally.");
}

/**
 * Send an email using Brevo (SMTP or REST API SDK depending on key type).
 * @param {string} to      – recipient address
 * @param {string} subject – email subject
 * @param {string} html    – full HTML content (from email.js builders)
 */
async function sendEmail(to, subject, html) {
  const apiKey = (process.env.BRAVO_AGREECONNECT_KEY || "").trim();
  const fromEmail = process.env.EMAIL_FROM || "connect@sickykumar.in";

  if (!apiKey) {
    console.log(`\n--- 📧 [EMAIL LOCAL LOG FALLBACK] ---`);
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Message Preview: ${html.replace(/<[^>]*>/g, "").substring(0, 150)}...`);
    console.log(`--------------------------------------\n`);
    return { messageId: "local-log-id" };
  }

  // 1. SMTP Relay Key Mode (starts with xsmtpsib)
  if (apiKey.startsWith("xsmtpsib")) {
    try {
      const smtpUser = process.env.EMAIL_USERNAME || "connect@sickykumar.in";
      const transporter = nodemailer.createTransport({
        host: "smtp-relay.brevo.com",
        port: 587,
        auth: {
          user: smtpUser,
          pass: apiKey
        }
      });

      const info = await transporter.sendMail({
        from: `"AgriConnect 🌿" <${fromEmail}>`,
        to,
        subject,
        html
      });
      console.log(`📧 Email sent via Brevo SMTP Relay → ${to} | ID: ${info.messageId}`);
      return { messageId: info.messageId };
    } catch (error) {
      console.error(`❌ Brevo SMTP Relay failed to ${to}:`, error.message);
      return { success: false, error: error.message };
    }
  }

  // 2. REST API Key Mode (starts with xkeysib or general)
  try {
    const client = new BrevoClient({ apiKey });
    const response = await client.transactionalEmails.sendTransacEmail({
      sender: {
        name: "AgriConnect 🌿",
        email: fromEmail
      },
      to: [
        {
          email: to
        }
      ],
      subject: subject,
      htmlContent: html
    });

    console.log(`📧 Email sent via Brevo SDK → ${to} | ID: ${response.messageId}`);
    return { messageId: response.messageId };
  } catch (error) {
    console.error(`❌ Brevo SDK REST API failed to ${to}:`, error.response?.body || error.message);
    return { success: false, error: error.message };
  }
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

/**
 * Send the welcome email to a new newsletter subscriber.
 * @param {string} email - recipient email
 */
async function sendNewsletterWelcomeEmail(email) {
  const { subject, html } = buildNewsletterWelcomeEmail(email);
  await sendEmail(email, subject, html);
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
  sendNewsletterWelcomeEmail,
};

// utils/email.js
// ─────────────────────────────────────────────────────────────
// Pure HTML email template components for AgriConnect.
// Each builder returns { subject, html } — no sending logic here.
// ─────────────────────────────────────────────────────────────

const FRONTEND_URL  = process.env.FRONTEND_URL || "https://agriconnect-seven-sigma.vercel.app/";
const BRAND_GREEN   = "#16a34a";
const BRAND_DARK    = "#14532d";
const BRAND_LIGHT   = "#f0fdf4";
const BRAND_BORDER  = "#bbf7d0";

// ─────────────────────────────────────────────────────────────
// Layout Shell — wraps every email in the shared branded frame
// ─────────────────────────────────────────────────────────────
function emailShell(preheader, bodyContent) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AgriConnect</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">

  <!-- Hidden inbox preview text -->
  <div style="display:none;max-height:0;overflow:hidden;">${preheader}&nbsp;‌&nbsp;‌&nbsp;‌</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
         style="background-color:#f1f5f9;padding:32px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0"
               style="max-width:600px;width:100%;background:#ffffff;border-radius:20px;
                      overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.10);">

          <!-- ── Header ── -->
          <tr>
            <td style="background:linear-gradient(135deg,${BRAND_DARK} 0%,${BRAND_GREEN} 60%,#22c55e 100%);
                        padding:36px 40px 28px;text-align:center;">
              <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:50%;
                          width:64px;height:64px;line-height:64px;font-size:32px;margin-bottom:12px;">
                🌿
              </div>
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:800;letter-spacing:-0.5px;">
                AgriConnect
              </h1>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.80);font-size:13px;
                         letter-spacing:2px;text-transform:uppercase;font-weight:600;">
                Direct Farm Marketplace
              </p>
            </td>
          </tr>

          <!-- ── Body ── -->
          <tr>
            <td style="padding:36px 40px 28px;">
              ${bodyContent}
            </td>
          </tr>

          <!-- ── Divider ── -->
          <tr>
            <td style="padding:0 40px;">
              <hr style="border:none;border-top:1px solid #e2e8f0;margin:0;" />
            </td>
          </tr>

          <!-- ── Footer ── -->
          <tr>
            <td style="padding:24px 40px 32px;text-align:center;">
              <a href="${FRONTEND_URL}"
                 style="color:${BRAND_GREEN};text-decoration:none;font-weight:600;font-size:14px;">
                Visit AgriConnect →
              </a>
              <p style="margin:12px 0 0;color:#94a3b8;font-size:11px;line-height:1.6;">
                © ${new Date().getFullYear()} AgriConnect by Sicky Kumar. All rights reserved.<br/>
                You are receiving this email because you have an account on AgriConnect.<br/>
                <span style="color:#cbd5e1;">Automated message — please do not reply directly.</span>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}

// ─────────────────────────────────────────────────────────────
// UI Component Helpers (used inside templates)
// ─────────────────────────────────────────────────────────────

/** Large monospace OTP / password box */
function otpBox(code) {
  return `
    <div style="text-align:center;margin:28px 0;">
      <span style="display:inline-block;font-size:30px;font-weight:800;
                   font-family:'Courier New',monospace;background:${BRAND_LIGHT};
                   border:2px dashed ${BRAND_GREEN};color:${BRAND_DARK};
                   padding:14px 32px;border-radius:14px;letter-spacing:6px;">
        ${code}
      </span>
    </div>`;
}

/** Coloured status pill */
function statusBadge(status) {
  const map = {
    pending:   { bg: "#fef9c3", color: "#854d0e", label: "⏳ Pending"   },
    accepted:  { bg: "#dbeafe", color: "#1e40af", label: "✅ Accepted"  },
    packed:    { bg: "#ede9fe", color: "#5b21b6", label: "📦 Packed"    },
    shipped:   { bg: "#e0f2fe", color: "#0369a1", label: "🚚 Shipped"   },
    delivered: { bg: "#dcfce7", color: "#166534", label: "🎉 Delivered" },
    cancelled: { bg: "#fee2e2", color: "#991b1b", label: "❌ Cancelled" },
  };
  const s = map[status] || { bg: "#f1f5f9", color: "#475569", label: status };
  return `<span style="display:inline-block;background:${s.bg};color:${s.color};
                        font-weight:700;font-size:13px;padding:6px 16px;border-radius:100px;">
            ${s.label}
          </span>`;
}

/** Gradient CTA button */
function ctaButton(text, url) {
  return `
    <div style="text-align:center;margin:28px 0 8px;">
      <a href="${url}"
         style="display:inline-block;background:linear-gradient(135deg,${BRAND_DARK},${BRAND_GREEN});
                color:#ffffff;font-weight:700;font-size:15px;text-decoration:none;
                padding:14px 36px;border-radius:12px;letter-spacing:0.3px;
                box-shadow:0 4px 14px rgba(22,163,74,0.35);">
        ${text}
      </a>
    </div>`;
}

/** Left-bordered info / highlight box */
function infoBox(content) {
  return `
    <div style="background:${BRAND_LIGHT};border-left:4px solid ${BRAND_GREEN};
                border-radius:0 12px 12px 0;padding:16px 20px;margin:20px 0;
                font-size:14px;color:#374151;line-height:1.6;">
      ${content}
    </div>`;
}

// ─────────────────────────────────────────────────────────────
// Template 1 – Auto-Reply
// ─────────────────────────────────────────────────────────────
/**
 * @param {object} user   – { name, email }
 * @param {string} action – human-readable description of the action
 * @returns {{ subject: string, html: string }}
 */
function buildAutoReply(user, action) {
  const subject = `AgriConnect – Action Confirmed`;
  const body = `
    <p style="color:#374151;font-size:16px;line-height:1.7;">Hi <strong>${user.name}</strong>,</p>
    <p style="color:#374151;font-size:15px;line-height:1.7;">
      Thank you for using <strong>AgriConnect</strong>! We've received your request and can confirm
      that the following action was successfully processed:
    </p>
    ${infoBox(`<strong>✅ Action:</strong> ${action}`)}
    <p style="color:#374151;font-size:15px;line-height:1.7;">
      If you did not initiate this, please visit our website immediately.
    </p>
    ${ctaButton("Go to AgriConnect →", FRONTEND_URL)}
    <p style="color:#94a3b8;font-size:12px;margin-top:24px;">
      This is an automated confirmation. No reply is necessary.
    </p>`;
  return { subject, html: emailShell(action, body) };
}

// ─────────────────────────────────────────────────────────────
// Template 2 – Welcome Email
// ─────────────────────────────────────────────────────────────
/**
 * @param {object} user – { name, email, role }
 * @returns {{ subject: string, html: string }}
 */
function buildWelcomeEmail(user) {
  const subject   = "🌿 Welcome to AgriConnect – Your Farm-Fresh Journey Begins!";
  const roleLabel = user.role === "farmer" ? "Farmer Partner" : "Customer";
  const bullets   = user.role === "farmer"
    ? `<li>Complete your profile with farm details &amp; documents</li>
       <li>List your fresh produce for customers to discover</li>
       <li>Manage orders and track your earnings</li>
       <li>Withdraw profits directly to your bank account</li>`
    : `<li>Browse fresh farm products from verified local farmers</li>
       <li>Order directly — no middlemen, lower prices</li>
       <li>Track your orders in real-time</li>
       <li>Earn 5% cashback on every delivered order</li>`;

  const body = `
    <p style="color:#374151;font-size:16px;line-height:1.7;">Hello <strong>${user.name}</strong> 👋</p>
    <p style="color:#374151;font-size:15px;line-height:1.7;">
      Welcome to <strong>AgriConnect</strong> — India's AI-powered farm-to-table marketplace!
      Your account has been created successfully as a <strong>${roleLabel}</strong>.
    </p>

    <div style="background:linear-gradient(135deg,${BRAND_LIGHT},#ffffff);border:1px solid ${BRAND_BORDER};
                border-radius:16px;padding:24px;margin:24px 0;">
      <h3 style="margin:0 0 16px;color:${BRAND_DARK};font-size:16px;">🚀 What you can do now:</h3>
      <ul style="margin:0;padding-left:20px;color:#374151;font-size:14px;line-height:2.1;">
        ${bullets}
      </ul>
    </div>

    ${ctaButton("Start Exploring →", FRONTEND_URL)}

    <p style="color:#6b7280;font-size:13px;margin-top:16px;line-height:1.6;">
      Have questions? Visit our website anytime — we're always happy to help. 🌿
    </p>`;

  return { subject, html: emailShell("Welcome! Your AgriConnect account is ready.", body) };
}

// ─────────────────────────────────────────────────────────────
// Template 3 – Forgot Password
// ─────────────────────────────────────────────────────────────
/**
 * @param {object} user     – { name, email }
 * @param {string} tempPass – the generated temporary password
 * @returns {{ subject: string, html: string }}
 */
function buildForgotPasswordEmail(user, tempPass) {
  const subject = "🔐 AgriConnect – Your Temporary Password";
  const body = `
    <p style="color:#374151;font-size:16px;line-height:1.7;">Hello <strong>${user.name}</strong>,</p>
    <p style="color:#374151;font-size:15px;line-height:1.7;">
      We received a password reset request for your AgriConnect account.
      Use the temporary password below to log in:
    </p>

    ${otpBox(tempPass)}

    <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;
                padding:18px 20px;margin:20px 0;">
      <p style="margin:0;color:#c2410c;font-weight:700;font-size:14px;">⚠️ Security Rules:</p>
      <ul style="margin:10px 0 0;padding-left:20px;color:#7c2d12;font-size:13px;line-height:2;">
        <li>This code expires in exactly <strong>5 minutes</strong>.</li>
        <li>After logging in, go to <strong>Settings → Change Password</strong> immediately.</li>
        <li>Never share this code — AgriConnect will never ask for it.</li>
      </ul>
    </div>

    ${ctaButton("Login to AgriConnect →", FRONTEND_URL)}

    <p style="color:#94a3b8;font-size:12px;margin-top:20px;line-height:1.6;">
      If you did not request this reset, secure your email account immediately.
      This code expires automatically in 5 minutes.
    </p>`;

  return {
    subject,
    html: emailShell("Your temporary password is inside. Expires in 5 minutes.", body),
  };
}

// ─────────────────────────────────────────────────────────────
// Template 4 – Order Confirmation
// ─────────────────────────────────────────────────────────────
/**
 * @param {object} user  – { name, email }
 * @param {object} order – Mongoose order document (items populated)
 * @returns {{ subject: string, html: string }}
 */
function buildOrderConfirmationEmail(user, order) {
  const subject = `🛒 Order Confirmed – AgriConnect (#${String(order._id).slice(-6).toUpperCase()})`;

  const itemRows = (order.items || []).map((item) => {
    const name = item.product?.name || "Product";
    return `
      <tr>
        <td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;
                   color:#374151;font-size:14px;">${name}</td>
        <td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;
                   color:#374151;font-size:14px;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;
                   color:#374151;font-size:14px;text-align:right;">₹${item.price}</td>
      </tr>`;
  }).join("");

  const paymentLabel = {
    wallet: "💳 Wallet Balance",
    online: "💳 Online (Stripe)",
    cod:    "💵 Cash on Delivery",
  }[order.paymentMethod] || order.paymentMethod;

  const body = `
    <p style="color:#374151;font-size:16px;line-height:1.7;">Hi <strong>${user.name}</strong>! 🎉</p>
    <p style="color:#374151;font-size:15px;line-height:1.7;">
      Your order has been placed successfully! Here's your summary:
    </p>

    ${infoBox(`<strong>Order ID:</strong>
      <code style="font-family:monospace;background:#e5e7eb;padding:2px 8px;border-radius:4px;">
        ${order._id}
      </code>`)}

    <!-- Items Table -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
           style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;margin:20px 0;">
      <thead>
        <tr style="background:${BRAND_LIGHT};">
          <th style="padding:12px 16px;text-align:left;font-size:13px;
                     color:${BRAND_DARK};font-weight:700;">Item</th>
          <th style="padding:12px 16px;text-align:center;font-size:13px;
                     color:${BRAND_DARK};font-weight:700;">Qty</th>
          <th style="padding:12px 16px;text-align:right;font-size:13px;
                     color:${BRAND_DARK};font-weight:700;">Price</th>
        </tr>
      </thead>
      <tbody style="background:#ffffff;">
        ${itemRows}
        <tr style="background:${BRAND_LIGHT};">
          <td colspan="2" style="padding:14px 16px;font-weight:700;
                                  color:#111827;font-size:15px;">Total</td>
          <td style="padding:14px 16px;text-align:right;font-weight:800;
                     font-size:18px;color:${BRAND_GREEN};">₹${order.totalAmount}</td>
        </tr>
      </tbody>
    </table>

    ${infoBox(`<strong>📦 Shipping To:</strong><br/>${order.shippingAddress}`)}
    ${infoBox(`<strong>💳 Payment:</strong> ${paymentLabel}`)}

    ${ctaButton("Track Your Order →", `${FRONTEND_URL}orders`)}

    <p style="color:#6b7280;font-size:13px;margin-top:16px;">
      You will receive updates as your order progresses.
      Thank you for supporting local farmers! 🌾
    </p>`;

  return { subject, html: emailShell("Your AgriConnect order has been placed!", body) };
}

// ─────────────────────────────────────────────────────────────
// Template 5 – Order Status Update
// ─────────────────────────────────────────────────────────────
/**
 * @param {object} user      – { name, email }
 * @param {object} order     – Mongoose order document
 * @param {string} newStatus – the updated status string
 * @returns {{ subject: string, html: string }}
 */
function buildOrderStatusEmail(user, order, newStatus) {
  const statusInfo = {
    accepted:  {
      emoji: "✅", title: "Order Accepted!",
      msg: "Your order has been reviewed and accepted by the farmer. It will be packed and dispatched soon.",
    },
    packed:    {
      emoji: "📦", title: "Order Packed!",
      msg: "Your farm-fresh order is carefully packed and ready for dispatch. Stay tuned!",
    },
    shipped:   {
      emoji: "🚚", title: "Order Shipped!",
      msg: "Your order is on its way! Fresh produce dispatched and heading to your doorstep.",
    },
    delivered: {
      emoji: "🎉", title: "Order Delivered!",
      msg: "Your order has been delivered successfully. Enjoy your fresh produce! A 5% cashback has been added to your wallet.",
    },
    cancelled: {
      emoji: "❌", title: "Order Cancelled",
      msg: `Your order has been cancelled.${order.cancelReason ? ` Reason: <em>${order.cancelReason}</em>.` : ""} If paid via wallet, the amount has been refunded.`,
    },
  };

  const info    = statusInfo[newStatus] || { emoji: "📋", title: `Status: ${newStatus}`, msg: "Your order status has been updated." };
  const subject = `${info.emoji} ${info.title} – AgriConnect`;

  const cashbackBadge = newStatus === "delivered" ? `
    <div style="background:linear-gradient(135deg,#fefce8,#fff);border:1px solid #fde68a;
                border-radius:12px;padding:18px 20px;margin:16px 0;text-align:center;">
      <p style="margin:0;color:#92400e;font-size:15px;font-weight:700;">🎁 Cashback Credited!</p>
      <p style="margin:8px 0 0;color:#78350f;font-size:13px;">
        ₹${Math.round(order.totalAmount * 0.05)} (5%) has been added to your AgriConnect wallet.
      </p>
    </div>` : "";

  const body = `
    <p style="color:#374151;font-size:16px;line-height:1.7;">Hi <strong>${user.name}</strong>,</p>
    <p style="color:#374151;font-size:15px;line-height:1.7;">
      There's an update on your AgriConnect order:
    </p>

    <!-- Status Hero Card -->
    <div style="text-align:center;background:${BRAND_LIGHT};border-radius:16px;
                padding:28px;margin:24px 0;border:1px solid ${BRAND_BORDER};">
      <div style="font-size:48px;margin-bottom:12px;">${info.emoji}</div>
      <h2 style="margin:0 0 8px;color:${BRAND_DARK};font-size:22px;">${info.title}</h2>
      <div style="margin:12px 0;">${statusBadge(newStatus)}</div>
      <p style="margin:12px 0 0;color:#4b5563;font-size:14px;line-height:1.6;">${info.msg}</p>
    </div>

    ${infoBox(`<strong>Order ID:</strong>
      <code style="font-family:monospace;background:#e5e7eb;padding:2px 8px;border-radius:4px;">
        ${order._id}
      </code>
      &nbsp;|&nbsp; <strong>Total:</strong> ₹${order.totalAmount}`)}

    ${cashbackBadge}

    ${ctaButton("View My Orders →", `${FRONTEND_URL}orders`)}

    <p style="color:#6b7280;font-size:13px;margin-top:16px;">
      Thank you for supporting Indian farmers through AgriConnect! 🌾
    </p>`;

  return { subject, html: emailShell(`Your order is now: ${newStatus}`, body) };
}

// ─────────────────────────────────────────────────────────────
// Template 6 – Newsletter Welcome Email
// ─────────────────────────────────────────────────────────────
/**
 * @param {string} email – recipient address
 * @returns {{ subject: string, html: string }}
 */
function buildNewsletterWelcomeEmail(email) {
  const subject = "🌾 Welcome to AgriConnect Newsletter – Stay Freshly Informed!";
  const body = `
    <p style="color:#374151;font-size:16px;line-height:1.7;">Hello subscriber! 👋</p>
    <p style="color:#374151;font-size:15px;line-height:1.7;">
      Thank you for subscribing to the <strong>AgriConnect Weekly Newsletter</strong>! 
      You are now part of our community dedicated to fair trade agriculture, direct sourcing, and organic living.
    </p>

    <div style="background:linear-gradient(135deg,${BRAND_LIGHT},#ffffff);border:1px solid ${BRAND_BORDER};
                border-radius:16px;padding:24px;margin:24px 0;">
      <h3 style="margin:0 0 16px;color:${BRAND_DARK};font-size:16px;">🌱 Here's what you will receive:</h3>
      <ul style="margin:0;padding-left:20px;color:#374151;font-size:14px;line-height:2.1;">
        <li>⚡ <strong>Exclusive Discounts</strong>: Direct coupons on farm-fresh listings.</li>
        <li>🌾 <strong>Seasonal Reports</strong>: Know what's harvesting near you this month.</li>
        <li>📡 <strong>AgriTech Updates</strong>: Read about the latest AI, IoT, and crop sensors.</li>
        <li>🥦 <strong>Organic Tips</strong>: Clean, chemical-free gardening and health advice.</li>
      </ul>
    </div>

    ${ctaButton("Start Browsing Produce →", FRONTEND_URL)}

    <p style="color:#6b7280;font-size:13px;margin-top:16px;line-height:1.6;">
      Need anything? Reply to this email or visit our website's AgriBot helper anytime. Happy farming! 🌿
    </p>`;

  return { subject, html: emailShell("Welcome to the AgriConnect Weekly Newsletter!", body) };
}

// ─────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────
module.exports = {
  buildAutoReply,
  buildWelcomeEmail,
  buildForgotPasswordEmail,
  buildOrderConfirmationEmail,
  buildOrderStatusEmail,
  buildNewsletterWelcomeEmail,
};

// utils/smsService.js
// ─────────────────────────────────────────────────────────────
// SMS Notification Helper using Twilio REST API (dependency-free)
// With a persistent daily limit safeguard (Max 5 per day)
// ─────────────────────────────────────────────────────────────
const fs = require("fs");
const path = require("path");

/**
 * Checks and increments the daily SMS counter.
 * Persists count to backend/sms_limit.json
 * @returns {object} { allowed: boolean, count: number }
 */
function checkAndIncrementLimit() {
  const limitFilePath = path.join(__dirname, "../sms_limit.json");
  const currentHour = new Date().toISOString().split(":")[0]; // "YYYY-MM-DDTHH" format
  
  let limitData = { hour: currentHour, count: 0 };
  
  if (fs.existsSync(limitFilePath)) {
    try {
      const content = fs.readFileSync(limitFilePath, "utf8");
      const parsed = JSON.parse(content);
      // Reset count if it's a new hour
      if (parsed.hour === currentHour) {
        limitData = parsed;
      }
    } catch (e) {
      console.warn("⚠️ Failed to parse SMS limit file. Resetting counter.");
    }
  }
  
  if (limitData.count >= 5) {
    return { allowed: false, count: limitData.count };
  }
  
  // Increment counter and write to file
  limitData.count += 1;
  fs.writeFileSync(limitFilePath, JSON.stringify(limitData, null, 2), "utf8");
  return { allowed: true, count: limitData.count };
}

/**
 * Send an SMS to the farmer.
 * @param {string} toPhone - Recipient phone number (with country code, e.g. +91)
 * @param {string} body - SMS message body
 */
async function sendSMS(toPhone, body) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromPhone = process.env.TWILIO_PHONE_NUMBER;

  // Graceful Fallback if credentials are not configured
  if (!accountSid || !authToken || !fromPhone) {
    console.log(`\n--- 📱 [SMS LOCAL LOG FALLBACK] ---`);
    console.log(`To: ${toPhone}`);
    console.log(`Message: ${body}`);
    console.log(`------------------------------------\n`);
    return { success: true, localLog: true };
  }

  // Enforce Hourly SMS limit check (maximum 5 messages per hour)
  const limitCheck = checkAndIncrementLimit();
  if (!limitCheck.allowed) {
    const errorMsg = `Hourly SMS limit reached (5/5 messages sent in this hour). Skipping API call to prevent account credit depletion.`;
    console.warn(`⚠️ ${errorMsg}`);
    return { success: false, error: errorMsg, limitReached: true };
  }

  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const authString = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
    
    const params = new URLSearchParams();
    
    // Auto-format recipient number for WhatsApp (adding country code if missing)
    let formattedTo = toPhone.trim();
    if (!formattedTo.startsWith("whatsapp:")) {
      if (!formattedTo.startsWith("+")) {
        formattedTo = "+91" + formattedTo;
      }
      formattedTo = "whatsapp:" + formattedTo;
    }

    // Auto-format sender for WhatsApp
    let formattedFrom = fromPhone.trim();
    if (!formattedFrom.startsWith("whatsapp:")) {
      formattedFrom = "whatsapp:" + formattedFrom;
    }

    params.append("To", formattedTo.replace(/\s+/g, ""));
    params.append("From", formattedFrom.replace(/\s+/g, ""));
    params.append("Body", body);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${authString}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: params.toString()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send SMS via Twilio API");
    }

    console.log(`📱 SMS alert sent to ${toPhone} | SID: ${data.sid} | Hourly Count: ${limitCheck.count}/5`);
    return { success: true, sid: data.sid };
  } catch (error) {
    console.error("❌ SMS service failure:", error.message);
    return { success: false, error: error.message };
  }
}

module.exports = { sendSMS };

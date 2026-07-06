// controllers/advisoryController.js
// ─────────────────────────────────────────────────────────────
// Gemini AI Advisory Generator (with graceful mock fallbacks)
// ─────────────────────────────────────────────────────────────
const { sendSMS } = require("../utils/smsService");

/**
 * Generate custom agricultural recommendations using Gemini AI.
 * POST /api/advisory/generate
 * Body: { cropType, soilMoisture, weatherStatus }
 */
async function generateAdvisory(req, res) {
  try {
    const { cropType, soilMoisture, weatherStatus } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!cropType) {
      return res.status(400).json({ message: "Crop type is required" });
    }

    const moistureStr = soilMoisture || "45%";
    const weatherStr = weatherStatus || "Clear";

    // Graceful Fallback if Gemini API key is missing
    if (!apiKey) {
      console.log(`⚠️ Gemini API key missing. Returning mock advisory fallback for crop: ${cropType}`);
      const fallbackAdvisories = getFallbackAdvisory(cropType, moistureStr, weatherStr);
      return res.json({ advisories: fallbackAdvisories, isMock: true });
    }

    const prompt = `You are a professional agronomist. 
Generate 3 short, highly actionable farming recommendations (maximum 15 words each) for the crop: "${cropType}".
Context:
- Soil Moisture level: ${moistureStr}
- Weather advisory warning active: ${weatherStr}

Format your output STRICTLY as a raw JSON array of 3 strings. 
Do NOT include markdown formatting, code block wrappers (like \`\`\`json), or explanations. Return only the JSON array.
Example structure:
["Irrigation Recommended: Apply drip lines for 25 minutes.", "Fertilizer suggestion...", "Weed checks..."]`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    
    const requestBody = {
      contents: [{
        parts: [{ text: prompt }]
      }]
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();

    if (!response.ok) {
      console.warn("⚠️ Gemini REST API error, using static fallback.");
      return res.json({ advisories: getFallbackAdvisory(cropType, moistureStr, weatherStr), isMock: true });
    }

    let textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    
    // Clean response of any markdown formatting if present
    textResponse = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();

    try {
      const parsedAdvisories = JSON.parse(textResponse);
      if (Array.isArray(parsedAdvisories) && parsedAdvisories.length > 0) {
        return res.json({ advisories: parsedAdvisories, isMock: false });
      }
    } catch (e) {
      console.warn("⚠️ Failed to parse Gemini response as JSON. Cleaned Text:", textResponse);
    }

    // If parsing fails, fall back
    res.json({ advisories: getFallbackAdvisory(cropType, moistureStr, weatherStr), isMock: true });
  } catch (error) {
    console.error("❌ Gemini advisory controller error:", error.message);
    res.json({ advisories: getFallbackAdvisory(req.body.cropType || "wheat", "50%", "Clear"), isMock: true });
  }
}

// Fallback recommendations if Gemini offline or missing key
function getFallbackAdvisory(cropType, moisture, weather) {
  const normalizedCrop = cropType.toLowerCase();
  
  if (normalizedCrop.includes("tomato")) {
    return [
      `Drip Irrigation: Run lines for 40 mins due to ${moisture} moisture level.`,
      `Blight Protection: Spray copper fungicide if weather is humid or shows ${weather}.`,
      "Treillage Support: Check vine bindings before fruit cluster loading starts."
    ];
  } else if (normalizedCrop.includes("rice") || normalizedCrop.includes("paddy")) {
    return [
      `Maintain Water Level: Maintain 3cm standing water in fields. Current moisture is ${moisture}.`,
      "Inspect Whorls: Scout leaf margins for Brown Plant Hopper infestation signs.",
      "Top-Dressing: Apply final Nitrogen-Potash mix before grain filling starts."
    ];
  } else if (normalizedCrop.includes("potato")) {
    return [
      "Earthing Up: Mound soil hills around plants to prevent sunlight tuber exposure.",
      `Sprinkler Check: Irrigate potato beds lightly if moisture is below 45% (currently ${moisture}).`,
      `Disease scouting: Monitor underside leaves for Late Blight mold spots under ${weather} conditions.`
    ];
  } else if (normalizedCrop.includes("maize")) {
    return [
      `Watering Delay: Postpone irrigation as moisture is optimal (${moisture}).`,
      "Armyworm Scout: Inspect crop whorls for early-stage pest infestation signs.",
      "Earthing Operation: Hill rows to suppress weeds and anchor roots against wind."
    ];
  } else {
    // Default fallback (Wheat / general)
    return [
      `Moisture irrigation: Apply light field flooding. Moisture level is ${moisture}.`,
      `Nitrogen top-dressing: Broadcast Urea top-dressing at active tillering stage.`,
      `Weed mitigation: Hand-weed crop rows or apply selective herbicide to prevent choke.`
    ];
  }
}

/**
 * Dispatch critical notification SMS alerts.
 * POST /api/advisory/notify
 */
async function sendNotificationSMS(req, res) {
  try {
    const { phone, message } = req.body;
    if (!phone || !message) {
      return res.status(400).json({ message: "Phone and message are required" });
    }
    const smsResult = await sendSMS(phone, message);
    res.json({ success: true, smsResult });
  } catch (error) {
    console.error("❌ SMS controller error:", error.message);
    res.status(500).json({ message: error.message });
  }
}

/**
 * General AgriBot chat endpoint querying Google Gemini.
 * POST /api/advisory/chat
 * Body: { message }
 */
async function handleBotChat(req, res) {
  try {
    const { message } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    if (!apiKey) {
      console.log(`⚠️ Gemini API key missing. Using mock bot responses.`);
      return res.json({ response: getMockBotResponse(message) });
    }

    const systemInstruction = `You are AgriBot, the friendly, professional AI farming assistant for AgreeConnect. 
You help users with:
- Buying fresh crop produce on the marketplace.
- Farmer registration (registering as a farmer during signup, using the Farmer Dashboard to list crops).
- Delivery times (typically 1-2 days directly from farm to doorstep).
- Farm IoT and crop safety, irrigation, fertilizer recommendations, and weather hazards.
Keep your answers helpful, relatively concise, and structured in a farmer-friendly tone. Avoid long winded essays.`;

    const prompt = `${systemInstruction}\n\nUser: ${message}\nAgriBot:`;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });

    const data = await response.json();
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    
    if (textResponse) {
      return res.json({ response: textResponse.trim() });
    }
    
    res.json({ response: getMockBotResponse(message) });
  } catch (error) {
    console.error("❌ Bot chat error:", error.message);
    res.json({ response: getMockBotResponse(req.body.message) });
  }
}

// Scans original list of demo keywords as a fallback
function getMockBotResponse(message) {
  const text = message.toLowerCase();
  const responses = [
    { keywords: ["buy", "order", "purchase"], response: "To buy products, click on 'Add to Cart' on any crop. Then go to your Cart, click 'Checkout', and choose Cash on Delivery or Card payment!" },
    { keywords: ["sell", "farmer", "register farmer"], response: "Farmers can register by selecting the 'Farmer' role during registration. Once registered, log in to access your Farmer Dashboard to list products!" },
    { keywords: ["organic", "pesticide"], response: "Organic products are certified chemical-free! Look for the green 'Organic' badge on our products listed on the Home page." },
    { keywords: ["delivery", "time", "days"], response: "Most fresh crops are delivered directly from local farms within 1-2 days to ensure maximum freshness." },
    { keywords: ["price", "cheap", "cost"], response: "AgriConnect connects you directly to farmers, cutting out middlemen. This ensures farmers earn more while you get fresh products at lower costs." },
    { keywords: ["admin", "approval", "verify"], response: "Admin accounts can view all registered farmers and approve them. If you register a new farmer, log in as admin@agriconnect.com to approve them!" },
    { keywords: ["hello", "hi", "hey"], response: "Hello! I am AgriBot, your farming assistant. How can I help you today?" }
  ];

  for (const item of responses) {
    if (item.keywords.some(keyword => text.includes(keyword))) {
      return item.response;
    }
  }

  return "I'm sorry, I didn't quite get that. Try asking about 'buying crops', 'farmer registration', or 'delivery time'.";
}

async function subscribeNewsletter(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    const { sendNewsletterWelcomeEmail } = require("../utils/emailService");
    await sendNewsletterWelcomeEmail(email);
    res.json({ message: "Subscription successful! Welcome email sent." });
  } catch (error) {
    console.error("❌ Newsletter subscription error:", error.message);
    res.status(500).json({ message: "Failed to process newsletter subscription: " + error.message });
  }
}

module.exports = { generateAdvisory, sendNotificationSMS, handleBotChat, subscribeNewsletter };

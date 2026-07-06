# AgriConnect Complete Project Memory & Feature Reference

This document tracks the cumulative structural architecture, environment variables, APIs, features, and technology modules implemented in the AgriConnect application from start to today.

---

## 🛠️ 1. Core Technology Stack
* **Frontend**:
  * **Framework**: React.js configured with Vite & Bun package runner.
  * **Styling**: Tailwind CSS for responsive components, custom glassmorphic styling, and animations.
  * **Motion**: Framer Motion for smooth modal entries and slide transitions.
  * **Icons**: Lucide React.
  * **HTTP Client**: Axios configured with interceptors to handle JWT bearer tokens.
  * **UI Alerts**: React Hot Toast.
  * **Local Port**: `http://localhost:5173`
* **Backend**:
  * **Framework**: Node.js and Express.js REST API server.
  * **Database**: MongoDB (Mongoose ORM).
  * **File Uploads**: Multer middleware paired with Cloudinary API for cloud image storage.
  * **Security**: JWT (`jsonwebtoken`) for authorization and `bcryptjs` for secure password hashing.
  * **Local Port**: `http://localhost:5000`

---

## 🚀 2. Complete Features & User Flows

### A. Authentication & User Roles
* **Multi-Role Registration**: Supports `farmer`, `customer`, and `admin` sign-ups.
* **Farmer Verification Queue**: When a farmer registers, they are placed in a pending verification queue. They cannot list products until approved by the Admin.
* **Default Admin Credentials**: Log in as `admin@agriconnect.com` to manage, audit, and approve pending farmers.

### B. Farmer Dashboard (`/farmer`)
* **Manage Crops**: Complete CRUD (Create, Read, Update, Delete) capability for crop listings, including title, organic badge, stock quantity, pricing per kg, and descriptions.
* **Farm KYC Profile**: Farmers register their farm name, location address, GPS coordinates, and upload verification documents.
* **Order Payouts**: Farmers track pending and completed payouts. Payout balances can be requested for withdrawal directly to bank accounts.
* **Kisan Alerts (IoT Weather Warning Simulator)**:
  * Simulates critical weather conditions (Frost, Heat Wave, Heavy Rain, etc.).
  * Checks live soil moisture/sensor telemetry.
  * Automatically dispatches real-time WhatsApp hazard alerts to the farmer's registered number.
* **AI Crop Advisory Panel**:
  * Passes crop moisture, weather state, and temperature to Google Gemini.
  * Generates an actionable farming checklist for crop protection.

### C. Customer Marketplace (`/`)
* **Home Page**: Features search engine, organic crop filters, category selection, hot daily deals, recent additions, and local weather dashboards.
* **Live Farm Telemetry**: Placed on the Produce Details page. Customers can view live soil moisture, humidity, temperature, and sun exposure levels directly from the farm hosting the crop.
* **Shopping Cart**: Real-time pricing calculations, quantity updates, and discounts.
* **Multi-Method Checkout**:
  * **Cash on Delivery (COD)**.
  * **AgriConnect Wallet**: Secure in-app wallet balance payments.
  * **Online Card Payments**: Fully integrated with the **Stripe payment gateway**.
* **Cashback Rewards**: Customers receive 5% cashback automatically credited to their Wallet balance once an order is marked as "Delivered".
* **Order Tracker**: Track orders in real-time across states: *Pending ⏳, Accepted ✅, Packed 📦, Shipped 🚚, Delivered 🎉, Cancelled ❌*.

### D. Admin Dashboard (`/admin`)
* **Analytics Banner**: Audit total system users, transaction volumes, revenue metrics, and registered farmers.
* **Farmer Audit Board**: Verify and activate pending farmer KYC requests to list crops.

---

## 📧 3. Email Integration (Brevo SMTP & Nodemailer)
* **SMTP Host**: `smtp-relay.brevo.com` (Port 587)
* **SMTP Login Username**: `b10804001@smtp-brevo.com` (from Brevo settings)
* **SMTP Password**: Configured as the Brevo SMTP Key `xsmtpsib-...` in `BRAVO_AGREECONNECT_KEY`.
* **Sender Address**: `connect@sickykumar.in` (configured in `EMAIL_FROM`).
* **Dual Integration**: 
  * If the key starts with `xsmtpsib-...` (SMTP key), `emailService.js` routes all transactional emails via Nodemailer SMTP.
  * If the key starts with `xkeysib-...` (REST API key), `emailService.js` uses the `@getbrevo/brevo` SDK.
* **Covered Workflows**: User registration welcome, newsletter subscriptions, password OTP reset, order confirmations, and order status updates.

---

## 📱 4. Twilio WhatsApp Notification System
* **Channel Details**: 
  * **Sender**: `whatsapp:+14155238886` (Twilio Sandbox sender)
  * **Default Target**: `whatsapp:+919304490856`
* **Limiter Rule**: Enforces an **hourly limit of 5 messages** maximum per server session. Tracker state is saved locally in `backend/sms_limit.json` using the hourly slot key format `YYYY-MM-DDTHH`.
* **Phone Formatting**: Strip all internal spaces/whitespace from target phone numbers before dispatching to Twilio to prevent invalid phone layout errors.

---

## 🌦️ 5. OpenWeatherMap Analytics & Address Parsing
* **Telemetry Payload**: Retrieve feels-like temp, pressure, humidity, wind vectors, visibility index, and sunrise/sunset times.
* **UI Cards**: Styled in a glassmorphic 2x3 grid card with custom Lucide icon blocks. Placed in Farmer, Admin, and Customer Home dashboards.
* **Segmentation Fallback Loop**: To prevent "city not found" errors on full addresses (e.g. `"bandel, Hooghly, West Bengal 712123"`):
  1. Split address string by commas.
  2. Strip postal code digits.
  3. Sequentially attempt to fetch weather data for each segment (e.g. first `"bandel"`, then `"Hooghly"`) until OpenWeatherMap returns a successful response.

---

## 🤖 6. AgriBot Crop Assistant (Google Gemini AI)
* **API Key**: `GEMINI_API_KEY` in `backend/.env`.
* **Model**: `gemini-2.5-flash` via HTTP endpoints.
* **AgriBot Chat Controller**: Accessible via `POST /api/advisory/chat`. Returns custom, friendly agricultural assistance. Falls back to static keyword database if the key is missing.
* **UI Render spacing**: Standard message containers render with CSS class `whitespace-pre-wrap` to preserve bullet lists, double newlines, and indented formatting returned by the AI model.

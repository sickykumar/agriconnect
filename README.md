# AgriConnect - Farm Fresh Directly From Farmers 🌾

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-emerald?style=for-the-badge&logo=vercel)](https://agriconnect-seven-sigma.vercel.app/)

AgriConnect is a premium, startup-ready **Agriculture Marketplace Platform** designed to eliminate middlemen by connecting local farmers directly with shopping customers. 

This project is tailored specifically as a **college portfolio application** that showcases key full-stack engineering skills, including role-based access control, database relationships, visual analytics, responsive layout engineering, and mock payment gateway transactions.

---

## 🚀 Key Features

### 👤 Role-Based Portals & Dashboards
1. **Customer Portal**:
   - Explore fresh crop catalogs with location-based filtering, organic tag toggling, and client-side keyword search.
   - Dynamic Shopping Cart and billing summaries (GST calculations, shipping tier rates).
   - Custom Coupon inputs supporting mock validations (e.g. `FARMER10` for 10% off).
   - Simulated Checkout supporting Cash on Delivery (COD), Stripe card inputs, or Razorpay UPI payments.
   - Stepper-based Order Tracking that auto-polls the server in the background (real-time transition visualizer).
2. **Farmer Portal**:
   - Cultivate and manage crop listings (Publish new crop, update stock details, delete expired items).
   - visual **Monthly Earnings Analytics** using responsive Area Charts from Recharts.
   - **Order Dispatch Dashboard** to review customer shipping addresses and select tracking status milestones (packed, shipped, out for delivery).
   - **Farm Profile KYC Setup** to log details (Farm name, Aadhaar, PAN card, IFSC bank account credentials) and request cash settlement transfers from their wallet.
3. **Super Admin Console**:
   - **Farmer Verification Queue**: An administrative checkpoint where pending cultivators must be audited and approved before their crop listings are published.
   - Taxonomy Categories Manager (add, inspect, and remove crop categories).
   - Comprehensive system-wide registry listing all Customer and Farmer accounts.

### 🌟 Premium UI/UX Details
- **Glassmorphic Styling**: Elegant card layouts using translucent blurs and subtle borders.
- **Dark/Light Mode**: Smooth transitions between themes synchronized via React Context.
- **Framer Motion Animations**: Card hover scaling, loading skeleton indicators, and smooth modal fade-ins.
- **AI Crop Assistant (AgriBot)**: A floating interactive chatbot that answers queries about buying, registering, and shipping times.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Recharts.
- **Backend**: Node.js + Express.js, MongoDB + Mongoose.
- **Authentication**: JWT token-based authorization.
- **Database**: MongoDB Atlas or local MongoDB server.

---

## 📂 Project Structure

```text
agriconnect/
├── backend/                # Express API Backend
│   ├── config/             # DB settings
│   ├── controllers/        # Request handlers (auth, crops, orders)
│   ├── models/             # Database Schemas (User, Product, Order)
│   ├── routes/             # API Router endpoints
│   ├── seed.js             # High-fidelity DB seeding script
│   └── server.js           # Server initializer
│
└── frontend/               # React Vite Frontend
    ├── src/
    │   ├── api/            # Axios API config
    │   ├── components/     # UI elements (Navbar, Footer, ProductCard, Chatbot)
    │   ├── context/        # React state contexts (Auth, Cart, Theme)
    │   ├── pages/          # Dashboard panels and catalog views
    │   ├── App.jsx         # App router links
    │   └── main.jsx        # App mounting root with warning silencing
```

---

## 🔑 Test Credentials (Password: `123456`)

Run the database seed script to auto-generate the following testing accounts:
- **Super Admin**: `admin@agriconnect.com`
- **Approved Farmer**: `farmer@agriconnect.com`
- **Pending Farmer**: `suresh@agriconnect.com`
- **Shopping Customer**: `customer@agriconnect.com`

---

## 📝 Setup Instructions

Refer to individual folders for specific environment files and execution guidelines:
1. **Backend setup**: See the [backend/README.md](file:///d:/Ai%20Powered%2520Agriculture%2520App/agriconnect/backend/README.md)
2. **Frontend setup**: See the [frontend/README.md](file:///d:/Ai%20Powered%2520Agriculture%2520App/agriconnect/frontend/README.md)

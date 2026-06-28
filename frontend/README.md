# AgriConnect - React Frontend ⚛️

This is the premium React-based frontend of **AgriConnect**, built using React 19, Vite, and Tailwind CSS. It is optimized with transitions and responsive design patterns tailored for desktop, tablet, and mobile views.

---

## 🎨 Technical Highlights

- **Tailwind Glassmorphism**: Cards and headers style backdrop filters (`backdrop-blur-md bg-white/80`).
- **Interactive Graphs**: Recharts-based visual statistics for monthly farm sales volume in the Farmer Dashboard.
- **Framer Motion**: Smooth scroll transitions, crop hover animations, and pop-up modal dialogs.
- **Lucide Icons**: Crisp vector iconography that aligns cleanly in both Dark and Light mode.
- **AI Chatbot Component**: Floating AgriBot widget equipped with interactive FAQs and navigation support.
- **Auto-Poll Stepper**: Built-in 10s background interval to track packing/delivery changes without reloading.

---

## 📁 Source Folder Structure

```text
frontend/src/
├── api/             # Axios instance configuration, automatically attaching JWT tokens
├── components/      # UI components:
│   ├── AiChatbot.jsx      # Dynamic floating chatbot
│   ├── Navbar.jsx         # Header with dark mode toggle and cart badges
│   ├── ProductCard.jsx    # Card with discounts, organic badge, and scale transitions
│   ├── Reviews.jsx        # Customer review submission form and star counts
│   └── Layout.jsx         # Page wrapper carrying the global chatbot
├── context/         # React Context API instances:
│   ├── AuthContext.jsx    # Handles login sessions and auto-refreshes user profile database states
│   ├── CartContext.jsx    # Manages selected item array quantities
│   └── ThemeContext.jsx   # Listens to system themes and updates documentElement classes
└── pages/           # Dashboard views:
    ├── Home.jsx           # Landing marketplace catalog with filters
    ├── ProductDetails.jsx # Crop details tabs (descriptions, harvest dates, return policies)
    ├── Cart.jsx           # Billing receipt summary with coupon validations
    ├── Checkout.jsx       # Shipping form and Stripe/Razorpay payment modals
    ├── Orders.jsx         # Live customer stepper tracking and cancellation actions
    ├── FarmerDashboard.jsx# Area Charts (Recharts), crops list, bookings, and KYC forms
    └── AdminDashboard.jsx # Farmer approval queue list, category controller, and registry
```

---

## 🚀 Dev Setup Instructions

1. **Navigate to the frontend folder**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Verify the environment configuration**:
   Verify that a `.env` file exists and configures the backend connection address:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. **Launch development server**:
   ```bash
   npm run dev
   # OR: bun dev
   ```

   The app will run locally at `http://localhost:5173`. Make sure the backend server is running concurrently.

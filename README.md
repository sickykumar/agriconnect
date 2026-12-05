<div align="center">

# AgriConnect — Farm Fresh Directly From Farmers

**A full-stack MERN agriculture marketplace connecting local farmers directly with customers — featuring role-isolated dashboards, Recharts analytics, KYC verification, and AgriBot AI assistance.**

[![Live Demo](https://img.shields.io/badge/Live-Vercel_App-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://agriconnect-seven-sigma.vercel.app/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=black)](https://tailwindcss.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)

[**View Live Demo**](https://agriconnect-seven-sigma.vercel.app/) · [**Report Bug**](https://github.com/sickykumar/agriconnect/issues) · [**Request Feature**](https://github.com/sickykumar/agriconnect/issues)

</div>


<img width="1920" height="1020" alt="image" src="https://github.com/user-attachments/assets/5d7247c4-b3f2-48e5-a48e-4ffb0260d11c" />


<img width="1920" height="1020" alt="image" src="https://github.com/user-attachments/assets/5f62e189-0ca5-4465-9e47-7d18ca8c3994" />


<img width="1920" height="1020" alt="image" src="https://github.com/user-attachments/assets/d2f235b9-b438-428b-8429-fe9ea7beed33" />

---

## Key Features by Role

| Role | Capabilities |
| --- | --- |
| **Customer** | Browse fresh crops with location filtering, organic tags, and search; dynamic cart with GST & shipping breakdown; coupon support (`FARMER10`); simulated COD, Stripe & UPI checkout; live stepper order tracking |
| **Farmer** | Publish & manage crop listings and stock; track monthly earnings with interactive **Recharts** Area Charts; dispatch orders through tracking milestones (`packed` → `shipped` → `out for delivery`); Farm Profile KYC & wallet settlement requests |
| **Super Admin** | Audit and approve pending farmers in the verification queue before listings go live; manage crop categories; oversee all customer & farmer accounts |

---

## UI/UX & AI Highlights

- **Glassmorphic Design & Dark/Light Mode:** Translucent card surfaces with smooth React Context theme switching.
- **Motion & Loading States:** Framer Motion transitions, hover micro-interactions, and skeleton loaders.
- **AgriBot Assistant:** Interactive floating chatbot helping users with buying, registration, and shipping queries.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 5, React Router 6, Tailwind CSS 3, Framer Motion, Recharts, Lucide React, React Hot Toast, Axios |
| **Backend** | Node.js, Express 4, Mongoose 8, JWT, Bcryptjs, Multer, Cloudinary, Stripe, Nodemailer, Brevo |

---

## Project Structure

```text
agriconnect/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Auth, crops & order handlers
│   ├── models/          # Mongoose schemas (User, Product, Order)
│   ├── routes/          # Express REST API routes
│   ├── seed.js          # Database seeding script
│   └── server.js        # Backend entry point
└── frontend/
    └── src/
        ├── api/         # Axios API client
        ├── components/  # Navbar, Footer, ProductCard, Chatbot
        ├── context/     # Auth, Cart & Theme contexts
        ├── pages/       # Customer, Farmer & Super Admin dashboards
        ├── App.jsx      # Application routes
        └── main.jsx     # Entry point
```

---

## Quick Start (Local Development)

### 1. Clone the repository

```bash
git clone https://github.com/sickykumar/agriconnect.git
cd agriconnect
```

### 2. Backend setup

```bash
cd backend
npm install
npm run seed   # Optional: seeds demo accounts & sample crops
npm run dev
```

### 3. Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

For detailed folder-level configuration, see [backend/README.md](./backend/README.md) and [frontend/README.md](./frontend/README.md).

---

## Demo Accounts (Password: `123456`)

After running `npm run seed` in `backend/`:

| Role | Email |
| --- | --- |
| **Super Admin** | `admin@agriconnect.com` |
| **Approved Farmer** | `farmer@agriconnect.com` |
| **Pending Farmer** | `suresh@agriconnect.com` |
| **Customer** | `customer@agriconnect.com` |

---

## Author

Created by **[Sicky Kumar](https://sickykumar.in)** · Live Demo: **[agriconnect-seven-sigma.vercel.app](https://agriconnect-seven-sigma.vercel.app/)**

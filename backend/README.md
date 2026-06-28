# AgriConnect - Express API Backend 🟢

This is the backend REST API for **AgriConnect**, built using Node.js, Express.js, and MongoDB. It implements JWT role-based checks, handles order creation calculations, coordinates status updates, and stores cultivator KYC information.

---

## 🛠️ Tech Stack & Middleware

- **Runtime**: Node.js + Express.js.
- **Database**: MongoDB + Mongoose Object Modeler.
- **Security**: JWT-based stateless authentication, Bcrypt password hashing.
- **File Handling**: Multer upload config.

---

## 📁 Source Folder Structure

```text
backend/
├── config/        # Mongoose MongoDB connection initializer
├── controllers/   # Request-response logic handlers:
│   ├── authController.js    # Signups, logins, profile updates, verifications, and wallet topups
│   ├── productController.js # Crop listings (restricts additions to approved farmers only)
│   ├── orderController.js   # Customer checkout, farmer crop orders listing, and status updates
│   └── categoryController.js# Admin category taxonomy additions
├── models/        # Mongoose Schemas defining database collections:
│   ├── User.js              # Carries role definitions and farmer profile KYC properties
│   ├── Product.js           # Carries detailed crop specifications (harvest date, returns, weights)
│   ├── Order.js             # Carries item details, delivery location, and tracking stage flags
│   └── Category.js          # Carries crop listing category tags
├── middleware/    # Auth routers protecting endpoints via JWT signatures
├── routes/        # Router files linking URLs to controllers
└── seed.js        # High-fidelity DB seeding script with mock profiles and items
```

---

## 🔌 API Endpoints Reference

### 🔐 Authentication (`/api/auth`)
- `POST /register` - Create a Customer or Farmer account.
- `POST /login` - Sign in and receive JWT token + profile details.
- `GET /me` - Retrieve current logged-in user profile details (includes verification, KYC details, and wallet balance).
- `PUT /update-profile` - Update dynamic fields (mobile, farm address, KYC documents, bank details).
- `POST /wallet-topup` - Add mock funds directly to wallet balance (Customer/Farmer).
- `GET /users` - List all registered accounts (Admin only).
- `PUT /verify-farmer/:id` - Approve or revoke cultivator listing privileges (Admin only).

### 🏷️ Categories (`/api/categories`)
- `GET /` - List all catalog categories (Public).
- `POST /` - Add a crop category (Admin only).
- `DELETE /:id` - Remove a crop category (Admin only).

### 🌾 Products / Crop Listings (`/api/products`)
- `GET /` - Search crops (Public, support filters like `?category=<id>`).
- `GET /:id` - Retrieve specific crop details + related items (Public).
- `POST /` - Add a crop listing (Restricted to Approved Farmers/Admins).
- `PUT /:id` - Edit crop parameters (Restricted to Listing Owner/Admins).
- `DELETE /:id` - Remove crop listing (Restricted to Listing Owner/Admins).

### 📦 Bookings & Orders (`/api/orders`)
- `POST /` - Place crop booking (Customer only, validates stock limits).
- `GET /my` - List customer's booking logs (Customer only).
- `GET /farmer` - List bookings containing crops belonging to the farmer (Farmer/Admin only).
- `GET /:id` - Inspect single booking details (Customer Owner/Admin only).
- `PUT /:id/status` - Transition tracking stage (Admin, Farmer, or Customer cancellation if pending).

---

## 🚀 Dev Setup Instructions

1. **Navigate to the backend folder**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment parameters**:
   Verify that a `.env` file exists with database coordinates:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://...  # MongoDB connection string
   JWT_SECRET=this_is_a_long_random_string
   ```

4. **Populate database with seed datasets**:
   ```bash
   npm run seed
   ```

5. **Start server in development mode**:
   ```bash
   npm run dev
   # OR: npm start
   ```

   The backend will start listening at `http://localhost:5000`. You can inspect raw status at `http://localhost:5000/`.

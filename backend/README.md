# AgriConnect Backend

Backend API for AgriConnect - Farm Fresh Directly From Farmers.

## Tech Stack

- Node.js + Express.js
- MongoDB + Mongoose
- JWT for authentication
- bcryptjs for password hashing

## Getting Started

1. Go into the backend folder:

   ```bash
   cd backend
   ```

2. Install the packages:

   ```bash
   npm install
   ```

3. Create your environment file by copying the example:

   ```bash
   cp .env.example .env
   ```

   Then open `.env` and fill in your values (MongoDB URL, JWT secret, etc).

4. Add sample data (optional but recommended):

   ```bash
   npm run seed
   ```

5. Start the server in development mode (auto-restarts when you save):

   ```bash
   npm run dev
   ```

   Or start it normally:

   ```bash
   npm start
   ```

6. Open your browser at `http://localhost:5000` and you should see:

   ```json
   { "message": "AgriConnect backend is running" }
   ```

## Sample Login Accounts (after running the seed script)

Password for both: `123456`

- Admin  -> `admin@agriconnect.com`
- Farmer -> `farmer@agriconnect.com`

## API Endpoints

### Auth
- `POST /api/auth/register` - create an account
- `POST /api/auth/login` - log in

### Categories
- `GET /api/categories` - list categories (public)
- `POST /api/categories` - create (admin)
- `DELETE /api/categories/:id` - delete (admin)

### Products
- `GET /api/products` - list products (public, filters: `?category=<id>`, `?organic=true`)
- `GET /api/products/:id` - one product (public)
- `POST /api/products` - create (farmer/admin)
- `PUT /api/products/:id` - update (owner farmer/admin)
- `DELETE /api/products/:id` - delete (owner farmer/admin)

### Orders
- `POST /api/orders` - place an order (customer)
- `GET /api/orders/my` - my orders (logged-in)
- `GET /api/orders/:id` - one order (owner/admin)
- `GET /api/orders` - all orders (admin)
- `PUT /api/orders/:id/status` - update status (admin)

## Folder Structure

```
backend/
  config/        Database connection and other config
  controllers/   Functions that handle the logic for each route
  models/        Mongoose database models (schemas)
  routes/        API routes (URLs)
  middleware/    Functions that run before controllers (e.g. auth)
  seed.js        Script to add sample data
  server.js      Main entry point that starts the server
```

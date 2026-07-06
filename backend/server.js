// server.js
// This is the main file that starts our backend server.

// 1. Import the packages we need
const express = require("express");
const cors = require("cors");
require("dotenv").config(); // load variables from the .env file

const connectDB = require("./config/db");

// 2. Connect to the MongoDB database
connectDB();

// 3. Create the Express app
const app = express();

// 4. Middleware (these run on every request)
app.use(cors()); // allow the frontend to talk to this backend
app.use(express.json()); // read JSON data sent in requests

// 5. A simple test route to check the server is working
app.get("/", (req, res) => {
  res.json({ message: "AgriConnect backend is running" });
});

// 6. Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/categories", require("./routes/categoryRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/reviews", require("./routes/reviewRoutes"));
app.use("/api/upload", require("./routes/uploadRoutes"));
app.use("/api/withdrawals", require("./routes/withdrawalRoutes"));
app.use("/api/weather", require("./routes/weatherRoutes"));
app.use("/api/advisory", require("./routes/advisoryRoutes"));

// 7. Start the server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

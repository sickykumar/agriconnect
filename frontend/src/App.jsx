// src/App.jsx
// This sets up the pages (routes) of the app.

import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";

function App() {
  return (
    <Routes>
      {/* The home page (with navbar via Layout) */}
      <Route
        path="/"
        element={
          <Layout>
            <Home />
          </Layout>
        }
      />

      {/* Product details page */}
      <Route
        path="/products/:id"
        element={
          <Layout>
            <ProductDetails />
          </Layout>
        }
      />

      {/* Cart page */}
      <Route
        path="/cart"
        element={
          <Layout>
            <Cart />
          </Layout>
        }
      />

      {/* Auth pages (no navbar - they are full-screen forms) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default App;

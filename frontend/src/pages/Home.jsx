// src/pages/Home.jsx
// The home page. It shows a hero section and a list of products
// loaded from the backend.

import { useEffect, useState } from "react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";

function Home() {
  // products = the list from the backend
  // loading  = true while we are fetching
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load the products once when the page opens
  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await api.get("/products");
        setProducts(res.data);
      } catch (error) {
        // If it fails we just show an empty list
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  return (
    <div>
      {/* Hero section */}
      <div className="bg-white rounded-3xl shadow-md p-10 text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-brand-dark">
          Farm Fresh Directly From Farmers
        </h1>
        <p className="mt-3 text-gray-600">
          Buy fresh vegetables, fruits, and organic products at fair prices.
        </p>
      </div>

      {/* Product list */}
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Fresh Products
      </h2>

      {loading ? (
        <Loader />
      ) : products.length === 0 ? (
        <EmptyState message="No products available yet. Check back soon!" />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;

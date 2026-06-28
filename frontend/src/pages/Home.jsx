// src/pages/Home.jsx
// The home page. It shows a hero section, a search bar, a category filter,
// and a list of products loaded from the backend.

import { useEffect, useState } from "react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters chosen by the user
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Load the categories once when the page opens
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.get("/categories");
        setCategories(res.data);
      } catch (error) {
        setCategories([]);
      }
    }
    loadCategories();
  }, []);

  // Load products. Runs again whenever the selected category changes,
  // because the backend can filter by category for us.
  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      try {
        // Build the URL with the category filter if one is chosen
        const url = selectedCategory
          ? `/products?category=${selectedCategory}`
          : "/products";
        const res = await api.get(url);
        setProducts(res.data);
      } catch (error) {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, [selectedCategory]);

  // Filter by the search text on the client side (by product name)
  const visibleProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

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

      {/* Search and category filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand"
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Product list */}
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Fresh Products
      </h2>

      {loading ? (
        <Loader />
      ) : visibleProducts.length === 0 ? (
        <EmptyState message="No products match your search." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;

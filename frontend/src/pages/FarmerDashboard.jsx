// src/pages/FarmerDashboard.jsx
// A farmer can see their own products, add a new product, and delete one.

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";

function FarmerDashboard() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // The new-product form
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    discount: "",
    stock: "",
    unit: "kg",
    location: "",
    isOrganic: false,
  });
  const [saving, setSaving] = useState(false);

  // Load this farmer's products and the list of categories
  async function loadData() {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
      ]);

      // Keep only the products that belong to this farmer
      const myProducts = productsRes.data.filter(
        (p) => p.farmer && p.farmer._id === user.id
      );

      setProducts(myProducts);
      setCategories(categoriesRes.data);
    } catch (error) {
      toast.error("Could not load your products");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update one field of the form
  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  // Add a new product
  async function handleAddProduct(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/products", {
        ...form,
        price: Number(form.price),
        discount: Number(form.discount) || 0,
        stock: Number(form.stock),
      });
      toast.success("Product added");

      // Reset the form and reload the list
      setForm({
        name: "",
        description: "",
        category: "",
        price: "",
        discount: "",
        stock: "",
        unit: "kg",
        location: "",
        isOrganic: false,
      });
      loadData();
    } catch (error) {
      const message = error.response?.data?.message || "Could not add product";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  // Delete a product
  async function handleDelete(productId) {
    try {
      await api.delete(`/products/${productId}`);
      toast.success("Product deleted");
      setProducts((current) => current.filter((p) => p._id !== productId));
    } catch (error) {
      toast.error("Could not delete product");
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Left: add product form */}
      <form
        onSubmit={handleAddProduct}
        className="bg-white rounded-2xl shadow-md p-6 h-fit"
      >
        <h1 className="text-xl font-semibold text-gray-800 mb-4">
          Add a Product
        </h1>

        <label className="block mb-1 text-sm text-gray-700">Name</label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
        />

        <label className="block mb-1 text-sm text-gray-700">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows="2"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
        />

        <label className="block mb-1 text-sm text-gray-700">Category</label>
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
        >
          <option value="">Select a category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block mb-1 text-sm text-gray-700">Price</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
            />
          </div>
          <div>
            <label className="block mb-1 text-sm text-gray-700">Stock</label>
            <input
              type="number"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block mb-1 text-sm text-gray-700">Unit</label>
            <input
              name="unit"
              value={form.unit}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
            />
          </div>
          <div>
            <label className="block mb-1 text-sm text-gray-700">Discount (%)</label>
            <input
              type="number"
              name="discount"
              value={form.discount}
              onChange={handleChange}
              min="0"
              max="100"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
            />
          </div>
        </div>

        <label className="block mb-1 text-sm text-gray-700">Location</label>
        <input
          name="location"
          value={form.location}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
        />

        <label className="flex items-center gap-2 mb-4 text-sm text-gray-700">
          <input
            type="checkbox"
            name="isOrganic"
            checked={form.isOrganic}
            onChange={handleChange}
          />
          This product is organic
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-brand text-white py-2 rounded-lg hover:bg-brand-dark transition disabled:opacity-50"
        >
          {saving ? "Adding..." : "Add Product"}
        </button>
      </form>

      {/* Right: list of my products */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          My Products
        </h2>

        {loading ? (
          <Loader />
        ) : products.length === 0 ? (
          <EmptyState message="You have not added any products yet." />
        ) : (
          <div className="space-y-3">
            {products.map((product) => (
              <div
                key={product._id}
                className="bg-white rounded-2xl shadow-md p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-gray-800">{product.name}</p>
                  <p className="text-sm text-gray-500">
                    ₹{product.price} / {product.unit} · Stock: {product.stock}
                    {product.discount > 0 && ` · ${product.discount}% off`}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(product._id)}
                  className="text-red-500 text-sm hover:underline"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default FarmerDashboard;

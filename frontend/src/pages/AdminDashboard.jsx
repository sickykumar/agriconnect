// src/pages/AdminDashboard.jsx
// An admin can: see all orders and change their status,
// and manage categories (add or delete).

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";

// The order statuses the admin can choose from (must match the backend).
const STATUS_OPTIONS = [
  "pending",
  "accepted",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "returned",
];

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newCategory, setNewCategory] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);

  // Load all orders and all categories
  async function loadData() {
    try {
      const [ordersRes, categoriesRes] = await Promise.all([
        api.get("/orders"),
        api.get("/categories"),
      ]);
      setOrders(ordersRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      toast.error("Could not load admin data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Change the status of an order
  async function handleStatusChange(orderId, status) {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success("Order status updated");
      // Update the order in our local list so the screen refreshes
      setOrders((current) =>
        current.map((o) => (o._id === orderId ? { ...o, status } : o))
      );
    } catch (error) {
      toast.error("Could not update status");
    }
  }

  // Add a new category
  async function handleAddCategory(e) {
    e.preventDefault();
    setSavingCategory(true);
    try {
      const res = await api.post("/categories", { name: newCategory });
      toast.success("Category added");
      setCategories((current) => [...current, res.data]);
      setNewCategory("");
    } catch (error) {
      const message = error.response?.data?.message || "Could not add category";
      toast.error(message);
    } finally {
      setSavingCategory(false);
    }
  }

  // Delete a category
  async function handleDeleteCategory(categoryId) {
    try {
      await api.delete(`/categories/${categoryId}`);
      toast.success("Category deleted");
      setCategories((current) => current.filter((c) => c._id !== categoryId));
    } catch (error) {
      toast.error("Could not delete category");
    }
  }

  if (loading) return <Loader />;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>

      {/* Categories section */}
      <section className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Categories</h2>

        <form onSubmit={handleAddCategory} className="flex gap-3 mb-4">
          <input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            required
            placeholder="New category name"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
          />
          <button
            type="submit"
            disabled={savingCategory}
            className="bg-brand text-white px-5 rounded-lg hover:bg-brand-dark transition disabled:opacity-50"
          >
            Add
          </button>
        </form>

        {categories.length === 0 ? (
          <p className="text-sm text-gray-500">No categories yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <span
                key={c._id}
                className="flex items-center gap-2 bg-green-100 text-brand-dark px-3 py-1 rounded-full text-sm"
              >
                {c.name}
                <button
                  onClick={() => handleDeleteCategory(c._id)}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Orders section */}
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">All Orders</h2>

        {orders.length === 0 ? (
          <EmptyState message="No orders yet." />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-2xl shadow-md p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-500">
                    Order #{order._id.slice(-6)}
                  </span>
                  <span className="font-bold text-gray-800">
                    ₹{order.totalAmount}
                  </span>
                </div>

                {/* Customer (populated by the backend) */}
                {order.customer && (
                  <p className="text-sm text-gray-600 mb-3">
                    Customer: {order.customer.name} ({order.customer.email})
                  </p>
                )}

                {/* Status dropdown */}
                <div className="flex items-center gap-3">
                  <label className="text-sm text-gray-700">Status</label>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(order._id, e.target.value)
                    }
                    className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;

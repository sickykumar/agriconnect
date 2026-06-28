// src/pages/Checkout.jsx
// The checkout page. The user enters a shipping address and payment method,
// then we send the order to the backend.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import EmptyState from "../components/EmptyState";

function Checkout() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);

  // If the cart is empty, there is nothing to check out
  if (items.length === 0) {
    return <EmptyState message="Your cart is empty. Add some products first." />;
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setLoading(true);
    try {
      // The backend expects items as: [{ product: <id>, quantity }]
      const orderItems = items.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      }));

      await api.post("/orders", {
        items: orderItems,
        shippingAddress,
        paymentMethod,
      });

      toast.success("Order placed successfully");
      clearCart(); // empty the cart after a successful order
      navigate("/orders"); // go to the orders page
    } catch (error) {
      const message = error.response?.data?.message || "Could not place order";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Left side: the form */}
      <form
        onSubmit={handlePlaceOrder}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <h1 className="text-xl font-semibold text-gray-800 mb-4">Checkout</h1>

        <label className="block mb-2 text-sm text-gray-700">
          Shipping Address
        </label>
        <textarea
          value={shippingAddress}
          onChange={(e) => setShippingAddress(e.target.value)}
          required
          rows="3"
          placeholder="House no, street, city, state, pincode"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-brand"
        />

        <label className="block mb-2 text-sm text-gray-700">
          Payment Method
        </label>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-6 focus:outline-none focus:ring-2 focus:ring-brand"
        >
          <option value="cod">Cash on Delivery</option>
          <option value="online">Online Payment</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand text-white py-2 rounded-lg hover:bg-brand-dark transition disabled:opacity-50"
        >
          {loading ? "Placing order..." : "Place Order"}
        </button>
      </form>

      {/* Right side: the order summary */}
      <div className="bg-white rounded-2xl shadow-md p-6 h-fit">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Order Summary
        </h2>

        <div className="divide-y">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex justify-between py-2 text-sm text-gray-700"
            >
              <span>
                {item.name} x {item.quantity}
              </span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-between mt-4 font-bold text-gray-800">
          <span>Total</span>
          <span>₹{total}</span>
        </div>
      </div>
    </div>
  );
}

export default Checkout;

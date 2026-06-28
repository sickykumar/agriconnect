// src/pages/Orders.jsx
// Shows the logged-in customer's past orders.

import { useEffect, useState } from "react";
import api from "../api/axios";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";

// A small helper to make the status look nicer (e.g. "out_for_delivery" -> "Out for delivery")
function formatStatus(status) {
  const text = status.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load the customer's orders when the page opens
  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await api.get("/orders/my");
        setOrders(res.data);
      } catch (error) {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  if (loading) return <Loader />;

  if (orders.length === 0) {
    return <EmptyState message="You have not placed any orders yet." />;
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-800 mb-4">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="bg-white rounded-2xl shadow-md p-5">
            {/* Top row: order id and status */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-500">
                Order #{order._id.slice(-6)}
              </span>
              <span className="text-xs bg-green-100 text-brand-dark px-3 py-1 rounded-full">
                {formatStatus(order.status)}
              </span>
            </div>

            {/* The items in this order */}
            <div className="divide-y">
              {order.items.map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between py-2 text-sm text-gray-700"
                >
                  <span>
                    {/* item.product may be populated with the name */}
                    {item.product?.name || "Product"} x {item.quantity}
                  </span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Bottom row: payment method and total */}
            <div className="flex justify-between mt-3 text-sm">
              <span className="text-gray-500">
                Payment: {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online"}
              </span>
              <span className="font-bold text-gray-800">
                Total: ₹{order.totalAmount}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Orders;

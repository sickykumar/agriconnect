// src/pages/Cart.jsx
// Shows the items in the cart, lets the user change quantities or remove items,
// and shows the total price.

import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import EmptyState from "../components/EmptyState";

function Cart() {
  const { items, updateQuantity, removeFromCart, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div>
        <h1 className="text-xl font-semibold text-gray-800 mb-4">Your Cart</h1>
        <EmptyState message="Your cart is empty." />
        <div className="text-center">
          <Link to="/" className="text-brand-dark font-medium">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-800 mb-4">Your Cart</h1>

      <div className="bg-white rounded-2xl shadow-md divide-y">
        {items.map((item) => (
          <div
            key={item._id}
            className="flex items-center justify-between p-4 gap-4"
          >
            <div className="flex-1">
              <p className="font-medium text-gray-800">{item.name}</p>
              <p className="text-sm text-gray-500">
                ₹{item.price} / {item.unit}
              </p>
            </div>

            {/* Quantity input */}
            <input
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) =>
                updateQuantity(item._id, Number(e.target.value))
              }
              className="w-16 border border-gray-300 rounded-lg px-2 py-1"
            />

            {/* Line total */}
            <p className="w-20 text-right font-semibold text-brand-dark">
              ₹{item.price * item.quantity}
            </p>

            {/* Remove button */}
            <button
              onClick={() => removeFromCart(item._id)}
              className="text-red-500 text-sm hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* Total and checkout */}
      <div className="flex items-center justify-between mt-6">
        <p className="text-lg font-bold text-gray-800">
          Total: ₹{total}
        </p>
        <button
          onClick={() => navigate("/checkout")}
          className="bg-brand text-white px-6 py-2 rounded-lg hover:bg-brand-dark transition"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}

export default Cart;

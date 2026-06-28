import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Percent, Receipt } from "lucide-react";
import { useCart } from "../context/CartContext";
import EmptyState from "../components/EmptyState";
import toast from "react-hot-toast";

function Cart() {
  const { items, updateQuantity, removeFromCart, total } = useCart();
  const navigate = useNavigate();

  const [coupon, setCoupon] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);

  // Compute pricing summaries
  const subtotal = total;
  const shipping = subtotal > 500 ? 0 : 40; // free shipping above ₹500
  const gst = Math.round(subtotal * 0.05); // 5% GST on produce
  const discount = Math.round((subtotal * discountPercent) / 100);
  const grandTotal = subtotal + shipping + gst - discount;

  // Validate mock coupons for portfolio demonstration
  function handleApplyCoupon(e) {
    e.preventDefault();
    if (couponApplied) {
      toast.error("A coupon is already applied!");
      return;
    }

    const code = coupon.toUpperCase().trim();
    if (code === "FARMER10") {
      setDiscountPercent(10);
      setCouponApplied(true);
      toast.success("Coupon 'FARMER10' applied! 10% discount added.");
    } else if (code === "FRESH20") {
      setDiscountPercent(20);
      setCouponApplied(true);
      toast.success("Coupon 'FRESH20' applied! 20% discount added.");
    } else {
      toast.error("Invalid coupon code. Try 'FARMER10' or 'FRESH20'!");
    }
  }

  function handleRemoveCoupon() {
    setDiscountPercent(0);
    setCouponApplied(false);
    setCoupon("");
    toast.success("Coupon removed.");
  }

  function handleCheckout() {
    // Save totals in localStorage to read in Checkout screen
    localStorage.setItem("cart_subtotal:v1", subtotal);
    localStorage.setItem("cart_shipping:v1", shipping);
    localStorage.setItem("cart_gst:v1", gst);
    localStorage.setItem("cart_discount:v1", discount);
    localStorage.setItem("cart_grandTotal:v1", grandTotal);
    localStorage.setItem("applied_coupon:v1", couponApplied ? coupon.toUpperCase() : "");

    navigate("/checkout");
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6 py-12">
        <div className="bg-emerald-50 dark:bg-emerald-950/20 p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-gray-800 dark:text-gray-150">Your Cart is Empty</h1>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Browse our fresh categories, locate local farmers, and add healthy fresh produce to your cart!
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all text-sm cursor-pointer"
        >
          <span>Browse Fresh Crops</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-gray-800 dark:text-gray-150 flex items-center gap-2">
        <span className="w-2.5 h-6 bg-emerald-600 rounded-full"></span>
        Shopping Cart ({items.length} items)
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Items List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-3xl p-4 sm:p-6 shadow-xl border border-gray-150/40 dark:border-gray-700/40 divide-y divide-gray-100 dark:divide-gray-750">
            {items.map((item) => {
              const itemImage = item.images && item.images.length > 0
                ? item.images[0]
                : "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60";

              return (
                <div key={item._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  {/* Left Side: Thumbnail & Name info */}
                  <div className="flex items-center gap-4 flex-1">
                    {/* Crop Thumbnail */}
                    <img
                      src={itemImage}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-xl border border-gray-100 dark:border-gray-700 shrink-0"
                    />

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <Link to={`/products/${item._id}`} className="font-extrabold text-sm text-gray-800 dark:text-gray-150 hover:text-emerald-600 line-clamp-1">
                        {item.name}
                      </Link>
                      <p className="text-xs text-gray-400">
                        ₹{item.price} / {item.unit}
                      </p>
                    </div>
                  </div>

                  {/* Right Side: Quantity, Subtotal and Delete button */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0">
                    {/* Quantity adjustment */}
                    <div className="flex items-center border border-gray-300 dark:border-gray-750 rounded-xl bg-gray-50 dark:bg-gray-900 shrink-0">
                      <button
                        type="button"
                        onClick={() => item.quantity > 1 && updateQuantity(item._id, item.quantity - 1)}
                        className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-gray-700 dark:text-gray-200">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Subtotal price */}
                    <p className="w-16 text-right font-black text-sm text-emerald-600 dark:text-emerald-400 shrink-0">
                      ₹{item.price * item.quantity}
                    </p>

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => removeFromCart(item._id)}
                      className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Coupons & Totals */}
        <div className="space-y-6">
          {/* Coupon Input */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-5 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 space-y-3">
            <h4 className="font-extrabold text-sm text-gray-800 dark:text-gray-100 flex items-center gap-1">
              <Percent className="w-4 h-4 text-emerald-600" />
              Apply Coupons
            </h4>

            {couponApplied ? (
              <div className="bg-emerald-50 dark:bg-emerald-950/25 p-3 rounded-2xl border border-emerald-150 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300">
                <div>
                  <span className="font-extrabold block">Coupon Applied!</span>
                  <span>{discountPercent}% off on produce.</span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="font-bold underline hover:text-emerald-900 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Code e.g. FARMER10"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  className="flex-1 bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs uppercase focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer shadow-md shadow-emerald-500/10"
                >
                  Apply
                </button>
              </form>
            )}
            <p className="text-[10px] text-gray-400">
              *Try testing code <code className="font-bold">FARMER10</code> (10% off) or <code className="font-bold">FRESH20</code> (20% off).
            </p>
          </div>

          {/* Checkout Totals */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 space-y-4">
            <h4 className="font-extrabold text-sm text-gray-800 dark:text-gray-100 flex items-center gap-1.5 pb-2 border-b border-gray-100 dark:border-gray-750">
              <Receipt className="w-4 h-4 text-emerald-600" />
              Price Details
            </h4>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Crops Subtotal</span>
                <span className="font-semibold">₹{subtotal}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-rose-500 font-medium">
                  <span>Coupon Discount</span>
                  <span>- ₹{discount}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Direct Delivery Fee</span>
                <span className="font-semibold">
                  {shipping === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `₹${shipping}`}
                </span>
              </div>

              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Produce GST (5%)</span>
                <span className="font-semibold">₹{gst}</span>
              </div>

              <div className="border-t border-gray-100 dark:border-gray-750 pt-3 flex justify-between font-black text-sm text-gray-800 dark:text-gray-100">
                <span>Grand Total</span>
                <span className="text-emerald-600 dark:text-emerald-400 text-base">₹{grandTotal}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-1 text-sm cursor-pointer mt-2"
            >
              <span>Secure Checkout</span>
              <ArrowRight className="w-4.5 h-4.5" />
            </button>

            <p className="text-[10px] text-center text-gray-400">
              *Delivery fee is free for produce orders over ₹500.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;

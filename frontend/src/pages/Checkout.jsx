import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { CreditCard, Truck, ChevronRight, ArrowLeft, ShieldCheck, ShoppingBag, Loader2, Landmark } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import EmptyState from "../components/EmptyState";

function Checkout() {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  // Address and payment states
  const [shippingAddress, setShippingAddress] = useState("bandel ,Hooghly,West Bengal 712123");
  const [paymentMethod, setPaymentMethod] = useState("cod"); // cod, online_stripe, online_razorpay, wallet
  const [loading, setLoading] = useState(false);

  // Totals loaded from localStorage (filled in Cart page)
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [gst, setGst] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [couponCode, setCouponCode] = useState("");

  // Payment simulator modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    // Retrieve calculation summary
    setSubtotal(Number(localStorage.getItem("cart_subtotal") || 0));
    setShipping(Number(localStorage.getItem("cart_shipping") || 0));
    setGst(Number(localStorage.getItem("cart_gst") || 0));
    setDiscount(Number(localStorage.getItem("cart_discount") || 0));
    setGrandTotal(Number(localStorage.getItem("cart_grandTotal") || 0));
    setCouponCode(localStorage.getItem("applied_coupon") || "");
  }, []);

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto py-12">
        <EmptyState message="No crops selected for checkout." />
        <div className="text-center mt-6">
          <Link to="/" className="bg-emerald-600 text-white font-bold px-6 py-3 rounded-2xl shadow-lg">
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  // Handle final checkout processing
  async function submitOrderToBackend() {
    setLoading(true);
    try {
      const orderItems = items.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      }));

      const mappedPaymentMethod = 
        paymentMethod === "online_stripe" ? "online" : 
        (paymentMethod === "wallet" ? "wallet" : "cod");

      const res = await api.post("/orders", {
        items: orderItems,
        shippingAddress,
        paymentMethod: mappedPaymentMethod,
      });

      if (paymentMethod === "online_stripe" && res.data.checkoutUrl) {
        toast.loading("Redirecting to secure Stripe Checkout...");
        window.location.href = res.data.checkoutUrl;
        return;
      }

      if (paymentMethod === "wallet") {
        toast.success("Order paid instantly via Wallet! Farmer notified.");
        updateUser({ walletBalance: res.data.walletBalance });
      } else {
        toast.success("Order booked successfully! Farmer notified.");
      }

      clearCart();
      setShowPaymentModal(false);
      navigate("/orders");
    } catch (error) {
      const message = error.response?.data?.message || "Order placement failed";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();
    if (!shippingAddress.trim()) {
      toast.error("Please enter a shipping address.");
      return;
    }

    if (paymentMethod === "wallet") {
      const cartTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      if (cartTotal > (user?.walletBalance || 0)) {
        toast.error(`Insufficient wallet funds! Your balance is ₹${user?.walletBalance || 0}, but order total is ₹${cartTotal}.`);
        return;
      }
      submitOrderToBackend();
    } else if (paymentMethod === "online_stripe") {
      submitOrderToBackend();
    } else if (paymentMethod === "online_razorpay") {
      // Open online payment simulation modal for Razorpay
      setShowPaymentModal(true);
    } else {
      // Cash on delivery: submit directly
      submitOrderToBackend();
    }
  }

  function handleSimulatedPaymentSubmit(e) {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvc) {
      toast.error("Please enter all card parameters.");
      return;
    }

    setProcessingPayment(true);
    // Simulate gateway handshakes (Stripe/Razorpay callback simulation)
    setTimeout(() => {
      setProcessingPayment(false);
      toast.success("Payment authorized successfully!");
      submitOrderToBackend();
    }, 2000);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-gray-800 dark:text-gray-150 flex items-center gap-2">
        <span className="w-2.5 h-6 bg-emerald-600 rounded-full"></span>
        Order Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left column: input details form */}
        <form onSubmit={handleCheckoutSubmit} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 space-y-6">
          <h3 className="font-extrabold text-gray-800 dark:text-gray-100 flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-750">
            <Truck className="w-5 h-5 text-emerald-600" />
            Shipping Details
          </h3>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Deliver To Address
            </label>
            <textarea
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              required
              rows="3"
              placeholder="House Number, Street Address, Landmark, State, Pincode"
              className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Choose Payment Method
            </label>

            {/* Cash on Delivery option */}
            <label className={`flex items-center gap-3.5 p-4 border rounded-2xl cursor-pointer transition ${
              paymentMethod === "cod"
                ? "border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/15"
                : "border-gray-200 dark:border-gray-800 hover:border-emerald-500"
            }`}>
              <input
                type="radio"
                name="payMethod"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="accent-emerald-600"
              />
              <div className="text-xs">
                <span className="font-bold block text-gray-800 dark:text-gray-200">Cash on Delivery (COD)</span>
                <span className="text-gray-400">Pay cash/UPI at your doorstep upon delivery.</span>
              </div>
            </label>

            {/* Stripe simulation option */}
            <label className={`flex items-center gap-3.5 p-4 border rounded-2xl cursor-pointer transition ${
              paymentMethod === "online_stripe"
                ? "border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/15"
                : "border-gray-200 dark:border-gray-800 hover:border-emerald-500"
            }`}>
              <input
                type="radio"
                name="payMethod"
                value="online_stripe"
                checked={paymentMethod === "online_stripe"}
                onChange={() => setPaymentMethod("online_stripe")}
                className="accent-emerald-600"
              />
              <div className="text-xs">
                <span className="font-bold block text-gray-800 dark:text-gray-200">Stripe Payment (Simulated)</span>
                <span className="text-gray-400">Enter mock debit/credit card to simulate Stripe flow.</span>
              </div>
            </label>

            {/* Razorpay simulation option */}
            <label className={`flex items-center gap-3.5 p-4 border rounded-2xl cursor-pointer transition ${
              paymentMethod === "online_razorpay"
                ? "border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/15"
                : "border-gray-200 dark:border-gray-800 hover:border-emerald-500"
            }`}>
              <input
                type="radio"
                name="payMethod"
                value="online_razorpay"
                checked={paymentMethod === "online_razorpay"}
                onChange={() => setPaymentMethod("online_razorpay")}
                className="accent-emerald-600"
              />
              <div className="text-xs">
                <span className="font-bold block text-gray-800 dark:text-gray-200">Razorpay Payment (Simulated)</span>
                <span className="text-gray-400">Enter mock UPI / Cards to simulate Indian gateway.</span>
              </div>
            </label>

            {/* Wallet payment option */}
            <label className={`flex items-center gap-3.5 p-4 border rounded-2xl cursor-pointer transition ${
              paymentMethod === "wallet"
                ? "border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/15"
                : "border-gray-200 dark:border-gray-800 hover:border-emerald-500"
            }`}>
              <input
                type="radio"
                name="payMethod"
                value="wallet"
                checked={paymentMethod === "wallet"}
                onChange={() => setPaymentMethod("wallet")}
                className="accent-emerald-600"
              />
              <div className="text-xs w-full flex justify-between items-center">
                <div>
                  <span className="font-bold block text-gray-800 dark:text-gray-200">Pay using Wallet Balance</span>
                  <span className="text-gray-400">Pay instantly from your wallet funds.</span>
                </div>
                <span className="font-extrabold text-emerald-650 bg-emerald-100 dark:bg-emerald-950/45 px-2.5 py-1 rounded-xl shrink-0">
                  Bal: ₹{user?.walletBalance || 0}
                </span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 text-sm cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
                <span>Booking Order...</span>
              </>
            ) : (
              <>
                <span>{paymentMethod === "cod" ? "Place COD Order" : "Proceed to Payment"}</span>
                <ChevronRight className="w-4.5 h-4.5" />
              </>
            )}
          </button>
        </form>

        {/* Right column: order details breakdown */}
        <div className="space-y-6">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 space-y-4">
            <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-100 flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-750">
              <ShoppingBag className="w-5 h-5 text-emerald-600" />
              Order Summary
            </h3>

            {/* Items list */}
            <div className="divide-y divide-gray-100 dark:divide-gray-750 max-h-48 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item._id} className="flex justify-between py-2 text-xs">
                  <span className="text-gray-500 dark:text-gray-400">
                    {item.name} <span className="font-bold text-gray-700 dark:text-gray-300">x{item.quantity}</span>
                  </span>
                  <span className="font-bold text-gray-800 dark:text-gray-200">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Prices calculation list */}
            <div className="border-t border-gray-100 dark:border-gray-750 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span className="font-semibold">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-rose-500 font-semibold">
                  <span>Discount ({couponCode})</span>
                  <span>- ₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>Delivery Charges</span>
                <span className="font-semibold">{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Produce GST (5%)</span>
                <span className="font-semibold">₹{gst}</span>
              </div>
              <div className="border-t border-gray-100 dark:border-gray-750 pt-2 flex justify-between font-black text-sm text-gray-800 dark:text-gray-100">
                <span>Amount Due</span>
                <span className="text-emerald-600 dark:text-emerald-400">₹{grandTotal}</span>
              </div>
            </div>
          </div>

          {/* Secure transaction box */}
          <div className="bg-emerald-50 dark:bg-emerald-950/20 p-4 rounded-3xl border border-emerald-100 dark:border-emerald-900/30 flex gap-3 text-xs items-center">
            <ShieldCheck className="w-8 h-8 text-emerald-600 shrink-0" />
            <p className="text-emerald-800 dark:text-emerald-400 font-semibold leading-relaxed">
              Your transaction is secured using a mock SSL gateway simulation. No real money or card digits are processed.
            </p>
          </div>
        </div>
      </div>

      {/* ONLINE PAYMENT MODAL (STRIPE / RAZORPAY GATEWAY SIMULATION) */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 w-full max-w-md relative overflow-hidden"
            >
              {/* Modal header */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-base font-black text-gray-800 dark:text-gray-100">
                    {paymentMethod === "online_stripe" ? "Stripe Payment Simulator" : "Razorpay Payment Simulator"}
                  </h3>
                  <p className="text-[10px] text-gray-400">Secured transaction simulation window</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              {/* Gateway Banner */}
              <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl mb-5 flex justify-between items-center">
                <span className="text-xs text-gray-500 font-semibold uppercase">Total Amount Due</span>
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">₹{grandTotal}</span>
              </div>

              {/* simulated payment form */}
              <form onSubmit={handleSimulatedPaymentSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Card Number
                  </label>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      required
                      maxLength="19"
                      className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                      maxLength="5"
                      className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2.5 text-xs text-gray-800 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      CVV / CVC
                    </label>
                    <input
                      type="password"
                      placeholder="•••"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      required
                      maxLength="3"
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2.5 text-xs text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="pt-2 text-center text-[10px] text-gray-400">
                  *Enter any test digits (e.g. Card: 4242..., CVV: 123) to complete.
                </div>

                <button
                  type="submit"
                  disabled={processingPayment || loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 text-xs shadow-md shadow-emerald-500/10 cursor-pointer disabled:opacity-50"
                >
                  {processingPayment ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Contacting bank server...</span>
                    </>
                  ) : (
                    <>
                      <span>Pay ₹{grandTotal} (Simulate)</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Checkout;

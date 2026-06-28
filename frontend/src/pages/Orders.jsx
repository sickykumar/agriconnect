import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { m, AnimatePresence } from "framer-motion";
import { ShoppingBag, ArrowRight, ShieldCheck, MapPin, Receipt, Trash, Calendar, Info, RefreshCw, Award } from "lucide-react";
import api from "../api/axios";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

// Helper to get stepper position index
const STEPPER_STAGES = ["pending", "accepted", "packed", "shipped", "out_for_delivery", "delivered"];

function getStepIndex(status) {
  const idx = STEPPER_STAGES.indexOf(status);
  return idx === -1 ? 0 : idx;
}

function Orders() {
  const { updateUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const { clearCart } = useCart();
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  // Cancellation Modal States
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelComment, setCancelComment] = useState("");
  const [submittingCancel, setSubmittingCancel] = useState(false);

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

  useEffect(() => {
    async function verifyStripe() {
      const sessionId = searchParams.get("session_id");
      const orderId = searchParams.get("order_id");

      if (sessionId && orderId) {
        setVerifyingPayment(true);
        try {
          await api.post("/orders/verify-stripe", { sessionId, orderId });
          toast.success("Stripe payment authorized! Booking confirmed.");
          clearCart();
        } catch (error) {
          toast.error("Stripe payment verification failed.");
        } finally {
          setVerifyingPayment(false);
          setSearchParams({});
          loadOrders();
        }
      } else {
        loadOrders();
      }
    }

    verifyStripe();

    // Auto-poll orders every 10 seconds to make tracking "Live"
    const interval = setInterval(() => {
      loadOrders();
    }, 10000);

    return () => clearInterval(interval);
  }, [searchParams]);

  function handleCancelOrder(orderId) {
    setCancellingOrderId(orderId);
  }

  async function handleConfirmCancel(e) {
    e.preventDefault();
    if (!cancelReason) {
      toast.error("Please select a cancellation reason.");
      return;
    }
    setSubmittingCancel(true);
    try {
      const fullReasonText = cancelReason === "Other" && cancelComment 
        ? `Other: ${cancelComment}` 
        : (cancelComment ? `${cancelReason} (${cancelComment})` : cancelReason);

      const res = await api.put(`/orders/${cancellingOrderId}/status`, { 
        status: "cancelled", 
        cancelReason: fullReasonText 
      });

      // Update wallet if refunded
      if (res.data.walletBalance !== undefined) {
        updateUser({ walletBalance: res.data.walletBalance });
        toast.success(`Booking cancelled. ₹${res.data.order?.totalAmount || 0} refunded to your wallet!`);
      } else {
        toast.success("Booking cancelled. Stock returned successfully.");
      }

      setCancellingOrderId(null);
      setCancelReason("");
      setCancelComment("");
      loadOrders();
    } catch (err) {
      const message = err.response?.data?.message || "Failed to cancel order.";
      toast.error(message);
    } finally {
      setSubmittingCancel(false);
    }
  }

  if (verifyingPayment) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-bold text-gray-600 dark:text-gray-300">Verifying secure payment via Stripe...</p>
      </div>
    );
  }

  if (loading) return <Loader />;

  if (orders.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6 py-12">
        <div className="bg-emerald-50 dark:bg-emerald-950/20 p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-gray-800 dark:text-gray-150">No crop bookings yet</h1>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            You haven't ordered any farm fresh crops yet. Start adding vegetables, grains, and fruits to your cart.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg transition"
        >
          <span>Explore Marketplace</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white/60 dark:bg-gray-800/40 backdrop-blur-sm p-4 rounded-3xl border border-gray-150/20 dark:border-gray-850/20">
        <h1 className="text-2xl font-black text-gray-800 dark:text-gray-150 flex items-center gap-2">
          <span className="w-2.5 h-6 bg-emerald-600 rounded-full"></span>
          My Crop Bookings
        </h1>
        <button
          type="button"
          onClick={loadOrders}
          className="p-2 hover:bg-emerald-50 dark:hover:bg-gray-800 text-emerald-600 dark:text-emerald-400 rounded-xl transition cursor-pointer flex items-center gap-1.5 text-xs font-bold bg-white dark:bg-gray-900 shadow-sm border border-gray-100 dark:border-gray-800"
          title="Refresh booking status"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Refresh Status</span>
        </button>
      </div>

      <div className="space-y-6 max-w-4xl">
        {orders.map((order) => {
          const stepIndex = getStepIndex(order.status);
          const isCancelled = order.status === "cancelled";
          const isReturned = order.status === "returned";
          const canCancel = order.status === "pending" || order.status === "accepted" || order.status === "packed";

          return (
            <m.div
              key={order._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-gray-150/40 dark:border-gray-700/40 space-y-6"
            >
              {/* Header row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-750">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Booking Number</span>
                  <span className="text-sm font-black text-gray-850 dark:text-gray-100 uppercase">
                    Order #{order._id.slice(-8)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Status Badge */}
                  <span className={`text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full ${
                    isCancelled 
                      ? "bg-rose-50 text-rose-500 border border-rose-100"
                      : isReturned
                      ? "bg-amber-50 text-amber-600"
                      : "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100/30"
                  }`}>
                    {order.status.replace(/_/g, " ")}
                  </span>

                  {/* Date details */}
                  <div className="text-right text-xs">
                    <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Date</span>
                    <span className="font-semibold flex items-center gap-1 text-gray-600 dark:text-gray-300">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Crop Items list */}
              <div className="divide-y divide-gray-100 dark:divide-gray-750">
                {order.items.map((item, idx) => {
                  const itemImage = item.product?.images?.[0] || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=60";
                  return (
                    <div key={idx} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                      <img
                        src={itemImage}
                        alt={item.product?.name || "produce"}
                        className="w-12 h-12 object-cover rounded-xl border shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="font-extrabold text-xs text-gray-800 dark:text-gray-250 block truncate">
                          {item.product?.name || "Harvest crop"}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          ₹{item.price} x {item.quantity}
                        </span>
                      </div>
                      <span className="font-black text-xs text-gray-800 dark:text-gray-200">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* VISUAL STEPPER TRACKING BAR (only if active) */}
              {!isCancelled && !isReturned && (
                <div className="pt-2">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-3">Live Tracking Stepper</span>
                  <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
                    {["Pending", "Accepted", "Packed", "Shipped", "Out", "Delivered"].map((stg, sIdx) => {
                      const isActive = sIdx <= stepIndex;
                      return (
                        <div key={stg} className="flex flex-col items-center gap-1.5 flex-1 relative">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black z-10 border transition ${
                            isActive
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-md"
                              : "bg-gray-100 dark:bg-gray-900 border-gray-300 dark:border-gray-800 text-gray-400"
                          }`}>
                            {sIdx + 1}
                          </div>
                          <span className={isActive ? "text-emerald-600 dark:text-emerald-400" : ""}>{stg}</span>

                          {/* Line connector */}
                          {sIdx < 5 && (
                            <div className={`absolute top-2.5 left-[50%] right-[-50%] h-0.5 z-0 ${
                              sIdx < stepIndex ? "bg-emerald-600" : "bg-gray-200 dark:bg-gray-800"
                            }`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Cashback alert if delivered */}
              {order.status === "delivered" && (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 p-4 rounded-3xl flex items-center justify-between gap-3 text-xs text-emerald-800 dark:text-emerald-300">
                  <span className="flex items-center gap-1.5 font-bold">
                    <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    AgriConnect 5% Delivery Cashback Credited!
                  </span>
                  <span className="font-extrabold text-sm text-emerald-650 dark:text-emerald-450 bg-emerald-100 dark:bg-emerald-950 px-3 py-1 rounded-2xl">
                    +₹{Math.round(order.totalAmount * 0.05)}
                  </span>
                </div>
              )}

              {/* Delivery Details / Totals */}
              <div className="bg-gray-50 dark:bg-gray-900/40 p-4 rounded-3xl grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Left Side: Address */}
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                    Delivery Destination
                  </span>
                  <p className="text-gray-600 dark:text-gray-300 font-semibold leading-relaxed">
                    {order.shippingAddress}
                  </p>
                </div>

                {/* Right Side: Billing Details */}
                <div className="space-y-2.5 sm:border-l border-gray-200 dark:border-gray-850 sm:pl-4 flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 flex items-center gap-0.5"><Receipt className="w-3.5 h-3.5" />Payment Method</span>
                    <span className="font-extrabold uppercase text-[10px] text-gray-650 dark:text-gray-300">
                      {order.paymentMethod === "cod" ? "Cash on Delivery" : (order.paymentMethod === "wallet" ? "Paid via Wallet" : "Online card")}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-gray-200/50 dark:border-gray-750">
                    <span className="font-bold text-gray-750 dark:text-gray-200">Grand Total Billed</span>
                    <span className="font-black text-sm text-emerald-600 dark:text-emerald-400">
                      ₹{order.totalAmount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action cancel row */}
              {canCancel && (
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => handleCancelOrder(order._id)}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition border border-rose-100"
                  >
                    <Trash className="w-3.5 h-3.5" />
                    <span>Cancel Booking</span>
                  </button>
                </div>
              )}
            </m.div>
          );
        })}
      </div>

      {/* Cancellation Reason Modal Popup */}
      <AnimatePresence>
        {cancellingOrderId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-3xl p-6 w-full max-w-md shadow-2xl border border-gray-100 dark:border-gray-800 space-y-4"
            >
              <h3 className="text-lg font-black text-gray-850 dark:text-gray-100">Cancel Booking Request</h3>
              <p className="text-xs text-gray-450 dark:text-gray-400">
                Please select your reason for cancelling this booking. If you paid using your wallet, the funds will be refunded immediately.
              </p>

              <form onSubmit={handleConfirmCancel} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Cancellation Reason
                  </label>
                  <select
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    required
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-2xl px-4 py-2.5 text-xs text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Select a reason...</option>
                    <option value="Change of mind">Change of mind</option>
                    <option value="Incorrect shipping address">Incorrect shipping address</option>
                    <option value="Found a better deal elsewhere">Found a better deal elsewhere</option>
                    <option value="Ordered incorrect quantity">Ordered incorrect quantity</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {cancelReason === "Other" && (
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      Please Specify
                    </label>
                    <textarea
                      value={cancelComment}
                      onChange={(e) => setCancelComment(e.target.value)}
                      required
                      placeholder="Explain your reason..."
                      className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-2xl px-4 py-2.5 text-xs text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 h-20 resize-none"
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submittingCancel}
                    className="flex-1 bg-rose-650 hover:bg-rose-700 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer disabled:opacity-50"
                  >
                    {submittingCancel ? "Processing..." : "Confirm Cancellation"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCancellingOrderId(null);
                      setCancelReason("");
                      setCancelComment("");
                    }}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-200 font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer"
                  >
                    Go Back
                  </button>
                </div>
              </form>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Orders;

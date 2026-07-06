import { useEffect, useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Shield, Users, ShoppingBag, FolderHeart, Check, X, ShieldCheck, Mail, ShieldAlert, Award, Landmark } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import WeatherWarningCard from "../components/kisan-alerts/WeatherWarningCard";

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
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState("verifications"); // verifications, orders, categories, registry, withdrawals
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [adminWithdrawals, setAdminWithdrawals] = useState([]);
  const [processingWithdrawalId, setProcessingWithdrawalId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Admin withdrawal modal inputs
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  // New category state
  const [newCategory, setNewCategory] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);

  async function loadData() {
    try {
      const [ordersRes, categoriesRes, usersRes, withdrawalsRes, myWithdrawalsRes] = await Promise.all([
        api.get("/orders"),
        api.get("/categories"),
        api.get("/auth/users"), // Admin endpoint to list all users
        api.get("/withdrawals"),
        api.get("/withdrawals/my")
      ]);
      setOrders(ordersRes.data);
      setCategories(categoriesRes.data);
      setUsers(usersRes.data);
      setWithdrawals(withdrawalsRes.data);
      setAdminWithdrawals(myWithdrawalsRes.data);
    } catch (error) {
      toast.error("Could not synchronize admin data");
    } finally {
      setLoading(false);
    }
  }

  async function handleProcessWithdrawal(withdrawalId, status) {
    try {
      setProcessingWithdrawalId(withdrawalId);
      const res = await api.put(`/withdrawals/${withdrawalId}`, { status });
      toast.success(res.data.message || `Withdrawal request successfully ${status}!`);
      
      // Update local withdrawals list
      setWithdrawals(prev => prev.map(w => w._id === withdrawalId ? { ...w, status } : w));
    } catch (error) {
      toast.error("Failed to process withdrawal request.");
    } finally {
      setProcessingWithdrawalId(null);
    }
  }

  async function handleAdminWithdrawSubmit(e) {
    e.preventDefault();
    const amountNum = Number(withdrawAmount);
    if (!amountNum || amountNum <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }
    if (amountNum > (user?.walletBalance || 0)) {
      toast.error("Insufficient wallet balance.");
      return;
    }
    if (!bankAccount.trim()) {
      toast.error("Please enter your settlement bank account details.");
      return;
    }

    setWithdrawing(true);
    try {
      // Save bank account info into user profile first
      await api.put("/auth/update-profile", { bankAccount });

      const res = await api.post("/withdrawals", { amount: amountNum });
      toast.success(res.data.message || `Withdrawn ₹${amountNum} successfully!`);

      // Update global context
      updateUser({ walletBalance: res.data.walletBalance, bankAccount });

      setShowWithdrawModal(false);
      setWithdrawAmount("");
      loadData();
    } catch (err) {
      const message = err.response?.data?.message || "Failed to process admin withdrawal.";
      toast.error(message);
    } finally {
      setWithdrawing(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Approve or Reject a farmer
  async function handleVerifyFarmer(userId, approve) {
    try {
      await api.put(`/auth/verify-farmer/${userId}`, { isApproved: approve });
      toast.success(approve ? "Farmer approved for listing!" : "Farmer listing privileges revoked");
      
      // Update local users list
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isApproved: approve } : u));
    } catch (error) {
      toast.error("Failed to update verification status.");
    }
  }

  // Change order status
  async function handleStatusChange(orderId, status) {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success("Order status updated");
      setOrders((current) =>
        current.map((o) => (o._id === orderId ? { ...o, status } : o))
      );
    } catch (error) {
      toast.error("Could not update status");
    }
  }

  // Add category
  async function handleAddCategory(e) {
    e.preventDefault();
    if (!newCategory.trim()) return;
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

  // Delete category
  async function handleDeleteCategory(categoryId) {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      await api.delete(`/categories/${categoryId}`);
      toast.success("Category deleted");
      setCategories((current) => current.filter((c) => c._id !== categoryId));
    } catch (error) {
      toast.error("Could not delete category");
    }
  }

  if (loading) return <Loader />;

  // Filter users for roles
  const pendingFarmers = users.filter(u => u.role === "farmer" && !u.isApproved);
  const activeFarmers = users.filter(u => u.role === "farmer" && u.isApproved);
  const customers = users.filter(u => u.role === "customer");

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-amber-600 to-amber-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-white/10 p-3 rounded-2xl">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-black">Admin Management Console</h1>
            <p className="text-xs text-amber-100 font-semibold">
              System Overseer • Verify cultivator licenses, manage taxonomy and review bookings
            </p>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-right border border-white/10 self-stretch md:self-auto flex md:flex-col justify-between items-center gap-2">
          <span className="text-[10px] text-amber-100 uppercase font-black tracking-wider block">Admin Wallet Balance</span>
          <h2 className="text-xl font-black">₹{user?.walletBalance || 0}</h2>
        </div>
      </div>

      {/* Weather Dashboard Panel */}
      <WeatherWarningCard location={user?.farmAddress || "Nashik, Maharashtra"} />

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 text-xs sm:text-sm font-bold text-gray-400 gap-6 overflow-x-auto scrollbar-none">
        {[
          { id: "verifications", label: "Farmer Queue", count: pendingFarmers.length, icon: ShieldAlert },
          { id: "orders", label: "Order Logs", count: orders.length, icon: ShoppingBag },
          { id: "categories", label: "Taxonomy Categories", count: categories.length, icon: FolderHeart },
          { id: "registry", label: "Platform Registry", count: users.length, icon: Users },
          { id: "withdrawals", label: "Withdrawals", count: withdrawals.filter(w => w.status === "pending").length, icon: Landmark }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 border-b-2 flex items-center gap-1.5 cursor-pointer transition ${
                activeTab === tab.id
                  ? "border-amber-600 text-amber-600 font-extrabold"
                  : "border-transparent hover:text-gray-600 dark:hover:text-gray-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className="bg-amber-100 dark:bg-amber-950/45 text-amber-700 dark:text-amber-400 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="min-h-[300px]">
        {/* Tab 1: Farmer Verification Queue */}
        {activeTab === "verifications" && (
          <div className="space-y-4">
            <div>
              <h3 className="font-extrabold text-sm text-gray-850 dark:text-gray-150">Cultivator Verification Queue</h3>
              <p className="text-[10px] text-gray-400">Farmers awaiting administrative verification before crop listings are authorized</p>
            </div>

            {pendingFarmers.length === 0 ? (
              <EmptyState message="No pending verifications. All registered cultivators are active!" />
            ) : (
              <div className="space-y-4">
                {pendingFarmers.map((farmer) => (
                  <div key={farmer._id} className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-150 dark:border-gray-700 shadow-md space-y-4">
                    {/* Header Row */}
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-bold text-sm text-gray-800 dark:text-gray-100">{farmer.name}</h4>
                        <span className="text-[10px] text-gray-400 block">{farmer.email}</span>
                      </div>
                      <span className="text-[10px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full font-bold">
                        Pending verification
                      </span>
                    </div>

                    {/* KYC Info Blocks */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs bg-gray-50 dark:bg-gray-900/40 p-3.5 rounded-2xl border border-gray-100 dark:border-gray-850">
                      <div>
                        <span className="text-[10px] font-semibold text-gray-400 block">Farm Name</span>
                        <span className="font-bold text-gray-700 dark:text-gray-300">{farmer.farmName || "N/A"}</span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-[10px] font-semibold text-gray-400 block">Farm Address</span>
                        <span className="font-bold text-gray-700 dark:text-gray-300">{farmer.farmAddress || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-gray-400 block">Aadhaar (ID)</span>
                        <span className="font-bold text-gray-750 dark:text-gray-300">{farmer.aadhaarNumber || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-gray-400 block">PAN</span>
                        <span className="font-bold text-gray-750 dark:text-gray-300">{farmer.panNumber || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-gray-400 block">Settlement A/C</span>
                        <span className="font-bold text-gray-750 dark:text-gray-300 truncate block">{farmer.bankAccount || "N/A"}</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleVerifyFarmer(farmer._id, true)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition shadow-md shadow-emerald-500/10"
                      >
                        <Check className="w-4 h-4" />
                        <span>Verify & Approve</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("Are you sure you want to reject this registration?")) {
                            handleVerifyFarmer(farmer._id, false);
                          }
                        }}
                        className="bg-gray-100 hover:bg-rose-100 hover:text-rose-700 text-gray-600 dark:bg-gray-800 dark:text-gray-300 px-4 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject Registration</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Orders Logger */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            <div>
              <h3 className="font-extrabold text-sm text-gray-850 dark:text-gray-150">Crops Order Logs</h3>
              <p className="text-[10px] text-gray-400">Chronological history of all booking transactions</p>
            </div>

            {orders.length === 0 ? (
              <EmptyState message="No orders have been recorded on the system yet." />
            ) : (
              <div className="space-y-4">
                {orders.map((o) => {
                  const isDelivered = o.status === "delivered";
                  const isPending = o.status === "pending";
                  const isCancelled = o.status === "cancelled";

                  const borderClass = isDelivered
                    ? "border-emerald-500/40 bg-emerald-50/10 dark:bg-emerald-950/10 shadow-emerald-500/5"
                    : isPending
                    ? "border-amber-500/40 bg-amber-50/10 dark:bg-amber-950/10 shadow-amber-500/5 animate-pulse"
                    : isCancelled
                    ? "border-rose-500/20 bg-rose-50/5 dark:bg-rose-950/5 opacity-80"
                    : "border-gray-150/40 dark:border-gray-700/40 bg-white/85 dark:bg-gray-800/85";

                  return (
                    <div 
                      key={o._id} 
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl border shadow-md text-xs transition-all ${borderClass}`}
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-gray-850 dark:text-gray-100">
                            Order #{o._id.slice(-6).toUpperCase()}
                          </span>
                          {isPending && (
                            <span className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 font-black text-[9px] uppercase px-2 py-0.5 rounded-full">
                              New Order
                            </span>
                          )}
                          {isDelivered && (
                            <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 font-black text-[9px] uppercase px-2 py-0.5 rounded-full">
                              Delivered
                            </span>
                          )}
                        </div>
                        {o.customer && (
                          <p className="text-[10px] text-gray-400 mt-1">
                            Buyer: <span className="font-semibold text-gray-650 dark:text-gray-300">{o.customer.name}</span> ({o.customer.email})
                          </p>
                        )}
                        <span className="text-[10px] text-gray-400 block mt-0.5 font-medium">Destination: {o.shippingAddress}</span>
                        {o.cancelReason && (
                          <p className="text-[10px] text-rose-600 dark:text-rose-400 mt-1.5 bg-rose-50 dark:bg-rose-950/30 px-3 py-1 rounded-xl inline-block border border-rose-100/30">
                            <strong>Reason:</strong> {o.cancelReason}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                        <div className="text-right">
                          <span className="font-black text-base text-emerald-600 block">₹{o.totalAmount}</span>
                          <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider block">{o.paymentMethod}</span>
                        </div>

                        <select
                          value={o.status}
                          onChange={(e) => handleStatusChange(o._id, e.target.value)}
                          className="bg-gray-50 dark:bg-gray-955 border border-gray-250 dark:border-gray-800 rounded-xl px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-200 cursor-pointer font-bold focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status.replace(/_/g, " ")}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Categories Taxonomy Manager */}
        {activeTab === "categories" && (
          <div className="bg-white/80 dark:bg-gray-800/80 p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg space-y-6">
            <div>
              <h3 className="font-extrabold text-sm text-gray-850 dark:text-gray-150">Produce Taxonomy Categories</h3>
              <p className="text-[10px] text-gray-400">Classify crop listing types inside the portal catalog</p>
            </div>

            <form onSubmit={handleAddCategory} className="flex gap-2">
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                required
                placeholder="Enter Category Name e.g. Grains"
                className="flex-1 bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-850 rounded-2xl px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 text-gray-800 dark:text-gray-150"
              />
              <button
                type="submit"
                disabled={savingCategory}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-2.5 rounded-2xl text-xs cursor-pointer shadow-md shadow-amber-500/10"
              >
                Add Category
              </button>
            </form>

            <div className="flex flex-wrap gap-2.5 pt-2">
              {categories.map((c) => (
                <span
                  key={c._id}
                  className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 px-3.5 py-1.5 rounded-2xl text-xs border border-emerald-100/30"
                >
                  <span className="font-bold">{c.name}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c._id)}
                    className="text-rose-500 hover:text-rose-700 text-sm font-bold w-4 h-4 flex items-center justify-center cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-full"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Platform Registry */}
        {activeTab === "registry" && (
          <div className="space-y-6">
            <div>
              <h3 className="font-extrabold text-sm text-gray-850 dark:text-gray-150 font-black">Registered Accounts</h3>
              <p className="text-[10px] text-gray-400">Platforms users directory</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Farmers segment */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1">
                  <Award className="w-4 h-4 text-emerald-600" />
                  Cultivators Registry ({activeFarmers.length})
                </h4>

                <div className="bg-white/80 dark:bg-gray-800/80 p-4 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-md divide-y divide-gray-100 dark:divide-gray-750">
                  {activeFarmers.map((f) => (
                    <div key={f._id} className="py-2.5 first:pt-0 last:pb-0 text-xs flex justify-between items-center">
                      <div>
                        <span className="font-bold text-gray-800 dark:text-gray-200">{f.name}</span>
                        <span className="block text-[10px] text-gray-400">{f.email}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full font-bold block shrink-0">
                          Approved
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customers segment */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1">
                  <Mail className="w-4 h-4 text-blue-600" />
                  Customers Registry ({customers.length})
                </h4>

                <div className="bg-white/80 dark:bg-gray-800/80 p-4 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-md divide-y divide-gray-100 dark:divide-gray-750">
                  {customers.map((c) => (
                    <div key={c._id} className="py-2.5 first:pt-0 last:pb-0 text-xs flex justify-between items-center">
                      <div>
                        <span className="font-bold text-gray-800 dark:text-gray-200">{c.name}</span>
                        <span className="block text-[10px] text-gray-400">{c.email}</span>
                      </div>
                      <span className="text-[10px] text-gray-450">{c.phone || "No phone"}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "withdrawals" && (
          <div className="space-y-6">
            {/* Admin Earnings Card */}
            <div className="bg-gradient-to-br from-emerald-600 to-green-500 rounded-3xl p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1.5 text-center sm:text-left">
                <h3 className="text-lg font-black flex items-center justify-center sm:justify-start gap-1.5">
                  <Landmark className="w-5 h-5" />
                  AgriConnect Admin Profits
                </h3>
                <p className="text-xs text-emerald-100">Withdraw your accrued platform commission balance directly to your bank account.</p>
              </div>

              <div className="flex flex-col sm:items-end gap-3 self-stretch sm:self-auto">
                <div className="bg-white/10 p-3 rounded-2xl text-center sm:text-right">
                  <span className="text-[9px] uppercase font-black text-emerald-100 block tracking-wider">Available Profit Balance</span>
                  <span className="text-2xl font-black">₹{user?.walletBalance || 0}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBankAccount(user?.bankAccount || "");
                    setShowWithdrawModal(true);
                  }}
                  className="bg-white hover:bg-gray-100 text-emerald-700 font-extrabold px-6 py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer shadow-lg"
                >
                  Withdraw Admin Earnings
                </button>
              </div>
            </div>

            {/* Admin own payouts history logs if any */}
            {adminWithdrawals.length > 0 && (
              <div className="bg-white/80 dark:bg-gray-800/80 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 p-6 shadow-lg space-y-3">
                <h4 className="font-extrabold text-xs text-gray-750 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Your Earnings Settlement Logs ({adminWithdrawals.length})
                </h4>
                <div className="overflow-x-auto scrollbar-thin">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-gray-400 border-b border-gray-100 dark:border-gray-800 font-bold uppercase text-[9px] tracking-wider">
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Withdrawn Amount</th>
                        <th className="pb-3">Bank Details</th>
                        <th className="pb-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-850">
                      {adminWithdrawals.map((w) => (
                        <tr key={w._id} className="text-gray-650 dark:text-gray-300">
                          <td className="py-3 text-gray-500">{new Date(w.createdAt).toLocaleDateString()}</td>
                          <td className="py-3 font-black text-gray-850 dark:text-gray-100">₹{w.amount}</td>
                          <td className="py-3 font-mono text-[10px] text-gray-400">{w.bankDetails || "N/A"}</td>
                          <td className="py-3 text-right">
                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                              {w.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div>
              <h3 className="text-base font-black text-gray-800 dark:text-gray-150">Farmer Withdrawals Management</h3>
              <p className="text-[10px] text-gray-400">Approve bank payouts or reject invalid requests to refund farmer wallets</p>
            </div>

            {withdrawals.length === 0 ? (
              <EmptyState message="No withdrawal requests submitted on the platform yet." />
            ) : (
              <div className="bg-white/80 dark:bg-gray-800/80 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg p-6 space-y-6">
                
                {/* Pending Requests */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-xs text-amber-600 uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                    <ShieldAlert className="w-4 h-4" />
                    Pending Payouts ({withdrawals.filter(w => w.status === "pending").length})
                  </h4>
                  {withdrawals.filter(w => w.status === "pending").length === 0 ? (
                    <p className="text-xs text-gray-500 py-2 text-center bg-gray-50/50 dark:bg-gray-900/30 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                      All requested payouts have been resolved!
                    </p>
                  ) : (
                    <div className="overflow-x-auto scrollbar-thin">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="text-gray-400 border-b border-gray-100 dark:border-gray-800 font-bold uppercase text-[9px] tracking-wider">
                            <th className="pb-3">Farmer</th>
                            <th className="pb-3">Request Date</th>
                            <th className="pb-3">Amount</th>
                            <th className="pb-3">Bank Details</th>
                            <th className="pb-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-850">
                          {withdrawals.filter(w => w.status === "pending").map((w) => (
                            <tr key={w._id} className="text-gray-650 dark:text-gray-300">
                              <td className="py-3 font-medium">
                                <span className="font-bold text-gray-850 dark:text-gray-100 block">{w.farmer?.name || "Deleted User"}</span>
                                <span className="text-[10px] text-gray-400 block">{w.farmer?.email || ""}</span>
                              </td>
                              <td className="py-3 text-gray-500">{new Date(w.createdAt).toLocaleDateString()}</td>
                              <td className="py-3 font-black text-gray-850 dark:text-gray-100">₹{w.amount}</td>
                              <td className="py-3 font-mono text-[10px] text-gray-400">{w.bankDetails || w.farmer?.bankAccount || "No Account Info"}</td>
                              <td className="py-3 text-right">
                                <div className="inline-flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleProcessWithdrawal(w._id, "approved")}
                                    disabled={processingWithdrawalId !== null}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 active:scale-95 transition-all text-[10px] cursor-pointer disabled:opacity-50"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Approve</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleProcessWithdrawal(w._id, "rejected")}
                                    disabled={processingWithdrawalId !== null}
                                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 active:scale-95 transition-all text-[10px] cursor-pointer disabled:opacity-50"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    <span>Reject</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <hr className="border-gray-100 dark:border-gray-800" />

                {/* Resolved Requests Logs */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Payout Settlement History ({withdrawals.filter(w => w.status !== "pending").length})
                  </h4>
                  {withdrawals.filter(w => w.status !== "pending").length === 0 ? (
                    <p className="text-xs text-gray-500 py-2 text-center bg-gray-50/50 dark:bg-gray-900/30 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                      No resolved payouts logs.
                    </p>
                  ) : (
                    <div className="overflow-x-auto scrollbar-thin">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="text-gray-400 border-b border-gray-100 dark:border-gray-800 font-bold uppercase text-[9px] tracking-wider">
                            <th className="pb-3">Farmer</th>
                            <th className="pb-3">Resolution Date</th>
                            <th className="pb-3">Amount</th>
                            <th className="pb-3">Bank Details</th>
                            <th className="pb-3 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-850">
                          {withdrawals.filter(w => w.status !== "pending").map((w) => (
                            <tr key={w._id} className="text-gray-650 dark:text-gray-300">
                              <td className="py-3 font-medium">
                                <span className="font-bold text-gray-850 dark:text-gray-100 block">{w.farmer?.name || "Deleted User"}</span>
                                <span className="text-[10px] text-gray-400 block">{w.farmer?.email || ""}</span>
                              </td>
                              <td className="py-3 text-gray-500">{new Date(w.updatedAt).toLocaleDateString()}</td>
                              <td className="py-3 font-black text-gray-850 dark:text-gray-100">₹{w.amount}</td>
                              <td className="py-3 font-mono text-[10px] text-gray-400">{w.bankDetails || "N/A"}</td>
                              <td className="py-3 text-right">
                                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                  w.status === "approved"
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                                    : "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400"
                                }`}>
                                  {w.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        )}
      {/* Admin Withdrawal Modal Dialog */}
      <AnimatePresence>
        {showWithdrawModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-3xl p-6 w-full max-w-md shadow-2xl border border-gray-150/40 dark:border-gray-800 space-y-4"
            >
              <h3 className="text-lg font-black text-gray-850 dark:text-gray-100">Withdraw Admin Earnings</h3>
              <p className="text-xs text-gray-450 dark:text-gray-400">
                Instantly transfer your platform profits balance directly to your bank account details.
              </p>

              <form onSubmit={handleAdminWithdrawSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Admin Wallet Balance
                  </label>
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 px-4 py-3 rounded-2xl font-bold text-sm text-emerald-700 dark:text-emerald-350">
                    ₹{user?.walletBalance || 0}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Withdrawal Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    required
                    placeholder="Enter amount to withdraw..."
                    min="1"
                    max={user?.walletBalance || 0}
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-2xl px-4 py-2.5 text-xs text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Settlement Bank Account Number & Routing
                  </label>
                  <input
                    type="text"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    required
                    placeholder="e.g. State Bank of India A/C: 981273917823 IFSC: SBIN00021"
                    className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl px-4 py-2.5 text-xs text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={withdrawing}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer disabled:opacity-50"
                  >
                    {withdrawing ? "Processing..." : "Withdraw Funds"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowWithdrawModal(false);
                      setWithdrawAmount("");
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
    </div>
  );
}

export default AdminDashboard;

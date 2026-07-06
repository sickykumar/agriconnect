import { useEffect, useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Plus, Trash2, Edit, Sprout, ShoppingBag, Landmark, TrendingUp, Settings, FileText, CheckCircle, Clock, RefreshCw, Bell } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import KisanAlerts from "../components/KisanAlerts";

// Mock revenue data for visual Recharts display
const SALES_GRAPH_DATA = [
  { month: "Jan", sales: 3200, revenue: 1500 },
  { month: "Feb", sales: 4100, revenue: 2800 },
  { month: "Mar", sales: 5900, revenue: 3400 },
  { month: "Apr", sales: 7200, revenue: 5100 },
  { month: "May", sales: 9800, revenue: 6800 },
  { month: "Jun", sales: 14500, revenue: 11200 }
];

function FarmerDashboard() {
  const { user, login, updateUser } = useAuth(); // login handles updating user info in AuthContext

  const [activeTab, setActiveTab] = useState("analytics"); // analytics, crops, orders, settings
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);

  // New crop form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    discount: "0",
    stock: "",
    unit: "kg",
    location: user?.farmAddress || "bandel ,Hooghly,West Bengal 712123",
    isOrganic: false,
    weight: "1",
    deliveryTime: "2-3 Days",
    returnPolicy: "Perishable item. No return.",
    images: []
  });
  const [saving, setSaving] = useState(false);

  // Edit crop form states
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    discount: "0",
    stock: "",
    unit: "kg",
    location: "",
    isOrganic: false,
    weight: "1",
    deliveryTime: "2-3 Days",
    returnPolicy: "Perishable item. No return.",
    images: []
  });

  // Farmer Settings (KYC & Profile)
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    farmName: user?.farmName || "",
    farmAddress: user?.farmAddress || "bandel ,Hooghly,West Bengal 712123",
    aadhaarNumber: user?.aadhaarNumber || "",
    panNumber: user?.panNumber || "",
    bankAccount: user?.bankAccount || "",
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageUpload(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleImageUpload(e.target.files);
    }
  };

  async function handleImageUpload(files, isEdit = false) {
    setUploadingImage(true);
    const uploadedUrls = isEdit ? [...(editForm.images || [])] : [...(form.images || [])];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image file.`);
        continue;
      }
      
      const formData = new FormData();
      formData.append("image", file);
      
      try {
        const res = await api.post("/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        uploadedUrls.push(res.data.url);
      } catch (err) {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    
    if (isEdit) {
      setEditForm(prev => ({ ...prev, images: uploadedUrls }));
    } else {
      setForm(prev => ({ ...prev, images: uploadedUrls }));
    }
    setUploadingImage(false);
  }

  function handleRemoveImage(indexToRemove, isEdit = false) {
    if (isEdit) {
      setEditForm(prev => ({
        ...prev,
        images: prev.images.filter((_, idx) => idx !== indexToRemove)
      }));
    } else {
      setForm(prev => ({
        ...prev,
        images: prev.images.filter((_, idx) => idx !== indexToRemove)
      }));
    }
  }
  const [savingProfile, setSavingProfile] = useState(false);

  // Wallet and withdrawals
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  async function loadDashboardData() {
    try {
      // 1. Fetch crops, categories, orders, and withdrawals from farmer API
      const [productsRes, categoriesRes, ordersRes, withdrawalsRes] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
        api.get("/orders/farmer"), // Using farmer orders endpoint
        api.get("/withdrawals/my")
      ]);

      // Filter products belonging to current user
      const myProducts = productsRes.data.filter(
        (p) => p.farmer && p.farmer._id === user.id
      );

      setProducts(myProducts);
      setCategories(categoriesRes.data);
      setOrders(ordersRes.data);
      setWithdrawals(withdrawalsRes.data);
    } catch (error) {
      toast.error("Dashboard synchronization failed.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  function handleFormChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  // Add Product
  async function handleAddProduct(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/products", {
        ...form,
        price: Number(form.price),
        discount: Number(form.discount) || 0,
        stock: Number(form.stock),
        weight: Number(form.weight) || 1
      });
      toast.success("Crop listed on the marketplace!");
      setShowAddModal(false);
      // Reset
      setForm({
        name: "",
        description: "",
        category: "",
        price: "",
        discount: "0",
        stock: "",
        unit: "kg",
        location: user?.farmAddress || "",
        isOrganic: false,
        weight: "1",
        deliveryTime: "2-3 Days",
        returnPolicy: "Perishable item. No return."
      });
      loadDashboardData();
    } catch (error) {
      const message = error.response?.data?.message || "Crop upload failed";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  // Edit Product Helpers
  function startEditProduct(p) {
    setEditingProduct(p);
    setEditForm({
      name: p.name || "",
      description: p.description || "",
      category: p.category?._id || p.category || "",
      price: p.price !== undefined ? p.price.toString() : "",
      discount: p.discount !== undefined ? p.discount.toString() : "0",
      stock: p.stock !== undefined ? p.stock.toString() : "",
      unit: p.unit || "kg",
      location: p.location || "",
      isOrganic: !!p.isOrganic,
      weight: p.weight !== undefined ? p.weight.toString() : "1",
      deliveryTime: p.deliveryTime || "2-3 Days",
      returnPolicy: p.returnPolicy || "Perishable item. No return.",
      images: p.images || []
    });
  }

  function handleEditFormChange(e) {
    const { name, value, type, checked } = e.target;
    setEditForm({ ...editForm, [name]: type === "checkbox" ? checked : value });
  }

  async function handleEditProduct(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/products/${editingProduct._id}`, {
        ...editForm,
        price: Number(editForm.price),
        discount: Number(editForm.discount) || 0,
        stock: Number(editForm.stock),
        weight: Number(editForm.weight) || 1
      });
      toast.success("Crop listing updated successfully!");
      setEditingProduct(null);
      loadDashboardData();
    } catch (error) {
      toast.error("Failed to update crop details.");
    } finally {
      setSaving(false);
    }
  }

  // Delete product
  async function handleDeleteProduct(productId) {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    try {
      await api.delete(`/products/${productId}`);
      toast.success("Listing removed");
      setProducts(prev => prev.filter(p => p._id !== productId));
    } catch (error) {
      toast.error("Deletion failed.");
    }
  }

  // Update order status (Farmer workflow)
  async function handleOrderStatusChange(orderId, newStatus) {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Order status updated to ${newStatus}`);
      loadDashboardData();
    } catch (error) {
      toast.error("Status update failed.");
    }
  }

  // Update profile / KYC settings
  async function handleUpdateProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put("/api/auth/update-profile", profileForm);
      toast.success("Farm credentials updated successfully.");
      
      // Update local storage token / session to synchronize context
      if (res.data?.user) {
        localStorage.setItem("user:v1", JSON.stringify(res.data.user));
        // Force sync with state
        window.location.reload();
      }
    } catch (error) {
      toast.error("Profile updates failed.");
    } finally {
      setSavingProfile(false);
    }
  }

  // Withdraw wallet cash
  async function handleWithdrawSubmit(e) {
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

    setWithdrawing(true);
    try {
      const res = await api.post("/withdrawals", { amount: amountNum });
      toast.success(res.data.message || `Withdrawal request of ₹${amountNum} submitted for processing!`);
      
      // Update global context wallet balance
      updateUser({ walletBalance: res.data.walletBalance });

      setShowWithdrawModal(false);
      setWithdrawAmount("");
      loadDashboardData();
    } catch (err) {
      const message = err.response?.data?.message || "Withdrawal request failed.";
      toast.error(message);
    } finally {
      setWithdrawing(false);
    }
  }

  if (loading) return <Loader />;

  // Calculate quick stats
  const activeCount = products.length;
  const outOfStockCount = products.filter(p => p.stock === 0).length;
  const totalRevenue = orders.reduce((sum, ord) => sum + ord.totalAmount, 0);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-green-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1.5 text-center md:text-left">
          <h1 className="text-2xl font-black">Farmer Dashboard</h1>
          <p className="text-xs text-emerald-150 font-medium">
            Welcome back, <span className="font-bold text-white">{user?.name}</span> • Farm: <span className="font-bold">{user?.farmName || "Not Setup"}</span>
          </p>
        </div>

        {/* Wallet Overview */}
        <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 text-center shrink-0">
          <span className="text-[10px] uppercase font-bold text-emerald-100 tracking-wider">Wallet Balance</span>
          <h2 className="text-2xl font-black">₹{user?.walletBalance || 0}</h2>
          <button
            type="button"
            onClick={() => setShowWithdrawModal(true)}
            className="mt-1 text-[11px] font-bold bg-white text-emerald-700 hover:bg-emerald-50 px-3 py-1 rounded-lg cursor-pointer transition"
          >
            Withdraw Cash
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 text-xs sm:text-sm font-bold text-gray-400 gap-6">
        {[
          { id: "analytics", label: "Overview Stats", icon: TrendingUp },
          { id: "crops", label: "Manage Crops", icon: Sprout },
          { id: "orders", label: "Customer Orders", icon: ShoppingBag },
          { id: "alerts", label: "Kisan Alerts", icon: Bell },
          { id: "settings", label: "Farm KYC Profile", icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 border-b-2 flex items-center gap-1.5 cursor-pointer transition ${
                activeTab === tab.id
                  ? "border-emerald-600 text-emerald-600 font-extrabold"
                  : "border-transparent hover:text-gray-600 dark:hover:text-gray-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT SPACES */}
      <div className="min-h-[300px]">
        {/* TAB 1: OVERVIEW STATS & ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="space-y-8">
            {/* Stats Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-white/80 dark:bg-gray-800/80 p-5 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg flex items-center gap-4">
                <div className="bg-emerald-100 dark:bg-emerald-950/45 p-3 rounded-2xl text-emerald-600">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Total Revenue</span>
                  <h3 className="text-xl font-black text-gray-800 dark:text-gray-100">₹{totalRevenue}</h3>
                </div>
              </div>

              <div className="bg-white/80 dark:bg-gray-800/80 p-5 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg flex items-center gap-4">
                <div className="bg-blue-100 dark:bg-blue-950/45 p-3 rounded-2xl text-blue-600">
                  <Sprout className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Listed Crops</span>
                  <h3 className="text-xl font-black text-gray-800 dark:text-gray-100">{activeCount}</h3>
                </div>
              </div>

              <div className="bg-white/80 dark:bg-gray-800/80 p-5 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg flex items-center gap-4">
                <div className="bg-amber-100 dark:bg-amber-950/45 p-3 rounded-2xl text-amber-600">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Total Sales</span>
                  <h3 className="text-xl font-black text-gray-800 dark:text-gray-100">{orders.length}</h3>
                </div>
              </div>
            </div>

            {/* Sales Chart */}
            <div className="bg-white/80 dark:bg-gray-800/80 p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg space-y-4">
              <div>
                <h4 className="font-extrabold text-sm text-gray-850 dark:text-gray-150">Monthly Sales Summary</h4>
                <p className="text-[10px] text-gray-400">Visualization of monthly volume and generated cashflow</p>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={SALES_GRAPH_DATA}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} />
                    <YAxis stroke="#9ca3af" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none", borderRadius: "12px", color: "#fff", fontSize: "12px" }} />
                    <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" name="Net Revenue (₹)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Wallet Withdrawals */}
            <div className="bg-white/80 dark:bg-gray-800/80 p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg space-y-4">
              <div>
                <h4 className="font-extrabold text-sm text-gray-850 dark:text-gray-150 flex items-center gap-1.5">
                  <Landmark className="w-4.5 h-4.5 text-emerald-600" />
                  Recent Payout History
                </h4>
                <p className="text-[10px] text-gray-400">Status logs of profit withdrawals requested from your wallet balance</p>
              </div>

              {withdrawals.length === 0 ? (
                <p className="text-xs text-gray-500 dark:text-gray-400 py-3 text-center bg-gray-50/50 dark:bg-gray-900/30 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                  No withdrawals requested yet. Click "Request Payout" above to withdraw your balance.
                </p>
              ) : (
                <div className="overflow-x-auto scrollbar-thin">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-gray-400 border-b border-gray-100 dark:border-gray-800">
                        <th className="pb-3 font-bold uppercase tracking-wider text-[10px]">Request Date</th>
                        <th className="pb-3 font-bold uppercase tracking-wider text-[10px]">Amount</th>
                        <th className="pb-3 font-bold uppercase tracking-wider text-[10px]">Bank / Account info</th>
                        <th className="pb-3 font-bold uppercase tracking-wider text-[10px] text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-850">
                      {withdrawals.map((w) => (
                        <tr key={w._id} className="text-gray-650 dark:text-gray-300">
                          <td className="py-3 font-medium text-gray-500">{new Date(w.createdAt).toLocaleDateString()}</td>
                          <td className="py-3 font-black text-gray-800 dark:text-gray-150">₹{w.amount}</td>
                          <td className="py-3 text-[10px] font-mono text-gray-500 dark:text-gray-400 max-w-xs truncate">{w.bankDetails}</td>
                          <td className="py-3 text-right">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                              w.status === "approved"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                                : w.status === "rejected"
                                ? "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 animate-pulse"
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

        {/* TAB 2: MANAGE CROPS */}
        {activeTab === "crops" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-100">My listed Produce</h3>
                <p className="text-[10px] text-gray-400">Total active listings: {products.length}</p>
              </div>

              {/* Add Crop Button */}
              {user?.isApproved ? (
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition shadow-md shadow-emerald-500/10"
                >
                  <Plus className="w-4 h-4" />
                  <span>List New Crop</span>
                </button>
              ) : (
                <span className="text-xs bg-amber-50 text-amber-600 px-3 py-1.5 rounded-xl font-bold border border-amber-200">
                  ⚠️ List Pending Approval
                </span>
              )}
            </div>

            {products.length === 0 ? (
              <EmptyState message="You have no active crop listings. Add one by clicking 'List New Crop'." />
            ) : (
              <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg divide-y divide-gray-100 dark:divide-gray-750">
                {products.map((p) => (
                  <div key={p._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                    <img
                      src={p.images[0] || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&auto=format&fit=crop&q=60"}
                      alt={p.name}
                      className="w-12 h-12 object-cover rounded-xl shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-gray-800 dark:text-gray-100 line-clamp-1">{p.name}</h4>
                      <p className="text-[10px] text-gray-400">
                        ₹{p.price} / {p.unit} · Stock: <span className="font-bold text-emerald-600">{p.stock}</span> · {p.isOrganic ? "Organic" : "Inorganic"}
                      </p>
                    </div>
                    <div className="inline-flex gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        className="p-2 text-emerald-650 hover:bg-emerald-50 dark:hover:bg-gray-750 rounded-xl transition cursor-pointer"
                        title="Edit crop details"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p._id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition cursor-pointer"
                        title="Delete crop listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CUSTOMER ORDERS */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            <div>
              <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-100 font-black">Crop Bookings</h3>
              <p className="text-[10px] text-gray-400">Orders containing your harvested crops</p>
            </div>

            {orders.length === 0 ? (
              <EmptyState message="No customers have ordered your crops yet." />
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order._id} className="bg-white/80 dark:bg-gray-800/80 p-5 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg space-y-3">
                    {/* Header Row */}
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-gray-800 dark:text-gray-150">Order #{order._id.slice(-6).toUpperCase()}</span>
                        <span className="text-[10px] text-gray-400 block">{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="font-bold text-emerald-600 text-sm">₹{order.totalAmount}</span>
                        <span className="text-[10px] text-gray-400 block text-right uppercase tracking-wider">{order.paymentMethod}</span>
                      </div>
                    </div>

                    {/* Customer info */}
                    <div className="text-[11px] text-gray-500 bg-gray-50 dark:bg-gray-900/40 p-2.5 rounded-2xl">
                      <span className="font-bold block text-gray-700 dark:text-gray-300">Deliver to:</span>
                      <span>{order.customer?.name} ({order.customer?.phone})</span>
                      <span className="block mt-0.5">{order.shippingAddress}</span>
                    </div>

                    {/* Status updater dropdown */}
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-bold text-gray-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-500 animate-spin" />
                        Status: <span className="text-gray-700 dark:text-gray-200 capitalize">{order.status.replace(/_/g, " ")}</span>
                      </span>

                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                        className="bg-gray-50 dark:bg-gray-950 border border-gray-250 dark:border-gray-800 rounded-xl px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-200 cursor-pointer focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="packed">Packed</option>
                        <option value="shipped">Shipped</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: KISAN ALERTS */}
        {activeTab === "alerts" && (
          <KisanAlerts user={user} />
        )}

        {/* TAB 5: FARM KYC SETTINGS */}
        {activeTab === "settings" && (
          <form onSubmit={handleUpdateProfile} className="bg-white/80 dark:bg-gray-800/80 p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg space-y-6">
            <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-150 flex items-center gap-1.5 pb-2 border-b border-gray-100 dark:border-gray-750">
              <Landmark className="w-4 h-4 text-emerald-600" />
              Cultivator KYC & Credentials Setup
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Farmer Contact Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  required
                  className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Farmer Mobile</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  required
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Farm Name</label>
                <input
                  type="text"
                  value={profileForm.farmName}
                  onChange={(e) => setProfileForm({ ...profileForm, farmName: e.target.value })}
                  placeholder="e.g. Green Field Organic Farm"
                  required
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Farm Location Address</label>
                <input
                  type="text"
                  value={profileForm.farmAddress}
                  onChange={(e) => setProfileForm({ ...profileForm, farmAddress: e.target.value })}
                  placeholder="Pimpalgaon, Nashik, MH"
                  required
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Aadhaar Card (12 Digits)</label>
                <input
                  type="text"
                  value={profileForm.aadhaarNumber}
                  onChange={(e) => setProfileForm({ ...profileForm, aadhaarNumber: e.target.value })}
                  placeholder="1234-5678-9012"
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">PAN Card Number</label>
                <input
                  type="text"
                  value={profileForm.panNumber}
                  onChange={(e) => setProfileForm({ ...profileForm, panNumber: e.target.value })}
                  placeholder="ABCDE1234F"
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold text-gray-400 tracking-wider mb-1">Settlement Bank Account Number & IFSC</label>
                <input
                  type="text"
                  value={profileForm.bankAccount}
                  onChange={(e) => setProfileForm({ ...profileForm, bankAccount: e.target.value })}
                  placeholder="e.g. HDFC A/C 987654321, IFSC HDFC0001"
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-2xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/10 transition disabled:opacity-50"
            >
              <CheckCircle className="w-4.5 h-4.5" />
              <span>{savingProfile ? "Saving Credentials..." : "Submit KYC Updates"}</span>
            </button>
          </form>
        )}
      </div>

      {/* NEW PRODUCT (CROP) LISTING MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-6 w-full max-w-xl max-h-[85vh] overflow-y-auto scrollbar-thin"
            >
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-100 dark:border-gray-800">
                <h3 className="font-black text-gray-800 dark:text-gray-100 flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-emerald-600" />
                  List a Harvest (Add Crop)
                </h3>
                <button type="button" onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
              </div>

              <form onSubmit={handleAddProduct} className="space-y-4 text-xs text-gray-650">
                <div>
                  <label className="block font-bold text-gray-400 mb-1">Crop / Product Name</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleFormChange}
                    required
                    placeholder="e.g. Fresh Red Carrots"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-400 mb-1">Crop Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    rows="3"
                    placeholder="Cultivated using compost manure..."
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Crop Category</label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleFormChange}
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-700 dark:text-gray-250"
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Crop Location Source</label>
                    <input
                      name="location"
                      value={form.location}
                      onChange={handleFormChange}
                      placeholder="e.g. Nashik, MH"
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Price (INR)</label>
                    <input
                      type="number"
                      name="price"
                      value={form.price}
                      onChange={handleFormChange}
                      required
                      placeholder="₹40"
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Stock Vol</label>
                    <input
                      type="number"
                      name="stock"
                      value={form.stock}
                      onChange={handleFormChange}
                      required
                      placeholder="50"
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Unit Weight</label>
                    <input
                      name="unit"
                      value={form.unit}
                      onChange={handleFormChange}
                      placeholder="kg, dozen, bundle"
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Discount (%)</label>
                    <input
                      type="number"
                      name="discount"
                      value={form.discount}
                      onChange={handleFormChange}
                      min="0"
                      max="99"
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Package Weight (kg)</label>
                    <input
                      type="number"
                      name="weight"
                      value={form.weight}
                      onChange={handleFormChange}
                      placeholder="1"
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Delivery Time Estimate</label>
                    <input
                      name="deliveryTime"
                      value={form.deliveryTime}
                      onChange={handleFormChange}
                      placeholder="e.g. 2-3 Days"
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Return / Refund Policy</label>
                    <input
                      name="returnPolicy"
                      value={form.returnPolicy}
                      onChange={handleFormChange}
                      placeholder="e.g. Perishable items. No return."
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-400 mb-1.5">Crop Images</label>
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById("crop-image-input").click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        document.getElementById("crop-image-input").click();
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all duration-300 relative ${
                      dragActive
                        ? "border-emerald-500 bg-emerald-50/15 scale-[1.01]"
                        : "border-gray-300 dark:border-gray-800 hover:border-emerald-500 bg-gray-50/50 dark:bg-gray-950/20"
                    }`}
                  >
                    <input
                      type="file"
                      id="crop-image-input"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />

                    {uploadingImage ? (
                      <div className="flex flex-col items-center justify-center space-y-1.5 py-3">
                        <RefreshCw className="w-5 h-5 text-emerald-500 animate-spin" />
                        <span className="text-[10px] text-gray-400 font-bold">Uploading to Cloudinary...</span>
                      </div>
                    ) : (
                      <div className="space-y-1 py-1">
                        <span className="text-2xl block">📸</span>
                        <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">
                          Drag & drop crop images here, or <span className="text-emerald-600 dark:text-emerald-400">browse</span>
                        </p>
                        <p className="text-[9px] text-gray-400">Supports PNG, JPG, JPEG (Max 5MB)</p>
                      </div>
                    )}

                    {dragActive && (
                      <m.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 bg-emerald-600/10 flex items-center justify-center rounded-2xl border border-emerald-500"
                      >
                        <span className="text-xs font-black text-emerald-600 animate-pulse">Drop Food Images!</span>
                      </m.div>
                    )}
                  </div>

                  {form.images && form.images.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 mt-3">
                      {form.images.map((url, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-gray-850 group shadow-xs">
                          <img
                            src={url}
                            alt="Crop preview"
                            className="w-full h-full object-cover transition duration-350 group-hover:scale-105"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-1 right-1 bg-red-650 hover:bg-red-750 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <label className="flex items-center gap-2 cursor-pointer py-1 text-xs select-none">
                  <input
                    type="checkbox"
                    name="isOrganic"
                    checked={form.isOrganic}
                    onChange={handleFormChange}
                    className="accent-emerald-600 rounded cursor-pointer"
                  />
                  <span className="font-bold text-gray-600 dark:text-gray-300">This crop is certified Organic / Chemical-free</span>
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-500/10 cursor-pointer disabled:opacity-50 text-xs transition mt-2"
                >
                  {saving ? "Publishing listing..." : "Publish Crop Listing"}
                </button>
              </form>
            </m.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT PRODUCT (CROP) LISTING MODAL */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-6 w-full max-w-xl max-h-[85vh] overflow-y-auto scrollbar-thin"
            >
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-100 dark:border-gray-800">
                <h3 className="font-black text-gray-850 dark:text-gray-100 flex items-center gap-2">
                  <Edit className="w-5 h-5 text-emerald-600 animate-pulse" />
                  Edit Listed Crop Details
                </h3>
                <button type="button" onClick={() => setEditingProduct(null)} className="text-gray-400 hover:text-gray-600">✕</button>
              </div>

              <form onSubmit={handleEditProduct} className="space-y-4 text-xs text-gray-650">
                <div>
                  <label className="block font-bold text-gray-400 mb-1">Crop / Product Name</label>
                  <input
                    name="name"
                    value={editForm.name}
                    onChange={handleEditFormChange}
                    required
                    placeholder="e.g. Fresh Red Carrots"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-400 mb-1">Crop Description</label>
                  <textarea
                    name="description"
                    value={editForm.description}
                    onChange={handleEditFormChange}
                    rows="3"
                    placeholder="Cultivated using compost manure..."
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Crop Category</label>
                    <select
                      name="category"
                      value={editForm.category}
                      onChange={handleEditFormChange}
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-700 dark:text-gray-250"
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Crop Location Source</label>
                    <input
                      name="location"
                      value={editForm.location}
                      onChange={handleEditFormChange}
                      placeholder="e.g. Nashik, MH"
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Price (INR)</label>
                    <input
                      type="number"
                      name="price"
                      value={editForm.price}
                      onChange={handleEditFormChange}
                      required
                      placeholder="₹40"
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Stock Vol</label>
                    <input
                      type="number"
                      name="stock"
                      value={editForm.stock}
                      onChange={handleEditFormChange}
                      required
                      placeholder="50"
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Unit Weight</label>
                    <input
                      name="unit"
                      value={editForm.unit}
                      onChange={handleEditFormChange}
                      placeholder="kg, dozen, bundle"
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Discount (%)</label>
                    <input
                      type="number"
                      name="discount"
                      value={editForm.discount}
                      onChange={handleEditFormChange}
                      min="0"
                      max="99"
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Package Weight (kg)</label>
                    <input
                      type="number"
                      name="weight"
                      value={editForm.weight}
                      onChange={handleEditFormChange}
                      placeholder="1"
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-850 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Delivery Time Estimate</label>
                    <input
                      name="deliveryTime"
                      value={editForm.deliveryTime}
                      onChange={handleEditFormChange}
                      placeholder="e.g. 2-3 Days"
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-850 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 mb-1">Return / Refund Policy</label>
                    <input
                      name="returnPolicy"
                      value={editForm.returnPolicy}
                      onChange={handleEditFormChange}
                      placeholder="e.g. Perishable items. No return."
                      required
                      className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-850 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-400 mb-1.5">Crop Images</label>
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDragActive(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleImageUpload(e.dataTransfer.files, true);
                      }
                    }}
                    onClick={() => document.getElementById("edit-crop-image-input").click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        document.getElementById("edit-crop-image-input").click();
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all duration-300 relative ${
                      dragActive
                        ? "border-emerald-500 bg-emerald-50/15 scale-[1.01]"
                        : "border-gray-300 dark:border-gray-800 hover:border-emerald-500 bg-gray-50/50 dark:bg-gray-955/20"
                    }`}
                  >
                    <input
                      type="file"
                      id="edit-crop-image-input"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleImageUpload(e.target.files, true);
                        }
                      }}
                    />

                    {uploadingImage ? (
                      <div className="flex flex-col items-center justify-center space-y-1.5 py-3">
                        <RefreshCw className="w-5 h-5 text-emerald-500 animate-spin" />
                        <span className="text-[10px] text-gray-400 font-bold">Uploading to Cloudinary...</span>
                      </div>
                    ) : (
                      <div className="space-y-1 py-1">
                        <span className="text-2xl block">📸</span>
                        <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">
                          Drag & drop crop images here, or <span className="text-emerald-600 dark:text-emerald-400">browse</span>
                        </p>
                        <p className="text-[9px] text-gray-450">Supports PNG, JPG, JPEG (Max 5MB)</p>
                      </div>
                    )}

                    {dragActive && (
                      <m.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 bg-emerald-600/10 flex items-center justify-center rounded-2xl border border-emerald-500"
                      >
                        <span className="text-xs font-black text-emerald-600 animate-pulse">Drop Food Images!</span>
                      </m.div>
                    )}
                  </div>

                  {editForm.images && editForm.images.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 mt-3">
                      {editForm.images.map((url, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-gray-850 group shadow-xs">
                          <img
                            src={url}
                            alt="Crop preview"
                            className="w-full h-full object-cover transition duration-350 group-hover:scale-105"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx, true)}
                            className="absolute top-1 right-1 bg-red-650 hover:bg-red-750 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <label className="flex items-center gap-2 cursor-pointer py-1 text-xs select-none">
                  <input
                    type="checkbox"
                    name="isOrganic"
                    checked={editForm.isOrganic}
                    onChange={handleEditFormChange}
                    className="accent-emerald-600 rounded cursor-pointer"
                  />
                  <span className="font-bold text-gray-600 dark:text-gray-300">This crop is certified Organic / Chemical-free</span>
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-500/10 cursor-pointer disabled:opacity-50 text-xs transition mt-2"
                >
                  {saving ? "Saving changes..." : "Save Changes"}
                </button>
              </form>
            </m.div>
          </div>
        )}
      </AnimatePresence>

      {/* WITHDRAW CASH MODAL */}
      <AnimatePresence>
        {showWithdrawModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-6 w-full max-w-sm"
            >
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-150 dark:border-gray-800">
                <h3 className="font-black text-gray-800 dark:text-gray-100 flex items-center gap-1.5">
                  <Landmark className="w-5 h-5 text-emerald-600" />
                  Request Cash Out
                </h3>
                <button type="button" onClick={() => setShowWithdrawModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
              </div>

              <form onSubmit={handleWithdrawSubmit} className="space-y-4">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider mb-1">Available balance</span>
                  <span className="text-xl font-black text-gray-800 dark:text-gray-100">₹{user?.walletBalance || 0}</span>
                </div>

                {(!user?.bankAccount || user.bankAccount.trim() === "") ? (
                  <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-3 rounded-2xl text-[10px] text-amber-700 dark:text-amber-300">
                    ⚠️ You must fill in settlement Bank details under <b>Farm KYC Profile</b> tab before initiating cash out.
                  </div>
                ) : (
                  <>
                    <div className="text-[11px] text-gray-500 bg-gray-50 dark:bg-gray-950 p-2.5 rounded-2xl">
                      <span className="font-bold block">Settling to:</span>
                      <span>{user?.bankAccount}</span>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                        Withdrawal Amount (₹)
                      </label>
                      <input
                        type="number"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        required
                        placeholder="₹500"
                        className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2.5 text-xs text-gray-800 dark:text-gray-100"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={withdrawing}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-2xl text-xs cursor-pointer shadow-md shadow-emerald-500/10 disabled:opacity-50 transition"
                    >
                      {withdrawing ? "Validating settlement..." : "Transfer to Bank"}
                    </button>
                  </>
                )}
              </form>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default FarmerDashboard;

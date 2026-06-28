import { useEffect, useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { User, Lock, Wallet, Share2, Award, Plus, CheckCircle, RefreshCw, Phone } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState("info"); // info, security, referral
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Profile fields state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Wallet state
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [topupAmount, setTopupAmount] = useState("");
  const [toppingUp, setToppingUp] = useState(false);

  // Avatar upload states
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarDragActive, setAvatarDragActive] = useState(false);

  async function loadProfile() {
    try {
      const res = await api.get("/auth/me");
      setProfile(res.data);
      setName(res.data.name || "");
      setPhone(res.data.phone || "");
    } catch (error) {
      toast.error("Could not synchronize profile stats");
    } finally {
      setLoading(false);
    }
  }

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setAvatarDragActive(true);
    } else if (e.type === "dragleave") {
      setAvatarDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAvatarDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAvatarUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleAvatarUpload(e.target.files[0]);
    }
  };

  async function handleAvatarUpload(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please provide an image file.");
      return;
    }

    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const imageUrl = res.data.url;

      const updateRes = await api.put("/auth/update-profile", { profileImage: imageUrl });
      setProfile(updateRes.data.user);
      updateUser({ profileImage: imageUrl });
      toast.success("Profile picture updated!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload avatar.");
    } finally {
      setUploadingAvatar(false);
      setAvatarDragActive(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  // Update profile handler
  async function handleUpdateProfile(e) {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const res = await api.put("/auth/update-profile", { name, phone });
      toast.success("Profile saved!");
      setProfile(res.data.user);
      
      // Update session Storage if any
      const stored = localStorage.getItem("user:v1");
      if (stored) {
        const u = JSON.parse(stored);
        localStorage.setItem("user:v1", JSON.stringify({ ...u, name, phone }));
      }
    } catch (error) {
      toast.error("Failed to update profile.");
    } finally {
      setUpdatingProfile(false);
    }
  }

  // Change password handler
  async function handleChangePassword(e) {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await api.put("/auth/change-password", { currentPassword, newPassword });
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
    } catch (error) {
      const message = error.response?.data?.message || "Could not change password";
      toast.error(message);
    } finally {
      setSavingPassword(false);
    }
  }

  // Wallet Top-up handler
  async function handleTopUp(e) {
    e.preventDefault();
    const val = Number(topupAmount);
    if (!val || val <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }

    setToppingUp(true);
    try {
      const res = await api.post("/auth/wallet-topup", { amount: val });
      toast.success(`₹${val} successfully added to your wallet!`);
      setShowWalletModal(false);
      setTopupAmount("");
      // Update local state balance
      setProfile(prev => ({ ...prev, walletBalance: res.data.walletBalance }));
    } catch (error) {
      toast.error("Wallet top-up failed.");
    } finally {
      setToppingUp(false);
    }
  }

  function handleShareReferral() {
    const refLink = `${window.location.origin}/register?ref=${profile?.id || "admin"}`;
    navigator.clipboard.writeText(refLink);
    toast.success("Referral invitation link copied to clipboard!");
  }

  if (loading) return <Loader />;

  return (
    <div className="space-y-8">
      {/* Profile Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-green-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => document.getElementById("avatar-input").click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                document.getElementById("avatar-input").click();
              }
            }}
            tabIndex={0}
            role="button"
            className={`relative w-20 h-20 rounded-2xl border-2 border-dashed flex items-center justify-center cursor-pointer overflow-hidden group shadow-md transition-all duration-300 ${
              avatarDragActive
                ? "border-amber-300 bg-white/20 scale-105"
                : "border-white/20 hover:border-white/50 bg-white/10 hover:bg-white/15"
            }`}
            title="Drag & drop or click to upload profile image"
          >
            <input
              type="file"
              id="avatar-input"
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />

            {uploadingAvatar ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-xs">
                <RefreshCw className="w-6 h-6 animate-spin text-white" />
              </div>
            ) : profile?.profileImage ? (
              <img
                src={profile.profileImage}
                alt={profile.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            ) : (
              <span className="text-3xl text-emerald-100 group-hover:scale-110 transition-transform duration-300">
                {profile?.name ? profile.name.charAt(0).toUpperCase() : "👤"}
              </span>
            )}

            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="text-[9px] uppercase font-black tracking-wider text-white">Upload</span>
            </div>

            {avatarDragActive && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-emerald-600/60 flex items-center justify-center border border-amber-300"
              >
                <span className="text-xs font-black text-amber-250 animate-pulse">Drop!</span>
              </m.div>
            )}
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-black">{profile?.name}</h1>
            <p className="text-xs text-emerald-150 font-semibold uppercase tracking-wider">
              Role: <span className="text-white">{profile?.role}</span>
            </p>
          </div>
        </div>

        {/* Wallet Overview Panel */}
        <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 text-center shrink-0 w-full sm:w-auto">
          <span className="text-[10px] uppercase font-black text-emerald-100 tracking-wider flex items-center justify-center gap-1">
            <Wallet className="w-3.5 h-3.5" />
            Wallet Funds
          </span>
          <h2 className="text-2xl font-black">₹{profile?.walletBalance || 0}</h2>
          <button
            type="button"
            onClick={() => setShowWalletModal(true)}
            className="mt-1 text-[11px] font-bold bg-white text-emerald-700 hover:bg-emerald-50 px-3 py-1 rounded-lg cursor-pointer transition flex items-center gap-1 mx-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Cash</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-250 dark:border-gray-800 text-xs sm:text-sm font-bold text-gray-400 gap-6">
        {[
          { id: "info", label: "My Profile Info", icon: User },
          { id: "security", label: "Security & Login", icon: Lock },
          { id: "referral", label: "Refer & Earn", icon: Award }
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

      {/* TAB SLOTS */}
      <div className="min-h-[300px]">
        {/* Tab 1: Profile Info Form */}
        {activeTab === "info" && (
          <form onSubmit={handleUpdateProfile} className="bg-white/80 dark:bg-gray-800/80 p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg space-y-4 max-w-xl">
            <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-150 flex items-center gap-1.5 pb-2 border-b border-gray-100 dark:border-gray-750">
              <User className="w-4 h-4 text-emerald-600" />
              Basic Information
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Email Address (Locked)</label>
                <input
                  type="email"
                  value={profile?.email}
                  disabled
                  className="w-full bg-gray-100 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl px-3 py-2.5 text-xs text-gray-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2.5 text-xs text-gray-800 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Mobile / Phone</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="+91 9988776655"
                    className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-gray-800 dark:text-gray-100"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={updatingProfile}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-2xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/10 transition disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{updatingProfile ? "Saving..." : "Save Details"}</span>
            </button>
          </form>
        )}

        {/* Tab 2: Security Change Password */}
        {activeTab === "security" && (
          <form onSubmit={handleChangePassword} className="bg-white/80 dark:bg-gray-800/80 p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg space-y-4 max-w-xl">
            <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-150 flex items-center gap-1.5 pb-2 border-b border-gray-100 dark:border-gray-750">
              <Lock className="w-4 h-4 text-emerald-600" />
              Change Login Password
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2.5 text-xs text-gray-800 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl px-3 py-2.5 text-xs text-gray-800 dark:text-gray-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-2xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/10 transition disabled:opacity-50"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{savingPassword ? "Updating..." : "Update Password"}</span>
            </button>
          </form>
        )}

        {/* Tab 3: Referral program */}
        {activeTab === "referral" && (
          <div className="bg-white/80 dark:bg-gray-800/80 p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg space-y-6 max-w-xl">
            <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-150 flex items-center gap-1.5 pb-2 border-b border-gray-100 dark:border-gray-750">
              <Award className="w-4 h-4 text-emerald-600" />
              Referral Rewards Program
            </h3>

            <div className="space-y-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 flex gap-3 items-center">
                <span className="text-2xl shrink-0">🎁</span>
                <div className="text-xs">
                  <span className="font-black block text-gray-800 dark:text-gray-250">Invite Friends, Earn ₹50!</span>
                  <span className="text-gray-500 dark:text-gray-400">Share your custom invitation link. When they register and place their first fresh crop order, you get ₹50 cash in your wallet!</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Your Referral Link</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={`${window.location.origin}/register?ref=${profile?.id || "user"}`}
                    disabled
                    className="flex-1 bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs text-gray-500 cursor-not-allowed"
                  />
                  <button
                    type="button"
                    onClick={handleShareReferral}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition shadow-md shadow-emerald-500/10"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              {/* Referral analytics grid */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-2xl text-center border border-gray-100 dark:border-gray-850">
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">Friends Invited</span>
                  <span className="text-lg font-black text-gray-800 dark:text-gray-150">0</span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-2xl text-center border border-gray-100 dark:border-gray-850">
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">Total Rewards</span>
                  <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">₹0</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ADD CASH MODAL */}
      <AnimatePresence>
        {showWalletModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-6 w-full max-w-sm"
            >
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-150 dark:border-gray-800">
                <h3 className="font-black text-gray-800 dark:text-gray-100 flex items-center gap-1.5">
                  <Wallet className="w-5 h-5 text-emerald-600" />
                  Top Up Wallet Funds
                </h3>
                <button type="button" onClick={() => setShowWalletModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
              </div>

              <form onSubmit={handleTopUp} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Amount to Add (₹)
                  </label>
                  <input
                    type="number"
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(e.target.value)}
                    required
                    placeholder="₹500"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2.5 text-xs text-gray-800 dark:text-gray-100"
                  />
                </div>

                <div className="text-[10px] text-center text-gray-400">
                  *This will add mock balance directly to your user session for testing purchases.
                </div>

                <button
                  type="submit"
                  disabled={toppingUp}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-2xl text-xs cursor-pointer shadow-md shadow-emerald-500/10 disabled:opacity-50 transition"
                >
                  {toppingUp ? "Authorizing transaction..." : "Authorize Mock Deposit"}
                </button>
              </form>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Profile;

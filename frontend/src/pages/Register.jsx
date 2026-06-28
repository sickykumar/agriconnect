import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, User, Phone, ArrowRight, Leaf, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: roleParam === "farmer" ? "farmer" : "customer"
  });
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      if (form.role === "farmer") {
        toast.success("Farmer account created! It will require Admin approval before you can sell crops.");
      } else {
        toast.success("Welcome to AgriConnect! Account created.");
      }
      navigate("/");
    } catch (error) {
      const message = error.response?.data?.message || "Registration failed";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-teal-100 dark:from-gray-900 dark:via-gray-950 dark:to-emerald-950/20 px-4 transition-colors duration-250">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md p-8 rounded-3xl shadow-xl border border-white/20 dark:border-gray-800/40 w-full max-w-md my-8"
      >
        {/* Brand Header */}
        <div className="text-center mb-6 space-y-1">
          <div className="inline-flex bg-emerald-100 dark:bg-emerald-950/80 p-3 rounded-2xl text-emerald-600 dark:text-emerald-400 mb-2">
            <Leaf className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-gray-150">
            Create an Account
          </h1>
          <p className="text-xs text-gray-400 dark:text-gray-500 font-semibold tracking-wide uppercase">
            Join the direct farm marketplace
          </p>
        </div>

        {/* Role Toggles (Visual Tabs) */}
        <div className="grid grid-cols-2 bg-gray-100 dark:bg-gray-950 p-1 rounded-2xl mb-5">
          <button
            type="button"
            onClick={() => setForm({ ...form, role: "customer" })}
            className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              form.role === "customer"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            Shopping Customer
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, role: "farmer" })}
            className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              form.role === "farmer"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            Local Farmer
          </button>
        </div>

        {/* Farmer Information Box */}
        {form.role === "farmer" && (
          <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-250/20 p-3 rounded-2xl mb-5 flex gap-2 text-[11px] text-emerald-700 dark:text-emerald-300">
            <ShieldAlert className="w-4 h-4 shrink-0 text-emerald-500" />
            <div>
              <span className="font-bold block">Important for Farmers</span>
              To list crops, you will need to fill in your farm details and KYC documents on the Farm Dashboard, pending admin review.
            </div>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-3" />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="John Doe"
                className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-3" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="name@domain.com"
                className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-3" />
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                placeholder="+91 99887 76655"
                className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-3" />
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                placeholder="••••••••"
                className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 text-sm cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? "Registering account..." : "Create Account"}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
            Login Here
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default Register;

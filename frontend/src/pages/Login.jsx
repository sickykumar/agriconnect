import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, Leaf, ShieldAlert, KeyRound } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Forgot password states
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [sendingForgot, setSendingForgot] = useState(false);

  async function handleForgotSubmit(e) {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      toast.error("Please enter your email.");
      return;
    }
    setSendingForgot(true);
    try {
      await api.post("/auth/forgot-password", { email: forgotEmail });
      toast.success("A temporary 5-minute password has been sent to your email!");
      setEmail(forgotEmail); // prefill email field
      setShowForgot(false);
    } catch (error) {
      const message = error.response?.data?.message || "Failed to send recovery email.";
      toast.error(message);
    } finally {
      setSendingForgot(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Successfully logged in!");
      navigate("/");
    } catch (error) {
      const message = error.response?.data?.message || "Invalid email or password";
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
        className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md p-8 rounded-3xl shadow-xl border border-white/20 dark:border-gray-800/40 w-full max-w-md"
      >
        {/* Brand/Welcome Header */}
        <div className="text-center mb-6 space-y-1">
          <div className="inline-flex bg-emerald-100 dark:bg-emerald-950/80 p-3 rounded-2xl text-emerald-600 dark:text-emerald-400 mb-2">
            <Leaf className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-gray-150">
            Welcome to AgriConnect
          </h1>
          <p className="text-xs text-gray-400 dark:text-gray-500 font-semibold tracking-wide uppercase">
            Farm Fresh Directly From Farmers
          </p>
        </div>

        {/* Info Banner for Demonstration */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-3 rounded-2xl mb-5 flex gap-2 text-[11px] text-amber-700 dark:text-amber-300">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-500" />
          <div>
            <span className="font-bold block">Testing Accounts (Password: 123456)</span>
            Customer: <code className="font-mono">customer@agriconnect.com</code> <br />
            Farmer: <code className="font-mono">farmer@agriconnect.com</code> <br />
            Admin: <code className="font-mono">admin@agriconnect.com</code>
          </div>
        </div>

        {/* Forms */}
        {!showForgot ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="yourname@domain.com"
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>
            </div>

            {/* Remember me row */}
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <label className="flex items-center gap-2 cursor-pointer select-none text-gray-500 dark:text-gray-400">
                <input type="checkbox" className="accent-emerald-600 rounded cursor-pointer" />
                <span>Remember me</span>
              </label>
              <a href="#" onClick={(e) => { e.preventDefault(); setShowForgot(true); }} className="hover:underline">
                Forgot Password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 text-sm cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? "Logging in..." : "Access Dashboard"}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-3 rounded-2xl text-[10px] text-emerald-700 dark:text-emerald-300 leading-relaxed">
              <span className="font-bold block">Password Recovery</span>
              We will mail you a demo login password. Note that this credentials expires in exactly <strong>5 minutes</strong>.
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Register Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-3" />
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                  placeholder="yourname@domain.com"
                  className="w-full bg-gray-50 dark:bg-gray-955 border border-gray-300 dark:border-gray-800 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={sendingForgot}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 text-sm cursor-pointer disabled:opacity-50"
            >
              <span>{sendingForgot ? "Sending Temporary Password..." : "Send Temporary Password"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowForgot(false)}
              className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-200 font-bold py-3 rounded-2xl active:scale-95 transition-all text-sm cursor-pointer"
            >
              Cancel & Back to Login
            </button>
          </form>
        )}

        {/* Footer info */}
        <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-6">
          Don't have an account?{" "}
          <Link to="/register" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
            Register Here
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default Login;

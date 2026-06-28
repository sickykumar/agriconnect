import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";
import { Leaf, ShoppingBag, Heart, Sun, Moon, LogOut, User, LayoutDashboard, Shield, Menu, X } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";

function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  function handleLogout() {
    logout();
    toast.success("Successfully logged out");
    setIsOpen(false);
    navigate("/");
  }

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200/50 dark:border-gray-800/50 sticky top-0 z-50 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between relative">
        {/* Brand Logo */}
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2 group">
          <div className="bg-emerald-100 dark:bg-emerald-950 p-2 rounded-xl group-hover:rotate-12 transition-transform duration-300">
            <Leaf className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <span className="text-xl font-black bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent tracking-tight">
              AgriConnect
            </span>
            <span className="block text-[9px] uppercase tracking-wider text-gray-400 font-semibold -mt-1.5">
              Direct farm produce
            </span>
          </div>
        </Link>

        {/* Desktop Links (Visible md and up) */}
        <div className="hidden md:flex items-center gap-5 font-medium text-sm text-gray-700 dark:text-gray-200">
          <Link to="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
            Home
          </Link>

          {/* Theme switcher */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-750 transition-colors duration-250 cursor-pointer"
            title="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4 text-gray-600" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>

          {/* Wishlist link with Heart Icon */}
          <Link
            to="/wishlist"
            className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1"
          >
            <Heart className="w-4 h-4" />
            <span className="hidden sm:inline">Wishlist</span>
          </Link>

          {/* Cart link with ShoppingBag Icon & Badge */}
          <Link
            to="/cart"
            className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5 relative py-1 px-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-xl"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="font-semibold text-xs">Cart</span>
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] w-5 h-5 flex items-center justify-center font-bold rounded-full border border-white dark:border-gray-900 shadow-sm">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-4 border-l border-gray-200 dark:border-gray-800 pl-4">
              {/* Conditional Dashboard Link */}
              {user.role === "farmer" && (
                <Link
                  to="/farmer"
                  className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1.5 rounded-xl border border-emerald-150/25"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden md:inline">Farm Panel</span>
                </Link>
              )}

              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="text-amber-600 dark:text-amber-400 hover:text-amber-700 font-semibold flex items-center gap-1 bg-amber-50 dark:bg-amber-950/20 px-3 py-1.5 rounded-xl border border-amber-150/25"
                >
                  <Shield className="w-4 h-4" />
                  <span className="hidden md:inline">Admin Panel</span>
                </Link>
              )}

              {/* Customer Orders list */}
              {user.role === "customer" && (
                <Link to="/orders" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                  My Orders
                </Link>
              )}

              {/* Profile Link */}
              <Link
                to="/profile"
                className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1"
                title="My Profile"
              >
                <User className="w-4 h-4" />
                <span className="max-w-[70px] truncate hidden lg:inline">
                  {user.name}
                </span>
              </Link>

              {/* Logout Button */}
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 bg-gray-100 hover:bg-rose-100 hover:text-rose-700 dark:bg-gray-800 dark:hover:bg-rose-950 dark:hover:text-rose-300 text-gray-600 dark:text-gray-300 px-3 py-1.5 rounded-xl transition duration-200 cursor-pointer text-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Exit</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 border-l border-gray-200 dark:border-gray-800 pl-4">
              <Link
                to="/login"
                className="text-gray-600 dark:text-gray-300 hover:text-emerald-600 transition-colors text-xs font-semibold px-2 py-1"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-md shadow-emerald-500/20 transition-all duration-200"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Action Controls (Visible on mobile only) */}
        <div className="flex md:hidden items-center gap-3">
          {/* Theme switcher */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-750 transition-colors duration-250 cursor-pointer"
            title="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4 text-gray-600" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>

          {/* Cart Icon & Badge */}
          <Link
            to="/cart"
            onClick={closeMenu}
            className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center relative py-2 px-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-xl"
          >
            <ShoppingBag className="w-4.5 h-4.5" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] w-4.5 h-4.5 flex items-center justify-center font-bold rounded-full border border-white dark:border-gray-900 shadow-sm">
                {count}
              </span>
            )}
          </Link>

          {/* Hamburger button */}
          <button
            type="button"
            onClick={toggleMenu}
            className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-750 rounded-xl transition duration-200 cursor-pointer"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="md:hidden border-t border-gray-250/20 dark:border-gray-800/50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md overflow-hidden"
          >
            <div className="px-5 py-4 flex flex-col gap-4 font-medium text-sm text-gray-700 dark:text-gray-200">
              <Link
                to="/"
                onClick={closeMenu}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-1.5 border-b border-gray-100 dark:border-gray-800/40"
              >
                Home
              </Link>
              <Link
                to="/wishlist"
                onClick={closeMenu}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-2 py-1.5 border-b border-gray-100 dark:border-gray-800/40"
              >
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Wishlist</span>
              </Link>

              {user ? (
                <>
                  {user.role === "farmer" && (
                    <Link
                      to="/farmer"
                      onClick={closeMenu}
                      className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 font-semibold flex items-center gap-2 py-1.5 border-b border-gray-100 dark:border-gray-800/40"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Farm Panel</span>
                    </Link>
                  )}

                  {user.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={closeMenu}
                      className="text-amber-600 dark:text-amber-400 hover:text-amber-700 font-semibold flex items-center gap-2 py-1.5 border-b border-gray-100 dark:border-gray-800/40"
                    >
                      <Shield className="w-4 h-4" />
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  {user.role === "customer" && (
                    <Link
                      to="/orders"
                      onClick={closeMenu}
                      className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-1.5 border-b border-gray-100 dark:border-gray-800/40"
                    >
                      My Orders
                    </Link>
                  )}

                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-2 py-1.5 border-b border-gray-100 dark:border-gray-800/40"
                  >
                    <User className="w-4 h-4 text-emerald-500" />
                    <span>My Profile ({user.name})</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 dark:text-rose-300 py-2.5 rounded-xl transition duration-200 cursor-pointer text-xs font-bold mt-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Exit / Logout</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2.5 pt-2">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="text-center text-gray-700 dark:text-gray-200 hover:bg-gray-105 dark:hover:bg-gray-800 border border-gray-250 dark:border-gray-750 py-2.5 rounded-xl text-xs font-bold transition duration-200"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="text-center bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition duration-200"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default Navbar;

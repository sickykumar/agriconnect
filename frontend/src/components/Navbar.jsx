// src/components/Navbar.jsx
// The top navigation bar shown on every page.

import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";

function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    toast.success("Logged out");
    navigate("/");
  }

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo / brand name */}
        <Link to="/" className="text-2xl font-bold text-brand-dark dark:text-brand-light">
          AgriConnect
        </Link>

        {/* Links on the right */}
        <div className="flex items-center gap-4">
          <Link to="/" className="text-gray-700 dark:text-gray-200 hover:text-brand-dark transition">
            Home
          </Link>

          {/* Dark mode toggle button */}
          <button
            onClick={toggleTheme}
            className="text-gray-700 dark:text-gray-200 hover:text-brand-dark transition"
            title="Toggle dark mode"
          >
            {theme === "light" ? "\uD83C\uDF19" : "\u2600\uFE0F"}
          </button>

          {/* Wishlist link */}
          <Link
            to="/wishlist"
            className="text-gray-700 dark:text-gray-200 hover:text-brand-dark transition"
          >
            Wishlist
          </Link>

          {/* Cart link with a count badge */}
          <Link
            to="/cart"
            className="relative text-gray-700 dark:text-gray-200 hover:text-brand-dark transition"
          >
            Cart
            {count > 0 && (
              <span className="absolute -top-2 -right-3 bg-brand text-white text-xs rounded-full px-1.5">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            // Logged in: show the name and a logout button
            <>
              <Link
                to="/orders"
                className="text-gray-700 dark:text-gray-200 hover:text-brand-dark transition"
              >
                Orders
              </Link>

              <Link
                to="/profile"
                className="text-gray-700 dark:text-gray-200 hover:text-brand-dark transition"
              >
                Profile
              </Link>

              {/* Farmers get a link to their dashboard */}
              {user.role === "farmer" && (
                <Link
                  to="/farmer"
                  className="text-gray-700 dark:text-gray-200 hover:text-brand-dark transition"
                >
                  Dashboard
                </Link>
              )}

              {/* Admins get a link to the admin dashboard */}
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="text-gray-700 dark:text-gray-200 hover:text-brand-dark transition"
                >
                  Admin
                </Link>
              )}

              <span className="text-gray-600 dark:text-gray-300 text-sm hidden sm:inline">
                Hi, {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="bg-brand text-white px-4 py-1.5 rounded-lg hover:bg-brand-dark transition"
              >
                Logout
              </button>
            </>
          ) : (
            // Logged out: show login and register links
            <>
              <Link
                to="/login"
                className="text-gray-700 dark:text-gray-200 hover:text-brand-dark transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-brand text-white px-4 py-1.5 rounded-lg hover:bg-brand-dark transition"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

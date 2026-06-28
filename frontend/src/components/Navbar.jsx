// src/components/Navbar.jsx
// The top navigation bar shown on every page.

import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    toast.success("Logged out");
    navigate("/");
  }

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo / brand name */}
        <Link to="/" className="text-2xl font-bold text-brand-dark">
          AgriConnect
        </Link>

        {/* Links on the right */}
        <div className="flex items-center gap-4">
          <Link to="/" className="text-gray-700 hover:text-brand-dark transition">
            Home
          </Link>

          {/* Cart link with a count badge */}
          <Link
            to="/cart"
            className="relative text-gray-700 hover:text-brand-dark transition"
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
              <span className="text-gray-600 text-sm hidden sm:inline">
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
                className="text-gray-700 hover:text-brand-dark transition"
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

// src/pages/Home.jsx
// A simple home page for now. We will fill it with products later.

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-green-50 px-4 text-center">
      <h1 className="text-4xl font-bold text-brand-dark">AgriConnect</h1>
      <p className="mt-2 text-gray-600">Farm Fresh Directly From Farmers</p>

      {user ? (
        // If logged in, show a greeting and a logout button
        <div className="mt-6">
          <p className="text-gray-700">Welcome, {user.name}!</p>
          <button
            onClick={logout}
            className="mt-3 bg-brand text-white px-5 py-2 rounded-lg hover:bg-brand-dark transition"
          >
            Logout
          </button>
        </div>
      ) : (
        // If not logged in, show login and register links
        <div className="mt-6 flex gap-4">
          <Link
            to="/login"
            className="bg-brand text-white px-5 py-2 rounded-lg hover:bg-brand-dark transition"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="bg-white text-brand-dark border border-brand px-5 py-2 rounded-lg hover:bg-green-100 transition"
          >
            Register
          </Link>
        </div>
      )}
    </div>
  );
}

export default Home;

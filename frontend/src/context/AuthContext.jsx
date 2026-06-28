import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

// 1. Create the context
const AuthContext = createContext();

// 2. A provider component that wraps the app and shares the user
export function AuthProvider({ children }) {
  // Read any saved user from localStorage so the user stays logged in after refresh
  const savedUser = localStorage.getItem("user");
  const [user, setUser] = useState(savedUser ? JSON.parse(savedUser) : null);

  // Fetch fresh profile on mount to sync dynamic state changes (like admin approvals, wallet topups)
  useEffect(() => {
    async function fetchFreshUser() {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const res = await api.get("/auth/me");
          setUser(res.data);
          localStorage.setItem("user", JSON.stringify(res.data));
        } catch (error) {
          // Token expired or invalid, log out
          logout();
        }
      }
    }
    fetchFreshUser();
  }, []);

  // Save the user and token in localStorage and in state
  function saveLogin(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  }

  // Log in: send email and password to the backend
  async function login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    saveLogin(res.data);
    return res.data.user;
  }

  // Register: send the new user details to the backend
  async function register(form) {
    const res = await api.post("/auth/register", form);
    saveLogin(res.data);
    return res.data.user;
  }

  // Log out: clear everything saved on the client
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }

  // Update current user details locally
  function updateUser(userData) {
    setUser(prev => {
      const updated = prev ? { ...prev, ...userData } : null;
      if (updated) {
        localStorage.setItem("user", JSON.stringify(updated));
      }
      return updated;
    });
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. A small helper hook so components can do: const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}

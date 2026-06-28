// src/components/ProtectedRoute.jsx
// Wrap any page that should only be seen by logged-in users.
// If there is no user, send them to the login page.

import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;

// src/components/RoleRoute.jsx
// Wrap any page that should only be seen by a certain role (or roles).
// Example: <RoleRoute roles={["farmer"]}> ... </RoleRoute>
// If the user is not logged in, send them to login.
// If the user has the wrong role, send them home.

import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RoleRoute({ roles, children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default RoleRoute;

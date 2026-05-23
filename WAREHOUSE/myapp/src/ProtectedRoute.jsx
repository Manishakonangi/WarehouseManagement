import { Navigate } from "react-router-dom";

export default function ProtectedRoute({
  children,
  role,
}) {
  const user = JSON.parse(
    localStorage.getItem("user")
  );

  // Not logged in
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  // Normalize roles
  const userRole = (user.role || "")
    .toLowerCase()
    .trim();

  const requiredRole = (role || "")
    .toLowerCase()
    .trim();

  // Role mismatch
  if (requiredRole && userRole !== requiredRole) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return children;
}


import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Loading MemoryVault...</div>;
  }

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace />;
}

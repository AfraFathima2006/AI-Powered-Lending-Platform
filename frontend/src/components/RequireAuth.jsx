import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RequireAuth() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="page-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}

export default RequireAuth;
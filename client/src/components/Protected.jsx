import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Protected({ children, role }) {
  const { user } = useAuth();
  if (!user || !localStorage.getItem("qa_token")) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

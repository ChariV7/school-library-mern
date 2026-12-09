import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
// Sends visitors to /login if not logged in,
// and to the home page if they have the wrong role
export default function ProtectedRoute({ children, role }) {
const { user } = useAuth();
if (!user) return <Navigate to="/login" replace />;
if (role && user.role !== role) return <Navigate to="/" replace />;
return children;
}
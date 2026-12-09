import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Spinner from "./components/Spinner.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import NotFound from "./pages/NotFound.jsx";
import Catalog from "./pages/Catalog.jsx";
import StudentDashboard from "./pages/student/StudentDashboard.jsx";
import MyBooks from "./pages/student/MyBooks.jsx";
import MyReservations from "./pages/student/MyReservations.jsx";
import LibrarianDashboard from "./pages/librarian/LibrarianDashboard.jsx";
import Circulation from "./pages/librarian/Circulation.jsx";
import Reservations from "./pages/librarian/Reservations.jsx";
import Fines from "./pages/librarian/Fines.jsx";
import Reports from "./pages/librarian/Reports.jsx";
export default function App() {
const { user, loading } = useAuth();
if (loading) return <Spinner full />;
return (
<Routes>
{/* Public pages */}
<Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
<Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
{/* Pages for anyone logged in */}
<Route
element={
<ProtectedRoute>
<Layout />
</ProtectedRoute>
}
>
<Route
index
element={user?.role === "librarian" ? <LibrarianDashboard /> : <StudentDashboard />}
/>
<Route path="catalog" element={<Catalog />} />
{/* Student only */}
<Route path="my-books" element={<ProtectedRoute role="student"><MyBooks /></ProtectedRoute>} />
<Route path="my-reservations" element={<ProtectedRoute role="student"><MyReservations />
</ProtectedRoute>} />
{/* Librarian only */}
<Route path="circulation" element={<ProtectedRoute role="librarian"><Circulation />
</ProtectedRoute>} />
<Route path="reservations" element={<ProtectedRoute role="librarian"><Reservations />
</ProtectedRoute>} />
<Route path="fines" element={<ProtectedRoute role="librarian"><Fines /></ProtectedRoute>} />
<Route path="reports" element={<ProtectedRoute role="librarian"><Reports /></ProtectedRoute>}
/>
</Route>
<Route path="*" element={<NotFound />} />
</Routes>
);
}
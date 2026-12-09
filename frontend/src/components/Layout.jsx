import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
LayoutDashboard,
Library,
BookMarked,
Bookmark,
ArrowLeftRight,
Wallet,
ChartColumn,
LogOut,
Menu,
X,
BookOpen,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
const studentLinks = [
{ to: "/", label: "Dashboard", icon: LayoutDashboard },
{ to: "/catalog", label: "Browse Books", icon: Library },
{ to: "/my-books", label: "My Books", icon: BookMarked },
{ to: "/my-reservations", label: "Reservations", icon: Bookmark },
];
const librarianLinks = [
{ to: "/", label: "Dashboard", icon: LayoutDashboard },
{ to: "/catalog", label: "Books", icon: Library },
{ to: "/circulation", label: "Issue & Return", icon: ArrowLeftRight },
{ to: "/reservations", label: "Reservations", icon: Bookmark },
{ to: "/fines", label: "Fines", icon: Wallet },
{ to: "/reports", label: "Reports", icon: ChartColumn },
];
export default function Layout() {
const { user, logout } = useAuth();
const location = useLocation();
const navigate = useNavigate();
const [open, setOpen] = useState(false);
const links = user.role === "librarian" ? librarianLinks : studentLinks;
const handleLogout = () => {
logout();
navigate("/login");
};
return (
<div className="app-shell">
{/* Mobile top bar */}
<header className="mobile-bar">
<button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu">
<Menu size={22} />
</button>
<span className="brand-name">Bookwise</span>
</header>
{/* Dark overlay behind the menu on mobile */}
<AnimatePresence>
{open && (
<motion.div
className="overlay"
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
exit={{ opacity: 0 }}
onClick={() => setOpen(false)}
/>
)}
</AnimatePresence>
<aside className={`sidebar ${open ? "open" : ""}`}>
<div className="brand">
<div className="brand-logo">
<BookOpen size={22} />
</div>
<div>
<div className="brand-name">Bookwise</div>
<div className="brand-sub">School Library</div>
</div>
<button className="icon-btn close-menu" onClick={() => setOpen(false)} aria-label="Close
menu">
<X size={20} />
</button>
</div>
<nav className="nav">
{links.map(({ to, label, icon: Icon }) => (
<NavLink
key={to}
to={to}
end={to === "/"}
onClick={() => setOpen(false)}
className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
>
{({ isActive }) => (
<>
{isActive && (
<motion.span
layoutId="nav-pill"
className="nav-pill"
transition={{ type: "spring", stiffness: 400, damping: 32 }}
/>
)}
<Icon size={19} />
<span>{label}</span>
</>
)}
</NavLink>
))}
</nav>
<div className="user-card">
<div className="avatar">{user.name.charAt(0)}</div>
<div className="user-info">
<div className="user-name">{user.name}</div>
<div className="user-role">
{user.role === "librarian" ? "Librarian" : `Student · ${user.grade || user.studentId}`}
</div>
</div>
<button className="icon-btn" onClick={handleLogout} title="Log out" aria-label="Log out">
<LogOut size={18} />
</button>
</div>
</aside>
<main className="main">
{/* Each page fades and slides in (the key makes it replay on every page) */}
<motion.div
key={location.pathname}
initial={{ opacity: 0, y: 14 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.3, ease: "easeOut" }}
>
<Outlet />
</motion.div>
</main>
</div>
);
}

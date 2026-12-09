import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
// The two-column layout used by Login and Register
export default function AuthShell({ title, subtitle, children }) {
return (
<div className="auth-page">
<div className="auth-art">
<motion.div
className="auth-art-inner"
initial={{ opacity: 0, x: -20 }}
animate={{ opacity: 1, x: 0 }}
transition={{ duration: 0.5 }}
>
<div className="brand-logo big">
<BookOpen size={30} />
</div>
<h2>Every great journey starts with a book.</h2>
<p>Find books, track due dates and reserve your next read - all in one place.</p>
{/* Floating books animation */}
<div className="floating-books">
{["#6366f1", "#f59e0b", "#14b8a6", "#fb7185", "#a78bfa"].map((c, i) => (
<motion.div
key={c}
className="float-book"
style={{ background: c, height: 90 + (i % 3) * 22 }}
animate={{ y: [0, -12, 0] }}
transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut", delay: i *
0.3 }}
/>
))}
</div>
</motion.div>
</div>
<div className="auth-form-side">
<motion.div
className="auth-card"
initial={{ opacity: 0, y: 24 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.45, delay: 0.1 }}
>
<h1>{title}</h1>
<p className="muted">{subtitle}</p>
{children}
</motion.div>
</div>
</div>
);
}

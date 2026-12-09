import { motion } from "framer-motion";
import { Inbox } from "lucide-react";
export default function EmptyState({ icon: Icon = Inbox, title, text, children }) {
return (
<motion.div
className="empty"
initial={{ opacity: 0, scale: 0.97 }}
animate={{ opacity: 1, scale: 1 }}
>
<div className="empty-icon">
<Icon size={28} />
</div>
<h3>{title}</h3>
{text && <p className="muted">{text}</p>}
{children}
</motion.div>
);
}
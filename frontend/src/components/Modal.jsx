import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
export default function Modal({ open, onClose, title, children, wide = false }) {
return (
<AnimatePresence>
{open && (
<motion.div
className="modal-backdrop"
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
exit={{ opacity: 0 }}
onClick={onClose}
>
<motion.div
className={`modal ${wide ? "modal-wide" : ""}`}
initial={{ opacity: 0, scale: 0.94, y: 20 }}
animate={{ opacity: 1, scale: 1, y: 0 }}
exit={{ opacity: 0, scale: 0.96, y: 10 }}
transition={{ type: "spring", stiffness: 380, damping: 30 }}
onClick={(e) => e.stopPropagation()}
>
<div className="modal-head">
<h3>{title}</h3>
<button className="icon-btn" onClick={onClose} aria-label="Close">
    <X size={20} />
</button>
</div>
<div className="modal-body">{children}</div>
</motion.div>
</motion.div>
)}
</AnimatePresence>
);
}


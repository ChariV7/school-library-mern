import { useEffect, useState } from "react";
import { motion } from "framer-motion";
// Counts up from 0 to the value - a small, friendly animation
function useCountUp(value, duration = 700) {
const [display, setDisplay] = useState(0);
useEffect(() => {
let frame;
const start = performance.now();
const tick = (now) => {
const progress = Math.min((now - start) / duration, 1);
const eased = 1 - Math.pow(1 - progress, 3);
setDisplay(Math.round(value * eased));
if (progress < 1) frame = requestAnimationFrame(tick);
};
frame = requestAnimationFrame(tick);
return () => cancelAnimationFrame(frame);
}, [value, duration]);
return display;
}
export default function StatCard({ icon: Icon, label, value, prefix = "", tone = "indigo", hint, index
= 0 }) {
const shown = useCountUp(Number(value) || 0);
return (
<motion.div
className={`stat-card tone-${tone}`}
initial={{ opacity: 0, y: 16 }}
animate={{ opacity: 1, y: 0 }}
transition={{ delay: index * 0.07 }}
whileHover={{ y: -4 }}
>
<div className="stat-icon">
<Icon size={20} />
</div>
<div className="stat-value">
{prefix}
{shown.toLocaleString()}
</div>
<div className="stat-label">{label}</div>
{hint && <div className="stat-hint">{hint}</div>}
</motion.div>
);
}
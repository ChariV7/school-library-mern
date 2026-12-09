import { LoaderCircle } from "lucide-react";
export default function Spinner({ full = false }) {
return (
<div className={full ? "spinner spinner-full" : "spinner"}>
<LoaderCircle size={full ? 36 : 26} className="spin" />
</div>
);
}
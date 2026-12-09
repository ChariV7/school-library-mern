import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
export default function NotFound() {
return (
<div className="center-page">
<EmptyState icon={BookOpen} title="Page not found" text="This page is not on our shelves.">
<Link to="/" className="btn btn-primary">Go home</Link>
</EmptyState>
</div>
);
}
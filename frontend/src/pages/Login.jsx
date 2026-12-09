import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Mail, Lock } from "lucide-react";
import AuthShell from "../components/AuthShell.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getError } from "../api/client.js";
import { firstName } from "../utils/format.js";
export default function Login() {
const { login } = useAuth();
const navigate = useNavigate();
const [form, setForm] = useState({ email: "", password: "" });
const [busy, setBusy] = useState(false);
const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
const submit = async (e) => {
e.preventDefault();
setBusy(true);
try {
const user = await login(form.email, form.password);
toast.success(`Welcome back, ${firstName(user.name)}!`);
navigate("/");
} catch (err) {
toast.error(getError(err));
} finally {
setBusy(false);
}
};
return (
<AuthShell title="Welcome back" subtitle="Log in to your library account">
<form onSubmit={submit} className="auth-form">
<label>
Email
<div className="input-icon">
<Mail size={18} />
<input name="email" type="email" value={form.email} onChange={change}
placeholder="you@school.lk" required />
</div>
</label>
<label>
Password
<div className="input-icon">
<Lock size={18} />
<input name="password" type="password" value={form.password} onChange={change}
placeholder="••••••" required />
</div>
</label>
<button className="btn btn-primary btn-block" disabled={busy}>
{busy ? "Logging in..." : "Log in"}
</button>
</form>
<p className="auth-switch">
New here? <Link to="/register">Create an account</Link>
</p>
</AuthShell>
);
}

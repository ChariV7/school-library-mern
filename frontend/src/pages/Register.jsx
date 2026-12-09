import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { GraduationCap, Library } from "lucide-react";
import AuthShell from "../components/AuthShell.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getError } from "../api/client.js";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("student");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    studentId: "",
    grade: "",
    librarianCode: "",
  });

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await register({ ...form, role });
      toast.success("Account created!");
      navigate("/");
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create an account" subtitle="Join your school library in a minute">
      {/* Role switch */}
      <div className="role-switch">
        {[
          { key: "student", label: "Student", icon: GraduationCap },
          { key: "librarian", label: "Librarian", icon: Library },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            className={`role-option ${role === key ? "active" : ""}`}
            onClick={() => setRole(key)}
          >
            {role === key && <motion.span layoutId="role-pill" className="role-pill" />}
            <Icon size={17} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="auth-form">
        <label>
          Full name
          <input name="name" value={form.name} onChange={change} required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={change} required />
        </label>
        <label>
          Password
          <input name="password" type="password" minLength={6} value={form.password} onChange={change} required />
        </label>

        {/* Extra fields change with the role */}
        <AnimatePresence mode="wait" initial={false}>
          {role === "student" ? (
            <motion.div
              key="student"
              className="two-col"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label>
                Student ID
                <input name="studentId" value={form.studentId} onChange={change} placeholder="S1001" required />
              </label>
              <label>
                Grade / Class
                <input name="grade" value={form.grade} onChange={change} placeholder="10-A" />
              </label>
            </motion.div>
          ) : (
            <motion.div
              key="librarian"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label>
                Librarian code
                <input name="librarianCode" value={form.librarianCode} onChange={change} placeholder="Given by the school" required />
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  );
}
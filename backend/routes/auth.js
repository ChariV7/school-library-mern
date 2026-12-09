import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { httpError } from "../utils/library.js";
const router = express.Router();
const createToken = (id) =>
jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
// Only send safe fields to the browser (never the password)
const publicUser = (u) => ({
_id: u._id,
name: u.name,
email: u.email,
role: u.role,
studentId: u.studentId,
grade: u.grade,
});
// POST /api/auth/register
router.post("/register", async (req, res) => {
const { name, email, password, role, librarianCode, studentId, grade } = req.body;
if (!name || !email || !password) {
throw httpError(400, "Name, email and password are required");
}
if (password.length < 6) {
throw httpError(400, "Password must be at least 6 characters");
}
// Anyone can sign up as a student.
// To sign up as a librarian you need the secret code from .env
let finalRole = "student";
if (role === "librarian") {
if (librarianCode !== process.env.LIBRARIAN_CODE) {
throw httpError(403, "Wrong librarian code");
}
finalRole = "librarian";
}
if (finalRole === "student" && !studentId) {
throw httpError(400, "Student ID is required");
}
const exists = await User.findOne({ email: email.toLowerCase() });
if (exists) throw httpError(400, "An account with this email already exists");
const user = await User.create({
name,
email,
password,
role: finalRole,
studentId: finalRole === "student" ? studentId : undefined,
grade: finalRole === "student" ? grade : undefined,
});
res.status(201).json({ token: createToken(user._id), user: publicUser(user) });
});
// POST /api/auth/login
router.post("/login", async (req, res) => {
const { email, password } = req.body;
if (!email || !password) throw httpError(400, "Email and password are required");
const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
if (!user || !(await user.matchPassword(password))) {
throw httpError(401, "Wrong email or password");
}
res.json({ token: createToken(user._id), user: publicUser(user) });
});
// GET /api/auth/me -> who is logged in
router.get("/me", protect, (req, res) => {
res.json({ user: publicUser(req.user) });
});
export default router;

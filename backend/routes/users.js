import express from "express";
import User from "../models/User.js";
import Loan from "../models/Loan.js";
import { protect, librarianOnly } from "../middleware/auth.js";
const router = express.Router();
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// GET /api/users/students?q= -> librarian searches students
router.get("/students", protect, librarianOnly, async (req, res) => {
const filter = { role: "student" };
if (req.query.q) {
const rx = new RegExp(escapeRegex(req.query.q), "i");
filter.$or = [{ name: rx }, { email: rx }, { studentId: rx }];
}
const students = await User.find(filter).sort({ name: 1 }).limit(50).lean();
// Add how many books each student has right now
const counts = await Loan.aggregate([
{ $match: { returnedAt: null, user: { $in: students.map((s) => s._id) } } },
{ $group: { _id: "$user", count: { $sum: 1 } } },
]);
const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
res.json(
students.map((s) => ({
_id: s._id,
name: s.name,
email: s.email,
studentId: s.studentId,
grade: s.grade,
activeLoans: countMap[String(s._id)] || 0,
}))
);
});
export default router;
import express from "express";
import Book from "../models/Book.js";
import Loan from "../models/Loan.js";
import User from "../models/User.js";
import Reservation from "../models/Reservation.js";
import { protect, librarianOnly } from "../middleware/auth.js";
import { calcFine, expireOldReservations } from "../utils/library.js";
const router = express.Router();
// GET /api/reports/summary -> numbers and charts for the librarian dashboard
router.get("/summary", protect, librarianOnly, async (req, res) => {
await expireOldReservations();
const now = new Date();
const [
titles,
copies,
students,
activeLoans,
overdueLoans,
pendingReservations,
readyReservations,
] = await Promise.all([
Book.countDocuments(),
Book.aggregate([
{ $group: { _id: null, total: { $sum: "$totalCopies" }, available: { $sum: "$availableCopies" } }
},
]),
User.countDocuments({ role: "student" }),
Loan.countDocuments({ returnedAt: null }),
Loan.find({ returnedAt: null, dueDate: { $lt: now } }).select("dueDate"),
Reservation.countDocuments({ status: "pending" }),
Reservation.countDocuments({ status: "ready" }),
]);
// Fines
const fineTotals = await Loan.aggregate([
{ $match: { fine: { $gt: 0 } } },
{ $group: { _id: "$finePaid", sum: { $sum: "$fine" } } },
]);
const finesCollected = fineTotals.find((f) => f._id === true)?.sum || 0;
const finesUnpaid = fineTotals.find((f) => f._id === false)?.sum || 0;
const finesGrowing = overdueLoans.reduce((s, l) => s + calcFine(l.dueDate), 0);
// Top 5 most borrowed books
const popularBooks = await Loan.aggregate([
{ $group: { _id: "$book", count: { $sum: 1 } } },
{ $sort: { count: -1 } },
{ $limit: 5 },
{ $lookup: { from: "books", localField: "_id", foreignField: "_id", as: "book" } },
{ $unwind: "$book" },
{ $project: { _id: 0, title: "$book.title", author: "$book.author", count: 1 } },
]);
// Loans per month for the last 6 months
const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
const monthlyRaw = await Loan.aggregate([
{ $match: { borrowedAt: { $gte: sixMonthsAgo } } },
{
$group: {
_id: { y: { $year: "$borrowedAt" }, m: { $month: "$borrowedAt" } },
count: { $sum: 1 },
},
},
]);
const monthly = [];
for (let i = 5; i >= 0; i--) {
const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
const found = monthlyRaw.find(
(x) => x._id.y === d.getFullYear() && x._id.m === d.getMonth() + 1
);
monthly.push({
label: d.toLocaleString("en", { month: "short" }),
count: found ? found.count : 0,
});
}
// Books per category
const categories = await Book.aggregate([
{ $group: { _id: "$category", titles: { $sum: 1 }, copies: { $sum: "$totalCopies" } } },
{ $sort: { copies: -1 } },
{ $project: { _id: 0, category: "$_id", titles: 1, copies: 1 } },
]);
res.json({
titles,
totalCopies: copies[0]?.total || 0,
availableCopies: copies[0]?.available || 0,
students,
activeLoans,
overdueLoans: overdueLoans.length,
pendingReservations,
readyReservations,
finesCollected,
finesUnpaid,
finesGrowing,
popularBooks,
monthly,
categories,
});
});
export default router;
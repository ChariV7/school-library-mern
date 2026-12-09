import express from "express";
import Loan from "../models/Loan.js";
import Book from "../models/Book.js";
import User from "../models/User.js";
import Reservation from "../models/Reservation.js";
import rules from "../config/rules.js";
import { protect, librarianOnly, studentOnly } from "../middleware/auth.js";
import {
httpError,
addDays,
daysLate,
calcFine,
releaseCopy,
expireOldReservations,
} from "../utils/library.js";
const router = express.Router();
// Adds helpful calculated fields to a loan before sending it
const formatLoan = (loan) => {
const l = loan.toObject ? loan.toObject() : loan;
const returned = Boolean(l.returnedAt);
const late = returned ? daysLate(l.dueDate, l.returnedAt) : daysLate(l.dueDate);
return {
...l,
status: returned ? "returned" : late > 0 ? "overdue" : "active",
daysLate: late,
// For books still out, show the fine so far
currentFine: returned ? l.fine : calcFine(l.dueDate),
};
};
// Total money a student owes: unpaid fines on returned books + fines growing on late books
const amountOwed = async (userId) => {
const loans = await Loan.find({
user: userId,
$or: [{ returnedAt: null }, { finePaid: false, fine: { $gt: 0 } }],
});
return loans.reduce(
(sum, l) => sum + (l.returnedAt ? l.fine : calcFine(l.dueDate)),
0
);
};
// ---------- STUDENT ----------
// GET /api/loans/my -> the logged-in student's loans
router.get("/my", protect, studentOnly, async (req, res) => {
const loans = await Loan.find({ user: req.user._id })
.populate("book", "title author category shelf")
.sort({ borrowedAt: -1 });
const formatted = loans.map(formatLoan);
const owed = formatted
.filter((l) => l.status !== "returned" || !l.finePaid)
.reduce((sum, l) => sum + l.currentFine, 0);
res.json({ loans: formatted, amountOwed: owed, rules });
});
// ---------- LIBRARIAN ----------
// GET /api/loans?status=active|overdue|returned|unpaid
router.get("/", protect, librarianOnly, async (req, res) => {
const { status } = req.query;
const filter = {};
if (status === "active") filter.returnedAt = null;
if (status === "overdue") {
filter.returnedAt = null;
filter.dueDate = { $lt: new Date() };
}
if (status === "returned") filter.returnedAt = { $ne: null };
if (status === "unpaid") {
filter.returnedAt = { $ne: null };
filter.fine = { $gt: 0 };
filter.finePaid = false;
}
const loans = await Loan.find(filter)
.populate("book", "title author")
.populate("user", "name studentId grade email")
.sort({ borrowedAt: -1 })
.limit(200);
res.json(loans.map(formatLoan));
});
// POST /api/loans/issue { userId, bookId } -> librarian lends a book to a student
router.post("/issue", protect, librarianOnly, async (req, res) => {
const { userId, bookId } = req.body;
await expireOldReservations();
const student = await User.findById(userId);
if (!student || student.role !== "student") throw httpError(404, "Student not found");
const book = await Book.findById(bookId);
if (!book) throw httpError(404, "Book not found");
// Rule 1: borrowing limit
const activeCount = await Loan.countDocuments({ user: userId, returnedAt: null });
if (activeCount >= rules.MAX_ACTIVE_LOANS) {
throw httpError(400, `${student.name} already has ${rules.MAX_ACTIVE_LOANS} books (the limit).`);
}
// Rule 2: no overdue books
const overdue = await Loan.countDocuments({
user: userId,
returnedAt: null,
dueDate: { $lt: new Date() },
});
if (overdue > 0) {
throw httpError(400, `${student.name} has overdue books. They must return them first.`);
}
// Rule 3: unpaid fines limit
const owed = await amountOwed(userId);
if (owed > rules.MAX_UNPAID_FINE) {
throw httpError(400, `${student.name} owes Rs. ${owed} in fines (limit is Rs.
${rules.MAX_UNPAID_FINE}).`);
}
// Rule 4: not the same book twice
const sameBook = await Loan.findOne({ user: userId, book: bookId, returnedAt: null });
if (sameBook) throw httpError(400, `${student.name} already has a copy of this book.`);
// Is a copy being held for this student?
const readyHold = await Reservation.findOne({ user: userId, book: bookId, status: "ready" });
if (readyHold) {
// The held copy is already off the shelf, so don't reduce availableCopies again
readyHold.status = "fulfilled";
await readyHold.save();
} else {
// Take one copy off the shelf (only if one is free) - done in one safe step
const updated = await Book.findOneAndUpdate(
{ _id: bookId, availableCopies: { $gt: 0 } },
{ $inc: { availableCopies: -1 } },
{ new: true }
);
if (!updated) {
throw httpError(400, "No copies on the shelf. The student can reserve this book.");
}
// If the student was in the queue for this book, close that reservation
await Reservation.updateMany(
{ user: userId, book: bookId, status: "pending" },
{ status: "fulfilled" }
);
}
const loan = await Loan.create({
user: userId,
book: bookId,
issuedBy: req.user._id,
dueDate: addDays(new Date(), rules.LOAN_DAYS),
});
await loan.populate([
{ path: "book", select: "title author" },
{ path: "user", select: "name studentId grade email" },
]);
res.status(201).json(formatLoan(loan));
});
// POST /api/loans/:id/return -> librarian receives a book back
router.post("/:id/return", protect, librarianOnly, async (req, res) => {
const loan = await Loan.findById(req.params.id);
if (!loan) throw httpError(404, "Loan not found");
if (loan.returnedAt) throw httpError(400, "This book was already returned");
loan.returnedAt = new Date();
loan.fine = calcFine(loan.dueDate, loan.returnedAt);
loan.finePaid = loan.fine === 0;
await loan.save();
// Copy goes to the next student in the queue, or back on the shelf
const heldForReservation = await releaseCopy(loan.book);
await loan.populate([
{ path: "book", select: "title author" },
{ path: "user", select: "name studentId grade email" },
]);
res.json({ loan: formatLoan(loan), heldForReservation });
});
// POST /api/loans/:id/pay -> librarian marks a fine as paid
router.post("/:id/pay", protect, librarianOnly, async (req, res) => {
const loan = await Loan.findById(req.params.id);
if (!loan) throw httpError(404, "Loan not found");
if (!loan.returnedAt) throw httpError(400, "Return the book before paying the fine");
if (loan.fine === 0 || loan.finePaid) throw httpError(400, "Nothing to pay");
loan.finePaid = true;
await loan.save();
res.json({ message: "Fine marked as paid" });
});
export default router;

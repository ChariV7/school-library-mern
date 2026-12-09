import express from "express";
import Reservation from "../models/Reservation.js";
import Book from "../models/Book.js";
import Loan from "../models/Loan.js";
import rules from "../config/rules.js";
import { protect, librarianOnly, studentOnly } from "../middleware/auth.js";
import { httpError, releaseCopy, expireOldReservations } from "../utils/library.js";
const router = express.Router();
const ACTIVE = ["pending", "ready"];
// Where is this reservation in the queue? (1 = next)
const queuePosition = async (r) => {
if (r.status !== "pending") return null;
const ahead = await Reservation.countDocuments({
book: r.book._id || r.book,
status: "pending",
createdAt: { $lt: r.createdAt },
});
return ahead + 1;
};
// POST /api/reservations { bookId } -> student joins the queue for a book
router.post("/", protect, studentOnly, async (req, res) => {
await expireOldReservations();
const { bookId } = req.body;
const book = await Book.findById(bookId);
if (!book) throw httpError(404, "Book not found");
if (book.availableCopies > 0) {
throw httpError(400, "Copies are on the shelf now. Ask the librarian to issue it.");
}
const existing = await Reservation.findOne({
user: req.user._id,
book: bookId,
status: { $in: ACTIVE },
});
if (existing) throw httpError(400, "You already reserved this book");
const hasIt = await Loan.findOne({ user: req.user._id, book: bookId, returnedAt: null });
if (hasIt) throw httpError(400, "You already have this book");
const count = await Reservation.countDocuments({
user: req.user._id,
status: { $in: ACTIVE },
});
if (count >= rules.MAX_RESERVATIONS) {
throw httpError(400, `You can only have ${rules.MAX_RESERVATIONS} reservations at a time`);
}
const reservation = await Reservation.create({ user: req.user._id, book: bookId });
const position = await queuePosition(reservation);
res.status(201).json({ ...reservation.toObject(), position });
});
// GET /api/reservations/my
router.get("/my", protect, studentOnly, async (req, res) => {
await expireOldReservations();
const list = await Reservation.find({ user: req.user._id })
.populate("book", "title author category")
.sort({ createdAt: -1 });
const result = await Promise.all(
list.map(async (r) => ({ ...r.toObject(), position: await queuePosition(r) }))
);
res.json(result);
});
// GET /api/reservations?status=pending|ready (librarian)
router.get("/", protect, librarianOnly, async (req, res) => {
await expireOldReservations();
const filter = {};
if (req.query.status) filter.status = req.query.status;
else filter.status = { $in: ACTIVE };
const list = await Reservation.find(filter)
.populate("book", "title author")
.populate("user", "name studentId grade")
.sort({ createdAt: 1 });
const result = await Promise.all(
list.map(async (r) => ({ ...r.toObject(), position: await queuePosition(r) }))
);
res.json(result);
});
// PATCH /api/reservations/:id/cancel (the student who made it, or a librarian)
router.patch("/:id/cancel", protect, async (req, res) => {
const r = await Reservation.findById(req.params.id);
if (!r) throw httpError(404, "Reservation not found");
const isOwner = String(r.user) === String(req.user._id);
if (!isOwner && req.user.role !== "librarian") throw httpError(403, "Not allowed");
if (!ACTIVE.includes(r.status)) throw httpError(400, "This reservation is already closed");
const wasReady = r.status === "ready";
r.status = "cancelled";
await r.save();
// If a copy was being held, give it to the next student or put it back
if (wasReady) await releaseCopy(r.book);
res.json({ message: "Reservation cancelled" });
});
export default router;
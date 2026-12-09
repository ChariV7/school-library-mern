import express from "express";
import Book from "../models/Book.js";
import Loan from "../models/Loan.js";
import Reservation from "../models/Reservation.js";
import { protect, librarianOnly } from "../middleware/auth.js";
import { httpError, expireOldReservations } from "../utils/library.js";
const router = express.Router();
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// GET /api/books?q=harry&category=Fiction&available=true
router.get("/", protect, async (req, res) => {
await expireOldReservations();
const { q, category, available } = req.query;
const filter = {};
if (q) {
const rx = new RegExp(escapeRegex(q), "i");
filter.$or = [{ title: rx }, { author: rx }, { isbn: rx }];
}
if (category && category !== "All") filter.category = category;
if (available === "true") filter.availableCopies = { $gt: 0 };
const books = await Book.find(filter).sort({ title: 1 });
res.json(books);
});
// GET /api/books/categories -> list of categories for the filter
router.get("/categories", protect, async (req, res) => {
const categories = await Book.distinct("category");
res.json(categories.sort());
});
// GET /api/books/:id
router.get("/:id", protect, async (req, res) => {
const book = await Book.findById(req.params.id);
if (!book) throw httpError(404, "Book not found");
const waiting = await Reservation.countDocuments({ book: book._id, status: "pending" });
res.json({ ...book.toObject(), waiting });
});
// POST /api/books (librarian)
router.post("/", protect, librarianOnly, async (req, res) => {
const { title, author, isbn, category, description, publishedYear, shelf } = req.body;
const totalCopies = Number(req.body.totalCopies) || 1;
const book = await Book.create({
title,
author,
isbn,
category,
description,
publishedYear: publishedYear || undefined,
shelf,
totalCopies,
availableCopies: totalCopies,
});
res.status(201).json(book);
});
// PUT /api/books/:id (librarian)
router.put("/:id", protect, librarianOnly, async (req, res) => {
const book = await Book.findById(req.params.id);
if (!book) throw httpError(404, "Book not found");
const fields = ["title", "author", "isbn", "category", "description", "publishedYear", "shelf"];
fields.forEach((f) => {
if (req.body[f] !== undefined) book[f] = req.body[f];
});
// If the number of copies changes, keep the available count correct
if (req.body.totalCopies !== undefined) {
const newTotal = Number(req.body.totalCopies);
const outOfShelf = book.totalCopies - book.availableCopies; // borrowed or held
if (newTotal < outOfShelf) {
throw httpError(400, `${outOfShelf} copies are borrowed or on hold. Total cannot be less than
that.`);
}
book.totalCopies = newTotal;
book.availableCopies = newTotal - outOfShelf;
}
await book.save();
res.json(book);
});
// DELETE /api/books/:id (librarian)
router.delete("/:id", protect, librarianOnly, async (req, res) => {
const activeLoans = await Loan.countDocuments({ book: req.params.id, returnedAt: null });
if (activeLoans > 0) {
throw httpError(400, "This book still has borrowed copies. Return them first.");
}
const book = await Book.findByIdAndDelete(req.params.id);
if (!book) throw httpError(404, "Book not found");
await Reservation.updateMany(
{ book: book._id, status: { $in: ["pending", "ready"] } },
{ status: "cancelled" }
);
res.json({ message: "Book deleted" });
});
export default router;
import Book from "../models/Book.js";
import Reservation from "../models/Reservation.js";
import rules from "../config/rules.js";
const DAY = 24 * 60 * 60 * 1000;
// Makes an error with an HTTP status, e.g. throw httpError(400, "...")
export const httpError = (status, message) => {
const err = new Error(message);
err.status = status;
return err;
};
// Number of full late days between the due date and a date (default: now)
export const daysLate = (dueDate, date = new Date()) => {
const diff = new Date(date) - new Date(dueDate);
return diff > 0 ? Math.ceil(diff / DAY) : 0;
};
export const calcFine = (dueDate, date = new Date()) =>
daysLate(dueDate, date) * rules.FINE_PER_DAY;
export const addDays = (date, days) => new Date(new Date(date).getTime() + days * DAY);
// Gives a returned / released copy to the next student in the queue.
// Returns true if the copy is now held for someone.
const promoteNextReservation = async (bookId) => {
const next = await Reservation.findOne({ book: bookId, status: "pending" }).sort({
createdAt: 1,
});
if (!next) return false;
next.status = "ready";
next.readyAt = new Date();
next.expiresAt = addDays(new Date(), rules.HOLD_DAYS);
await next.save();
return true;
};
// Called when a copy comes back to the library (return or cancelled hold).
// If someone is waiting, the copy is held for them. Otherwise it goes back on the shelf.
export const releaseCopy = async (bookId) => {
const held = await promoteNextReservation(bookId);
if (!held) {
await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: 1 } });
}
return held;
};
// Ready reservations that were not collected in time become "expired"
// and their copy goes to the next student (or back on the shelf).
export const expireOldReservations = async () => {
const expired = await Reservation.find({
status: "ready",
expiresAt: { $lt: new Date() },
});
for (const r of expired) {
r.status = "expired";
await r.save();
await releaseCopy(r.book);
}
};
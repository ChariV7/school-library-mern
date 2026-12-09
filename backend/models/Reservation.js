import mongoose from "mongoose";
// pending = waiting in the queue for a copy
// ready = a copy is held at the desk for this student
// fulfilled = the student collected the book
// cancelled = cancelled by the student or librarian
// expired = the student did not collect it in time
const reservationSchema = new mongoose.Schema(
{
user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
status: {
type: String,
enum: ["pending", "ready", "fulfilled", "cancelled", "expired"],
default: "pending",
},
readyAt: { type: Date, default: null },
expiresAt: { type: Date, default: null },
},
{ timestamps: true }
);
const Reservation = mongoose.model("Reservation", reservationSchema);
export default Reservation;

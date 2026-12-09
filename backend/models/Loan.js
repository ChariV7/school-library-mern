import mongoose from "mongoose";
const loanSchema = new mongoose.Schema(
{
user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
borrowedAt: { type: Date, default: Date.now },
dueDate: { type: Date, required: true },
returnedAt: { type: Date, default: null },
fine: { type: Number, default: 0 },
finePaid: { type: Boolean, default: false },
},
{ timestamps: true }
);
const Loan = mongoose.model("Loan", loanSchema);
export default Loan;
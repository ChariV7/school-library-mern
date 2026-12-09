// Fills the database with sample data so you can try the app.
// Run: npm run seed (WARNING: deletes existing data)
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./models/User.js";
import Book from "./models/Book.js";
import Loan from "./models/Loan.js";
import Reservation from "./models/Reservation.js";
import { addDays, calcFine } from "./utils/library.js";
dotenv.config();
const books = [
{ title: "Madol Doova", author: "Martin Wickramasinghe", category: "Sinhala Literature",
publishedYear: 1947, shelf: "S-1", totalCopies: 4 },
{ title: "Gamperaliya", author: "Martin Wickramasinghe", category: "Sinhala Literature",
publishedYear: 1944, shelf: "S-1", totalCopies: 2 },
{ title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", category: "Fiction",
publishedYear: 1997, shelf: "F-2", totalCopies: 3 },
{ title: "The Hobbit", author: "J.R.R. Tolkien", category: "Fiction", publishedYear: 1937, shelf: "F3", totalCopies: 2 },
{ title: "Charlotte's Web", author: "E.B. White", category: "Fiction", publishedYear: 1952, shelf:
"F-1", totalCopies: 3 },
{ title: "Wonder", author: "R.J. Palacio", category: "Fiction", publishedYear: 2012, shelf: "F-4",
totalCopies: 1 },
{ title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", publishedYear:
1988, shelf: "SC-1", totalCopies: 2 },
{ title: "The Selfish Gene", author: "Richard Dawkins", category: "Science", publishedYear: 1976,
shelf: "SC-2", totalCopies: 1 },
{ title: "Cosmos", author: "Carl Sagan", category: "Science", publishedYear: 1980, shelf: "SC-1",
totalCopies: 2 },
{ title: "The Diary of a Young Girl", author: "Anne Frank", category: "History", publishedYear: 1947,
shelf: "H-1", totalCopies: 2 },
{ title: "Sapiens", author: "Yuval Noah Harari", category: "History", publishedYear: 2011, shelf: "H2", totalCopies: 2 },
{ title: "Long Walk to Freedom", author: "Nelson Mandela", category: "Biography", publishedYear:
1994, shelf: "B-1", totalCopies: 1 },
{ title: "Wings of Fire", author: "A.P.J. Abdul Kalam", category: "Biography", publishedYear: 1999,
shelf: "B-1", totalCopies: 3 },
{ title: "Mathematics for Grade 10", author: "Educational Publications Dept.", category: "Textbooks",
publishedYear: 2023, shelf: "T-1", totalCopies: 10 },
{ title: "Science for Grade 11", author: "Educational Publications Dept.", category: "Textbooks",
publishedYear: 2023, shelf: "T-2", totalCopies: 8 },
{ title: "Oxford English Dictionary (School)", author: "Oxford University Press", category:"Reference", publishedYear: 2020, shelf: "R-1", totalCopies: 2 },
].map((b) => ({ ...b, availableCopies: b.totalCopies, description: `${b.title} by ${b.author}.` }));
const run = async () => {
await mongoose.connect(process.env.MONGO_URI);
console.log("Connected. Clearing old data...");
await Promise.all([
User.deleteMany(),
Book.deleteMany(),
Loan.deleteMany(),
Reservation.deleteMany(),
]);
// Users (User.create runs the password hashing hook)
const librarian = await User.create({
name: "Mrs. Perera",
email: "librarian@school.lk",
password: "library123",
role: "librarian",
});
const students = await User.create([
{ name: "Nimal Silva", email: "nimal@school.lk", password: "student123", studentId: "S1001", grade:
"10-A" },
{ name: "Ayesha Fernando", email: "ayesha@school.lk", password: "student123", studentId: "S1002",
grade: "11-B" },
{ name: "Kasun Jayasinghe", email: "kasun@school.lk", password: "student123", studentId: "S1003",
grade: "9-C" },
]);
const [nimal, ayesha, kasun] = students;
const saved = await Book.insertMany(books);
const byTitle = (t) => saved.find((b) => b.title.startsWith(t));
// Helper: make a loan that started `daysAgo` days ago
const makeLoan = async (user, book, daysAgo, returnedDaysAgo = null, paid = false) => {
const borrowedAt = addDays(new Date(), -daysAgo);
const dueDate = addDays(borrowedAt, 14);
const returnedAt = returnedDaysAgo !== null ? addDays(new Date(), -returnedDaysAgo) : null;
const fine = returnedAt ? calcFine(dueDate, returnedAt) : 0;
await Loan.create({
user: user._id,
book: book._id,
issuedBy: librarian._id,
borrowedAt,
dueDate,
returnedAt,
fine,
finePaid: returnedAt ? fine === 0 || paid : false,
});
if (!returnedAt) {
await Book.findByIdAndUpdate(book._id, { $inc: { availableCopies: -1 } });
}
};
// Past (returned) loans - gives the reports some history
await makeLoan(nimal, byTitle("Harry Potter"), 120, 110);
await makeLoan(ayesha, byTitle("Harry Potter"), 95, 85);
await makeLoan(kasun, byTitle("Madol Doova"), 70, 52, true); // late, fine paid
await makeLoan(nimal, byTitle("Wings of Fire"), 60, 50);
await makeLoan(ayesha, byTitle("Sapiens"), 40, 21); // late, fine NOT paid
await makeLoan(kasun, byTitle("Harry Potter"), 30, 18);
// Current loans
await makeLoan(nimal, byTitle("The Hobbit"), 5);
await makeLoan(ayesha, byTitle("Wonder"), 20); // overdue by 6 days
await makeLoan(kasun, byTitle("A Brief History"), 3);
// "Wonder" has 0 copies now, so Nimal is waiting for it
await Reservation.create({ user: nimal._id, book: byTitle("Wonder")._id });
console.log("Sample data added!");
console.log("Librarian: librarian@school.lk / library123");
console.log("Students : nimal@school.lk, ayesha@school.lk, kasun@school.lk / student123");
await mongoose.disconnect();
};
run().catch((err) => {
console.error(err);
process.exit(1);
});

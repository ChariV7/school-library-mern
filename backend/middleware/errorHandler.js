// Route not found
export const notFound = (req, res, next) => {
res.status(404).json({ message: `Not found: ${req.originalUrl}` });
};
// Catches any error thrown inside routes
export const errorHandler = (err, req, res, next) => {
console.error(err);
// Bad MongoDB id, e.g. /api/books/123
if (err.name === "CastError") {
return res.status(400).json({ message: "Invalid id" });
}
// Schema validation failed
if (err.name === "ValidationError") {
const message = Object.values(err.errors).map((e) => e.message).join(", ");
return res.status(400).json({ message });
}
// Duplicate unique field, e.g. email
if (err.code === 11000) {
const field = Object.keys(err.keyValue)[0];
return res.status(400).json({ message: `That ${field} is already in use` });
}
res.status(err.status || 500).json({ message: err.message || "Server error" });
};

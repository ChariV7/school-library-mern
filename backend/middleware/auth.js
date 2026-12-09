import jwt from "jsonwebtoken";
import User from "../models/User.js";
// Checks the token and adds the logged-in user to req.user
export const protect = async (req, res, next) => {
const header = req.headers.authorization;
if (!header || !header.startsWith("Bearer ")) {
return res.status(401).json({ message: "Not logged in" });
}
try {
const token = header.split(" ")[1];
const decoded = jwt.verify(token, process.env.JWT_SECRET);
const user = await User.findById(decoded.id);
if (!user) return res.status(401).json({ message: "User no longer exists" });
req.user = user;
next();
} catch (err) {
return res.status(401).json({ message: "Session expired, please log in again" });
}
};
// Only lets librarians through
export const librarianOnly = (req, res, next) => {
if (req.user?.role !== "librarian") {
return res.status(403).json({ message: "Librarian access only" });
}
next();
};
// Only lets students through
export const studentOnly = (req, res, next) => {
    if (req.user?.role !== "student") {
return res.status(403).json({ message: "Student access only" });
}
next();
};
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema(
{
name: { type: String, required: true, trim: true },
email: {
type: String,
required: true,
unique: true,
lowercase: true,
trim: true,
},
password: { type: String, required: true, minlength: 6, select: false },
role: {
type: String,
enum: ["student", "librarian"],
default: "student",
},
// Only for students
studentId: { type: String, trim: true },
grade: { type: String, trim: true },
},
{ timestamps: true }
);
// Hash the password before saving
userSchema.pre("save", async function () {
if (!this.isModified("password")) return;
this.password = await bcrypt.hash(this.password, 10);
});
// Compare a typed password with the saved hash
userSchema.methods.matchPassword = function (enteredPassword) {
return bcrypt.compare(enteredPassword, this.password);
};
const User = mongoose.model("User", userSchema);
export default User;

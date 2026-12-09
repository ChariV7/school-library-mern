import mongoose from "mongoose";
const bookSchema = new mongoose.Schema(
{
title: { type: String, required: true, trim: true },
author: { type: String, required: true, trim: true },
isbn: { type: String, trim: true },
category: { type: String, required: true, trim: true },
description: { type: String, trim: true },
publishedYear: { type: Number },
shelf: { type: String, trim: true }, // e.g. "A-3"
totalCopies: { type: Number, required: true, min: 1, default: 1 },
availableCopies: { type: Number, required: true, min: 0, default: 1 },
},
{ timestamps: true }
);
const Book = mongoose.model("Book", bookSchema);
export default Book;

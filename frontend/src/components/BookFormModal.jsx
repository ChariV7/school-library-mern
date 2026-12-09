import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Modal from "./Modal.jsx";
import api, { getError } from "../api/client.js";
const empty = {
title: "",
author: "",
isbn: "",
category: "",
publishedYear: "",
shelf: "",
totalCopies: 1,
description: "",
};
// Used for both "Add book" and "Edit book"
export default function BookFormModal({ open, onClose, book, categories = [], onSaved }) {
const [form, setForm] = useState(empty);
const [saving, setSaving] = useState(false);
const editing = Boolean(book);
useEffect(() => {
if (open) setForm(book ? { ...empty, ...book } : empty);
}, [open, book]);
const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
const submit = async (e) => {
e.preventDefault();
setSaving(true);
try {
const payload = {
...form,
totalCopies: Number(form.totalCopies),
publishedYear: form.publishedYear ? Number(form.publishedYear) : undefined,
};
if (editing) {
await api.put(`/books/${book._id}`, payload);
toast.success("Book updated");
} else {
await api.post("/books", payload);
toast.success("Book added to the library");
}
onSaved();
onClose();
} catch (err) {toast.error(getError(err));
} finally {
setSaving(false);
}
};
return (
<Modal open={open} onClose={onClose} title={editing ? "Edit book" : "Add a new book"} wide>
<form onSubmit={submit} className="form-grid">
<label className="span-2">
Title *
<input name="title" value={form.title} onChange={change} required />
</label>
<label>
Author *
<input name="author" value={form.author} onChange={change} required />
</label>
<label>
Category *
<input name="category" value={form.category} onChange={change} list="category-list" required
/>
<datalist id="category-list">
{categories.map((c) => (
<option key={c} value={c} />
))}
</datalist>
</label>
<label>
ISBN
<input name="isbn" value={form.isbn || ""} onChange={change} />
</label>
<label>
Published year
<input name="publishedYear" type="number" value={form.publishedYear || ""} onChange={change}
/>
</label>
<label>
Shelf
<input name="shelf" value={form.shelf || ""} onChange={change} placeholder="e.g. F-2" />
</label>
<label>
Total copies *
<input name="totalCopies" type="number" min="1" value={form.totalCopies} onChange={change}
required />
</label>
<label className="span-2">
Description
<textarea name="description" rows="3" value={form.description || ""} onChange={change} />
</label>
<div className="span-2 form-actions">
<button type="button" className="btn btn-ghost" onClick={onClose}>
Cancel
</button>
<button className="btn btn-primary" disabled={saving}>
{saving ? "Saving..." : editing ? "Save changes" : "Add book"}
</button>
</div>
</form>
</Modal>
);
}

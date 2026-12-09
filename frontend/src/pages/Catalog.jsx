import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Search, Plus, Pencil, Trash2, MapPin, Hash, CalendarClock, BookCopy, Library } from "lucide-react";
import api, { getError } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import BookCover from "../components/BookCover.jsx";
import Modal from "../components/Modal.jsx";
import BookFormModal from "../components/BookFormModal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Spinner from "../components/Spinner.jsx";

export default function Catalog() {
  const { user } = useAuth();
  const isLibrarian = user.role === "librarian";

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [q, setQ] = useState("");
  const [search, setSearch] = useState(""); // q after a short pause
  const [category, setCategory] = useState("All");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  // Student info: which books they have / reserved
  const [myBookIds, setMyBookIds] = useState([]);
  const [myReservations, setMyReservations] = useState({});

  // Modals
  const [selected, setSelected] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  // Wait 300ms after typing before searching (debounce)
  useEffect(() => {
    const t = setTimeout(() => setSearch(q), 300);
    return () => clearTimeout(t);
  }, [q]);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/books", {
        params: { q: search, category, available: onlyAvailable ? "true" : undefined },
      });
      setBooks(res.data);
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setLoading(false);
    }
  }, [search, category, onlyAvailable]);

  const loadExtras = useCallback(async () => {
    const cats = await api.get("/books/categories");
    setCategories(cats.data);

    if (!isLibrarian) {
      const [loans, res] = await Promise.all([api.get("/loans/my"), api.get("/reservations/my")]);
      setMyBookIds(loans.data.loans.filter((l) => l.status !== "returned").map((l) => l.book?._id));
      const map = {};
      res.data
        .filter((r) => ["pending", "ready"].includes(r.status))
        .forEach((r) => (map[r.book?._id] = r));
      setMyReservations(map);
    }
  }, [isLibrarian]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  useEffect(() => {
    loadExtras().catch((err) => toast.error(getError(err)));
  }, [loadExtras]);

  const openBook = async (book) => {
    setSelected(book);
    try {
      const res = await api.get(`/books/${book._id}`);
      setSelected(res.data); // includes how many students are waiting
    } catch {
      /* keep the basic info */
    }
  };

  const reserve = async (book) => {
    try {
      const res = await api.post("/reservations", { bookId: book._id });
      toast.success(`Reserved! You are #${res.data.position} in the queue.`);
      setSelected(null);
      loadExtras();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const remove = async (book) => {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/books/${book._id}`);
      toast.success("Book deleted");
      setSelected(null);
      loadBooks();
      loadExtras();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const refreshAll = () => {
    loadBooks();
    loadExtras();
  };

  return (
    <div>
      <PageHeader
        title={isLibrarian ? "Book Catalogue" : "Browse Books"}
        subtitle={isLibrarian ? "Add, edit and manage every book in the library" : "Search the library and check what's on the shelf"}
      >
        {isLibrarian && (
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus size={18} /> Add book
          </button>
        )}
      </PageHeader>

      {/* Search + filters */}
      <div className="toolbar card">
        <div className="search-box">
          <Search size={18} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, author or ISBN..."
          />
        </div>
        <label className="toggle">
          <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} />
          <span className="toggle-track"><span className="toggle-thumb" /></span>
          Available only
        </label>
      </div>

      <div className="chips">
        {["All", ...categories].map((c) => (
          <button key={c} className={`chip ${category === c ? "active" : ""}`} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : books.length === 0 ? (
        <EmptyState icon={Library} title="No books found" text="Try a different search or category." />
      ) : (
        <div className="book-grid">
          {books.map((book, i) => {
            const available = book.availableCopies > 0;
            return (
              <motion.button
                key={book._id}
                className="book-card"
                onClick={() => openBook(book)}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.5) }}
                whileHover={{ y: -6 }}
              >
                <BookCover title={book.title} author={book.author} />
                <div className="book-info">
                  <div className="book-title">{book.title}</div>
                  <div className="book-author">{book.author}</div>
                  <div className="book-meta">
                    <span className="tag">{book.category}</span>
                    <span className={`avail ${available ? "yes" : "no"}`}>
                      <span className="dot" />
                      {available ? `${book.availableCopies} of ${book.totalCopies} free` : "All borrowed"}
                    </span>
                  </div>
                  {!isLibrarian && myBookIds.includes(book._id) && <span className="mini-flag">You have this</span>}
                  {!isLibrarian && myReservations[book._id] && <span className="mini-flag amber">Reserved</span>}
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Book details */}
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Book details" wide>
        {selected && (
          <div className="book-detail">
            <BookCover title={selected.title} author={selected.author} size="lg" />
            <div className="book-detail-info">
              <span className="tag">{selected.category}</span>
              <h2>{selected.title}</h2>
              <p className="muted">by {selected.author}</p>
              {selected.description && <p>{selected.description}</p>}

              <div className="detail-facts">
                {selected.shelf && <span><MapPin size={15} /> Shelf {selected.shelf}</span>}
                {selected.isbn && <span><Hash size={15} /> {selected.isbn}</span>}
                {selected.publishedYear && <span><CalendarClock size={15} /> {selected.publishedYear}</span>}
                <span><BookCopy size={15} /> {selected.totalCopies} copies</span>
              </div>

              {/* Availability bar */}
              <div className="avail-bar">
                <div className="avail-bar-top">
                  <span>{selected.availableCopies} on the shelf</span>
                  {selected.waiting > 0 && <span className="muted">{selected.waiting} waiting</span>}
                </div>
                <div className="progress">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${(selected.availableCopies / selected.totalCopies) * 100}%` }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="detail-actions">
                {isLibrarian ? (
                  <>
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        setEditing(selected);
                        setSelected(null);
                        setFormOpen(true);
                      }}
                    >
                      <Pencil size={16} /> Edit
                    </button>
                    <button className="btn btn-danger" onClick={() => remove(selected)}>
                      <Trash2 size={16} /> Delete
                    </button>
                  </>
                ) : myBookIds.includes(selected._id) ? (
                  <div className="note success">You have borrowed this book.</div>
                ) : myReservations[selected._id] ? (
                  <div className="note warn">
                    {myReservations[selected._id].status === "ready"
                      ? "Your copy is waiting at the desk!"
                      : `You are #${myReservations[selected._id].position} in the queue.`}
                  </div>
                ) : selected.availableCopies > 0 ? (
                  <div className="note info">
                    On the shelf! Take it to the librarian's desk to borrow it
                    {selected.shelf ? ` (shelf ${selected.shelf})` : ""}.
                  </div>
                ) : (
                  <button className="btn btn-accent" onClick={() => reserve(selected)}>
                    Reserve this book
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {isLibrarian && (
        <BookFormModal
          open={formOpen}
          onClose={() => setFormOpen(false)}
          book={editing}
          categories={categories}
          onSaved={refreshAll}
        />
      )}
    </div>
  );
}
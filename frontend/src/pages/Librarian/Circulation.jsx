import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Search, GraduationCap, BookOpen, Undo2, X, ArrowLeftRight } from "lucide-react";
import api, { getError } from "../../api/client.js";
import PageHeader from "../../components/PageHeader.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Spinner from "../../components/Spinner.jsx";
import { formatDate, money } from "../../utils/format.js";

// A search box that shows matching results in a dropdown
function Picker({ icon: Icon, placeholder, fetcher, renderItem, selected, onSelect, renderSelected }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      fetcher(q).then(setResults).catch(() => setResults([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q, fetcher]);

  if (selected) {
    return (
      <motion.div className="picked" initial={{ scale: 0.97, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <Icon size={18} />
        <div className="picked-body">{renderSelected(selected)}</div>
        <button className="icon-btn" onClick={() => onSelect(null)} aria-label="Clear">
          <X size={16} />
        </button>
      </motion.div>
    );
  }

  return (
    <div className="picker">
      <div className="search-box">
        <Search size={18} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} />
      </div>
      <AnimatePresence>
        {results.length > 0 && (
          <motion.ul
            className="dropdown"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
          >
            {results.slice(0, 8).map((item) => (
              <li key={item._id}>
                <button
                  onClick={() => {
                    onSelect(item);
                    setQ("");
                    setResults([]);
                  }}
                >
                  {renderItem(item)}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

const fetchStudents = (q) => api.get("/users/students", { params: { q } }).then((r) => r.data);
const fetchBooks = (q) => api.get("/books", { params: { q } }).then((r) => r.data);

const filters = [
  { key: "active", label: "On loan" },
  { key: "overdue", label: "Overdue" },
  { key: "returned", label: "Returned" },
];

export default function Circulation() {
  const [student, setStudent] = useState(null);
  const [book, setBook] = useState(null);
  const [issuing, setIssuing] = useState(false);

  const [status, setStatus] = useState("active");
  const [loans, setLoans] = useState(null);
  const [filterText, setFilterText] = useState("");

  const loadLoans = useCallback(() => {
    setLoans(null);
    api
      .get("/loans", { params: { status } })
      .then((res) => setLoans(res.data))
      .catch((err) => toast.error(getError(err)));
  }, [status]);

  useEffect(() => {
    loadLoans();
  }, [loadLoans]);

  const issue = async () => {
    setIssuing(true);
    try {
      const res = await api.post("/loans/issue", { userId: student._id, bookId: book._id });
      toast.success(`Issued to ${student.name}. Due ${formatDate(res.data.dueDate)}`);
      setStudent(null);
      setBook(null);
      loadLoans();
    } catch (err) {
      toast.error(getError(err), { duration: 5000 });
    } finally {
      setIssuing(false);
    }
  };

  const returnBook = async (loan) => {
    try {
      const res = await api.post(`/loans/${loan._id}/return`);
      const { loan: done, heldForReservation } = res.data;
      let msg = `"${done.book?.title}" returned.`;
      if (done.fine > 0) msg += ` Late fine: ${money(done.fine)}.`;
      if (heldForReservation) msg += " Keep it at the desk - a student reserved it.";
      toast.success(msg, { duration: 6000 });
      loadLoans();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const shown = (loans || []).filter((l) => {
    const text = `${l.book?.title} ${l.user?.name} ${l.user?.studentId}`.toLowerCase();
    return text.includes(filterText.toLowerCase());
  });

  return (
    <div>
      <PageHeader title="Issue & Return" subtitle="Lend books to students and take them back" />

      {/* Issue panel */}
      <section className="card issue-panel">
        <h3>Issue a book</h3>
        <div className="issue-grid">
          <div>
            <div className="field-label">1. Student</div>
            <Picker
              icon={GraduationCap}
              placeholder="Name, email or student ID..."
              fetcher={fetchStudents}
              selected={student}
              onSelect={setStudent}
              renderItem={(s) => (
                <>
                  <b>{s.name}</b>
                  <span className="muted small">
                    {s.studentId} · {s.grade} · {s.activeLoans} book(s)
                  </span>
                </>
              )}
              renderSelected={(s) => (
                <>
                  <b>{s.name}</b>
                  <span className="muted small">{s.studentId} · {s.grade} · has {s.activeLoans} book(s)</span>
                </>
              )}
            />
          </div>

          <div>
            <div className="field-label">2. Book</div>
            <Picker
              icon={BookOpen}
              placeholder="Title, author or ISBN..."
              fetcher={fetchBooks}
              selected={book}
              onSelect={setBook}
              renderItem={(b) => (
                <>
                  <b>{b.title}</b>
                  <span className={`small ${b.availableCopies > 0 ? "text-green" : "text-rose"}`}>
                    {b.availableCopies} of {b.totalCopies} on shelf
                  </span>
                </>
              )}
              renderSelected={(b) => (
                <>
                  <b>{b.title}</b>
                  <span className="muted small">{b.author} · {b.availableCopies} on shelf</span>
                </>
              )}
            />
          </div>

          <button className="btn btn-primary issue-btn" disabled={!student || !book || issuing} onClick={issue}>
            <ArrowLeftRight size={17} /> {issuing ? "Issuing..." : "Issue book"}
          </button>
        </div>
      </section>

      {/* Loans list */}
      <div className="list-toolbar">
        <div className="tabs">
          {filters.map((f) => (
            <button key={f.key} className={`tab ${status === f.key ? "active" : ""}`} onClick={() => setStatus(f.key)}>
              {status === f.key && <motion.span layoutId="circ-tab" className="tab-pill" />}
              <span>{f.label}</span>
            </button>
          ))}
        </div>
        <div className="search-box small-search">
          <Search size={16} />
          <input value={filterText} onChange={(e) => setFilterText(e.target.value)} placeholder="Filter list..." />
        </div>
      </div>

      {!loans ? (
        <Spinner />
      ) : shown.length === 0 ? (
        <EmptyState icon={BookOpen} title="No loans here" />
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Book</th>
                <th>Student</th>
                <th>Borrowed</th>
                <th>Due</th>
                <th>Status</th>
                <th>Fine</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {shown.map((l) => (
                  <motion.tr key={l._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <td><b>{l.book?.title || "Deleted book"}</b></td>
                    <td>
                      {l.user?.name}
                      <div className="muted small">{l.user?.studentId} · {l.user?.grade}</div>
                    </td>
                    <td>{formatDate(l.borrowedAt)}</td>
                    <td>{formatDate(l.dueDate)}</td>
                    <td><StatusBadge status={l.status} /></td>
                    <td>{l.currentFine > 0 ? money(l.currentFine) : "-"}</td>
                    <td>
                      {l.status !== "returned" && (
                        <button className="btn btn-sm btn-ghost" onClick={() => returnBook(l)}>
                          <Undo2 size={15} /> Return
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
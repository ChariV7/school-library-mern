import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Library, BookCopy, ArrowLeftRight, TriangleAlert, Users, Wallet, Plus, Bookmark, ChevronRight, ChartColumn,
} from "lucide-react";
import api, { getError } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import StatCard from "../../components/StatCard.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Spinner from "../../components/Spinner.jsx";
import { formatDate, money } from "../../utils/format.js";

export default function LibrarianDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [overdue, setOverdue] = useState([]);
  const [ready, setReady] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get("/reports/summary"),
      api.get("/loans", { params: { status: "overdue" } }),
      api.get("/reservations", { params: { status: "ready" } }),
    ])
      .then(([s, o, r]) => {
        setSummary(s.data);
        setOverdue(o.data);
        setReady(r.data);
      })
      .catch((err) => toast.error(getError(err)));
  }, []);

  if (!summary) return <Spinner />;

  const actions = [
    { to: "/circulation", label: "Issue a book", icon: ArrowLeftRight, tone: "indigo" },
    { to: "/catalog", label: "Add new books", icon: Plus, tone: "teal" },
    { to: "/reservations", label: "Reservations", icon: Bookmark, tone: "amber" },
    { to: "/reports", label: "View reports", icon: ChartColumn, tone: "rose" },
  ];

  return (
    <div>
      <div className="hero card">
        <div>
          <h1>Good day, {user.name} ✨</h1>
          <p>
            {summary.activeLoans} books are out right now, and {summary.overdueLoans} of them are late.
          </p>
        </div>
        <div className="hero-books">🏫</div>
      </div>

      <div className="stats-grid six">
        <StatCard index={0} icon={Library} label="Book titles" value={summary.titles} />
        <StatCard
          index={1}
          icon={BookCopy}
          label="Copies on shelf"
          value={summary.availableCopies}
          hint={`of ${summary.totalCopies} total`}
          tone="teal"
        />
        <StatCard index={2} icon={ArrowLeftRight} label="On loan" value={summary.activeLoans} tone="amber" />
        <StatCard index={3} icon={TriangleAlert} label="Overdue" value={summary.overdueLoans} tone="rose" />
        <StatCard index={4} icon={Users} label="Students" value={summary.students} tone="violet" />
        <StatCard
          index={5}
          icon={Wallet}
          label="Unpaid fines"
          value={summary.finesUnpaid}
          prefix="Rs. "
          hint={`+ ${money(summary.finesGrowing)} still growing`}
          tone="teal"
        />
      </div>

      <div className="quick-actions">
        {actions.map((a, i) => (
          <motion.div
            key={a.to}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.06 }}
          >
            <Link to={a.to} className={`quick-action tone-${a.tone}`}>
              <a.icon size={20} />
              <span>{a.label}</span>
              <ChevronRight size={16} className="qa-arrow" />
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="two-panel">
        <section className="card">
          <div className="card-head">
            <h3>Overdue books</h3>
            <Link to="/circulation" className="link">Manage <ChevronRight size={16} /></Link>
          </div>
          {overdue.length === 0 ? (
            <EmptyState icon={TriangleAlert} title="Nothing overdue" text="Great - every book is on time." />
          ) : (
            <ul className="simple-list">
              {overdue.slice(0, 6).map((l) => (
                <li key={l._id}>
                  <div>
                    <div className="book-title">{l.book?.title}</div>
                    <div className="muted small">
                      {l.user?.name} · {l.user?.grade || l.user?.studentId} · due {formatDate(l.dueDate)}
                    </div>
                  </div>
                  <span className="due-pill danger">{l.daysLate}d · {money(l.currentFine)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h3>Waiting to be collected</h3>
            <Link to="/reservations" className="link">All <ChevronRight size={16} /></Link>
          </div>
          {ready.length === 0 ? (
            <EmptyState icon={Bookmark} title="No books on hold" text="Held books for reservations appear here." />
          ) : (
            <ul className="simple-list">
              {ready.map((r) => (
                <li key={r._id}>
                  <div>
                    <div className="book-title">{r.book?.title}</div>
                    <div className="muted small">For {r.user?.name} · until {formatDate(r.expiresAt)}</div>
                  </div>
                  <span className="badge badge-ready">On hold</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { BookMarked, Clock, TriangleAlert, Wallet, Sparkles, ChevronRight, Search } from "lucide-react";
import api, { getError } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import StatCard from "../../components/StatCard.jsx";
import BookCover from "../../components/BookCover.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Spinner from "../../components/Spinner.jsx";
import { daysUntil, formatDate, money, firstName } from "../../utils/format.js";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    Promise.all([api.get("/loans/my"), api.get("/reservations/my")])
      .then(([loans, res]) => {
        setData(loans.data);
        setReservations(res.data);
      })
      .catch((err) => toast.error(getError(err)));
  }, []);

  if (!data) return <Spinner />;

  const current = data.loans.filter((l) => l.status !== "returned");
  const overdue = current.filter((l) => l.status === "overdue");
  const dueSoon = current.filter((l) => l.status === "active" && daysUntil(l.dueDate) <= 3);
  const ready = reservations.filter((r) => r.status === "ready");
  const { rules } = data;

  return (
    <div>
      <div className="hero card">
        <div>
          <h1>Hello, {firstName(user.name)} 👋</h1>
          <p>
            {overdue.length > 0
              ? "You have overdue books. Please return them soon to avoid more fines."
              : current.length > 0
              ? "Happy reading! Here's what you have right now."
              : "You have no books right now. Find something new to read!"}
          </p>
          <Link to="/catalog" className="btn btn-light">
            <Search size={16} /> Browse books
          </Link>
        </div>
        <motion.div
          className="hero-books"
          animate={{ rotate: [0, 2, 0, -2, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
        >
          📚
        </motion.div>
      </div>

      {ready.length > 0 && (
        <motion.div className="alert alert-success" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
          <Sparkles size={18} />
          <span>
            <b>{ready.map((r) => r.book?.title).join(", ")}</b> {ready.length > 1 ? "are" : "is"} ready to collect at the
            library desk!
          </span>
        </motion.div>
      )}

      <div className="stats-grid">
        <StatCard index={0} icon={BookMarked} label="Books with me" value={current.length} hint={`Limit ${rules.MAX_ACTIVE_LOANS}`} />
        <StatCard index={1} icon={Clock} label="Due in 3 days" value={dueSoon.length} tone="amber" />
        <StatCard index={2} icon={TriangleAlert} label="Overdue" value={overdue.length} tone="rose" />
        <StatCard index={3} icon={Wallet} label="Fines owed" value={data.amountOwed} prefix="Rs. " tone="teal" />
      </div>

      <div className="two-panel">
        <section className="card">
          <div className="card-head">
            <h3>My current books</h3>
            <Link to="/my-books" className="link">
              See all <ChevronRight size={16} />
            </Link>
          </div>

          {current.length === 0 ? (
            <EmptyState icon={BookMarked} title="No books yet" text="Borrowed books will show up here." />
          ) : (
            <ul className="loan-list">
              {current.map((loan, i) => {
                const left = daysUntil(loan.dueDate);
                const usedPct = Math.min(100, Math.max(0, ((rules.LOAN_DAYS - left) / rules.LOAN_DAYS) * 100));
                return (
                  <motion.li
                    key={loan._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <BookCover title={loan.book?.title} size="sm" />
                    <div className="loan-body">
                      <div className="book-title">{loan.book?.title}</div>
                      <div className="muted small">Due {formatDate(loan.dueDate)}</div>
                      <div className="progress thin">
                        <motion.div
                          className={`progress-fill ${loan.status === "overdue" ? "danger" : left <= 3 ? "warn" : ""}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${usedPct}%` }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                        />
                      </div>
                    </div>
                    <div className={`due-pill ${loan.status === "overdue" ? "danger" : left <= 3 ? "warn" : ""}`}>
                      {loan.status === "overdue"
                        ? `${loan.daysLate}d late · ${money(loan.currentFine)}`
                        : left === 0
                        ? "Due today"
                        : `${left} days left`}
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card rules-card">
          <h3>Library rules</h3>
          <ul className="rules">
            <li><span className="rule-icon">📅</span><p>Keep a book for <b>{rules.LOAN_DAYS} days</b></p></li>
            <li><span className="rule-icon">📚</span><p>Borrow up to <b>{rules.MAX_ACTIVE_LOANS} books</b> at a time</p></li>
            <li><span className="rule-icon">⏰</span><p>Late fine: <b>{money(rules.FINE_PER_DAY)} per day</b></p></li>
            <li><span className="rule-icon">🔖</span><p>Reserve up to <b>{rules.MAX_RESERVATIONS} books</b> that are all borrowed</p></li>
            <li><span className="rule-icon">🎁</span><p>Reserved books are held for <b>{rules.HOLD_DAYS} days</b></p></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
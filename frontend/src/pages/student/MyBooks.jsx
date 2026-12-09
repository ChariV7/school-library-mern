import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { BookMarked } from "lucide-react";
import api, { getError } from "../../api/client.js";
import PageHeader from "../../components/PageHeader.jsx";
import BookCover from "../../components/BookCover.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Spinner from "../../components/Spinner.jsx";
import { formatDate, money } from "../../utils/format.js";

const tabs = [
  { key: "current", label: "Current" },
  { key: "history", label: "History" },
  { key: "fines", label: "Fines" },
];

export default function MyBooks() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("current");

  useEffect(() => {
    api
      .get("/loans/my")
      .then((res) => setData(res.data))
      .catch((err) => toast.error(getError(err)));
  }, []);

  if (!data) return <Spinner />;

  const lists = {
    current: data.loans.filter((l) => l.status !== "returned"),
    history: data.loans.filter((l) => l.status === "returned"),
    fines: data.loans.filter((l) => l.currentFine > 0),
  };
  const shown = lists[tab];

  return (
    <div>
      <PageHeader title="My Books" subtitle="Everything you've borrowed, and any fines" />

      <div className="tabs">
        {tabs.map((t) => (
          <button key={t.key} className={`tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
            {tab === t.key && <motion.span layoutId="tab-pill" className="tab-pill" />}
            <span>
              {t.label} <small>({lists[t.key].length})</small>
            </span>
          </button>
        ))}
      </div>

      {tab === "fines" && (
        <div className="alert alert-info">
          You owe <b>{money(data.amountOwed)}</b>. Please pay fines at the library desk.
        </div>
      )}

      {shown.length === 0 ? (
        <EmptyState icon={BookMarked} title="Nothing here" text="No books in this list yet." />
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Book</th>
                <th>Borrowed</th>
                <th>Due</th>
                <th>Returned</th>
                <th>Status</th>
                <th>Fine</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((l, i) => (
                <motion.tr
                  key={l._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <td>
                    <div className="cell-book">
                      <BookCover title={l.book?.title} size="sm" />
                      <div>
                        <div className="book-title">{l.book?.title || "Deleted book"}</div>
                        <div className="muted small">{l.book?.author}</div>
                      </div>
                    </div>
                  </td>
                  <td>{formatDate(l.borrowedAt)}</td>
                  <td>{formatDate(l.dueDate)}</td>
                  <td>{formatDate(l.returnedAt)}</td>
                  <td><StatusBadge status={l.status} /></td>
                  <td>
                    {l.currentFine > 0 ? (
                      <span className="fine">
                        {money(l.currentFine)}{" "}
                        {l.status === "returned" && <StatusBadge status={l.finePaid ? "paid" : "unpaid"} />}
                      </span>
                    ) : (
                      "-"
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
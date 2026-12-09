import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Bookmark } from "lucide-react";
import api, { getError } from "../../api/client.js";
import PageHeader from "../../components/PageHeader.jsx";
import BookCover from "../../components/BookCover.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Spinner from "../../components/Spinner.jsx";
import { formatDate } from "../../utils/format.js";

export default function MyReservations() {
  const [list, setList] = useState(null);

  const load = () =>
    api
      .get("/reservations/my")
      .then((res) => setList(res.data))
      .catch((err) => toast.error(getError(err)));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (r) => {
    if (!window.confirm(`Cancel your reservation for "${r.book?.title}"?`)) return;
    try {
      await api.patch(`/reservations/${r._id}/cancel`);
      toast.success("Reservation cancelled");
      load();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  if (!list) return <Spinner />;

  const active = list.filter((r) => ["pending", "ready"].includes(r.status));
  const past = list.filter((r) => !["pending", "ready"].includes(r.status));

  return (
    <div>
      <PageHeader title="My Reservations" subtitle="Books you are waiting for" />

      {active.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No active reservations"
          text="When every copy of a book is borrowed, you can reserve it from the catalogue."
        >
          <Link to="/catalog" className="btn btn-primary">Browse books</Link>
        </EmptyState>
      ) : (
        <div className="reserve-grid">
          <AnimatePresence>
            {active.map((r, i) => (
              <motion.div
                key={r._id}
                className={`card reserve-card ${r.status}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.05 }}
                layout
              >
                <BookCover title={r.book?.title} author={r.book?.author} size="sm" />
                <div className="reserve-body">
                  <div className="book-title">{r.book?.title}</div>
                  <div className="muted small">{r.book?.author}</div>
                  <StatusBadge status={r.status} />
                  {r.status === "pending" ? (
                    <p className="small">You are <b>#{r.position}</b> in the queue</p>
                  ) : (
                    <p className="small">Collect it before <b>{formatDate(r.expiresAt)}</b></p>
                  )}
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => cancel(r)}>Cancel</button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {past.length > 0 && (
        <>
          <h3 className="section-title">Past reservations</h3>
          <div className="card table-card">
            <table className="table">
              <thead>
                <tr><th>Book</th><th>Reserved on</th><th>Status</th></tr>
              </thead>
              <tbody>
                {past.map((r) => (
                  <tr key={r._id}>
                    <td>{r.book?.title || "Deleted book"}</td>
                    <td>{formatDate(r.createdAt)}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
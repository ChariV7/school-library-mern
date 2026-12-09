import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Bookmark } from "lucide-react";
import api, { getError } from "../../api/client.js";
import PageHeader from "../../components/PageHeader.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Spinner from "../../components/Spinner.jsx";
import { formatDate } from "../../utils/format.js";

const filters = [
  { key: "", label: "All active" },
  { key: "ready", label: "Ready to collect" },
  { key: "pending", label: "In queue" },
];

export default function Reservations() {
  const [status, setStatus] = useState("");
  const [list, setList] = useState(null);

  const load = useCallback(() => {
    api
      .get("/reservations", { params: { status: status || undefined } })
      .then((res) => setList(res.data))
      .catch((err) => toast.error(getError(err)));
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const cancel = async (r) => {
    if (!window.confirm(`Cancel ${r.user?.name}'s reservation for "${r.book?.title}"?`)) return;
    try {
      await api.patch(`/reservations/${r._id}/cancel`);
      toast.success("Reservation cancelled");
      load();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Reservations"
        subtitle="When a reserved book comes back, it is held for the first student in the queue. Issue it from Issue & Return."
      />

      <div className="tabs">
        {filters.map((f) => (
          <button key={f.key} className={`tab ${status === f.key ? "active" : ""}`} onClick={() => setStatus(f.key)}>
            {status === f.key && <motion.span layoutId="res-tab" className="tab-pill" />}
            <span>{f.label}</span>
          </button>
        ))}
      </div>

      {!list ? (
        <Spinner />
      ) : list.length === 0 ? (
        <EmptyState icon={Bookmark} title="No reservations" />
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Book</th>
                <th>Student</th>
                <th>Reserved on</th>
                <th>Status</th>
                <th>Queue / Hold</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {list.map((r) => (
                  <motion.tr key={r._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <td><b>{r.book?.title}</b></td>
                    <td>
                      {r.user?.name}
                      <div className="muted small">{r.user?.studentId} · {r.user?.grade}</div>
                    </td>
                    <td>{formatDate(r.createdAt)}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{r.status === "pending" ? `#${r.position}` : `Until ${formatDate(r.expiresAt)}`}</td>
                    <td>
                      <button className="btn btn-sm btn-ghost" onClick={() => cancel(r)}>Cancel</button>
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
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Wallet, CircleCheck, TriangleAlert } from "lucide-react";
import api, { getError } from "../../api/client.js";
import PageHeader from "../../components/PageHeader.jsx";
import StatCard from "../../components/StatCard.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Spinner from "../../components/Spinner.jsx";
import { formatDate, money } from "../../utils/format.js";

export default function Fines() {
  const [unpaid, setUnpaid] = useState(null);
  const [overdue, setOverdue] = useState([]);

  const load = () =>
    Promise.all([
      api.get("/loans", { params: { status: "unpaid" } }),
      api.get("/loans", { params: { status: "overdue" } }),
    ])
      .then(([u, o]) => {
        setUnpaid(u.data);
        setOverdue(o.data);
      })
      .catch((err) => toast.error(getError(err)));

  useEffect(() => {
    load();
  }, []);

  const markPaid = async (loan) => {
    try {
      await api.post(`/loans/${loan._id}/pay`);
      toast.success(`${money(loan.fine)} received from ${loan.user?.name}`);
      load();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  if (!unpaid) return <Spinner />;

  const unpaidTotal = unpaid.reduce((s, l) => s + l.fine, 0);
  const growingTotal = overdue.reduce((s, l) => s + l.currentFine, 0);

  return (
    <div>
      <PageHeader title="Fines" subtitle="Collect late fines and see which ones are still growing" />

      <div className="stats-grid three">
        <StatCard index={0} icon={Wallet} label="Unpaid fines" value={unpaidTotal} prefix="Rs. " tone="rose" />
        <StatCard index={1} icon={TriangleAlert} label="Growing (books still late)" value={growingTotal} prefix="Rs. " tone="amber" />
        <StatCard index={2} icon={CircleCheck} label="Students to collect from" value={new Set(unpaid.map((l) => l.user?._id)).size} tone="teal" />
      </div>

      <h3 className="section-title">Waiting for payment</h3>
      {unpaid.length === 0 ? (
        <EmptyState icon={CircleCheck} title="All fines paid" text="No one owes the library anything." />
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr><th>Student</th><th>Book</th><th>Due</th><th>Returned</th><th>Fine</th><th></th></tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {unpaid.map((l) => (
                  <motion.tr key={l._id} layout exit={{ opacity: 0, x: 30 }}>
                    <td>
                      {l.user?.name}
                      <div className="muted small">{l.user?.studentId} · {l.user?.grade}</div>
                    </td>
                    <td>{l.book?.title}</td>
                    <td>{formatDate(l.dueDate)}</td>
                    <td>{formatDate(l.returnedAt)} <span className="muted small">({l.daysLate}d late)</span></td>
                    <td><b className="fine">{money(l.fine)}</b></td>
                    <td>
                      <button className="btn btn-sm btn-primary" onClick={() => markPaid(l)}>Mark paid</button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      <h3 className="section-title">Still late (fine grows every day)</h3>
      {overdue.length === 0 ? (
        <EmptyState icon={CircleCheck} title="No late books" />
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr><th>Student</th><th>Book</th><th>Due</th><th>Days late</th><th>Fine so far</th></tr>
            </thead>
            <tbody>
              {overdue.map((l) => (
                <tr key={l._id}>
                  <td>{l.user?.name}</td>
                  <td>{l.book?.title}</td>
                  <td>{formatDate(l.dueDate)}</td>
                  <td>{l.daysLate}</td>
                  <td className="fine">{money(l.currentFine)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
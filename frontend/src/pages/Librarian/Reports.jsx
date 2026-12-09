import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Printer, TrendingUp } from "lucide-react";
import api, { getError } from "../../api/client.js";
import PageHeader from "../../components/PageHeader.jsx";
import Spinner from "../../components/Spinner.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { money } from "../../utils/format.js";

export default function Reports() {
  const [s, setS] = useState(null);

  useEffect(() => {
    api
      .get("/reports/summary")
      .then((res) => setS(res.data))
      .catch((err) => toast.error(getError(err)));
  }, []);

  if (!s) return <Spinner />;

  const maxMonth = Math.max(1, ...s.monthly.map((m) => m.count));
  const maxCat = Math.max(1, ...s.categories.map((c) => c.copies));
  const maxPopular = Math.max(1, ...s.popularBooks.map((b) => b.count));
  const usedPct = s.totalCopies ? Math.round(((s.totalCopies - s.availableCopies) / s.totalCopies) * 100) : 0;

  return (
    <div>
      <PageHeader title="Reports" subtitle="How the library is being used">
        <button className="btn btn-ghost no-print" onClick={() => window.print()}>
          <Printer size={17} /> Print
        </button>
      </PageHeader>

      <div className="report-grid">
        {/* Loans per month - bar chart */}
        <section className="card span-2">
          <h3>Books borrowed per month</h3>
          <div className="bar-chart">
            {s.monthly.map((m, i) => (
              <div key={m.label} className="bar-col">
                <span className="bar-value">{m.count}</span>
                <div className="bar-track">
                  <motion.div
                    className="bar"
                    initial={{ height: 0 }}
                    animate={{ height: `${(m.count / maxMonth) * 100}%` }}
                    transition={{ duration: 0.7, delay: i * 0.08, ease: "easeOut" }}
                  />
                </div>
                <span className="bar-label">{m.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Usage ring */}
        <section className="card ring-card">
          <h3>Copies in use</h3>
          <motion.div
            className="ring"
            style={{ "--pct": usedPct }}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <div className="ring-inner">
              <b>{usedPct}%</b>
              <span className="muted small">borrowed or held</span>
            </div>
          </motion.div>
          <p className="muted small center">
            {s.totalCopies - s.availableCopies} of {s.totalCopies} copies are out
          </p>
        </section>

        {/* Popular books */}
        <section className="card">
          <h3><TrendingUp size={18} /> Most borrowed</h3>
          {s.popularBooks.length === 0 ? (
            <EmptyState title="No loans yet" />
          ) : (
            <ol className="rank-list">
              {s.popularBooks.map((b, i) => (
                <li key={b.title}>
                  <span className="rank">{i + 1}</span>
                  <div className="rank-body">
                    <div className="book-title">{b.title}</div>
                    <div className="progress thin">
                      <motion.div
                        className="progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${(b.count / maxPopular) * 100}%` }}
                        transition={{ duration: 0.6, delay: i * 0.08 }}
                      />
                    </div>
                  </div>
                  <span className="muted small">{b.count}×</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Categories */}
        <section className="card">
          <h3>Copies by category</h3>
          <ul className="hbar-list">
            {s.categories.map((c, i) => (
              <li key={c.category}>
                <div className="hbar-top">
                  <span>{c.category}</span>
                  <span className="muted small">{c.copies} copies · {c.titles} titles</span>
                </div>
                <div className="progress thin">
                  <motion.div
                    className="progress-fill teal"
                    initial={{ width: 0 }}
                    animate={{ width: `${(c.copies / maxCat) * 100}%` }}
                    transition={{ duration: 0.6, delay: i * 0.06 }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Fines + reservations summary */}
        <section className="card">
          <h3>Fines & reservations</h3>
          <ul className="kv-list">
            <li><span>Fines collected</span><b className="text-green">{money(s.finesCollected)}</b></li>
            <li><span>Fines unpaid</span><b className="text-rose">{money(s.finesUnpaid)}</b></li>
            <li><span>Fines growing (late books)</span><b className="text-amber">{money(s.finesGrowing)}</b></li>
            <li><span>Students in queues</span><b>{s.pendingReservations}</b></li>
            <li><span>Books on hold at desk</span><b>{s.readyReservations}</b></li>
            <li><span>Registered students</span><b>{s.students}</b></li>
          </ul>
        </section>
      </div>
    </div>
  );
}